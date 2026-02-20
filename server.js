require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./server/app');
const socketUtils = require('./server/utils/socket');
const corsOptions = require('./server/config/cors');
const logger = require('./server/config/logger');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: corsOptions.origin,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const socketAuth = require('./server/middleware/socketAuth');

// Initialize socket util
socketUtils.init(io);

// Apply Auth Middleware
io.use(socketAuth);

io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});