'use client';

import { useState, useEffect } from 'react';
import { getSocket } from '../lib/socket';

export function useHeartbeat(sessionId: string, active: boolean) {
  const [verifiedMinutes, setVerifiedMinutes] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!active || !sessionId) return;

    const socket = getSocket();
    if (!socket.connected) socket.connect();

    // Send heartbeat every 10 seconds
    const sendHeartbeat = () => {
      socket.emit('session:heartbeat', {
        sessionId,
        clientTimestamp: Date.now(),
      });
    };

    // Immediate initial beat
    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 10_000);

    // Increment client session timer every second
    const timerInterval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    // Listen to authoritative server verified duration
    socket.on('session:verified-time', (data: { sessionId: string; verifiedMinutes: number }) => {
      if (data.sessionId === sessionId) {
        setVerifiedMinutes(data.verifiedMinutes);
      }
    });

    return () => {
      clearInterval(interval);
      clearInterval(timerInterval);
      socket.off('session:verified-time');
    };
  }, [sessionId, active]);

  return { verifiedMinutes, elapsedSeconds };
}
