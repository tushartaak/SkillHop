'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../lib/auth-context';
import { api } from '../../../lib/api';
import {
  Calendar,
  Clock,
  Video,
  Coins,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  User,
  Star,
} from 'lucide-react';
import { Button, Card, Badge, LoadingSkeleton } from '../../../components/UI';

export default function SessionDetailPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchBooking = async () => {
    try {
      const data = await api.get(`/bookings/${id}`);
      setBooking(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && id) fetchBooking();
  }, [user, id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this booking? Escrowed credits will be 100% refunded to the learner.')) return;
    setCancelling(true);
    try {
      await api.post(`/bookings/${id}/cancel`, { reason: 'Cancelled by participant' });
      await fetchBooking();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500">
        Booking not found.
      </div>
    );
  }

  const isLearner = user?.id === booking.learnerId;
  const otherUser = isLearner ? booking.teacher : booking.learner;
  const session = booking.session;
  const sessionId = booking.sessionId || session?.id;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link href="/sessions" className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to My Sessions
      </Link>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="indigo">{booking.status}</Badge>
            <span className="text-xs text-slate-400 font-mono">Ref: {booking.bookingRef}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{booking.skill?.name} Session</h1>
        </div>

        {(booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS') && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              loading={cancelling}
              className="text-red-600 hover:bg-red-50"
            >
              Cancel Booking
            </Button>
            {sessionId && (
              <Link href={`/session/${sessionId}`}>
                <Button size="sm">
                  <Video className="w-4 h-4 mr-1.5" />
                  Join WebRTC Call
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Participant Details</h3>
          <div className="flex items-center gap-3">
            <img
              src={otherUser?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={otherUser?.fullName}
              className="w-12 h-12 rounded-xl object-cover"
            />
            <div>
              <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">
                {isLearner ? 'Your Mentor' : 'Learner'}
              </span>
              <h4 className="text-base font-bold text-slate-900">{otherUser?.fullName}</h4>
              <p className="text-xs text-slate-500">{otherUser?.email}</p>
            </div>
          </div>

          {booking.notes && (
            <div className="pt-2 text-xs">
              <span className="font-semibold text-slate-700 block mb-1">Session Agenda / Notes:</span>
              <p className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-200">
                {booking.notes}
              </p>
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Schedule & Credit Settlement</h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Scheduled Time</span>
              <span className="font-semibold text-slate-800">
                {new Date(booking.scheduledStartTime).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Duration</span>
              <span className="font-semibold text-slate-800">{booking.durationMinutes} Minutes</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Escrow Locked</span>
              <span className="font-bold text-brand-600">{booking.requiredCredits} Credits</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Settlement Status</span>
              <Badge variant="cyan">{session?.settlementStatus || 'PENDING'}</Badge>
            </div>
            {session?.verifiedDurationMinutes !== undefined && (
              <div className="flex justify-between pt-2 border-t">
                <span className="text-slate-500">Verified Active Duration</span>
                <span className="font-bold text-slate-900">{session.verifiedDurationMinutes} Minutes</span>
              </div>
            )}
            {session?.teacherCreditsAwarded !== undefined && session?.teacherCreditsAwarded > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Teacher Rewarded</span>
                <span className="font-bold text-emerald-600">+{session.teacherCreditsAwarded} Credits</span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
