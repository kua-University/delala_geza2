const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Rate Limiting (ASR BK-06)
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: { error: 'Too many requests, please try again later.' },
  keyGenerator: (req) => req.ip
});
app.use('/api', globalLimiter);

// Routes
app.use('/api/auth', require('./api/routes/v1/authRoutes'));
app.use('/api/properties', require('./api/routes/v1/propertyRoutes'));
app.use('/api/bookings', require('./api/routes/v1/bookingRoutes'));
app.use('/api/payments', require('./api/routes/v1/paymentRoutes'));
app.use('/api/search', require('./api/routes/v1/searchRoutes'));
app.use('/api/users', require('./api/routes/v1/userRoutes'));
app.use('/api/admin', require('./api/routes/v1/adminRoutes'));

// WebSocket for real-time notifications (ASR FR-05)
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-room', (userId) => {
    socket.join(`user-${userId}`);
  });
  
  socket.on('property-view', (propertyId) => {
    socket.broadcast.emit(`property-${propertyId}-viewer-count`, {
      viewers: io.sockets.adapter.rooms.get(`property-${propertyId}`)?.size || 0
    });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Error handling middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app, io };