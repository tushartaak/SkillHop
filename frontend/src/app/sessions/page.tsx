'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  Calendar,
  Clock,
  Video,
  User,
  Star,
  Coins,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button, Card, Badge, Modal, RatingStars, LoadingSkeleton, EmptyState } from '../../components/UI';

export default function SessionsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'active' | 'completed' | 'cancelled'>('upcoming');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [targetName, setTargetName] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/bookings?filter=${activeTab}`);
      setBookings(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchBookings();
    }
  }, [user, authLoading, activeTab, router]);

  const handleOpenReview = (b: any) => {
    const isLearner = user?.id === b.learnerId;
    setSelectedSessionId(b.session?.id || b.sessionId);
    setTargetName(isLearner ? b.teacher?.fullName : b.learner?.fullName);
    setRating(5);
    setComment('');
    setReviewError(null);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError(null);

    try {
      await api.post('/reviews', {
        sessionId: selectedSessionId,
        rating,
        comment,
      });
      setReviewModalOpen(false);
      await fetchBookings();
    } catch (err: any) {
      setReviewError(err.message || 'Failed to submit review.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const tabs = [
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'active', label: 'Active Room' },
    { key: 'completed', label: 'Completed & Settled' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Sessions</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track scheduled peer exchanges, enter live WebRTC video rooms, and submit post-session feedback.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <LoadingSkeleton />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={`No ${activeTab} sessions found`}
          description={
            activeTab === 'upcoming'
              ? 'You do not have any upcoming bookings. Search the directory to find a peer mentor.'
              : `No sessions currently in the ${activeTab} state.`
          }
          action={
            activeTab === 'upcoming' ? (
              <Link href="/discover">
                <Button size="sm">Find a Mentor</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isLearner = user?.id === b.learnerId;
            const otherParty = isLearner ? b.teacher : b.learner;
            const roleBadge = isLearner ? 'You are Learning' : 'You are Teaching';
            const sessionId = b.session?.id || b.sessionId;

            return (
              <Card key={b.id} hoverEffect className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <img
                    src={otherParty?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'}
                    alt={otherParty?.fullName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={isLearner ? 'indigo' : 'green'}>{roleBadge}</Badge>
                      <Badge variant="slate">{b.skill?.name || 'Peer Exchange'}</Badge>
                      <span className="text-[11px] text-slate-400">Ref: {b.bookingRef}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">
                      With {otherParty?.fullName}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(b.scheduledStartTime).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span>•</span>
                      <span>{b.durationMinutes} min session</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">
                        {isLearner
                          ? `${b.requiredCredits} Credits Escrowed`
                          : `Eligible for up to ${b.requiredCredits} Credits`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                  <Link href={`/sessions/${b.id}`}>
                    <Button variant="outline" size="sm">
                      Details
                    </Button>
                  </Link>

                  {(b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS') && (
                    <Link href={`/session/${sessionId}`}>
                      <Button size="sm" className="shadow-md shadow-brand-500/20">
                        <Video className="w-4 h-4 mr-1.5" />
                        Join Room
                      </Button>
                    </Link>
                  )}

                  {b.status === 'COMPLETED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleOpenReview(b)}
                    >
                      <Star className="w-4 h-4 mr-1 text-amber-500 fill-amber-500" />
                      Rate & Review
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={`Rate your session with ${targetName}`}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
          {reviewError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-xl border border-red-200">
              {reviewError}
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-2 text-center">
              Select 1 to 5 Stars
            </label>
            <div className="flex justify-center py-2">
              <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Feedback & Comments (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the session? Did the peer communicate clearly?"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReviewModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={reviewLoading}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
