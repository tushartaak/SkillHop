'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Button, Card, Badge, Modal, RatingStars, LoadingSkeleton, EmptyState } from '../../components/UI';

function DiscoverContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mentors, setMentors] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>('');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('');
  const [bookingDuration, setBookingDuration] = useState<number>(30);
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  useEffect(() => {
    api.get('/skills/categories').then(setCategories).catch(console.error);
  }, []);

  const fetchMentors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('q', search);
      if (selectedCategory) params.append('categoryId', selectedCategory);
      if (selectedLevel) params.append('level', selectedLevel);

      const res = await api.get(`/discover?${params.toString()}`);
      setMentors(res.mentors || []);
    } catch (err) {
      console.error('Failed to discover mentors', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [selectedCategory, selectedLevel]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMentors();
  };

  const openBooking = (mentor: any) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSelectedMentor(mentor);
    setSelectedSkillId(mentor.skills[0]?.id || '');
    setBookingDate(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setBookingDuration(30);
    setBookingError(null);
    setBookingSuccess(null);
    setBookingModalOpen(true);
  };

  useEffect(() => {
    if (selectedMentor && bookingDate) {
      setLoadingSlots(true);
      setSelectedSlotTime('');
      api
        .get(`/availability/users/${selectedMentor.id}/availability/slots?date=${bookingDate}`)
        .then((slots) => {
          setAvailableSlots(slots || []);
          if (slots && slots.length > 0) {
            setSelectedSlotTime(slots[0].startTime);
          }
        })
        .catch(() => setAvailableSlots([]))
        .finally(() => setLoadingSlots(false));
    }
  }, [selectedMentor, bookingDate]);

  const handleConfirmBooking = async () => {
    if (!selectedSlotTime) {
      setBookingError('Please select an available time slot.');
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      const res = await api.post('/bookings', {
        teacherId: selectedMentor.id,
        skillId: selectedSkillId,
        scheduledStartTime: selectedSlotTime,
        durationMinutes: bookingDuration,
        notes: bookingNotes,
      });

      setBookingSuccess(res);
    } catch (err: any) {
      setBookingError(err.message || 'Failed to complete booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  const requiredCredits = bookingDuration <= 15 ? 1 : bookingDuration <= 30 ? 2 : bookingDuration <= 45 ? 3 : 4;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Discover Peer Mentors
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Connect 1-to-1 with skilled peers. Escrow credits safely and learn via verified WebRTC rooms.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by skill name, topic, or mentor name..."
            className="w-full pl-10 pr-24 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 px-3 py-1.5 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-lg transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-700 shadow-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-700 shadow-sm"
          >
            <option value="">All Experience Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
            <option value="EXPERT">Expert</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : mentors.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No mentors found"
          description="Try broadening your search term or clearing category filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedCategory('');
                setSelectedLevel('');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((mentor) => (
            <Card key={mentor.id} hoverEffect className="flex flex-col justify-between">
              <div>
                <div className="flex items-start gap-3.5 mb-4">
                  <img
                    src={mentor.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                    alt={mentor.fullName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {mentor.fullName}
                    </h3>
                    <p className="text-[11px] text-slate-400 truncate">{mentor.location || 'Peer Mentor'}</p>
                    <div className="mt-1">
                      <RatingStars
                        rating={mentor.averageRating}
                        totalReviews={mentor.totalReviews}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                  {mentor.bio || 'Available for 1-to-1 peer mentoring and knowledge exchange.'}
                </p>

                <div className="space-y-1.5 mb-5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Skills Offered:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.skills.map((s: any) => (
                      <Badge key={s.id} variant="indigo">
                        {s.name} • {s.experienceLevel}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {mentor.completedSessions} sessions taught
                </span>

                {user?.id === mentor.id ? (
                  <Badge variant="slate">Your Profile</Badge>
                ) : (
                  <Button size="sm" onClick={() => openBooking(mentor)}>
                    <Calendar className="w-3.5 h-3.5 mr-1.5" />
                    Book Session
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={bookingSuccess ? 'Booking Confirmed! 🎉' : `Book a Session with ${selectedMentor?.fullName}`}
      >
        {bookingSuccess ? (
          <div className="text-center space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">
                Session Successfully Scheduled
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Ref ID: <strong className="text-slate-800">{bookingSuccess.bookingRef}</strong>
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {requiredCredits} credits have been locked into escrow. They will settle
                automatically after your verified WebRTC session.
              </p>
            </div>
            <div className="flex justify-center gap-2 pt-2">
              <Link href={`/sessions/${bookingSuccess.id}`}>
                <Button size="sm">View Session Details</Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => setBookingModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {bookingError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Skill to Learn</label>
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {selectedMentor?.skills.map((s: any) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.experienceLevel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Date</label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Available Time Slots</label>
              {loadingSlots ? (
                <div className="text-slate-400 py-2">Checking mentor schedule...</div>
              ) : availableSlots.length === 0 ? (
                <div className="p-3 bg-amber-50 text-amber-800 rounded-xl border border-amber-200">
                  No slots available on this date. Please pick another day.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1">
                  {availableSlots.map((slot) => {
                    const timeLabel = new Date(slot.startTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    const isSelected = selectedSlotTime === slot.startTime;
                    return (
                      <button
                        type="button"
                        key={slot.startTime}
                        onClick={() => setSelectedSlotTime(slot.startTime)}
                        className={`py-2 px-1 text-center rounded-lg border text-xs font-medium transition-colors ${
                          isSelected
                            ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {timeLabel}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Duration & Required Credits</label>
              <div className="grid grid-cols-4 gap-2">
                {[15, 30, 45, 60].map((mins) => {
                  const cr = mins <= 15 ? 1 : mins <= 30 ? 2 : mins <= 45 ? 3 : 4;
                  return (
                    <button
                      type="button"
                      key={mins}
                      onClick={() => setBookingDuration(mins)}
                      className={`p-2 rounded-xl border text-center transition-colors ${
                        bookingDuration === mins
                          ? 'bg-brand-50 border-brand-500 text-brand-700 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div>{mins}m</div>
                      <div className="text-[10px] text-brand-600">{cr} cr</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-100 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-800">Credits to Escrow:</span>
                <p className="text-[11px] text-slate-500">Your balance: {user?.availableCredits || 0} credits</p>
              </div>
              <span className="text-base font-extrabold text-brand-700">
                {requiredCredits} Credits
              </span>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setBookingModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                loading={bookingLoading}
                disabled={availableSlots.length === 0 || !selectedSlotTime}
                onClick={handleConfirmBooking}
              >
                Confirm & Escrow Credits
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8">
          <LoadingSkeleton />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
