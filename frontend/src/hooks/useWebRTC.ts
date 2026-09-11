'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getSocket } from '../lib/socket';

interface WebRTCConfig {
  sessionId: string;
  isInitiator?: boolean;
}

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function useWebRTC({ sessionId, isInitiator }: WebRTCConfig) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<string>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef(getSocket());
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);

  // Initialize peer connection
  const createPeerConnection = useCallback(() => {
    if (pcRef.current) return pcRef.current;

    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('webrtc:ice-candidate', {
          sessionId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);
    };

    pcRef.current = pc;
    return pc;
  }, [sessionId]);

  // Request user media
  const startMedia = useCallback(async () => {
    try {
      setError(null);
      setConnectionState('requesting_media');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });

      setLocalStream(stream);

      const pc = createPeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      setConnectionState('media_ready');
      return stream;
    } catch (err: any) {
      const msg =
        err.name === 'NotAllowedError'
          ? 'Camera or microphone permission was denied. Please allow access in browser settings.'
          : err.message || 'Failed to access camera and microphone';
      setError(msg);
      setConnectionState('error');
      return null;
    }
  }, [createPeerConnection]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, [localStream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  }, [localStream]);

  // Toggle screen share
  const toggleScreenShare = useCallback(async () => {
    if (!pcRef.current || !localStream) return;

    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        screenTrackRef.current = screenTrack;

        const senders = pcRef.current.getSenders();
        const videoSender = senders.find((s) => s.track?.kind === 'video');
        if (videoSender) {
          await videoSender.replaceTrack(screenTrack);
        }

        screenTrack.onended = () => {
          if (videoSender && localStream.getVideoTracks()[0]) {
            videoSender.replaceTrack(localStream.getVideoTracks()[0]);
          }
          setIsScreenSharing(false);
        };

        setIsScreenSharing(true);
      } catch (err) {
        console.error('Failed to share screen', err);
      }
    } else {
      if (screenTrackRef.current) {
        screenTrackRef.current.stop();
      }
      const senders = pcRef.current.getSenders();
      const videoSender = senders.find((s) => s.track?.kind === 'video');
      if (videoSender && localStream.getVideoTracks()[0]) {
        await videoSender.replaceTrack(localStream.getVideoTracks()[0]);
      }
      setIsScreenSharing(false);
    }
  }, [isScreenSharing, localStream]);

  // Socket signaling setup
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket.connected) socket.connect();

    socket.emit('session:join', { sessionId });

    socket.on('session:participant-joined', async () => {
      // Create Offer if peer just joined
      if (pcRef.current && localStream) {
        try {
          const offer = await pcRef.current.createOffer();
          await pcRef.current.setLocalDescription(offer);
          socket.emit('webrtc:offer', { sessionId, sdp: offer });
        } catch (err) {
          console.error('Error creating WebRTC offer', err);
        }
      }
    });

    socket.on('webrtc:offer', async ({ sdp }) => {
      if (!pcRef.current) createPeerConnection();
      const pc = pcRef.current!;

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', { sessionId, sdp: answer });
      } catch (err) {
        console.error('Error answering WebRTC offer', err);
      }
    });

    socket.on('webrtc:answer', async ({ sdp }) => {
      if (pcRef.current) {
        try {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
        } catch (err) {
          console.error('Error setting remote description from answer', err);
        }
      }
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      if (pcRef.current && candidate) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error('Error adding ICE candidate', err);
        }
      }
    });

    socket.on('session:participant-left', () => {
      setRemoteStream(null);
      setConnectionState('peer_disconnected');
    });

    return () => {
      socket.off('session:participant-joined');
      socket.off('webrtc:offer');
      socket.off('webrtc:answer');
      socket.off('webrtc:ice-candidate');
      socket.off('session:participant-left');

      if (localStream) {
        localStream.getTracks().forEach((t) => t.stop());
      }
      if (pcRef.current) {
        pcRef.current.close();
      }
      socket.emit('session:leave', { sessionId });
    };
  }, [sessionId, createPeerConnection, localStream]);

  return {
    localStream,
    remoteStream,
    connectionState,
    isMuted,
    isVideoOff,
    isScreenSharing,
    error,
    startMedia,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  };
}
