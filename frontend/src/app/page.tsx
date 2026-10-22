'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../lib/auth-context';
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Video,
  Clock,
  CheckCircle2,
  Coins,
  Repeat,
  Code,
  Palette,
  Globe,
  MessageSquare,
  Brain,
  Smartphone,
  Users,
  Check,
  BookOpen,
  HeartHandshake,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { Button } from '../components/UI';
import { SkillHopLogo } from '../components/SkillHopLogo';

export default function HomePage() {
  const { user } = useAuth();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const workflowSteps = [
    {
      step: '01',
      title: 'List Your Skills',
      desc: 'Offer knowledge in web development, design, languages, or computing and set your weekly availability.',
      icon: BookOpen,
    },
    {
      step: '02',
      title: 'Request a Session',
      desc: 'Browse peer mentors and book 1-on-1 time. Required credits are locked securely in escrow until completion.',
      icon: Compass,
    },
    {
      step: '03',
      title: 'Meet in Live Video',
      desc: 'Collaborate face-to-face in private WebRTC rooms with automated active-presence verification.',
      icon: Video,
    },
    {
      step: '04',
      title: 'Earn & Reinvest',
      desc: 'Credits transfer directly to the mentor upon completion. Spend your earned credits to learn any new skill.',
      icon: Repeat,
    },
  ];

  const skillDomains = [
    {
      name: 'Programming & CS',
      slug: 'programming-cs',
      description: 'Python, TypeScript, Data Structures, Algorithms, and Software Architecture.',
      icon: Code,
      image: '/images/homepage/coding-session.jpg',
      alt: 'Software engineer writing code on a laptop in a modern collaborative workspace',
      topics: ['Python', 'TypeScript', 'DSA', 'System Design'],
    },
    {
      name: 'Design & UI/UX',
      slug: 'design-ui-ux',
      description: 'Figma component systems, user research, wireframing, and visual interfaces.',
      icon: Palette,
      image: '/images/homepage/design-session.jpg',
      alt: 'UI/UX designer reviewing wireframes and product mockups on screen',
      topics: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
    },
    {
      name: 'Communication & Languages',
      slug: 'communication-languages',
      description: 'Conversational practice, technical interview preparation, and public speaking.',
      icon: MessageSquare,
      image: '/images/homepage/languages-session.jpg',
      alt: 'Two people having an engaging conversational language exchange session',
      topics: ['Public Speaking', 'Business English', 'Interview Prep'],
    },
    {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Modern frontend with React, Next.js, full-stack REST APIs, and responsive design.',
      icon: Globe,
      image: null,
      topics: ['React', 'Next.js', 'Node.js', 'Tailwind CSS'],
    },
    {
      name: 'Data Science & AI',
      slug: 'data-science-ai',
      description: 'Machine learning fundamentals, predictive modeling, pandas, and neural networks.',
      icon: Brain,
      image: null,
      topics: ['Machine Learning', 'PyTorch', 'Data Analysis', 'NLP'],
    },
    {
      name: 'Mobile Development',
      slug: 'mobile-dev',
      description: 'Native and cross-platform mobile apps using Flutter, Dart, and React Native.',
      icon: Smartphone,
      image: null,
      topics: ['Flutter', 'React Native', 'iOS & Android'],
    },
  ];

  const creditTiers = [
    { duration: 'Under 15 min', credits: '0 Credits', note: 'Automatic full refund to learner', highlight: 'refund' },
    { duration: '15 – 29 min', credits: '+1 Credit', note: 'Standard intro / quick review', highlight: 'earn' },
    { duration: '30 – 44 min', credits: '+2 Credits', note: 'Focused deep-dive session', highlight: 'earn' },
    { duration: '45 – 59 min', credits: '+3 Credits', note: 'Comprehensive pair-learning', highlight: 'earn' },
    { duration: '60+ min', credits: '+4 Credits', note: 'Full workshop / intensive session', highlight: 'earn' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      {/* Exact Project Title (Public Landing Page Only, before login) */}
      {!user && (
        <div className="w-full border-b border-slate-200/70 bg-white/70 backdrop-blur-sm py-2 px-4 text-center">
          <p
            className={`text-xs sm:text-[13px] font-semibold text-slate-700 tracking-tight transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
            }`}
          >
            A Decentralized Skill-Sharing Platform Using React, Express, and MongoDB
          </p>
        </div>
      )}
      {/* ========================================================= */}
      {/* 1. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-slate-200/70 bg-gradient-to-b from-white via-slate-50/40 to-slate-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 text-left">
              {/* Category Kicker */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold tracking-wide uppercase mb-6">
                <Coins className="w-3.5 h-3.5 text-brand-600" />
                <span>Time-Banked Skill Exchange</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Share what you know.{' '}
                <span className="text-brand-600 block sm:inline">Learn what you love.</span>
              </h1>

              {/* Supporting Copy */}
              <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl leading-relaxed">
                SkillHop connects peers through a collaborative, time-based credit economy. Teach a
                skill to earn credits, then spend those credits learning from others—without paying for
                lessons.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
                <Link href={user ? '/discover' : '/register'}>
                  <Button size="lg" className="shadow-md hover:shadow-lg transition-all duration-200">
                    {user ? 'Find a Mentor' : 'Start Exchanging Skills'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/discover">
                  <Button variant="outline" size="lg" className="hover:bg-slate-100 transition-colors">
                    <Compass className="w-4 h-4 mr-2 text-slate-600" />
                    Browse All Skills
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200/60 flex items-center justify-center shrink-0">
                    <Coins className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span>5 Starter Credits upon signup</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-200/60 flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4 text-brand-600" />
                  </div>
                  <span>1-on-1 private WebRTC rooms</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-cyan-50 border border-cyan-200/60 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-cyan-700" />
                  </div>
                  <span>Presence-verified duration</span>
                </div>
              </div>
            </div>

            {/* Right Hero Image Composition */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Editorial Photo */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-900/10 bg-white">
                  <Image
                    src="/images/homepage/hero-collaboration.jpg"
                    alt="Two peers actively collaborating and learning together over a laptop"
                    width={1200}
                    height={800}
                    priority
                    className="w-full h-[320px] sm:h-[400px] object-cover"
                  />
                  {/* Subtle Gradient Overlay for depth */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />

                  {/* Caption on Image */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-medium text-white mb-1.5 border border-white/20">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Peer Session
                    </div>
                    <p className="text-sm font-semibold text-white drop-shadow-sm">
                      Peer-to-peer knowledge sharing in action
                    </p>
                  </div>
                </div>

                {/* Floating Authentic Verification Pill */}
                <div className="absolute -top-4 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md rounded-xl p-3 border border-slate-200 shadow-lg text-xs font-medium text-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 font-bold">
                    1:1
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Equal Time Exchange</div>
                    <div className="text-[11px] text-slate-500">1 hr taught = 1 hr learned</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. HOW SKILLHOP WORKS (TIMELINE WORKFLOW)                  */}
      {/* ========================================================= */}
      <section className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              The Peer Exchange Flywheel
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How SkillHop Works
            </h3>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              SkillHop eliminates monetary barriers by using time as currency. When you share an hour
              of your expertise with one person, you earn credits to learn an hour from another.
            </p>
          </div>

          {/* 4-Step Sequential Flow */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-brand-300 hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-brand-600/30 group-hover:text-brand-600 transition-colors">
                        {step.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-brand-600 shadow-sm group-hover:bg-brand-50 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Editorial Callout: The Double Coincidence of Wants */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-brand-50/70 border border-brand-200/80 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Repeat className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Solving the Direct-Barter Problem
                </h4>
                <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
                  Traditional skill barters fail when two people don&apos;t have matching needs. In
                  SkillHop, you don&apos;t need to find someone who wants what you teach AND teaches what
                  you need. You teach User A, earn credits, and spend them to learn from User B.
                </p>
              </div>
            </div>
            <Link href="/discover" className="shrink-0">
              <Button variant="outline" size="sm" className="bg-white hover:bg-slate-50">
                Explore Exchange Network
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. PHOTOGRAPHY-LED SKILL DOMAINS                          */}
      {/* ========================================================= */}
      <section className="py-20 sm:py-24 bg-slate-50/70 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
                Curated Peer Knowledge
              </h2>
              <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Explore What You Can Learn
              </h3>
              <p className="mt-2 text-base text-slate-600">
                Connect with mentors across technology, design, communication, and engineering.
              </p>
            </div>
            <Link
              href="/discover"
              className="mt-4 md:mt-0 inline-flex items-center text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline"
            >
              Browse all mentors and topics
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>

          {/* Grid with Photography & Editorial Domain Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skillDomains.map((domain) => {
              const Icon = domain.icon;
              return (
                <div
                  key={domain.name}
                  className="rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-brand-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                >
                  {/* Photo header if available */}
                  {domain.image ? (
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                      <Image
                        src={domain.image}
                        alt={domain.alt || domain.name}
                        width={800}
                        height={533}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Icon className="w-3.5 h-3.5 text-brand-600" />
                        <span>{domain.name}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 pb-2">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-600 mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-lg font-bold text-slate-900">{domain.name}</h4>
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="p-6 pt-4 flex-1 flex flex-col justify-between">
                    <div>
                      {domain.image && (
                        <h4 className="text-lg font-bold text-slate-900 mb-1.5">{domain.name}</h4>
                      )}
                      <p className="text-sm text-slate-600 leading-relaxed mb-4">
                        {domain.description}
                      </p>

                      {/* Topic Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {domain.topics.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action link */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href={`/discover?q=${encodeURIComponent(domain.name)}`}
                        className="text-xs font-bold text-brand-600 group-hover:text-brand-700 inline-flex items-center gap-1"
                      >
                        Find {domain.name} Mentors
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. CREDIT ECONOMY & TRUST ARCHITECTURE                    */}
      {/* ========================================================= */}
      <section className="py-20 sm:py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-6">
                <Lock className="w-3.5 h-3.5" />
                <span>Zero Monetary Transactions</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Trust Built on Transparent Verification, Not Promises
              </h2>

              <p className="mt-4 text-slate-300 text-base leading-relaxed">
                SkillHop protects both learners and mentors through synchronized technology that
                eliminates no-shows, confirms active participation, and guarantees fair settlement.
              </p>

              {/* Core Security Guarantees */}
              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Escrow Protection</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Credits are locked in escrow when a session is booked and only transfer to the
                      mentor after verification, protecting learners from missed sessions.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Dual-Presence Heartbeats
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Both participants stream real-time presence heartbeats every 10 seconds through
                      WebRTC and Socket.IO, independently auditing actual active collaboration time.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-lg bg-cyan-950 border border-cyan-800/60 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Append-Only Credit Ledger
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Every deposit, escrow lock, settlement, and refund is recorded in an immutable,
                      transparent credit ledger with before-and-after balances.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Schedule & Proof Card */}
            <div className="lg:col-span-6">
              <div className="bg-slate-800/90 rounded-2xl border border-slate-700/80 p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-slate-700">
                  <div>
                    <h4 className="text-sm font-bold text-white">Credit Settlement Schedule</h4>
                    <p className="text-xs text-slate-400">
                      Authoritative server-calculated reward rules
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-700/70 text-slate-300">
                    Automatic Settle
                  </span>
                </div>

                <div className="divide-y divide-slate-700/60 mt-3">
                  {creditTiers.map((tier) => (
                    <div
                      key={tier.duration}
                      className="py-3.5 flex items-center justify-between text-xs sm:text-sm"
                    >
                      <div>
                        <span className="font-semibold text-slate-200">{tier.duration}</span>
                        <span className="block text-[11px] text-slate-400">{tier.note}</span>
                      </div>
                      <span
                        className={`font-mono font-bold text-sm px-2.5 py-1 rounded-md ${
                          tier.highlight === 'refund'
                            ? 'bg-red-950/80 text-red-400 border border-red-800/40'
                            : 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/40'
                        }`}
                      >
                        {tier.credits}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
                  <span>Transparent &amp; non-negotiable</span>
                  <Link
                    href={user ? '/wallet' : '/login'}
                    className="text-cyan-400 hover:text-cyan-300 font-medium inline-flex items-center gap-1"
                  >
                    View Credit Ledger
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. COMMUNITY & PHILOSOPHY                                 */}
      {/* ========================================================= */}
      <section className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Photo Composition */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 shadow-lg bg-slate-100">
                <Image
                  src="/images/homepage/community-learning.jpg"
                  alt="Students and community members engaged in collaborative peer learning"
                  width={1000}
                  height={667}
                  className="w-full h-[320px] sm:h-[380px] object-cover"
                  loading="lazy"
                />
                <div className="p-4 bg-white border-t border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Equal Knowledge Exchange</span>
                  <span className="text-slate-400">Every member is both teacher and learner</span>
                </div>
              </div>
            </div>

            {/* Right Narrative */}
            <div className="lg:col-span-7 order-1 lg:order-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
                Why Peer Exchange Works
              </h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Built on Mutual Growth, Not Invoices
              </h3>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                When learning is behind a paywall, access is limited. When learning is a mutual
                exchange, everyone benefits. Teaching solidifies what you know, while learning opens
                new doors.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold mb-3">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">
                    Zero Financial Gatekeeping
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Gain direct access to 1-on-1 mentorship regardless of budget. Your time and
                    knowledge are your currency.
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold mb-3">
                    <Users className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">
                    Authentic Peer Feedback
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Mentors receive community ratings and verified session histories that build real
                    reputation within the platform.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. FINAL CALL TO ACTION                                   */}
      {/* ========================================================= */}
      <section className="py-20 sm:py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="p-8 sm:p-12 lg:p-16 rounded-3xl bg-brand-600 text-white shadow-xl shadow-brand-600/20 relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 pointer-events-none blur-2xl" />
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-brand-800/40 pointer-events-none blur-2xl" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to Exchange What You Know?
              </h2>
              <p className="mt-4 text-brand-100 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                Join a community of peer learners and mentors today. Create your profile, list your
                first skill, and receive 5 starter credits to book your first session.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href={user ? '/discover' : '/register'}>
                  <Button
                    size="lg"
                    className="bg-white text-brand-700 hover:bg-brand-50 hover:text-brand-800 font-bold shadow-md"
                  >
                    {user ? 'Go to Discover' : 'Create Free Account'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/discover">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/40 text-white hover:bg-white/10 bg-transparent"
                  >
                    Explore Mentors
                  </Button>
                </Link>
              </div>

              <div className="mt-6 text-xs text-brand-200">
                Non-monetary platform • 5 starter credits included upon registration
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 7. FOOTER                                                 */}
      {/* ========================================================= */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand and Project Info */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <SkillHopLogo width={36} height={36} className="h-9 w-auto" priority={false} />
              <div className="text-xs text-slate-500 sm:border-l sm:border-slate-200 sm:pl-3 text-center sm:text-left">
                <span className="font-semibold text-slate-700">SkillHop Platform</span> • B.Tech CSE
                Minor Project
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex items-center gap-6 text-xs font-medium text-slate-600">
              <Link href="/discover" className="hover:text-brand-600 transition-colors">
                Discover Skills
              </Link>
              {!user ? (
                <>
                  <Link href="/register" className="hover:text-brand-600 transition-colors">
                    Register
                  </Link>
                  <Link href="/login" className="hover:text-brand-600 transition-colors">
                    Sign In
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/dashboard" className="hover:text-brand-600 transition-colors">
                    Dashboard
                  </Link>
                  <Link href="/wallet" className="hover:text-brand-600 transition-colors">
                    Wallet &amp; Ledger
                  </Link>
                </>
              )}
            </div>

            {/* Platform statement */}
            <div className="text-xs text-slate-400 text-center md:text-right">
              Time-Banked Peer Skill Exchange • Closed-Loop Non-Monetary System
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
