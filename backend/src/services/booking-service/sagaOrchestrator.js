const { v4: uuidv4 } = require('uuid');
const bookingRepository = require('../../repositories/bookingRepository');
const paymentRepository = require('../../repositories/paymentRepository');
const { publishEvent, consumeEvent } = require('../../config/rabbitmq');

class SagaOrchestrator {
  constructor() {
    this.steps = [];
  }
  
  addStep(step) {
    this.steps.push(step);
    return this;
  }
  
  async execute(initialData) {
    const sagaId = uuidv4();
    const context = { sagaId, data: initialData, completedSteps: [], failedStep: null };
    
    for (let i = 0; i < this.steps.length; i++) {
      const step = this.steps[i];
      try {
        console.log(`Executing step ${step.name} for saga ${sagaId}`);
        await step.execute(context);
        context.completedSteps.push(step.name);
      } catch (error) {
        console.error(`Step ${step.name} failed:`, error);
        context.failedStep = step.name;
        await this.compensate(context);
        throw new Error(`Saga failed at step ${step.name}: ${error.message}`);
      }
    }
    
    return context;
  }
  
  async compensate(context) {
    console.log(`Compensating saga ${context.sagaId} from step ${context.failedStep}`);
    
    // Find the index of failed step
    const failedIndex = this.steps.findIndex(s => s.name === context.failedStep);
    
    // Compensate in reverse order
    for (let i = failedIndex; i >= 0; i--) {
      const step = this.steps[i];
      if (step.compensate) {
        try {
          console.log(`Compensating step ${step.name}`);
          await step.compensate(context);
        } catch (error) {
          console.error(`Failed to compensate step ${step.name}:`, error);
          // Log to audit service for manual intervention
          await this.logCompensationFailure(context, step.name, error);
        }
      }
    }
  }
  
  async logCompensationFailure(context, stepName, error) {
    // Publish to audit service (ASR DB-06)
    await publishEvent('audit.saga.failure', {
      sagaId: context.sagaId,
      failedStep: stepName,
      error: error.message,
      context,
      timestamp: new Date()
    });
  }
}

// Booking Saga Implementation
async function createBookingSaga(bookingData) {
  const saga = new SagaOrchestrator();
  
  // Step 1: Create booking record
  saga.addStep({
    name: 'createBooking',
    async execute(context) {
      const booking = await bookingRepository.create({
        id: uuidv4(),
        ...context.data.booking,
        status: 'pending',
        createdAt: new Date()
      });
      context.data.bookingId = booking.id;
      context.data.booking = booking;
    },
    async compensate(context) {
      await bookingRepository.updateStatus(context.data.bookingId, 'cancelled');
    }
  });
  
  // Step 2: Reserve property (lock dates)
  saga.addStep({
    name: 'reserveProperty',
    async execute(context) {
      const isReserved = await bookingRepository.reserveProperty(
        context.data.booking.propertyId,
        context.data.booking.startDate,
        context.data.booking.endDate
      );
      if (!isReserved) {
        throw new Error('Property not available for selected dates');
      }
    },
    async compensate(context) {
      await bookingRepository.releaseProperty(
        context.data.booking.propertyId,
        context.data.booking.startDate,
        context.data.booking.endDate
      );
    }
  });
  
  // Step 3: Process payment
  saga.addStep({
    name: 'processPayment',
    async execute(context) {
      const paymentResult = await paymentRepository.createPayment({
        id: uuidv4(),
        bookingId: context.data.bookingId,
        amount: context.data.booking.totalAmount,
        method: context.data.paymentMethod,
        status: 'completed',
        transactionId: context.data.transactionId
      });
      context.data.paymentId = paymentResult.id;
    },
    async compensate(context) {
      await paymentRepository.refundPayment(context.data.paymentId);
    }
  });
  
  // Step 4: Confirm booking
  saga.addStep({
    name: 'confirmBooking',
    async execute(context) {
      await bookingRepository.updateStatus(context.data.bookingId, 'confirmed');
      
      // Publish notification events
      await publishEvent('booking.confirmed', {
        bookingId: context.data.bookingId,
        userId: context.data.booking.renterId,
        propertyId: context.data.booking.propertyId
      });
    }
  });
  
  return await saga.execute({ data: bookingData });
}

module.exports = { createBookingSaga, SagaOrchestrator };