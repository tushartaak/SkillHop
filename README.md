# SKILLHOP: A Peer-to-Peer Time-Banked Skill Exchange Platform

> **B.Tech Computer Science & Engineering Minor Project**  
> Built with Next.js (PWA), Express.js, TypeScript, MongoDB (Mongoose), WebRTC, and Socket.IO.

---

## 1. Project Overview

SkillHop is a full-stack, responsive Progressive Web Application (PWA) that facilitates peer-to-peer skill exchange powered by a **closed-loop, non-monetary credit economy**. Knowledge and time act as the community currency instead of money.

This solves the classic **"double coincidence of wants"** problem:
```
User A (Teaches React) ──▶ User B (Learns React)
         │
         ▼ (Earns Credits via verified WebRTC call)
User A (Spends Credits) ──▶ User C (Teaches Graphic Design)
```

---

## 2. Key Technical Highlights

1. **Closed-Loop Credit Economy**: Strictly non-monetary. Credits cannot be purchased with fiat currency; they can only be earned by mentoring peers.
2. **Append-Only Immutable Ledger**: Every credit movement (`SYSTEM_GRANT`, `ESCROW_LOCK`, `SESSION_SETTLEMENT`, `ESCROW_REFUND`, `ADMIN_ADJUSTMENT`) creates an immutable transaction with balance before/after references.
3. **Atomic Escrow Mechanism**: When a session is booked, required credits are atomically locked in escrow using multi-document MongoDB ACID transactions with Mongoose sessions. If the session fails or is cancelled, escrow is 100% refunded.
4. **Anti-Abuse WebRTC Heartbeat Engine**: Dual-party Socket.IO heartbeats evaluate presence every 10 seconds. Session duration is calculated server-side; calls under 5 verified minutes award 0 credits.
5. **Robust Schema & Integrity Validation**: Strict Mongoose schema validations, compound unique indexes, and negative balance protection (`availableBalance >= 0`, `escrowBalance >= 0`).
6. **Progressive Web Application (PWA)**: Offline fallback caching, Web App Manifest, mobile-responsive layout with native app feel.

---

## 3. Technology Stack

- **Architecture**: MERN (MongoDB + Express.js + React/Next.js + Node.js) enhanced with Socket.IO and WebRTC.
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, React Hook Form, Zod.
- **Backend**: Node.js, Express.js, TypeScript, Socket.IO, Mongoose ODM.
- **Real-Time**: WebRTC 1-to-1 P2P video/audio with Socket.IO signaling layer and STUN/TURN support.
- **Database**: MongoDB 7.0+ (Replica Set enabled for multi-document ACID transactions), Mongoose schemas with compound indexes.
- **Testing**: Jest, Supertest, ts-jest (19 integration and unit tests passing).
- **DevOps**: Docker, Docker Compose (MongoDB `mongo:7.0` replica set).

---

## 4. Demo Accounts & Credentials

All demo accounts share the password: `password123`

| Name | Email | Role / Expertise | Starter Credits |
|---|---|---|---|
| **Viva Demo Learner** | `learner@skillhop.local` | Learner (Ready for Viva Demo) | **5 Credits** |
| **Aarav Sharma** | `aarav@skillhop.local` | Mentor: React.js, TypeScript, UI/UX | 14 Credits |
| **Meera Patel** | `meera@skillhop.local` | Mentor: Figma, Product Design | 11 Credits |
| **Rahul Verma** | `rahul@skillhop.local` | Mentor: Python, Data Science, AI | 17 Credits |
| **Ananya Iyer** | `ananya@skillhop.local` | Mentor: Public Speaking, Business English | 8 Credits |
| **Platform Administrator** | `admin@skillhop.local` | System Administrator | 100 Credits |

---

## 5. Live Viva / Project Evaluation Demo Script

To demonstrate the exact end-to-end flow during academic viva:

1. **Sign in as Learner**: Go to `/login`, click the **"Fresh Learner"** autofill button, and log in.
2. **Verify Starter Credits**: Notice the **5 Available Credits** granted automatically upon registration via an immutable `SYSTEM_GRANT` ledger transaction.
3. **Discover Mentor**: Navigate to `/discover`. Filter or search for `"React.js"`. Open **Aarav Sharma's** profile card.
4. **Book a Session**:
   - Click **"Book Session"**.
   - Select an available date and time slot.
   - Choose a **30-minute duration** (calculates **2 Credits** required).
   - Click **"Confirm & Escrow Credits"**.
   - Notice: Available credits decrease from 5 to 3; Escrowed credits increase from 0 to 2.
