'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  Coins,
  Lock,
  TrendingUp,
  GraduationCap,
  Compass,
  PlusCircle,
  Calendar,
  Clock,
  Star,
  Video,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { Button, Card, Badge, LoadingSkeleton } from '../../components/UI';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([
        api.get('/users/me'),
        api.get('/bookings?filter=upcoming'),
      ])
        .then(([profileData, bookingsData]) => {
          setProfile(profileData);
          setBookings(bookingsData);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const upcomingSession = bookings[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-brand-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-300">
              Community Time Exchange
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome, {profile?.fullName || user?.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            You have <strong className="text-white font-bold">{user?.availableCredits || 0} credits</strong> available to spend on peer learning.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/discover">
            <Button size="sm" className="bg-white text-slate-900 hover:bg-slate-100 focus:ring-white">
              <Compass className="w-4 h-4 mr-1 text-slate-900" />
              <span className="text-slate-900 font-semibold">Find a Mentor</span>
            </Button>
          </Link>
          <Link href="/skills/manage">
            <Button size="sm" variant="secondary" className="bg-brand-800 text-white hover:bg-brand-700">
              <PlusCircle className="w-4 h-4 mr-1" />
              Offer Skill
            </Button>
          </Link>
        </div>
      </div>

      {/* Credit Economy Balances */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex flex-col justify-between border-l-4 border-l-brand-600">
          <div>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-brand-600" />
              Available Credits
            </span>
            <div className="text-3xl font-extrabold text-slate-900 mt-2">
              {profile?.credits?.available ?? user?.availableCredits ?? 0}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Ready to book peer sessions</p>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-amber-500">
          <div>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-500" />
              Escrowed Credits
            </span>
            <div className="text-3xl font-extrabold text-slate-900 mt-2">
              {profile?.credits?.escrowed ?? user?.escrowCredits ?? 0}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Locked in scheduled bookings</p>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-emerald-500">
          <div>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Total Earned
            </span>
            <div className="text-3xl font-extrabold text-slate-900 mt-2">
              {profile?.credits?.totalEarned ?? 0}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Gained through verified teaching</p>
        </Card>

        <Card className="flex flex-col justify-between border-l-4 border-l-indigo-400">
          <div>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-500" />
              Total Spent
            </span>
            <div className="text-3xl font-extrabold text-slate-900 mt-2">
              {profile?.credits?.totalSpent ?? 0}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Invested in personal growth</p>
        </Card>
      </div>

      {/* Main Content Grid: Upcoming Sessions & Skills Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Upcoming Sessions & Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-600" />
              Upcoming Scheduled Sessions
            </h2>
            <Link href="/sessions" className="text-xs font-semibold text-brand-600 hover:underline">
              View all ({bookings.length}) →
            </Link>
          </div>

          {upcomingSession ? (
            <Card className="border-brand-200 bg-brand-50/20">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <Badge variant="indigo" className="mb-2">
                    {upcomingSession.skill?.name || 'Peer Session'}
                  </Badge>
                  <h3 className="text-base font-bold text-slate-900">
                    Session with {upcomingSession.teacher?.id === user?.id ? upcomingSession.learner?.fullName : upcomingSession.teacher?.fullName}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(upcomingSession.scheduledStartTime).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>•</span>
                    <span>{upcomingSession.durationMinutes} minutes</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">
                      {upcomingSession.requiredCredits} Credits Escrowed
                    </span>
                  </div>
                </div>

                <Link href={`/session/${upcomingSession.sessionId || upcomingSession.session?.id}`}>
                  <Button size="sm" className="shadow-md shadow-brand-500/20">
                    <Video className="w-4 h-4 mr-1.5" />
                    Enter WebRTC Room
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="text-center py-8">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                <Calendar className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-700">No upcoming sessions</p>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto mt-1 mb-4">
                Discover peer mentors offering skills or check available dates to book a slot.
              </p>
              <Link href="/discover">
                <Button size="sm">Explore Available Mentors</Button>
              </Link>
            </Card>
          )}

          {/* Quick Ledger Snapshot */}
          <div className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">Recent Credit Transactions</h3>
              <Link href="/wallet" className="text-xs font-semibold text-brand-600 hover:underline">
                Full Ledger →
              </Link>
            </div>
            <Card className="p-0 overflow-hidden">
              <div className="divide-y divide-slate-100 text-xs">
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-800">Initial Welcome Bonus</span>
                    <p className="text-[11px] text-slate-400">SYSTEM_GRANT</p>
                  </div>
                  <span className="font-bold text-emerald-600">+5 Credits</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Right 1 Col: Stats & Profile Summary */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              Reputation & Statistics
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Average Rating</span>
                <span className="font-bold text-slate-800">
                  {profile?.stats?.averageRating || 5.0} / 5.0 ({profile?.stats?.totalReviews || 0} reviews)
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Completed Sessions</span>
                <span className="font-bold text-slate-800">
                  {profile?.stats?.completedSessions || 0}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Teaching Hours</span>
                <span className="font-bold text-slate-800">
                  {profile?.stats?.teachingHours || 0} hrs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Learning Hours</span>
                <span className="font-bold text-slate-800">
                  {profile?.stats?.learningHours || 0} hrs
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Skills You Offer</h3>
              <Link href="/skills/manage" className="text-[11px] text-brand-600 hover:underline">
                Manage
              </Link>
            </div>

            {profile?.skillsOffered?.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.skillsOffered.map((s: any) => (
                  <Badge key={s.id} variant="indigo">
                    {s.skill.name} • {s.experienceLevel}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No teaching skills added yet.{' '}
                <Link href="/skills/manage" className="text-brand-600 underline">
                  Add one
                </Link>{' '}
                to earn credits!
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
