# SkillHop: WebRTC & Anti-Abuse Heartbeat System

## Peer-to-Peer Signaling Flow

```mermaid
sequenceDiagram
    autonumber
    participant L as Learner Client
    participant S as Express + Socket.IO Server
    participant T as Teacher Client

    Note over L,T: Authenticated JWT Handshake
    L->>S: session:join { sessionId }
    T->>S: session:join { sessionId }
    S->>L: session:participant-joined
    
    Note over L,T: WebRTC Negotiation
    L->>S: webrtc:offer { sdp }
    S->>T: webrtc:offer { sdp }
    T->>S: webrtc:answer { sdp }
    S->>L: webrtc:answer { sdp }
    L->>S: webrtc:ice-candidate
    S->>T: webrtc:ice-candidate

    Note over L,T: Direct P2P Audio/Video Established
    
    loop Every 10 Seconds
        L->>S: session:heartbeat
        T->>S: session:heartbeat
        S->>S: Evaluate Concurrent Active Time Slice
        S->>L: session:verified-time { verifiedMinutes }
        S->>T: session:verified-time { verifiedMinutes }
    end
```

## Anti-Abuse Heartbeat Engine

- **Independent Server Evaluation**: The server never trusts client-reported timers.
- **Concurrent Presence Requirement**: Slices of active time are only accumulated when *both* the teacher and learner sockets have emitted a valid heartbeat within the preceding 25 seconds.
- **Interruption Tolerance**: Brief network jitter or packet loss (up to 25 seconds) does not discard the session, but prolonged disconnection pauses the verified counter.
