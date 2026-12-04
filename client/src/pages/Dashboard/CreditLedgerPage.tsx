import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Award,
  ShieldCheck,
  Star,
  Flame,
  ArrowRight,
  BookOpen,
  Repeat,
  Info,
} from 'lucide-react';
import { api } from '../../api/client';
import { CreditTransaction } from '../../types';

export const CreditLedgerPage: React.FC = () => {
  const { user } = useAuth();

  const [balanceData, setBalanceData] = useState<{
    credits: number;
    streakDays: number;
    totalEarned: number;
    totalSpent: number;
  }>({
    credits: user?.credits || 50,
    streakDays: user?.streakDays || 1,
    totalEarned: 0,
    totalSpent: 0,
  });

  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'ledger' | 'leaderboard'>('ledger');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [balRes, txRes, leadRes] = await Promise.all([
          api.get('/credits/balance'),
          api.get<{ transactions: CreditTransaction[] }>('/credits/transactions?limit=30'),
          api.get<{ leaderboard: any[] }>('/credits/leaderboard'),
        ]);

        setBalanceData(balRes);
        setTransactions(txRes.transactions || []);
        setLeaderboard(leadRes.leaderboard || []);
      } catch (err) {
        console.error('Failed to load credit ledger:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="space-y-1 pb-4 border-b border-cream-400">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Campus Learning Credit Ledger
        </h1>
        <p className="text-xs sm:text-sm text-forest-600">
          Closed, non-monetary academic currency backed by atomic ACID transactions.
        </p>
      </div>

      {/* Non-Monetary System Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-forest-800 text-cream-200 border border-forest-700 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-forest-900 text-amber-400 flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-bold text-cream-100 text-sm">
              100% Cashless Peer Growth Model
            </p>
            <p className="text-forest-200 leading-relaxed max-w-2xl">
              Payment gateways and real-money deposits are intentionally prohibited. Credits can only be earned by peer teaching (+15 to 30/hr) or sharing high-quality study resources (+10).
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[10px] text-forest-300 uppercase tracking-wider block font-semibold">
            Your Balance
          </span>
          <span className="text-3xl font-extrabold text-cream-100 font-mono">
            {balanceData.credits}
          </span>
          <span className="text-xs text-forest-300 ml-1">credits</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-forest-600">
            <span>Lifetime Earned</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700 font-mono">
            +{balanceData.totalEarned}
          </p>
          <p className="text-[11px] text-forest-500">Credits earned via teaching & sharing</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-forest-600">
            <span>Lifetime Spent</span>
            <TrendingDown className="w-4 h-4 text-terracotta-500" />
          </div>
          <p className="text-3xl font-extrabold text-terracotta-600 font-mono">
            -{balanceData.totalSpent}
          </p>
          <p className="text-[11px] text-forest-500">Credits invested in peer learning</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-forest-600">
            <span>Weekly Study Streak</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <p className="text-3xl font-extrabold text-forest-900 font-mono">
            {balanceData.streakDays} <span className="text-lg font-normal">Days</span>
          </p>
          <p className="text-[11px] text-forest-500">Consecutive weekly active engagement</p>
        </div>
      </div>

      {/* Tabs: Ledger vs Leaderboard */}
      <div className="flex items-center gap-2 border-b border-cream-400 pb-2">
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'ledger'
              ? 'bg-forest-800 text-cream-200 shadow-subtle'
              : 'text-forest-700 hover:bg-cream-300'
          }`}
        >
          Transaction Ledger ({transactions.length})
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
            activeTab === 'leaderboard'
              ? 'bg-terracotta-500 text-white shadow-subtle'
              : 'text-terracotta-600 hover:bg-terracotta-50'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Campus Leaderboard ({leaderboard.length})</span>
        </button>
      </div>

      {/* Tab 1: Ledger Table */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card overflow-hidden">
          <div className="p-6 border-b border-cream-300 flex items-center justify-between">
            <h3 className="font-bold text-sm text-forest-900">
              Audit-Protected Transaction History
            </h3>
            <span className="text-xs text-forest-500">Showing recent 30 events</span>
          </div>

          {isLoading ? (
            <div className="p-8 text-center text-xs text-forest-500">Loading ledger...</div>
          ) : transactions.length === 0 ? (
            <div className="p-12 text-center text-xs text-forest-500">No transactions yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-cream-100 text-forest-700 font-bold border-b border-cream-300">
                  <tr>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Type</th>
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-cream-100/60 transition-colors">
                      <td className="px-6 py-4 text-forest-500 whitespace-nowrap">
                        {new Date(t.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            t.type === 'WELCOME_BONUS'
                              ? 'bg-amber-100 text-amber-900'
                              : t.type === 'SKILL_EXCHANGE'
                              ? 'bg-forest-100 text-forest-900'
                              : t.type === 'RESOURCE_REWARD'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-cream-300 text-forest-800'
                          }`}
                        >
                          {t.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-forest-800 font-medium max-w-md truncate">
                        {t.description}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap font-mono font-extrabold">
                        <span
                          className={
                            t.isPositive ? 'text-emerald-700' : 'text-terracotta-600'
                          }
                        >
                          {t.displayAmount}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Campus Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card overflow-hidden">
          <div className="p-6 border-b border-cream-300">
            <h3 className="font-bold text-sm text-forest-900">
              Campus Top Peer Mentors & Contributors
            </h3>
            <p className="text-xs text-forest-500 mt-0.5">
              Ranked by verified completed sessions, resources shared, and peer reviews.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 text-forest-700 font-bold border-b border-cream-300">
                <tr>
                  <th className="px-6 py-3.5">Rank</th>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5 text-center">Sessions Taught</th>
                  <th className="px-6 py-3.5 text-center">Avg Rating</th>
                  <th className="px-6 py-3.5 text-right">Credits Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {leaderboard.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-cream-100/60 transition-colors">
                    <td className="px-6 py-4 font-extrabold text-forest-900">
                      {idx === 0 ? (
                        <span className="text-amber-500 text-base">🥇 #1</span>
                      ) : idx === 1 ? (
                        <span className="text-gray-400 text-base">🥈 #2</span>
                      ) : idx === 2 ? (
                        <span className="text-amber-700 text-base">🥉 #3</span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs">
                          {item.avatarUrl ? (
                            <img src={item.avatarUrl} alt={item.fullName} className="w-full h-full object-cover" />
                          ) : (
                            item.fullName.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-forest-900">{item.fullName}</p>
                          <p className="text-[10px] text-forest-500">🔥 {item.streakDays} Day Streak</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-forest-700">{item.department}</td>
                    <td className="px-6 py-4 text-center font-bold text-forest-900">
                      {item.completedSessions}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-forest-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {item.avgRating}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-extrabold text-forest-900">
                      {item.credits} credits
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
