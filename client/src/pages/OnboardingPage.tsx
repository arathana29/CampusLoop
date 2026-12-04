import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  BookOpen,
  Calendar,
  User,
  ArrowRight,
  CheckCircle2,
  Coins,
  Repeat,
} from 'lucide-react';
import { api } from '../api/client';

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [bio, setBio] = useState(user?.bio || '');
  const [skillsToLearn, setSkillsToLearn] = useState(user?.skillsToLearn || 'Data Structures, Figma, French');
  const [availabilitySchedule, setAvailabilitySchedule] = useState(
    user?.availabilitySchedule || 'Weekdays after 4:00 PM, Weekends 10 AM - 2 PM'
  );

  // Optional skill to teach
  const [offerSkill, setOfferSkill] = useState(true);
  const [skillTitle, setSkillTitle] = useState('');
  const [skillCategory, setSkillCategory] = useState('Programming');
  const [skillProficiency, setSkillProficiency] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'>('Advanced');
  const [skillDescription, setSkillDescription] = useState('');
  const [skillOutcomes, setSkillOutcomes] = useState('');
  const [hourlyCreditCost, setHourlyCreditCost] = useState(15);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      // 1. Update onboarding profile details
      await api.put('/auth/onboarding', {
        bio,
        skillsToLearn,
        availabilitySchedule,
        avatarUrl: user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      });

      // 2. If student chose to publish their first skill offering
      if (offerSkill && skillTitle.trim() && skillDescription.trim()) {
        try {
          await api.post('/skills', {
            title: skillTitle.trim(),
            category: skillCategory,
            proficiency: skillProficiency,
            description: skillDescription.trim(),
            learningOutcomes: skillOutcomes.trim() || 'Master practical concepts and hands-on problem solving.',
            hourlyCreditCost,
            availability: availabilitySchedule,
            tags: `${skillTitle}, ${skillCategory}`,
          });
        } catch (skillErr) {
          console.warn('Initial skill listing creation warning:', skillErr);
        }
      }

      await refreshUser();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error('Failed to complete onboarding:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Step Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-forest-700">
          <span>Campus Onboarding</span>
          <span>Step {step} of 3</span>
        </div>
        <div className="w-full bg-cream-400 h-2 rounded-full overflow-hidden">
          <div
            className="bg-forest-800 h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
                Profile Customization
              </span>
              <h2 className="text-2xl font-extrabold text-forest-900 mt-1">
                Tell classmates about yourself
              </h2>
              <p className="text-xs text-forest-600 mt-1">
                A brief bio helps peer tutors and learners know your background.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">Your Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Sophomore CS major passionate about web dev and algorithm puzzles. Happy to help peers with coursework!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                Availability Schedule
              </label>
              <input
                type="text"
                value={availabilitySchedule}
                onChange={(e) => setAvailabilitySchedule(e.target.value)}
                placeholder="e.g. Tuesdays & Thursdays 4-8 PM, Weekends 10 AM - 2 PM"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 rounded-xl bg-forest-800 text-cream-200 font-bold text-sm hover:bg-forest-900 flex items-center gap-1.5 transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-in fade-in">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600">
                Recommendation Interests
              </span>
              <h2 className="text-2xl font-extrabold text-forest-900 mt-1">
                What skills do you want to learn?
              </h2>
              <p className="text-xs text-forest-600 mt-1">
                Our recommendation engine uses these keywords to suggest relevant peer tutors and study resources.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                Target Topics & Courses (Comma separated)
              </label>
              <input
                type="text"
                value={skillsToLearn}
                onChange={(e) => setSkillsToLearn(e.target.value)}
                placeholder="e.g. Data Structures, React, Linear Algebra, French, Figma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-cream-200 border border-cream-300 text-xs text-forest-800 space-y-1">
              <p className="font-bold">💡 Popular campus topics this semester:</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Python', 'Calculus III', 'Figma UX', 'French 101', 'Machine Learning', 'Accounting'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSkillsToLearn((prev) => (prev ? `${prev}, ${tag}` : tag))
                      }
                      className="px-2 py-0.5 rounded-md bg-white text-[11px] font-semibold text-forest-700 hover:bg-forest-50 border border-cream-300"
                    >
                      + {tag}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 rounded-xl bg-forest-800 text-cream-200 font-bold text-sm hover:bg-forest-900 flex items-center gap-1.5 transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-in fade-in">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                First Peer Listing
              </span>
              <h2 className="text-2xl font-extrabold text-forest-900 mt-1">
                Offer your first skill (Optional)
              </h2>
              <p className="text-xs text-forest-600 mt-1">
                Share what you know to earn campus credits and climb the leaderboard!
              </p>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                id="offerSkill"
                checked={offerSkill}
                onChange={(e) => setOfferSkill(e.target.checked)}
                className="w-4 h-4 rounded text-forest-800 accent-forest-800 cursor-pointer"
              />
              <label htmlFor="offerSkill" className="text-xs font-bold text-forest-800 cursor-pointer">
                I'd like to publish a skill listing right now
              </label>
            </div>

            {offerSkill && (
              <div className="space-y-3 p-4 rounded-2xl bg-cream-100 border border-cream-400">
                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">
                    Skill Title
                  </label>
                  <input
                    type="text"
                    value={skillTitle}
                    onChange={(e) => setSkillTitle(e.target.value)}
                    placeholder="e.g. Intro to Python & Object-Oriented Programming"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-forest-800 mb-1">Category</label>
                    <select
                      value={skillCategory}
                      onChange={(e) => setSkillCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs text-forest-900"
                    >
                      {['Programming', 'Design', 'Mathematics', 'Science', 'Languages', 'Business', 'Music', 'Exam Prep'].map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-forest-800 mb-1">
                      Rate (Credits/hr)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={hourlyCreditCost}
                      onChange={(e) => setHourlyCreditCost(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs text-forest-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">
                    Description & What We Will Cover
                  </label>
                  <textarea
                    rows={2}
                    value={skillDescription}
                    onChange={(e) => setSkillDescription(e.target.value)}
                    placeholder="Explain what concepts you will guide classmates through..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs text-forest-900"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinish}
                className="px-8 py-3 rounded-xl bg-forest-800 text-cream-200 font-bold text-sm hover:bg-forest-900 flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Enter Student Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
