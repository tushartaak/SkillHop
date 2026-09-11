import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import {
  User,
  CreditAccount,
  CreditLedger,
  SkillCategory,
  Skill,
  UserSkill,
  Availability,
  Booking,
  Session,
  SessionParticipant,
  SessionHeartbeat,
  Review,
  Notification,
} from './models/index.js';
import {
  UserRole,
  SkillLevel,
  UserSkillType,
  BookingStatus,
  SessionStatus,
  SettlementStatus,
  LedgerTransactionType,
} from './shared/types/index.js';

async function main() {
  console.log('🌱 Starting MongoDB database seeding for SkillHop...');

  await connectDatabase();

  // 1. Clean existing data
  await Promise.all([
    Notification.deleteMany({}),
    Review.deleteMany({}),
    SessionHeartbeat.deleteMany({}),
    SessionParticipant.deleteMany({}),
    Session.deleteMany({}),
    CreditLedger.deleteMany({}),
    Booking.deleteMany({}),
    Availability.deleteMany({}),
    UserSkill.deleteMany({}),
    Skill.deleteMany({}),
    SkillCategory.deleteMany({}),
    CreditAccount.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('🧹 Cleaned existing MongoDB collections.');

  // 2. Seed Categories
  const categories = [
    { name: 'Web Development', slug: 'web-development', icon: 'Globe', description: 'Frontend, backend, fullstack frameworks and web APIs' },
    { name: 'Programming & CS', slug: 'programming-cs', icon: 'Code', description: 'Core languages, data structures, algorithms, and architecture' },
    { name: 'Data Science & AI', slug: 'data-science-ai', icon: 'Brain', description: 'Machine learning, deep learning, data analysis and statistics' },
    { name: 'Design & UI/UX', slug: 'design-ui-ux', icon: 'Palette', description: 'Product design, design systems, Figma, and visual arts' },
    { name: 'Mobile Development', slug: 'mobile-dev', icon: 'Smartphone', description: 'iOS, Android, React Native, and Flutter app engineering' },
    { name: 'Communication & Languages', slug: 'communication-languages', icon: 'MessageSquare', description: 'Spoken languages, public speaking, and business writing' },
    { name: 'DevOps & Cloud', slug: 'devops-cloud', icon: 'Server', description: 'CI/CD, Docker, Kubernetes, AWS, and infrastructure' },
  ];

  const createdCategories: Record<string, any> = {};
  for (const cat of categories) {
    createdCategories[cat.slug] = await SkillCategory.create(cat);
  }

  // 3. Seed Skills
  const skillsData = [
    { name: 'React.js', slug: 'web-development', description: 'Modern React with hooks, server components, and state management' },
    { name: 'Next.js', slug: 'web-development', description: 'Full-stack React framework with SSR, ISR, and API routes' },
    { name: 'Node.js & Express', slug: 'web-development', description: 'REST APIs, middleware architecture, and backend systems' },
    { name: 'TypeScript', slug: 'programming-cs', description: 'Type systems, generics, and enterprise JavaScript development' },
    { name: 'Data Structures & Algorithms', slug: 'programming-cs', description: 'Arrays, trees, graphs, dynamic programming, and complexity' },
    { name: 'Python', slug: 'programming-cs', description: 'Core Python, scripting, object-oriented design, and automation' },
    { name: 'Machine Learning', slug: 'data-science-ai', description: 'Scikit-learn, supervised & unsupervised learning, model evaluation' },
    { name: 'Deep Learning with PyTorch', slug: 'data-science-ai', description: 'Neural networks, computer vision, and NLP architectures' },
    { name: 'Figma & Design Systems', slug: 'design-ui-ux', description: 'Auto-layout, interactive components, tokens, and wireframing' },
    { name: 'UI/UX Principles', slug: 'design-ui-ux', description: 'Heuristic evaluation, user research, and interface psychology' },
    { name: 'Flutter & Dart', slug: 'mobile-dev', description: 'Cross-platform mobile apps for iOS and Android' },
    { name: 'Public Speaking', slug: 'communication-languages', description: 'Presentation structure, vocal modulation, and stage presence' },
    { name: 'Business English', slug: 'communication-languages', description: 'Professional email correspondence, pitch decks, and interviews' },
    { name: 'Docker & Containers', slug: 'devops-cloud', description: 'Containerization, multi-stage builds, and docker-compose' },
  ];

  const createdSkills: Record<string, any> = {};
  for (const s of skillsData) {
    createdSkills[s.name] = await Skill.create({
      name: s.name,
      categoryId: createdCategories[s.slug]._id,
      description: s.description,
    });
  }

  // 4. Default Password for all seed users
  const defaultPasswordHash = await bcrypt.hash('password123', 10);

  // 5. Create Users
  // Mentor A: Aarav Sharma (Senior React & UI/UX)
  const aarav = await User.create({
    email: 'aarav@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'Aarav Sharma',
    bio: 'Full-Stack Software Engineer & open-source contributor. Passionate about React, TypeScript, and clean UI architecture.',
    location: 'Bengaluru, India',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    role: UserRole.USER,
  });
  await CreditAccount.create({
    userId: aarav._id,
    availableBalance: 14,
    escrowBalance: 0,
    totalEarned: 18,
    totalSpent: 9,
  });

  // Mentor B: Meera Patel (Design & Figma)
  const meera = await User.create({
    email: 'meera@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'Meera Patel',
    bio: 'Product Designer with 4+ years crafting design systems in Figma. Love helping engineers build beautiful user experiences.',
    location: 'Mumbai, India',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    role: UserRole.USER,
  });
  await CreditAccount.create({
    userId: meera._id,
    availableBalance: 11,
    escrowBalance: 0,
    totalEarned: 14,
    totalSpent: 8,
  });

  // Mentor C: Rahul Verma (Python & Machine Learning)
  const rahul = await User.create({
    email: 'rahul@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'Rahul Verma',
    bio: 'AI researcher and Python specialist. Mentoring peers in applied machine learning, neural networks, and algorithmic problem-solving.',
    location: 'Delhi, India',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    role: UserRole.USER,
  });
  await CreditAccount.create({
    userId: rahul._id,
    availableBalance: 17,
    escrowBalance: 0,
    totalEarned: 22,
    totalSpent: 10,
  });

  // Mentor D: Ananya Iyer (Communication & Public Speaking)
  const ananya = await User.create({
    email: 'ananya@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'Ananya Iyer',
    bio: 'Debate champion and corporate communication coach. Helping developers master pitch presentations, interviews, and public speaking.',
    location: 'Hyderabad, India',
    avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80',
    role: UserRole.USER,
  });
  await CreditAccount.create({
    userId: ananya._id,
    availableBalance: 8,
    escrowBalance: 0,
    totalEarned: 10,
    totalSpent: 7,
  });

  // Demo User: Learner Account (Fresh user for Viva Demo with 5 starter credits!)
  const learner = await User.create({
    email: 'learner@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'Demo Learner (Viva Test)',
    bio: 'Final year CSE undergraduate exploring React.js and full-stack development. Ready to exchange time and learn from peers.',
    location: 'New Delhi, India',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80',
    role: UserRole.USER,
  });
  await CreditAccount.create({
    userId: learner._id,
    availableBalance: 5,
    escrowBalance: 0,
    totalEarned: 0,
    totalSpent: 0,
  });

  // Admin Account
  const admin = await User.create({
    email: 'admin@skillhop.local',
    passwordHash: defaultPasswordHash,
    fullName: 'SkillHop System Administrator',
    bio: 'Platform administration and governance.',
    role: UserRole.ADMIN,
  });
  await CreditAccount.create({
    userId: admin._id,
    availableBalance: 100,
    escrowBalance: 0,
    totalEarned: 0,
    totalSpent: 0,
  });

  // 6. Seed User Skills (Teach & Learn)
  // Aarav teaches React.js (Expert), TypeScript (Advanced), UI/UX Principles (Intermediate)
  await UserSkill.create([
    { userId: aarav._id, skillId: createdSkills['React.js']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.EXPERT, yearsOfExperience: 4, notes: 'Built 10+ production SPAs' },
    { userId: aarav._id, skillId: createdSkills['TypeScript']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.ADVANCED, yearsOfExperience: 3, notes: 'Strict typing and design patterns' },
    { userId: aarav._id, skillId: createdSkills['UI/UX Principles']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.INTERMEDIATE, yearsOfExperience: 2 },
    { userId: aarav._id, skillId: createdSkills['Docker & Containers']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER, notes: 'Want to learn container optimization' },
  ]);

  // Meera teaches Figma (Expert), UI/UX (Advanced) and wants to learn Python
  await UserSkill.create([
    { userId: meera._id, skillId: createdSkills['Figma & Design Systems']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.EXPERT, yearsOfExperience: 4 },
    { userId: meera._id, skillId: createdSkills['UI/UX Principles']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.ADVANCED, yearsOfExperience: 3 },
    { userId: meera._id, skillId: createdSkills['Python']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER },
  ]);

  // Rahul teaches Python (Expert), Machine Learning (Advanced), DSA (Advanced)
  await UserSkill.create([
    { userId: rahul._id, skillId: createdSkills['Python']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.EXPERT, yearsOfExperience: 5 },
    { userId: rahul._id, skillId: createdSkills['Machine Learning']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.ADVANCED, yearsOfExperience: 3 },
    { userId: rahul._id, skillId: createdSkills['Data Structures & Algorithms']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.ADVANCED, yearsOfExperience: 4 },
    { userId: rahul._id, skillId: createdSkills['Next.js']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER },
  ]);

  // Ananya teaches Public Speaking (Expert), Business English (Expert)
  await UserSkill.create([
    { userId: ananya._id, skillId: createdSkills['Public Speaking']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.EXPERT, yearsOfExperience: 4 },
    { userId: ananya._id, skillId: createdSkills['Business English']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.EXPERT, yearsOfExperience: 3 },
    { userId: ananya._id, skillId: createdSkills['Figma & Design Systems']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER },
  ]);

  // Learner desires to learn React.js and Figma
  await UserSkill.create([
    { userId: learner._id, skillId: createdSkills['React.js']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER },
    { userId: learner._id, skillId: createdSkills['Figma & Design Systems']._id, type: UserSkillType.LEARN, experienceLevel: SkillLevel.BEGINNER },
    { userId: learner._id, skillId: createdSkills['Python']._id, type: UserSkillType.TEACH, experienceLevel: SkillLevel.INTERMEDIATE, yearsOfExperience: 1.5, notes: 'Can teach basics & data structures' },
  ]);

  // 7. Seed Availability for Aarav, Meera, Rahul, Ananya
  const days = [1, 2, 3, 4, 5, 6];
  for (const mentor of [aarav, meera, rahul, ananya]) {
    for (const day of days) {
      await Availability.create({
        userId: mentor._id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '18:00',
        slotDurationMinutes: 30,
        isActive: true,
      });
    }
  }

  // 8. Seed Initial Ledger Transactions (System Welcome Grants)
  for (const u of [aarav, meera, rahul, ananya, learner, admin]) {
    await CreditLedger.create({
      transactionRef: `INIT-${uuidv4().substring(0, 8).toUpperCase()}`,
      userId: u._id,
      type: LedgerTransactionType.SYSTEM_GRANT,
      amount: 5,
      balanceBefore: 0,
      balanceAfter: 5,
      status: 'COMPLETED',
      description: 'Welcome starter credits for community joining',
      metadata: { source: 'SIGNUP_BONUS' },
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    });
  }

  // 9. Past Booking: Meera learned React from Aarav 5 days ago (30 min -> 2 credits)
  const booking1 = await Booking.create({
    bookingRef: `BK-${uuidv4().substring(0, 8).toUpperCase()}`,
    learnerId: meera._id,
    teacherId: aarav._id,
    skillId: createdSkills['React.js']._id,
    scheduledStartTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    scheduledEndTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
    durationMinutes: 30,
    requiredCredits: 2,
    status: BookingStatus.COMPLETED,
    notes: 'Introductory session to React State and Component Lifecycles',
  });

  const session1 = await Session.create({
    bookingId: booking1._id,
    status: SessionStatus.SETTLED,
    actualStartTime: booking1.scheduledStartTime,
    actualEndTime: booking1.scheduledEndTime,
    verifiedDurationMinutes: 30,
    teacherCreditsAwarded: 2,
    learnerCreditsRefunded: 0,
    settlementStatus: SettlementStatus.SETTLED,
    settledAt: booking1.scheduledEndTime,
  });

  await CreditLedger.create({
    transactionRef: `SETTLE-${uuidv4().substring(0, 8).toUpperCase()}`,
    userId: aarav._id,
    bookingId: booking1._id,
    type: LedgerTransactionType.SESSION_SETTLEMENT,
    amount: 2,
    balanceBefore: 12,
    balanceAfter: 14,
    status: 'COMPLETED',
    description: 'Session earnings: 30 minutes teaching React.js',
    metadata: { sessionId: session1.id, verifiedMinutes: 30 },
    createdAt: session1.settledAt!,
  });

  await Review.create({
    sessionId: session1._id,
    bookingId: booking1._id,
    reviewerId: meera._id,
    targetUserId: aarav._id,
    rating: 5,
    comment: 'Aarav is an outstanding mentor! He explained React re-rendering and hooks with crystal clear interactive diagrams.',
  });

  // Past Booking: Rahul learned Public Speaking from Ananya 3 days ago (45 min -> 3 credits)
  const booking2 = await Booking.create({
    bookingRef: `BK-${uuidv4().substring(0, 8).toUpperCase()}`,
    learnerId: rahul._id,
    teacherId: ananya._id,
    skillId: createdSkills['Public Speaking']._id,
    scheduledStartTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    scheduledEndTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
    durationMinutes: 45,
    requiredCredits: 3,
    status: BookingStatus.COMPLETED,
    notes: 'Preparing for research paper defense and presentation',
  });

  const session2 = await Session.create({
    bookingId: booking2._id,
    status: SessionStatus.SETTLED,
    actualStartTime: booking2.scheduledStartTime,
    actualEndTime: booking2.scheduledEndTime,
    verifiedDurationMinutes: 45,
    teacherCreditsAwarded: 3,
    learnerCreditsRefunded: 0,
    settlementStatus: SettlementStatus.SETTLED,
    settledAt: booking2.scheduledEndTime,
  });

  await Review.create({
    sessionId: session2._id,
    bookingId: booking2._id,
    reviewerId: rahul._id,
    targetUserId: ananya._id,
    rating: 5,
    comment: 'Invaluable feedback on pacing, voice projection, and handling technical questions from an audience. Highly recommended!',
  });

  // 10. Notifications
  await Notification.create({
    userId: learner._id,
    type: 'WELCOME',
    title: 'Welcome to SkillHop! 🚀',
    message: 'You have been awarded 5 starter credits. Use them to book your first peer mentor session!',
    link: '/discover',
  });

  console.log('✅ SkillHop MongoDB database seeded successfully!');
  console.log('👥 Demo accounts:');
  console.log('   - Aarav Sharma (Mentor - React): aarav@skillhop.local (pass: password123)');
  console.log('   - Meera Patel (Mentor - Figma): meera@skillhop.local (pass: password123)');
  console.log('   - Rahul Verma (Mentor - Python/ML): rahul@skillhop.local (pass: password123)');
  console.log('   - Ananya Iyer (Mentor - Speaking): ananya@skillhop.local (pass: password123)');
  console.log('   - Viva Demo Learner: learner@skillhop.local (pass: password123)');
  console.log('   - System Admin: admin@skillhop.local (pass: password123)');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDatabase();
  });
