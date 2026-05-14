const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redisClient = require('../config/redis');

// IP-based rate limiting (ASR BK-06)
const ipRateLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: { error: 'Too many requests from this IP' },
  keyGenerator: (req) => req.ip
});

// Login-specific rate limiting
const loginRateLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  }),
  windowMs: 60 * 1000,
  max: 5, // 5 attempts per minute
  message: { error: 'Too many login attempts' },
  keyGenerator: (req) => `login:${req.body.email || req.ip}`
});

// Search rate limiting
const searchRateLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  }),
  windowMs: 60 * 1000,
  max: 30, // 30 searches per minute
  message: { error: 'Too many search requests' },
  keyGenerator: (req) => req.user?.userId || req.ip
});

// Booking rate limiting
const bookingRateLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.sendCommand(args),
  }),
  windowMs: 60 * 1000,
  max: 10, // 10 booking attempts per minute
  message: { error: 'Too many booking attempts' },
  keyGenerator: (req) => req.user?.userId
});

module.exports = {
  ipRateLimiter,
  loginRateLimiter,
  searchRateLimiter,
  bookingRateLimiter
};