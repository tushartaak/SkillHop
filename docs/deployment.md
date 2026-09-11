# SkillHop: Deployment Guide

SkillHop is architected for zero-friction containerized deployment via Docker Compose or cloud hosting platforms.

## Local Docker Deployment

Run the complete multi-service stack with a single command:

```bash
docker-compose up --build
```

Services initialized:
- `skillhop-postgres`: PostgreSQL 18 container with persistent volume.
- `skillhop-backend`: Node.js Express server + Socket.IO on port 5001.
- `skillhop-frontend`: Next.js production server on port 3000.

## Cloud Deployment Matrix

1. **Database**: [Neon](https://neon.tech) or [Supabase](https://supabase.com) (PostgreSQL).
2. **Backend**: [Render](https://render.com) or [Railway](https://railway.app) (Node.js web service).
3. **Frontend**: [Vercel](https://vercel.com) (Next.js App Router).
