# SkillHop: Production Deployment Guide

This guide details how to deploy the full SkillHop project to production using the **free-tier production stack**:
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas) (Free M0 Shared Replica Set — supports multi-document ACID transactions and atomic escrow)
- **Backend API & WebSockets**: [Render](https://render.com) (Node.js Web Service — supports persistent Socket.IO connections for WebRTC signaling)
- **Frontend PWA**: [Vercel](https://vercel.com) (Next.js App Router — global edge network with automatic optimization)

---

## Architecture Overview

```text
┌─────────────────────────────────┐
│     Vercel (Frontend PWA)       │  Next.js 14 App Router
│   https://skillhop.vercel.app   │  (Static/SSR + Client Audio/Video)
└──────────────┬──────────────────┘
               │  REST API & Socket.IO Heartbeats
               ▼
┌─────────────────────────────────┐
│     Render (Backend API)        │  Express.js + TypeScript
│  https://skillhop.onrender.com  │  Socket.IO Signaling Server
└──────────────┬──────────────────┘
               │  Multi-Document ACID Transactions
               ▼
┌─────────────────────────────────┐
│    MongoDB Atlas (Replica Set)  │  M0 Free Cluster
│   mongodb+srv://.../skillhop    │  Append-Only Ledger & Accounts
└─────────────────────────────────┘
```

---

## Step 1: Set Up MongoDB Atlas (Database)

SkillHop requires a MongoDB Replica Set to execute multi-document ACID transactions for atomic escrow locking and settlements. MongoDB Atlas provides replica sets automatically on its free tier.

1. **Sign Up / Log In**: Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and sign in.
2. **Create a Free Cluster**:
   - Choose **M0 Free** (Shared).
   - Select your preferred cloud provider (AWS, Google Cloud, or Azure) and nearest region (e.g. `Mumbai (ap-south-1)` or `N. Virginia (us-east-1)`).
   - Cluster Name: `skillhop-cluster`.
   - Click **Create Deployment**.
3. **Set Up Database User**:
   - Go to **Security > Database Access** > **Add New Database User**.
   - Authentication Method: **Password**.
   - Username: `skillhop_admin`.
   - Password: Autogenerate or create a strong password (save this securely).
   - Database User Privileges: **Read and write to any database**.
   - Click **Add User**.
4. **Configure Network Access**:
   - Go to **Security > Network Access** > **Add IP Address**.
   - Select **Allow Access From Anywhere** (`0.0.0.0/0`) so Render and local CLI can connect.
   - Click **Confirm**.
5. **Copy the Connection String**:
   - Go to **Deployments > Database**.
   - Click **Connect** on your cluster.
   - Select **Drivers** (Node.js).
   - Copy the connection URI. It will look like:
     ```text
     mongodb+srv://skillhop_admin:<password>@skillhop-cluster.xxxxx.mongodb.net/skillhop?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your database user password, and append `/skillhop` as the database name.

---

## Step 2: Seed the Production Database (Optional / Recommended)

To pre-populate skills, categories, and initial demo accounts (`learner@skillhop.local`, `aarav@skillhop.local`, etc.) with starter credits into your cloud database:

From your local machine terminal:
```bash
cd backend
MONGODB_URI="mongodb+srv://skillhop_admin:<password>@skillhop-cluster.xxxxx.mongodb.net/skillhop?retryWrites=true&w=majority" npm run seed
```

---

## Step 3: Deploy the Backend to Render

Render hosts the persistent Node.js Express server and manages persistent Socket.IO WebSocket connections.

1. **Sign Up / Log In**: Go to [Render.com](https://render.com) and log in with your GitHub account (`tushartaak`).
2. **Create New Web Service**:
   - Click **New +** > **Web Service**.
   - Select **Build and deploy from a Git repository**.
   - Choose your repository: `tushartaak/SkillHop`.
3. **Configure Service Settings**:
   - **Name**: `skillhop-backend`
   - **Region**: Choose a region near your MongoDB Atlas cluster (e.g. `Singapore` or `Oregon`).
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. **Configure Environment Variables**:
   Click **Advanced > Environment Variables** and add:
   - `NODE_ENV`: `production`
   - `PORT`: `5001`
   - `MONGODB_URI`: `mongodb+srv://skillhop_admin:<password>@skillhop-cluster.xxxxx.mongodb.net/skillhop?retryWrites=true&w=majority`
   - `JWT_SECRET`: Generate a secure random 32+ character string.
   - `JWT_REFRESH_SECRET`: Generate another secure random 32+ character string.
   - `CLIENT_URL`: Leave empty initially, or fill in once your Vercel URL is known (e.g., `https://skillhop.vercel.app`).
   - `STUN_SERVER`: `stun:stun.l.google.com:19302`
5. **Health Check Path**:
   - Expand **Advanced** and set **Health Check Path** to: `/api/health`
6. **Deploy**:
   - Click **Create Web Service**.
   - Once deployed, copy your backend URL: e.g. `https://skillhop-backend.onrender.com`.

---

## Step 4: Deploy the Frontend to Vercel

Vercel provides native Next.js hosting, fast edge delivery, and automatic image optimization for the SkillHop Progressive Web App.

1. **Sign Up / Log In**: Go to [Vercel.com](https://vercel.com) and log in with GitHub.
2. **Add New Project**:
   - Click **Add New...** > **Project**.
   - Select the `tushartaak/SkillHop` repository.
3. **Configure Project Settings**:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click **Edit** and select `frontend`.
   - **Build & Output Settings**: Leave defaults (`next build`).
4. **Configure Environment Variables**:
   Add the following environment variables (pointing to your Render backend URL):
   - `NEXT_PUBLIC_API_URL`: `https://skillhop-backend.onrender.com/api`
   - `NEXT_PUBLIC_SOCKET_URL`: `https://skillhop-backend.onrender.com`
   - `NEXT_PUBLIC_STUN_SERVER`: `stun:stun.l.google.com:19302`
5. **Deploy**:
   - Click **Deploy**.
   - Vercel will build and deploy the Next.js frontend in ~60 seconds.
   - You will get your public URL: e.g., `https://skillhop-omega.vercel.app` (or custom domain).

---

## Step 5: Final Cross-Link (Client URL on Render)

Once you have your Vercel frontend URL:
1. Open your **Render dashboard** > `skillhop-backend` service.
2. Go to **Environment**.
3. Set `CLIENT_URL` to your Vercel URL (e.g., `https://skillhop-omega.vercel.app`).
4. Render will automatically redeploy with the updated CORS client reference.

---

## Verification & Sanity Checklist

- [ ] **Health Endpoint**: Visit `https://<backend-url>.onrender.com/api/health` (should return `{"status":"healthy"}`).
- [ ] **Public Homepage**: Open the Vercel URL in an incognito window: title banner *“A Decentralized Skill-Sharing Platform Using React, Express, and MongoDB”* appears at the top.
- [ ] **Authentication**: Log in with demo credentials (`learner@skillhop.local` / `password123`) or register a new user: confirms starter credit grant (`5 Credits`).
- [ ] **Discover & Escrow**: Request a 30m session with Aarav Sharma: confirms atomic escrow deduction (5 -> 3 Available, 0 -> 2 Escrow).
- [ ] **WebRTC & Heartbeat**: Join the video room: verify camera/mic connection and live presence heartbeat.
- [ ] **Ledger Integrity**: Navigate to `/wallet`: confirm all transactions are logged with before/after balances in the audit trail.
