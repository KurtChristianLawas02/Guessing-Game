import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import http from 'http';
import { Server as SocketServer } from 'socket.io';

// Import routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { authenticate, checkAccountStatus } from './middleware/auth.js';

// Import socket handlers
import { setupGameSockets } from './sockets/gameSocket.js';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
// In development, reflect the browser origin so both http://localhost:5173 and http://127.0.0.1:5173 work.
const corsOrigin = isProd
  ? (process.env.FRONTEND_URL || 'http://localhost:5173')
  : true;

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// Store io instance for use in routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', authenticate, checkAccountStatus, userRoutes);
app.use('/api/wallet', authenticate, checkAccountStatus, walletRoutes);
app.use('/api/games', authenticate, checkAccountStatus, gameRoutes);
app.use('/api/admin', authenticate, adminRoutes);

// Socket.io setup
setupGameSockets(io);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.SERVER_PORT || 5000;

server.listen(PORT, () => {
  console.log(`Gaming Platform Backend running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
