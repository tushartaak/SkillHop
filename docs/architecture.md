# SkillHop: System Architecture

SkillHop is architected as a modular, full-stack monorepo featuring an immutable credit ledger, real-time Socket.IO signaling, and direct peer-to-peer WebRTC audio/video communications.

## High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Layer (PWA)"]
        Browser["Next.js Responsive Web App\n(PWA + React Hook Form + Tailwind CSS)"]
        WebRTCClient["WebRTC Media Engine\n(Camera + Mic + STUN/TURN)"]
    end

    subgraph Backend["Application Server Layer (Node.js + Express)"]
        API["REST API Layer\n(Auth, Users, Skills, Bookings, Wallet)"]
        SocketIO["Socket.IO Real-Time Engine\n(WebRTC Signaling + 10s Heartbeat)"]
        Presence["Presence & Duration Verifier\n(Dual-Party Active Slices Engine)"]
        CreditEngine["CreditCalculation & Ledger Service\n(Atomic Escrow & Idempotent Settlement)"]
    end

    subgraph Storage["Data & Persistence Layer"]
        Postgres[("PostgreSQL 18 Database\n(Prisma ORM + Check Constraints)")]
        LedgerTable[("Immutable CreditLedger\n(Append-Only Log)")]
    end

    Browser <-->|HTTP/REST /api| API
    Browser <-->|WebSockets / Socket.IO| SocketIO
    WebRTCClient <-->|P2P Media Stream| WebRTCClient
    SocketIO --> Presence
    Presence --> CreditEngine
    API --> CreditEngine
    CreditEngine --> Postgres
    CreditEngine --> LedgerTable
```

## Architectural Layers

1. **Client Presentation (Frontend)**:
   - Next.js 14 App Router, React 18, Tailwind CSS, Lucide icons.
   - PWA configured with service worker caching and manifest for desktop/mobile installability.
   - Decoupled state: React Context (`AuthProvider`) + custom reactive hooks (`useWebRTC`, `useHeartbeat`).
2. **Real-Time Communication (Socket.IO + WebRTC)**:
   - Socket.IO handshakes authenticated via JWT tokens.
   - Relays WebRTC SDP offers, answers, and ICE candidates strictly between the two authorized session participants.
   - The media stream is 100% peer-to-peer; video/audio never touches the server, guaranteeing privacy and minimal server overhead.
3. **Presence & Anti-Abuse Engine**:
   - Both clients send heartbeats every 10 seconds.
   - Active duration is credited only when **both** peers are concurrently connected within a 25-second tolerance window.
   - Browser client timers are strictly informative; reward duration is calculated server-side.
4. **Relational Data & Immutable Ledger**:
   - PostgreSQL with Prisma ORM.
   - Physical database-level check constraints prevent negative balances (`availableBalance >= 0`), self-booking (`learnerId != teacherId`), and illegal ratings.
   - All balance adjustments write an append-only, immutable transaction log record.
