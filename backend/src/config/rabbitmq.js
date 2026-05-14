// RabbitMQ config (placeholder for local development)
async function publishEvent(event, data) {
  console.log(`[RabbitMQ] Event published: ${event}`, JSON.stringify(data).substring(0, 200));
  return true;
}

async function consumeEvent(event, callback) {
  console.log(`[RabbitMQ] Listening for event: ${event}`);
  // Don't actually consume, just log
}

module.exports = { publishEvent, consumeEvent };