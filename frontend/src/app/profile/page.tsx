'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  User,
  Star,
  MapPin,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Edit2,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { Button, Card, Badge, Modal, RatingStars, LoadingSkeleton } from '../../components/UI';

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Edit Profile Modal
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  // Availability Management Modal
  const [availOpen, setAvailOpen] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [availLoading, setAvailLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      const data = await api.get('/users/me');
      setProfile(data);
      setFullName(data.fullName);
      setBio(data.bio || '');
      setLocation(data.location || '');
      setAvatarUrl(data.avatarUrl || '');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchProfile().finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await api.patch('/users/me', { fullName, bio, location, avatarUrl });
      await fetchProfile();
      await refreshUser();
      setEditOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleAddAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setAvailLoading(true);
    try {
      await api.post('/availability', {
        dayOfWeek: Number(dayOfWeek),
        startTime,
        endTime,
        slotDurationMinutes: Number(slotDuration),
      });
      await fetchProfile();
      setAvailOpen(false);
    } catch (err: any) {
      alert(err.message || 'Failed to add availability slot.');
    } finally {
      setAvailLoading(false);
    }
  };

  const handleDeleteAvailability = async (id: string) => {
    try {
      await api.delete(`/availability/${id}`);
      await fetchProfile();
    } catch (err: any) {
      alert(err.message || 'Failed to remove availability.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Banner */}
      <Card className="p-8 bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={profile?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
              alt={profile?.fullName}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-white/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{profile?.fullName}</h1>
                <Badge variant="cyan">{profile?.role}</Badge>
              </div>
              <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {profile?.location || 'India'} • Member since{' '}
                {new Date(profile?.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}
              </p>
              <div className="mt-2">
                <RatingStars
                  rating={profile?.stats?.averageRating || 5.0}
                  totalReviews={profile?.stats?.totalReviews || 0}
                  size="sm"
                />
              </div>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => setEditOpen(true)}
            className="bg-white/10 text-white hover:bg-white/20 border border-white/20"
          >
            <Edit2 className="w-4 h-4 mr-1.5" />
            Edit Profile
          </Button>
        </div>

        {profile?.bio && (
          <p className="mt-6 pt-6 border-t border-white/10 text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            {profile.bio}
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Availability & Reviews */}
        <div className="lg:col-span-2 space-y-8">
          {/* Availability Settings */}
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-brand-600" />
                  Your Weekly Availability Schedule
                </h2>
                <p className="text-xs text-slate-500">
                  Learners can book 1-to-1 sessions during these recurring time slots.
                </p>
              </div>
              <Button size="sm" onClick={() => setAvailOpen(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Slot
              </Button>
            </div>

            {profile?.availabilities?.length === 0 ? (
              <Card className="text-center py-6 text-xs text-slate-400">
                No active availability slots. Add recurring slots so peers can schedule sessions with you.
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile?.availabilities?.map((slot: any) => (
                  <Card key={slot.id} className="p-3.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-xs text-slate-800">
                        {dayNames[slot.dayOfWeek]}
                      </span>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {slot.startTime} – {slot.endTime} ({slot.slotDurationMinutes}m slots)
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteAvailability(slot.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Reviews Received */}
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              Recent Peer Reviews ({profile?.stats?.totalReviews || 0})
            </h2>

            {profile?.recentReviews?.length === 0 ? (
              <Card className="text-center py-6 text-xs text-slate-400">
                No reviews received yet. Complete teaching sessions to build your peer reputation!
              </Card>
            ) : (
              <div className="space-y-3">
                {profile?.recentReviews?.map((rev: any) => (
                  <Card key={rev.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.reviewer?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt={rev.reviewer?.fullName}
                          className="w-7 h-7 rounded-lg object-cover"
                        />
                        <span className="text-xs font-bold text-slate-800">
                          {rev.reviewer?.fullName}
                        </span>
                      </div>
                      <RatingStars rating={rev.rating} size="sm" />
                    </div>
                    {rev.comment && <p className="text-xs text-slate-600 italic">&ldquo;{rev.comment}&rdquo;</p>}
                    <span className="text-[10px] text-slate-400 block">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Stats Summary */}
        <div className="space-y-6">
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4">Teaching & Learning Impact</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-brand-50/60 rounded-xl flex items-center justify-between">
                <span className="text-slate-600">Teaching Completed</span>
                <span className="font-bold text-brand-700">{profile?.stats?.teachingHours || 0} Hours</span>
              </div>
              <div className="p-3 bg-purple-50/60 rounded-xl flex items-center justify-between">
                <span className="text-slate-600">Learning Completed</span>
                <span className="font-bold text-purple-700">{profile?.stats?.learningHours || 0} Hours</span>
              </div>
              <div className="p-3 bg-emerald-50/60 rounded-xl flex items-center justify-between">
                <span className="text-slate-600">Total Credits Earned</span>
                <span className="font-bold text-emerald-700">{profile?.credits?.totalEarned || 0} Credits</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile Details">
        <form onSubmit={handleUpdateProfile} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru, India"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Avatar Image URL</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={editLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Availability Modal */}
      <Modal isOpen={availOpen} onClose={() => setAvailOpen(false)} title="Add Weekly Availability Slot">
        <form onSubmit={handleAddAvailability} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Day of the Week</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {dayNames.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Time (HH:MM)</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Time (HH:MM)</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Session Slot Length</label>
            <select
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes</option>
              <option value="45">45 Minutes</option>
              <option value="60">60 Minutes</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAvailOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={availLoading}>
              Save Slot
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