5. **Join WebRTC Room**:
   - Navigate to `/sessions` and click **"Join Room"** (or open `/session/[sessionId]`).
   - Allow camera and microphone permissions.
   - Observe the live video stream, audio/video toggles, and the server-synced verified duration clock.
6. **Settle Session**:
   - Click **"End Session"**.
   - Click **"Simulate 30m Verified Completion & Settle 2 Credits"** (or conduct a live verified call).
   - Notice: Escrow settles idempotently! Aarav receives 2 credits, learner escrow clears to 0.
7. **Submit Peer Review**:
   - Give 5 stars and enter constructive feedback.
   - Submit review and watch the mentor's reputation score update.
8. **Inspect Immutable Ledger**:
   - Navigate to `/wallet`.
   - View the complete append-only audit trail with transaction reference IDs, `balanceBefore`, and `balanceAfter`.

---

## 6. Local Setup & Installation

### Prerequisites
- Node.js >= 18.0.0
- MongoDB >= 7.0 (or automatic embedded fallback managed by backend)

### Quick Start

1. **Configure Environment Variables**:
   ```bash
   # Create backend environment file (Required)
   cp backend/.env.example backend/.env

   # Create frontend environment file (Optional: defaults to http://localhost:5001)
   cp frontend/.env.example frontend/.env.local
   ```

2. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Setup Database & Seed Demo Accounts**:
   ```bash
   # In backend/
   npm run seed
   ```

4. **Install Frontend Dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

5. **Run Development Servers**:
   - Start Backend (Port 5001):
     ```bash
     cd backend && npm run dev
     ```
   - Start Frontend (Port 3000):
     ```bash
     cd frontend && npm run dev
     ```
   - Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Automated Testing

Run the comprehensive unit and integration test suite:

```bash
cd backend
npm test
```

All 12 critical business logic tests will execute:
- Boundary duration credit calculations (0m, 4m, 5m, 14m, 15m, 30m, 45m, 60m).
- Automatic 5 starter credits grant.
- Self-booking prevention.
- Slot collision rejection.
- Atomic escrow locking.
- Idempotent settlement (prevents duplicate credit awards).
- Review verification.

---

## 8. Docker Deployment

Deploy the entire stack with Docker Compose:

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5001`
- MongoDB: `localhost:27017`

---

## 9. Academic Project Documentation Directory

Detailed technical design documents and diagrams are available inside `/docs`:
- [`architecture.md`](./docs/architecture.md): System architecture and data flow diagrams.
- [`database.md`](./docs/database.md): MongoDB collections, schema models, and transaction isolation.
- [`credit-system.md`](./docs/credit-system.md): Escrow state machine and reward formula.
- [`webrtc.md`](./docs/webrtc.md): Signaling protocols and heartbeat duration verification.
- [`testing.md`](./docs/testing.md): Automated test coverage report.
- [`deployment.md`](./docs/deployment.md): Multi-environment deployment guide.
- [`postman/SkillHop.postman_collection.json`](./docs/postman/SkillHop.postman_collection.json): Ready-to-import Postman API collection.

---

## 10. Team Git & Collaboration Workflow

### 1. Clone the repository
```bash
git clone https://github.com/tushartaak/SkillHop.git
cd SkillHop
```

### 2. Environment Configuration
Create the local environment files from the provided templates:
```bash
# Backend environment (required)
cp backend/.env.example backend/.env

# Frontend environment (optional: defaults to http://localhost:5001)
cp frontend/.env.example frontend/.env.local
```
*(If working directly inside `backend/`, you can also run `cp .env.example .env`).*

### 3. Install Dependencies
```bash
# In backend/
cd backend && npm install

# In frontend/
cd ../frontend && npm install
```

### 4. Run Locally
```bash
# Start backend (Port 5001)
cd backend && npm run dev

# Start frontend (Port 3000)
cd frontend && npm run dev
```

### 5. Team Git Branching Policy
To collaborate safely without conflicting with `main`:
1. Create and switch to a dedicated feature/fix branch:
   ```bash
   git checkout -b feature/<feature-name>
   # or
   git checkout -b fix/<issue-name>
   ```
2. Commit your changes:
   ```bash
   git add .
   git commit -m "feat: detailed description of changes"
   ```
3. Push your branch to GitHub:
   ```bash
   git push -u origin <branch-name>
   ```
4. Open a **Pull Request (PR)** on GitHub into `main` for team review.
   *(Do NOT push directly to `main` for regular feature development).*

