import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Coins,
  Repeat,
  Calendar,
  Sparkles,
  BookOpen,
  Award,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Flame,
  MessageSquare,
  Star,
  ExternalLink,
} from 'lucide-react';
import { api } from '../../api/client';
import { Exchange, Skill, Resource, CreditTransaction, Achievement } from '../../types';

export const DashboardOverview: React.FC = () => {
  const { user } = useAuth();

  const [activeExchanges, setActiveExchanges] = useState<Exchange[]>([]);
  const [recommendedSkills, setRecommendedSkills] = useState<Skill[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<CreditTransaction[]>([]);
  const [offeredSkills, setOfferedSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [exchangesRes, recRes, ledgerRes, skillsRes] = await Promise.all([
          api.get<{ exchanges: Exchange[] }>('/exchanges/my?role=all'),
          api.get<{ recommended: Skill[] }>('/skills/recommended'),
          api.get<{ transactions: CreditTransaction[] }>('/credits/transactions?limit=4'),
          api.get<{ skills: Skill[] }>(`/skills?userId=${user?.id}&limit=4`),
        ]);

        setActiveExchanges(exchangesRes.exchanges || []);
        setRecommendedSkills(recRes.recommended || []);
        setRecentTransactions(ledgerRes.transactions || []);
        setOfferedSkills(
          (skillsRes.skills || []).filter((s) => s.userId === user?.id)
        );
      } catch (err) {
        console.error('Error fetching dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Segregate upcoming scheduled sessions and pending requests
  const pendingRequests = activeExchanges.filter(
    (e) => e.status === 'PENDING' && e.teacherId === user?.id
  );
  const upcomingSessions = activeExchanges.filter(
    (e) => e.status === 'SCHEDULED' && e.sessionSchedule
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-cream-400">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
              Hello, {user?.fullName}!
            </h1>
            {user?.isVerified ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Verified Scholar
              </span>
            ) : (
              <Link
                to="/verify-email"
                className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200"
              >
                Verify Campus Email
              </Link>
            )}
          </div>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            {user?.department} • {user?.collegeName}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/dashboard/skills?action=new"
            className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>List a Skill</span>
          </Link>
          <Link
            to="/resources?action=upload"
            className="px-4 py-2 rounded-xl bg-white hover:bg-cream-100 text-forest-800 border border-cream-400 text-xs font-bold shadow-subtle flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-forest-600" />
            <span>Share Resource (+10)</span>
          </Link>
        </div>
      </div>

      {/* Credit Balance & Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Credit Card */}
        <div className="bg-forest-800 text-cream-200 rounded-3xl p-6 shadow-card flex flex-col justify-between border border-forest-700 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sage-300">
              Credit Balance
            </span>
            <div className="w-8 h-8 rounded-full bg-forest-900 flex items-center justify-center">
              <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
            </div>
          </div>
          <div className="my-4">
            <p className="text-4xl font-extrabold text-cream-100 tracking-tight">{user?.credits}</p>
            <p className="text-[11px] text-forest-200 mt-0.5">Non-monetary peer credits</p>
          </div>
          <Link
            to="/dashboard/credits"
            className="text-xs font-semibold text-sage-200 hover:text-white flex items-center gap-1 transition-colors pt-2 border-t border-forest-700/80"
          >
            <span>View credit ledger & history</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Study Streak */}
        <div className="bg-white rounded-3xl p-6 shadow-card border border-cream-400 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
              Campus Streak
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
          </div>
          <div className="my-4">
            <p className="text-4xl font-extrabold text-forest-900 tracking-tight">
              {user?.streakDays}{' '}
              <span className="text-lg font-normal text-forest-500">days</span>
            </p>
            <p className="text-[11px] text-forest-500 mt-0.5">Active weekly learning engagement</p>
          </div>
          <Link
            to="/dashboard/achievements"
            className="text-xs font-semibold text-forest-800 hover:text-forest-900 flex items-center gap-1 transition-colors pt-2 border-t border-cream-300"
          >
            <span>View streak badges</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Completed Exchanges */}
        <div className="bg-white rounded-3xl p-6 shadow-card border border-cream-400 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
              Sessions Taught
            </span>
            <div className="w-8 h-8 rounded-full bg-forest-50 flex items-center justify-center">
              <Repeat className="w-4 h-4 text-forest-800" />
            </div>
          </div>
          <div className="my-4">
            <p className="text-4xl font-extrabold text-forest-900 tracking-tight">
              {user?._count?.exchangesAsTeacher || 0}
            </p>
            <p className="text-[11px] text-forest-500 mt-0.5">
              Completed 1-on-1 swaps
            </p>
          </div>
          <Link
            to="/dashboard/exchanges"
            className="text-xs font-semibold text-forest-800 hover:text-forest-900 flex items-center gap-1 transition-colors pt-2 border-t border-cream-300"
          >
            <span>Manage sessions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* LoopBot AI Guide */}
        <div className="bg-gradient-to-br from-terracotta-50 to-cream-100 rounded-3xl p-6 shadow-card border border-terracotta-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600">
              LoopBot Guide
            </span>
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-subtle">
              <Sparkles className="w-4 h-4 text-terracotta-500" />
            </div>
          </div>
          <div className="my-4">
            <p className="text-sm font-bold text-forest-900 leading-snug">
              Need assistance mastering a course concept?
            </p>
            <p className="text-[11px] text-forest-600 mt-1">
              Ask LoopBot for tailored peer matches & study paths.
            </p>
          </div>
          <Link
            to="/dashboard/ai"
            className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center gap-1 transition-colors pt-2 border-t border-terracotta-200/60"
          >
            <span>Ask LoopBot Assistant</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Action Required: Pending Exchange Requests */}
      {pendingRequests.length > 0 && (
        <div className="bg-amber-50/90 rounded-3xl p-6 border border-amber-300 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-sm text-amber-900">
                Action Required: {pendingRequests.length} Pending Exchange Request(s)
              </h3>
            </div>
            <Link
              to="/dashboard/exchanges"
              className="text-xs font-bold text-amber-900 hover:underline"
            >
              Go to queue →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white p-4 rounded-2xl border border-amber-200 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-bold text-forest-900">
                    {req.learner.fullName}{' '}
                    <span className="text-forest-500 font-normal">
                      requested "{req.skill.title}"
                    </span>
                  </p>
                  <p className="text-[11px] text-forest-600 mt-0.5">Topic: {req.topic}</p>
                </div>
                <Link
                  to={`/dashboard/exchanges?id=${req.id}`}
                  className="px-3 py-1.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900 shrink-0"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Column Grid: Upcoming Sessions & Personalized Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols wide): Upcoming Sessions & Offered Skills */}
        <div className="lg:col-span-2 space-y-8">
          {/* Upcoming Sessions */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cream-300">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-forest-800" />
                <h2 className="text-lg font-bold text-forest-900">Upcoming Sessions</h2>
              </div>
              <Link
                to="/dashboard/exchanges"
                className="text-xs font-bold text-forest-700 hover:text-forest-900"
              >
                View all ({upcomingSessions.length})
              </Link>
            </div>

            {upcomingSessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-forest-500 space-y-2">
                <p>No confirmed upcoming sessions right now.</p>
                <Link
                  to="/explore"
                  className="inline-block px-4 py-2 rounded-xl bg-forest-800 text-cream-200 font-bold hover:bg-forest-900 transition-colors"
                >
                  Explore Peer Skills to Book
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingSessions.map((session) => {
                  const isTeacher = session.teacherId === user?.id;
                  const partner = isTeacher ? session.learner : session.teacher;
                  const dateStr = session.sessionSchedule
                    ? new Date(session.sessionSchedule.scheduledAt).toLocaleString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Time pending';

                  return (
                    <div
                      key={session.id}
                      className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-cream-200/70 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-forest-50 text-forest-800 border border-forest-200">
                            {isTeacher ? 'Teaching' : 'Learning'}
                          </span>
                          <span className="text-xs font-bold text-forest-900">
                            {session.skill.title}
                          </span>
                        </div>
                        <p className="text-xs text-forest-600">
                          With {partner.fullName} ({partner.department})
                        </p>
                        <div className="flex items-center gap-4 text-[11px] text-forest-500 pt-0.5">
                          <span className="flex items-center gap-1 font-semibold text-forest-800">
                            <Clock className="w-3.5 h-3.5" /> {dateStr}
                          </span>
                          <span className="truncate max-w-xs">
                            📍 {session.sessionSchedule?.meetingLocation}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/dashboard/messages?peer=${partner.id}`}
                          className="p-2 rounded-xl bg-white text-forest-800 border border-cream-400 hover:bg-cream-50"
                          title="Message peer"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/dashboard/exchanges?id=${session.id}`}
                          className="px-3.5 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold"
                        >
                          Details & Actions
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Offered Skills Preview */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cream-300">
              <div className="flex items-center gap-2">
                <Repeat className="w-5 h-5 text-forest-800" />
                <h2 className="text-lg font-bold text-forest-900">My Offered Skills</h2>
              </div>
              <Link
                to="/dashboard/skills"
                className="text-xs font-bold text-forest-700 hover:text-forest-900"
              >
                Manage listings ({offeredSkills.length})
              </Link>
            </div>

            {offeredSkills.length === 0 ? (
              <div className="p-8 text-center text-xs text-forest-500 space-y-2">
                <p>You haven't listed any skills yet. Share your knowledge to earn credits!</p>
                <Link
                  to="/dashboard/skills?action=new"
                  className="inline-block px-4 py-2 rounded-xl bg-forest-800 text-cream-200 font-bold hover:bg-forest-900 transition-colors"
                >
                  Create Your First Listing
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {offeredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-forest-800">{skill.category}</span>
                        <span className="text-forest-900 font-extrabold">{skill.hourlyCreditCost} credits</span>
                      </div>
                      <h4 className="text-xs font-bold text-forest-900 line-clamp-1">{skill.title}</h4>
                      <p className="text-[11px] text-forest-600 line-clamp-2 mt-1">{skill.description}</p>
                    </div>
                    <div className="pt-3 mt-3 border-t border-cream-200 flex items-center justify-between text-[10px] text-forest-500">
                      <span>{skill.availability}</span>
                      <Link
                        to={`/skills/${skill.id}`}
                        className="font-bold text-forest-800 hover:underline"
                      >
                        Preview →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Personalized Recommendations & Activity Ledger */}
        <div className="space-y-8">
          {/* Personalized Recommendations with Match Reasoning */}
          <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cream-300">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-forest-900">Recommended For You</h3>
              </div>
              <Link to="/explore" className="text-[11px] font-semibold text-forest-700 hover:underline">
                Explore All
              </Link>
            </div>

            <div className="space-y-3">
              {recommendedSkills.slice(0, 3).map((skill) => (
                <div
                  key={skill.id}
                  className="p-3.5 rounded-2xl bg-cream-100 border border-cream-300 space-y-2 hover:bg-cream-200/70 transition-colors"
                >
                  {skill.matchReason && (
                    <div className="text-[10px] font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 truncate">
                      💡 {skill.matchReason}
                    </div>
                  )}

                  <Link to={`/skills/${skill.id}`}>
                    <h4 className="text-xs font-bold text-forest-900 hover:text-forest-700 line-clamp-1">
                      {skill.title}
                    </h4>
                  </Link>

                  <div className="flex items-center justify-between text-[11px] text-forest-600">
                    <span>By {skill.user.fullName}</span>
                    <span className="font-bold text-forest-900">{skill.hourlyCreditCost} credits</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Credit Activity Ledger */}
          <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cream-300">
              <div className="flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-forest-800" />
                <h3 className="text-sm font-bold text-forest-900">Recent Transactions</h3>
              </div>
              <Link to="/dashboard/credits" className="text-[11px] font-semibold text-forest-700 hover:underline">
                Full Ledger
              </Link>
            </div>

            <div className="space-y-2.5">
              {recentTransactions.length === 0 ? (
                <p className="text-xs text-forest-500 py-3 text-center">No transactions recorded yet.</p>
              ) : (
                recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-2.5 rounded-xl bg-cream-100 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5 truncate max-w-[180px]">
                      <p className="font-semibold text-forest-900 truncate">{tx.description}</p>
                      <p className="text-[10px] text-forest-500">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`font-mono font-bold ${
                        tx.isPositive ? 'text-emerald-700' : 'text-terracotta-600'
                      }`}
                    >
                      {tx.displayAmount}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
