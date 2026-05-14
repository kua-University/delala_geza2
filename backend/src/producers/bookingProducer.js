// Simple booking producer
async function publishBookingEvent(event, data) {
  console.log(`[Booking Event] ${event}:`, data);
  return true;
}

module.exports = { publishBookingEvent };