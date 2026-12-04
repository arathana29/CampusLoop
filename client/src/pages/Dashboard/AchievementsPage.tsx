import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Award,
  Flame,
  CheckCircle2,
  Lock,
  Sparkles,
  Coins,
  Repeat,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../api/client';
import { Achievement } from '../../types';

export const AchievementsPage: React.FC = () => {
  const { user } = useAuth();

  const [achievements, setAchievements] = useState<Achievement[]>([
    {
      id: '1',
      code: 'CAMPUS_VERIFIED',
      title: 'Verified Scholar',
      description: 'Confirmed official institutional college email domain (@campus.edu, @stanford.edu).',
      iconName: 'ShieldCheck',
      badgeColor: '#183D32',
      points: 15,
      unlocked: user?.isVerified || false,
    },
    {
      id: '2',
      code: 'FIRST_SWAP',
      title: 'First Loop',
      description: 'Completed your very first 1-on-1 peer skill exchange session.',
      iconName: 'Repeat',
      badgeColor: '#D96B43',
      points: 20,
      unlocked: (user?._count?.exchangesAsTeacher || 0) + (user?._count?.exchangesAsLearner || 0) > 0,
    },
    {
      id: '3',
      code: 'FIRST_SKILL_LISTED',
      title: 'Skill Sharer',
      description: 'Published your first skill listing to teach fellow students.',
      iconName: 'Sparkles',
      badgeColor: '#8F9E8B',
      points: 10,
      unlocked: (user?._count?.skills || 0) > 0,
    },
    {
      id: '4',
      code: 'RESOURCE_SHARER',
      title: 'Campus Contributor',
      description: 'Uploaded high-quality course study material to the campus repository.',
      iconName: 'BookOpen',
      badgeColor: '#3D755D',
      points: 25,
      unlocked: (user?._count?.resources || 0) > 0,
    },
    {
      id: '5',
      code: 'PEER_TUTOR_5',
      title: 'Master Mentor',
      description: 'Taught 5 or more peer learning sessions with positive reviews.',
      iconName: 'Award',
      badgeColor: '#C3562F',
      points: 50,
      unlocked: (user?._count?.exchangesAsTeacher || 0) >= 5,
    },
    {
      id: '6',
      code: 'CREDIT_CENTURION',
      title: 'Credit Titan',
      description: 'Accumulated over 100 learning credits through genuine peer growth.',
      iconName: 'Coins',
      badgeColor: '#2C5E4A',
      points: 40,
      unlocked: (user?.credits || 0) >= 100,
    },
    {
      id: '7',
      code: 'STREAK_MASTER',
      title: 'Consistency Star',
      description: 'Maintained a 5+ day active weekly study engagement streak.',
      iconName: 'Flame',
      badgeColor: '#D96B43',
      points: 30,
      unlocked: (user?.streakDays || 1) >= 5,
    },
  ]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalPoints = achievements
    .filter((a) => a.unlocked)
    .reduce((acc, a) => acc + a.points, 0);

  // Calculate Campus Level
  let levelTitle = 'Level 1: Novice Scholar';
  if (totalPoints >= 100) levelTitle = 'Level 5: Campus Legend';
  else if (totalPoints >= 65) levelTitle = 'Level 4: Master Mentor';
  else if (totalPoints >= 35) levelTitle = 'Level 3: Active Scholar';
  else if (totalPoints >= 15) levelTitle = 'Level 2: Campus Explorer';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-cream-400">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Achievements, Levels & Campus Badges
        </h1>
        <p className="text-xs sm:text-sm text-forest-600 mt-1">
          Honors awarded strictly for genuine peer teaching, community contributions, and active streaks.
        </p>
      </div>

      {/* Level Summary Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-2xl shadow-subtle">
            <Award className="w-8 h-8 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
              Current Rank
            </span>
            <h2 className="text-xl font-extrabold text-forest-900">{levelTitle}</h2>
            <p className="text-xs text-forest-600 mt-0.5">
              {totalPoints} Achievement Points Earned • {unlockedCount} of {achievements.length} Badges Unlocked
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-cream-100 border border-cream-300">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <p className="text-xs font-bold text-forest-900">
              {user?.streakDays} Day Active Streak
            </p>
            <p className="text-[11px] text-forest-500">Log in & swap weekly to maintain</p>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((ach) => (
          <div
            key={ach.id}
            className={`rounded-3xl p-6 border shadow-card flex flex-col justify-between transition-all ${
              ach.unlocked
                ? 'bg-white border-cream-400'
                : 'bg-cream-100/50 border-cream-300 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold"
                  style={{
                    backgroundColor: ach.unlocked ? `${ach.badgeColor}15` : '#E5E1D2',
                    color: ach.unlocked ? ach.badgeColor : '#8F9E8B',
                  }}
                >
                  <Award className="w-6 h-6" />
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    ach.unlocked
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-cream-300 text-forest-500'
                  }`}
                >
                  {ach.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>

              <h3 className="font-bold text-base text-forest-900">{ach.title}</h3>
              <p className="text-xs text-forest-600 mt-2 leading-relaxed">{ach.description}</p>
            </div>

            <div className="pt-4 mt-6 border-t border-cream-200 flex items-center justify-between text-xs font-bold text-forest-700">
              <span>+{ach.points} Points</span>
              {ach.unlocked ? (
                <span className="flex items-center gap-1 text-emerald-700 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Earned
                </span>
              ) : (
                <span className="flex items-center gap-1 text-forest-400 text-[11px]">
                  <Lock className="w-3.5 h-3.5" /> Complete criteria
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
