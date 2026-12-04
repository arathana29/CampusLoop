import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  Clock,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api/client';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || 'Computer Science');
  const [yearOfStudy, setYearOfStudy] = useState(user?.yearOfStudy || 'Junior (3rd Year)');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [skillsToLearn, setSkillsToLearn] = useState(user?.skillsToLearn || '');
  const [availabilitySchedule, setAvailabilitySchedule] = useState(user?.availabilitySchedule || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await api.put('/auth/profile', {
        fullName,
        department,
        yearOfStudy,
        bio,
        avatarUrl,
        skillsToLearn,
        availabilitySchedule,
      });

      await refreshUser();
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-cream-400">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Student Profile & Learning Preferences
        </h1>
        <p className="text-xs sm:text-sm text-forest-600 mt-1">
          Customize your campus identity, target subjects to learn, and weekly meeting hours.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-terracotta-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
        {/* Avatar Select */}
        <div>
          <label className="block text-xs font-bold text-forest-800 mb-2">
            Profile Avatar
          </label>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xl ring-2 ring-forest-800/10 shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                fullName.charAt(0) || 'U'
              )}
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-forest-600 block">Pick an avatar portrait:</span>
              <div className="flex items-center gap-2">
                {sampleAvatars.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`w-9 h-9 rounded-full overflow-hidden ring-2 transition-transform hover:scale-105 ${
                      avatarUrl === url ? 'ring-forest-800' : 'ring-transparent opacity-75'
                    }`}
                  >
                    <img src={url} alt={`avatar-${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Identity & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-800 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-800 mb-1">College Domain</label>
            <input
              type="text"
              disabled
              value={user?.collegeDomain || 'campus.edu'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream-200 border border-cream-300 text-xs sm:text-sm text-forest-500 cursor-not-allowed font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-800 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-800 mb-1">Year of Study</label>
            <input
              type="text"
              value={yearOfStudy}
              onChange={(e) => setYearOfStudy(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-xs font-bold text-forest-800 mb-1">
            Personal Bio & Academic Interests
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your interests, what you study, and how you enjoy helping peers..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
          />
        </div>

        {/* Skills to Learn */}
        <div>
          <label className="block text-xs font-bold text-forest-800 mb-1">
            Skills I Want to Learn (Comma separated)
          </label>
          <input
            type="text"
            value={skillsToLearn}
            onChange={(e) => setSkillsToLearn(e.target.value)}
            placeholder="e.g. Figma, French, Calculus, React, Financial Modeling"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
          />
          <p className="text-[10px] text-forest-500 mt-1">
            Used by the recommendation engine to surface matching peer tutors in your dashboard.
          </p>
        </div>

        {/* Availability Schedule */}
        <div>
          <label className="block text-xs font-bold text-forest-800 mb-1">
            My Campus Meeting Schedule
          </label>
          <input
            type="text"
            value={availabilitySchedule}
            onChange={(e) => setAvailabilitySchedule(e.target.value)}
            placeholder="e.g. Tuesdays & Thursdays 4-8 PM, Weekends 10 AM - 2 PM"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
          />
        </div>

        <div className="pt-4 border-t border-cream-300 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
