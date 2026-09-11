'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../lib/auth-context';
import { api } from '../../../lib/api';
import { Plus, Trash2, BookOpen, GraduationCap, AlertCircle, CheckCircle2, Award } from 'lucide-react';
import { Button, Card, Badge, Modal, LoadingSkeleton, EmptyState } from '../../../components/UI';

export default function SkillsManagePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Skill Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [skillType, setSkillType] = useState<'TEACH' | 'LEARN'>('TEACH');
  const [skillName, setSkillName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('INTERMEDIATE');
  const [years, setYears] = useState('1');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      const data = await api.get('/users/me');
      setProfile(data);
    } catch (err: any) {
      console.error('Failed to fetch profile in skills manage:', err);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([fetchProfile(), api.get('/skills/categories')])
        .then(([_, cats]) => {
          if (cats && Array.isArray(cats)) {
            setCategories(cats);
            if (cats.length > 0 && !categoryId) {
              setCategoryId(cats[0].id);
            }
          }
        })
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const openModal = (type: 'TEACH' | 'LEARN') => {
    setSkillType(type);
    setSkillName('');
    setNotes('');
    setYears('1');
    setExperienceLevel('INTERMEDIATE');
    setCategoryId(categories[0]?.id || '');
    setError(null);
    setModalOpen(true);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = skillName.trim();
    if (!trimmedName) {
      setError('Please enter a skill name.');
      return;
    }
    const catId = categoryId || categories[0]?.id;
    if (!catId) {
      setError('Please select a category.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const createdSkill = await api.post('/skills/user-skills', {
        skillName: trimmedName,
        categoryId: catId,
        type: skillType,
        experienceLevel,
        yearsOfExperience: parseFloat(years) || 0,
        notes: notes.trim() || undefined,
      });

      // Optimistically update local profile state for immediate UI feedback
      if (createdSkill) {
        setProfile((prev: any) => {
          if (!prev) return prev;
          if (skillType === 'TEACH') {
            const exists = (prev.skillsOffered || []).some((s: any) => s.id === createdSkill.id);
            return {
              ...prev,
              skillsOffered: exists ? prev.skillsOffered : [...(prev.skillsOffered || []), createdSkill],
            };
          } else {
            const exists = (prev.skillsDesired || []).some((s: any) => s.id === createdSkill.id);
            return {
              ...prev,
              skillsDesired: exists ? prev.skillsDesired : [...(prev.skillsDesired || []), createdSkill],
            };
          }
        });
      }

      setModalOpen(false);
      setSkillName('');
      setNotes('');
      // Fully synchronize from server
      await fetchProfile();
    } catch (err: any) {
      setError(err.message || 'Failed to add skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSkill = async (id: string) => {
    if (!confirm('Are you sure you want to remove this skill from your profile?')) return;
    try {
      // Optimistically remove from state
      setProfile((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          skillsOffered: (prev.skillsOffered || []).filter((s: any) => s.id !== id),
          skillsDesired: (prev.skillsDesired || []).filter((s: any) => s.id !== id),
        };
      });

      await api.delete(`/skills/user-skills/${id}`);
      await fetchProfile();
    } catch (err: any) {
      alert(err.message || 'Failed to remove skill.');
      await fetchProfile();
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const teachingSkills = profile?.skillsOffered || [];
  const learningSkills = profile?.skillsDesired || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage Skills</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Specify skills you can mentor to earn credits, and topics you want to learn.
          </p>
        </div>

        <Button onClick={() => openModal('TEACH')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add New Skill
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Skills Offered (TEACH) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-600" />
              Skills You Can Teach ({teachingSkills.length})
            </h2>
            <button
              onClick={() => openModal('TEACH')}
              className="text-xs text-brand-600 font-semibold hover:underline"
            >
              + Add Teaching Skill
            </button>
          </div>

          {teachingSkills.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No teaching skills added"
              description="Add at least one skill to appear in mentor search and earn credits."
            />
          ) : (
            <div className="space-y-3">
              {teachingSkills.map((s: any) => (
                <Card key={s.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{s.skill.name}</span>
                      <Badge variant="indigo">{s.experienceLevel}</Badge>
                      {s.yearsOfExperience && (
                        <span className="text-[11px] text-slate-400">
                          {s.yearsOfExperience} yrs exp
                        </span>
                      )}
                    </div>
                    {s.notes && <p className="text-xs text-slate-500 mt-1">{s.notes}</p>}
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block mt-1">
                      {s.skill.category?.name}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRemoveSkill(s.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Skills Desired (LEARN) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-purple-600" />
              Skills You Want To Learn ({learningSkills.length})
            </h2>
            <button
              onClick={() => openModal('LEARN')}
              className="text-xs text-purple-600 font-semibold hover:underline"
            >
              + Add Learning Wishlist
            </button>
          </div>

          {learningSkills.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No learning goals added"
              description="Add topics you want to learn so other peers can find you or suggest sessions."
            />
          ) : (
            <div className="space-y-3">
              {learningSkills.map((s: any) => (
                <Card key={s.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{s.skill.name}</span>
                      <Badge variant="violet">{s.experienceLevel}</Badge>
                    </div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block mt-1">
                      {s.skill.category?.name}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRemoveSkill(s.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Skill Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={skillType === 'TEACH' ? 'Offer a Teaching Skill' : 'Add Skill to Learn'}
      >
        <form onSubmit={handleAddSkill} className="space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Exchange Intent</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSkillType('TEACH')}
                className={`p-2 rounded-xl border font-bold text-center ${
                  skillType === 'TEACH'
                    ? 'bg-brand-50 border-brand-500 text-brand-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                I Can Teach (Earn Credits)
              </button>
              <button
                type="button"
                onClick={() => setSkillType('LEARN')}
                className={`p-2 rounded-xl border font-bold text-center ${
                  skillType === 'LEARN'
                    ? 'bg-purple-50 border-purple-500 text-purple-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                I Want to Learn (Spend Credits)
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Skill Name</label>
            <input
              type="text"
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="e.g. Next.js, System Design, Figma..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Experience Level</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="EXPERT">Expert</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Years of Experience</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Teaching Notes / Highlights</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Built 5 production apps, can help with architecture and code review."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Add to Profile
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
