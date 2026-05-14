// Strategy Pattern for multiple payment gateways (ASR BK-05)
class PaymentStrategy {
  async processPayment(amount, currency, paymentDetails) {
    throw new Error('processPayment must be implemented');
  }
  
  async refundPayment(transactionId, amount) {
    throw new Error('refundPayment must be implemented');
  }
  
  async verifyWebhook(payload, signature) {
    throw new Error('verifyWebhook must be implemented');
  }
}

// Telebirr (Ethiopian payment gateway)
class TelebirrStrategy extends PaymentStrategy {
  constructor(apiKey, apiSecret, baseUrl) {
    super();
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
    this.baseUrl = baseUrl;
  }
  
  async processPayment(amount, currency, paymentDetails) {
    try {
      const response = await axios.post(`${this.baseUrl}/api/v1/payment`, {
        amount,
        currency,
        phoneNumber: paymentDetails.phoneNumber,
        reference: paymentDetails.reference,
        callbackUrl: paymentDetails.callbackUrl
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return {
        success: true,
        transactionId: response.data.transactionId,
        paymentUrl: response.data.paymentUrl,
        status: response.data.status
      };
    } catch (error) {
      console.error('Telebirr payment error:', error);
      throw new Error('Payment processing failed');
    }
  }
  
  async refundPayment(transactionId, amount) {
    const response = await axios.post(`${this.baseUrl}/api/v1/refund`, {
      transactionId,
      amount
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });
    
    return response.data;
  }
  
  async verifyWebhook(payload, signature) {
    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', this.apiSecret)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return signature === expectedSignature;
  }
}

// Chapa (Alternative Ethiopian gateway)
class ChapaStrategy extends PaymentStrategy {
  constructor(apiKey, baseUrl) {
    super();
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }
  
  async processPayment(amount, currency, paymentDetails) {
    const response = await axios.post(`${this.baseUrl}/payment/initialize`, {
      amount,
      currency,
      email: paymentDetails.email,
      first_name: paymentDetails.firstName,
      last_name: paymentDetails.lastName,
      tx_ref: paymentDetails.reference,
      callback_url: paymentDetails.callbackUrl,
      return_url: paymentDetails.returnUrl
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });
    
    return {
      success: true,
      transactionId: response.data.data.reference,
      paymentUrl: response.data.data.checkout_url,
      status: 'pending'
    };
  }
  
  async refundPayment(transactionId, amount) {
    const response = await axios.post(`${this.baseUrl}/payment/refund`, {
      transactionId,
      amount
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });
    
    return response.data;
  }
  
  async verifyWebhook(payload, signature) {
    // Chapa webhook verification
    const expectedSignature = crypto
      .createHmac('sha256', this.apiKey)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return signature === expectedSignature;
  }
}

// Payment Context
class PaymentContext {
  constructor(strategy) {
    this.strategy = strategy;
  }
  
  setStrategy(strategy) {
    this.strategy = strategy;
  }
  
  async processPayment(amount, currency, paymentDetails) {
    return this.strategy.processPayment(amount, currency, paymentDetails);
  }
  
  async refundPayment(transactionId, amount) {
    return this.strategy.refundPayment(transactionId, amount);
  }
  
  async verifyWebhook(payload, signature) {
    return this.strategy.verifyWebhook(payload, signature);
  }
}

module.exports = {
  TelebirrStrategy,
  ChapaStrategy,
  PaymentContext
};