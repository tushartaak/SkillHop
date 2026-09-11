import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/token.js';
import { Session } from '../models/index.js';
import { PresenceService } from '../services/presence.service.js';
import { logger } from '../utils/logger.js';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

export function setupSocketIO(io: SocketIOServer) {
  // Authentication middleware for Socket.IO
  io.use((socket: AuthenticatedSocket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '') ||
      (socket.handshake.headers?.cookie &&
        socket.handshake.headers.cookie
          .split(';')
          .find((c) => c.trim().startsWith('skillhop_token='))
          ?.split('=')[1]);

    if (!token) {
      return next(new Error('Authentication error: Missing token'));
    }

    try {
      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      socket.userEmail = payload.email;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid or expired token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    logger.info(`User connected to socket: ${userId} (${socket.id})`);

    // Join personal notification channel
    socket.join(`user:${userId}`);

    // Join WebRTC session room
    socket.on('session:join', async ({ sessionId }: { sessionId: string }) => {
      try {
        const session = await Session.findById(sessionId).populate('booking');

        if (!session) {
          socket.emit('session:error', { message: 'Session does not exist' });
          return;
        }

        const booking: any = session.booking;
        const learnerIdStr = booking.learnerId.toString();
        const teacherIdStr = booking.teacherId.toString();

        if (learnerIdStr !== userId && teacherIdStr !== userId) {
          socket.emit('session:error', { message: 'Access denied: not a session participant' });
          return;
        }

        const room = `session:${sessionId}`;
        socket.join(room);

        // Initialize presence in service
        PresenceService.initSession(sessionId, teacherIdStr, learnerIdStr);

        // Notify other participant
        socket.to(room).emit('session:participant-joined', {
          userId,
          socketId: socket.id,
          role: userId === teacherIdStr ? 'TEACHER' : 'LEARNER',
        });

        logger.info(`User ${userId} joined room ${room}`);
      } catch (err) {
        logger.error('Error joining session socket', err);
        socket.emit('session:error', { message: 'Failed to join session room' });
      }
    });

    // WebRTC Signaling: Offer
    socket.on('webrtc:offer', ({ sessionId, sdp }: { sessionId: string; sdp: any }) => {
      socket.to(`session:${sessionId}`).emit('webrtc:offer', { sdp, senderSocketId: socket.id });
    });

    // WebRTC Signaling: Answer
    socket.on('webrtc:answer', ({ sessionId, sdp }: { sessionId: string; sdp: any }) => {
      socket.to(`session:${sessionId}`).emit('webrtc:answer', { sdp, senderSocketId: socket.id });
    });

    // WebRTC Signaling: ICE Candidate
    socket.on('webrtc:ice-candidate', ({ sessionId, candidate }: { sessionId: string; candidate: any }) => {
      socket.to(`session:${sessionId}`).emit('webrtc:ice-candidate', { candidate, senderSocketId: socket.id });
    });

    // Anti-Abuse Heartbeat
    socket.on('session:heartbeat', ({ sessionId }: { sessionId: string }) => {
      PresenceService.recordHeartbeat(sessionId, userId, socket.id);
      PresenceService.logHeartbeatToDb(sessionId, userId, socket.id);

      const verifiedMinutes = PresenceService.getVerifiedDurationMinutes(sessionId);
      io.to(`session:${sessionId}`).emit('session:verified-time', {
        sessionId,
        verifiedMinutes,
      });
    });

    // Leave session
    socket.on('session:leave', ({ sessionId }: { sessionId: string }) => {
      const room = `session:${sessionId}`;
      socket.leave(room);
      socket.to(room).emit('session:participant-left', { userId, socketId: socket.id });
      logger.info(`User ${userId} left room ${room}`);
    });

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${userId} (${socket.id})`);
    });
  });
}
