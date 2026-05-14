const redisClient = require('../config/redis');

// Idempotent Consumer Pattern (ASR BK-05)
const idempotencyMiddleware = async (req, res, next) => {
  const idempotencyKey = req.headers['idempotency-key'];
  
  if (!idempotencyKey) {
    return next();
  }
  
  const key = `idempotent:${req.method}:${req.path}:${idempotencyKey}`;
  
  try {
    // Check if request already processed
    const cachedResponse = await redisClient.get(key);
    
    if (cachedResponse) {
      const response = JSON.parse(cachedResponse);
      return res.status(response.statusCode).json(response.data);
    }
    
    // Store original send function
    const originalSend = res.json;
    
    // Override send to cache response
    res.json = function(data) {
      const responseToCache = {
        statusCode: res.statusCode,
        data: data
      };
      
      // Cache for 24 hours
      redisClient.setex(key, 86400, JSON.stringify(responseToCache));
      
      originalSend.call(this, data);
    };
    
    next();
  } catch (error) {
    console.error('Idempotency middleware error:', error);
    next();
  }
};

module.exports = idempotencyMiddleware;