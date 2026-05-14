// Simple producer that just logs (no message queue needed for local development)
async function publishEvent(event, data) {
  console.log(`[Event] ${event}:`, data);
  return true;
}

module.exports = { publishEvent };