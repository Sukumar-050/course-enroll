import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import env from '../config/env.js';
import logger from '../config/logger.js';

let ioInstance;

export function initializeSocket(server) {
  ioInstance = new Server(server, {
    cors: {
      origin: env.FRONTEND_URL,
      credentials: true
    }
  });

  ioInstance.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication token missing'));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
      socket.user = {
        id: decoded.sub,
        role: decoded.role
      };
      return next();
    } catch (error) {
      return next(new Error('Invalid socket token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    socket.join(`role:${socket.user.role}`);
    logger.info(`Socket connected for user ${socket.user.id}`);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected for user ${socket.user.id}`);
    });
  });

  return ioInstance;
}

export function getSocket() {
  if (!ioInstance) {
    throw new Error('Socket.io has not been initialized');
  }

  return ioInstance;
}

