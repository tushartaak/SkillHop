import { SessionHeartbeat } from '../models/index.js';

interface HeartbeatRecord {
  userId: string;
  timestamp: number;
}

interface ActiveSessionState {
  teacherId: string;
  learnerId: string;
  teacherLastSeen?: number;
  learnerLastSeen?: number;
  // Slices of verified concurrent active time (in ms)
  concurrentActiveMs: number;
  lastSliceEvaluation?: number;
}

export class PresenceService {
  // In-memory active presence cache for sub-second heartbeat processing
  private static sessions = new Map<string, ActiveSessionState>();

  /**
   * Initializes session tracking when session starts or participants join.
   */
  public static initSession(sessionId: string, teacherId: string, learnerId: string) {
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, {
        teacherId,
        learnerId,
        concurrentActiveMs: 0,
      });
    }
  }

  /**
   * Records a heartbeat sent from a client socket (sent every 10 seconds).
   */
  public static recordHeartbeat(sessionId: string, userId: string, socketId: string) {
    const now = Date.now();
    let state = this.sessions.get(sessionId);

    if (!state) {
      return;
    }

    if (userId === state.teacherId) {
      state.teacherLastSeen = now;
    } else if (userId === state.learnerId) {
      state.learnerLastSeen = now;
    }

    // Evaluate concurrent active slice
    // Both parties must have emitted a heartbeat within the last 25 seconds
    const toleranceMs = 25_000;
    const isTeacherActive = !!state.teacherLastSeen && now - state.teacherLastSeen <= toleranceMs;
    const isLearnerActive = !!state.learnerLastSeen && now - state.learnerLastSeen <= toleranceMs;

    if (isTeacherActive && isLearnerActive) {
      if (state.lastSliceEvaluation) {
        const delta = now - state.lastSliceEvaluation;
        // Cap single slice delta at 15 seconds to prevent jumps
        if (delta > 0 && delta <= 15_000) {
          state.concurrentActiveMs += delta;
        }
      }
      state.lastSliceEvaluation = now;
    } else {
      // One or both disconnected
      state.lastSliceEvaluation = undefined;
    }
  }

  /**
   * Calculates total verified duration in minutes for a session.
   */
  public static getVerifiedDurationMinutes(sessionId: string): number {
    const state = this.sessions.get(sessionId);
    if (!state) return 0;

    const totalSeconds = Math.floor(state.concurrentActiveMs / 1000);
    return Math.floor(totalSeconds / 60);
  }

  /**
   * Cleans up in-memory presence tracking upon session termination.
   */
  public static cleanupSession(sessionId: string) {
    this.sessions.delete(sessionId);
  }

  /**
   * Persists heartbeat record to MongoDB for auditability.
   */
  public static async logHeartbeatToDb(sessionId: string, userId: string, socketId: string) {
    try {
      await SessionHeartbeat.create({
        sessionId,
        userId,
        socketId,
      });
    } catch {
      // Fire-and-forget log, never crash socket heartbeat on DB logging
    }
  }
}
