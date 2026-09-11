import request from 'supertest';
import { app } from '../src/app.js';
import { CreditAccount, Booking, CreditLedger } from '../src/models/index.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';

describe('SkillHop API Integration & Business Logic Tests', () => {
  let aaravToken: string;
  let aaravId: string;
  let meeraToken: string;
  let meeraId: string;
  let reactSkillId: string;

  beforeAll(async () => {
    await connectDatabase();

    // Ensure seed data is fresh or login with seeded accounts
    const aaravRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@skillhop.local', password: 'password123' });
    aaravToken = aaravRes.body.data.token;
    aaravId = aaravRes.body.data.user.id;

    const meeraRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'meera@skillhop.local', password: 'password123' });
    meeraToken = meeraRes.body.data.token;
    meeraId = meeraRes.body.data.user.id;

    // Ensure Meera has sufficient test credits for booking & escrow tests
    await CreditAccount.updateOne(
      { userId: meeraId },
      { availableBalance: 20, escrowBalance: 0 }
    );

    // Clean up test bookings to guarantee pristine slot availability
    await Booking.deleteMany({
      $or: [
        { learnerId: meeraId, teacherId: aaravId },
        { notes: 'Integration test session' }
      ]
    });

    const skillsRes = await request(app).get('/api/skills?search=React.js');
    reactSkillId = skillsRes.body.data[0].id;
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('Authentication & Initial Starter Credits Grant', () => {
    it('registers a new user and automatically grants 5 starter credits via ledger', async () => {
      const testEmail = `student_${Date.now()}_${Math.random()}@skillhop.local`;
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: testEmail,
          password: 'password123',
          fullName: 'Test Candidate',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.availableCredits).toBe(5);

      // Verify immutable ledger entry
      const ledgerEntry = await CreditLedger.findOne({
        userId: res.body.data.user.id,
        type: 'SYSTEM_GRANT',
      });
      expect(ledgerEntry).not.toBeNull();
      expect(ledgerEntry?.amount).toBe(5);
      expect(ledgerEntry?.balanceAfter).toBe(5);
    });

    it('rejects duplicate registration with same email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'aarav@skillhop.local',
          password: 'password123',
          fullName: 'Aarav Sharma Duplicate',
        });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('EMAIL_EXISTS');
    });
  });

  describe('Booking & Escrow Mechanics', () => {
    it('prevents self-booking (learner cannot book themselves)', async () => {
      const uniqueOffset = Math.floor(Math.random() * 50000000) + 10000000;
      const futureTime = new Date(Date.now() + uniqueOffset).toISOString();
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${aaravToken}`)
        .send({
          teacherId: aaravId, // self!
          skillId: reactSkillId,
          scheduledStartTime: futureTime,
          durationMinutes: 30,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('SELF_BOOKING_PROHIBITED');
    });

    it('creates booking and locks credits in escrow atomically', async () => {
      const uniqueOffset = Math.floor(Math.random() * 50000000) + 20000000;
      const futureTime = new Date(Date.now() + uniqueOffset).toISOString();

      // Check meera balance before
      const walletBefore = await request(app)
        .get('/api/wallet')
        .set('Authorization', `Bearer ${meeraToken}`);
      const initialAvailable = walletBefore.body.data.availableBalance;
      const initialEscrow = walletBefore.body.data.escrowBalance;

      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${meeraToken}`)
        .send({
          teacherId: aaravId,
          skillId: reactSkillId,
          scheduledStartTime: futureTime,
          durationMinutes: 30, // requires 2 credits
          notes: 'Integration test session',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      const booking = res.body.data;
      expect(booking.requiredCredits).toBe(2);

      // Check meera balance after: 2 credits moved from available to escrow
      const walletAfter = await request(app)
        .get('/api/wallet')
        .set('Authorization', `Bearer ${meeraToken}`);
      expect(walletAfter.body.data.availableBalance).toBe(initialAvailable - 2);
      expect(walletAfter.body.data.escrowBalance).toBe(initialEscrow + 2);

      // Slot collision prevention: trying to book the exact same slot must be rejected
      const collisionRes = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${meeraToken}`)
        .send({
          teacherId: aaravId,
          skillId: reactSkillId,
          scheduledStartTime: futureTime,
          durationMinutes: 30,
        });

      expect(collisionRes.status).toBe(409);
      expect(collisionRes.body.error.code).toBe('SLOT_ALREADY_BOOKED');
    });
  });

  describe('Session Lifecycle & Idempotent Settlement', () => {
    it('settles escrow atomically and rewards teacher according to verified duration', async () => {
      const uniqueOffset = Math.floor(Math.random() * 50000000) + 30000000;
      const futureTime = new Date(Date.now() + uniqueOffset).toISOString();

      // 1. Create a 30m booking from Meera to Aarav
      const bookingRes = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${meeraToken}`)
        .send({
          teacherId: aaravId,
          skillId: reactSkillId,
          scheduledStartTime: futureTime,
          durationMinutes: 30,
        });

      const booking = bookingRes.body.data;
      const sessionId = booking.sessionId;

      // 2. Start session
      await request(app)
        .post(`/api/sessions/${sessionId}/start`)
        .set('Authorization', `Bearer ${aaravToken}`);

      // 3. Check Aarav balance before settlement
      const aaravWalletBefore = await request(app)
        .get('/api/wallet')
        .set('Authorization', `Bearer ${aaravToken}`);
      const aaravEarnedBefore = aaravWalletBefore.body.data.totalEarned;
      const aaravAvailableBefore = aaravWalletBefore.body.data.availableBalance;

      // 4. End session with 30 verified minutes
      const endRes = await request(app)
        .post(`/api/sessions/${sessionId}/end`)
        .set('Authorization', `Bearer ${aaravToken}`)
        .send({ forcedDurationMinutes: 30 });

      expect(endRes.status).toBe(200);
      expect(endRes.body.data.status).toBe('SETTLED');
      expect(endRes.body.data.teacherCreditsAwarded).toBe(2);

      // 5. Check Aarav balance after settlement: +2 credits
      const aaravWalletAfter = await request(app)
        .get('/api/wallet')
        .set('Authorization', `Bearer ${aaravToken}`);
      expect(aaravWalletAfter.body.data.availableBalance).toBe(aaravAvailableBefore + 2);
      expect(aaravWalletAfter.body.data.totalEarned).toBe(aaravEarnedBefore + 2);

      // 6. IDEMPOTENCY TEST: Calling end again must not award credits twice
      const secondEndRes = await request(app)
        .post(`/api/sessions/${sessionId}/end`)
        .set('Authorization', `Bearer ${aaravToken}`)
        .send({ forcedDurationMinutes: 30 });

      expect(secondEndRes.status).toBe(200);

      const aaravWalletFinal = await request(app)
        .get('/api/wallet')
        .set('Authorization', `Bearer ${aaravToken}`);
      expect(aaravWalletFinal.body.data.availableBalance).toBe(aaravAvailableBefore + 2);

      // 7. Submit Review for the completed session
      const reviewRes = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${meeraToken}`)
        .send({
          sessionId,
          rating: 5,
          comment: 'Excellent peer session on advanced React state!',
        });

      expect(reviewRes.status).toBe(201);
      expect(reviewRes.body.data.rating).toBe(5);

      // Duplicate review prevention
      const dupReviewRes = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${meeraToken}`)
        .send({
          sessionId,
          rating: 4,
          comment: 'Trying to review again',
        });

      expect(dupReviewRes.status).toBe(409);
      expect(dupReviewRes.body.error.code).toBe('DUPLICATE_REVIEW');
    });
  });

  describe('User Skills Lifecycle & Profile Separation (TEACH vs LEARN)', () => {
    let testUserToken: string;
    let testUserId: string;
    let webCatId: string;
    let teachingSkillId: string;
    let learningSkillId: string;

    beforeAll(async () => {
      // Register a fresh test user
      const uniqueEmail = `skills_tester_${Date.now()}@skillhop.local`;
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: uniqueEmail,
          password: 'password123',
          fullName: 'Skills Test User',
        });
      testUserToken = regRes.body.data.token;
      testUserId = regRes.body.data.user.id;

      // Get category
      const catRes = await request(app).get('/api/skills/categories');
      webCatId = catRes.body.data[0].id;
    });

    it('rejects unauthenticated GET /api/users/me with 401', async () => {
      const res = await request(app).get('/api/users/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('retrieves authenticated profile with empty skillsOffered and skillsDesired', async () => {
      const res = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(testUserId);
      expect(Array.isArray(res.body.data.skillsOffered)).toBe(true);
      expect(Array.isArray(res.body.data.skillsDesired)).toBe(true);
      expect(res.body.data.skillsOffered.length).toBe(0);
      expect(res.body.data.skillsDesired.length).toBe(0);
    });

    it('adds a TEACHING skill and verifies it appears in skillsOffered', async () => {
      const skillName = `Docker & DevOps ${Date.now()}`;
      const res = await request(app)
        .post('/api/skills/user-skills')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          skillName,
          categoryId: webCatId,
          type: 'TEACH',
          experienceLevel: 'ADVANCED',
          yearsOfExperience: 4,
          notes: 'Experienced in Docker, K8s, CI/CD',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.type).toBe('TEACH');
      expect(res.body.data.skill.name).toBe(skillName);
      teachingSkillId = res.body.data.id;

      // Verify GET /api/users/me returns it in skillsOffered only
      const profileRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.skillsOffered.length).toBe(1);
      expect(profileRes.body.data.skillsDesired.length).toBe(0);
      expect(profileRes.body.data.skillsOffered[0].id).toBe(teachingSkillId);
      expect(profileRes.body.data.skillsOffered[0].skill.name).toBe(skillName);
    });

    it('adds a LEARNING WISHLIST skill and verifies it appears in skillsDesired', async () => {
      const skillName = `Rust Programming ${Date.now()}`;
      const res = await request(app)
        .post('/api/skills/user-skills')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          skillName,
          categoryId: webCatId,
          type: 'LEARN',
          experienceLevel: 'BEGINNER',
          notes: 'Want to build systems in Rust',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.type).toBe('LEARN');
      expect(res.body.data.skill.name).toBe(skillName);
      learningSkillId = res.body.data.id;

      // Verify GET /api/users/me returns both in their respective lists
      const profileRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.skillsOffered.length).toBe(1);
      expect(profileRes.body.data.skillsDesired.length).toBe(1);
      expect(profileRes.body.data.skillsOffered[0].id).toBe(teachingSkillId);
      expect(profileRes.body.data.skillsDesired[0].id).toBe(learningSkillId);
    });

    it('rejects duplicate skill addition for the same type with 409', async () => {
      // Fetch the teaching skill name
      const profileRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);
      const teachingName = profileRes.body.data.skillsOffered[0].skill.name;

      const dupRes = await request(app)
        .post('/api/skills/user-skills')
        .set('Authorization', `Bearer ${testUserToken}`)
        .send({
          skillName: teachingName,
          categoryId: webCatId,
          type: 'TEACH',
          experienceLevel: 'EXPERT',
        });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body.success).toBe(false);
      expect(dupRes.body.error.code).toBe('SKILL_ALREADY_ADDED');
    });

    it('removes a teaching skill without affecting learning wishlist skills', async () => {
      const delRes = await request(app)
        .delete(`/api/skills/user-skills/${teachingSkillId}`)
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);

      const profileRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.skillsOffered.length).toBe(0);
      expect(profileRes.body.data.skillsDesired.length).toBe(1);
      expect(profileRes.body.data.skillsDesired[0].id).toBe(learningSkillId);
    });

    it('removes a learning wishlist skill cleanly', async () => {
      const delRes = await request(app)
        .delete(`/api/skills/user-skills/${learningSkillId}`)
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);

      const profileRes = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(profileRes.status).toBe(200);
      expect(profileRes.body.data.skillsOffered.length).toBe(0);
      expect(profileRes.body.data.skillsDesired.length).toBe(0);
    });
  });
});
