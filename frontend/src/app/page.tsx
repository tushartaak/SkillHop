'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../lib/auth-context';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Video,
  Coins,
  Repeat,
  Compass,
  CheckCircle2,
  Clock,
  Award,
  Zap,
} from 'lucide-react';
import { Button, Badge } from '../components/UI';
import { SkillHopLogo } from '../components/SkillHopLogo';

export default function HomePage() {
  const { user } = useAuth();

  const cycleSteps = [
    { title: '1. Register', desc: 'Instant 5 Starter Credits grant in ledger' },
    { title: '2. Exchange', desc: 'Teach your skill or book a 1-to-1 mentor' },
    { title: '3. WebRTC Call', desc: 'Real-time verified active participation' },
    { title: '4. Settle & Repeat', desc: 'Earn credits to spend on any new skill' },
  ];

  const categories = [
    { name: 'Web Development', count: '14+ mentors', icon: '💻' },
    { name: 'Programming & CS', count: '18+ mentors', icon: '⚡' },
    { name: 'Data Science & AI', count: '10+ mentors', icon: '🧠' },
    { name: 'UI/UX & Figma', count: '12+ mentors', icon: '🎨' },
    { name: 'Mobile Apps', count: '8+ mentors', icon: '📱' },
    { name: 'Public Speaking', count: '9+ mentors', icon: '🎙️' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 bg-gradient-to-b from-brand-50/50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100/70 border border-brand-200 text-brand-700 text-xs font-semibold mb-6 animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Non-Monetary Credit Economy • Closed-Loop Time Banking</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Share Skills. <span className="text-brand-600">Earn Time.</span>{' '}
            Learn More.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            SkillHop replaces money with knowledge and time. Teach what you know,
            verify sessions via real-time presence heartbeats, and use earned credits
            to learn from top peers.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href={user ? '/discover' : '/register'}>
              <Button size="lg" className="shadow-lg shadow-brand-500/20">
                {user ? 'Find a Mentor' : 'Get Started with 5 Credits'}
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link href="/discover">
              <Button variant="outline" size="lg">
                <Compass className="w-4 h-4 mr-1" />
                Browse Skills
              </Button>
            </Link>
          </div>

          {/* Value Badges */}
          <div className="mt-14 pt-10 border-t border-slate-200/60 max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-8 text-slate-500 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Immutable Ledger</span>
            </div>
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-brand-600" />
              <span>P2P WebRTC Rooms</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-600" />
              <span>Verified Session Duration</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Stage Cycle Section */}
      <section className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">
              The Peer-to-Peer Flywheel
            </h2>
            <h3 className="text-3xl font-bold text-slate-900">
              Solving the Double Coincidence of Wants
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              User A teaches User B → User A earns credits → User A spends credits to learn from User C.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {cycleSteps.map((step, idx) => (
              <div
                key={step.title}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm relative group hover:border-brand-300 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-bold flex items-center justify-center mb-4">
                  0{idx + 1}
                </div>
                <h4 className="text-base font-bold text-slate-900 mb-1">{step.title}</h4>
                <p className="text-xs text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Popular Skill Domains</h3>
              <p className="text-sm text-slate-500 mt-1">
                Explore hundreds of topics taught by peer experts
              </p>
            </div>
            <Link href="/discover" className="text-sm font-semibold text-brand-600 hover:underline mt-4 sm:mt-0">
              View all categories →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/discover?q=${encodeURIComponent(cat.name)}`}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-300 hover:shadow-sm transition-all text-center group"
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="text-xs font-bold text-slate-800 group-hover:text-brand-600">
                  {cat.name}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{cat.count}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Credit Economy Explainer */}
      <section className="py-20 bg-brand-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="cyan" className="mb-4">
                Verified Time Economy
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Credits Are Verified, Not Simply Claimed
              </h2>
              <p className="mt-4 text-slate-300 text-sm leading-relaxed">
                SkillHop prevents abuse through synchronized Socket.IO heartbeats. When you
                join a session, the server independently verifies both participants' active
                presence every 10 seconds.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Escrow Guarantee:</strong> Learner credits are locked
                    in escrow upon booking and only transferred to the mentor once verified.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Anti-Abuse Threshold:</strong> Sessions under 5 verified
                    minutes award 0 credits and refund the learner completely.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Append-Only Ledger:</strong> Every transaction is
                    recorded with balance before/after references.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 text-xs font-semibold text-slate-400">
                <span>Verified Duration</span>
                <span>Reward Model</span>
              </div>
              <div className="divide-y divide-slate-700/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">&lt; 5 minutes</span>
                  <span className="text-red-400 font-bold">0 Credits (Refunded)</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">5 – 14 minutes</span>
                  <span className="text-amber-400 font-bold">0 Credits (Refunded)</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">15 – 29 minutes</span>
                  <span className="text-emerald-400 font-bold">+1 Credit</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">30 – 44 minutes</span>
                  <span className="text-emerald-400 font-bold">+2 Credits</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">45 – 59 minutes</span>
                  <span className="text-emerald-400 font-bold">+3 Credits</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-300">60+ minutes</span>
                  <span className="text-emerald-400 font-bold">+4 Credits</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SkillHopLogo width={32} height={32} className="h-8 w-auto" priority={false} />
            <span className="text-xs text-slate-400 border-l border-slate-200 pl-3">
              B.Tech CSE Minor Project
            </span>
          </div>
          <div className="text-xs text-slate-400">
            Designed for Peer Knowledge Exchange • No Real Money Transactions
          </div>
        </div>
      </footer>
    </div>
  );
}
