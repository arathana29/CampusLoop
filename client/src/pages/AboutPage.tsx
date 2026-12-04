import React from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat,
  ShieldCheck,
  Coins,
  Heart,
  Scale,
  Sparkles,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-50 border border-forest-200 text-xs font-semibold text-forest-800">
          <Repeat className="w-3.5 h-3.5 text-sage-500" />
          <span>The Campus Loop Philosophy</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-forest-900 tracking-tight">
          Your Skills. Their Growth. <br />
          <span className="text-forest-700">One Campus.</span>
        </h1>
        <p className="text-base sm:text-lg text-forest-700 max-w-2xl mx-auto leading-relaxed">
          We believe knowledge should flow freely across dorms, departments, and study pods. Campus Loop is a college-exclusive peer barter ecosystem where money is eliminated.
        </p>
      </div>

      {/* Core Principles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center">
            <Scale className="w-6 h-6 text-forest-700" />
          </div>
          <h3 className="text-lg font-bold text-forest-900">1. Equal Academic Dignity</h3>
          <p className="text-xs sm:text-sm text-forest-600 leading-relaxed">
            A freshman struggling in Python can teach Spanish pronunciation to a senior engineer. Every student possesses skills worthy of exchange, regardless of bank balance or background.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-terracotta-50 text-terracotta-800 flex items-center justify-center">
            <Coins className="w-6 h-6 text-terracotta-500" />
          </div>
          <h3 className="text-lg font-bold text-forest-900">2. Non-Monetary Ledger</h3>
          <p className="text-xs sm:text-sm text-forest-600 leading-relaxed">
            By strictly prohibiting cash payments and payment gateways, Campus Loop shields student life from commodification. Credits reflect genuine time and effort invested in peers.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sage-100 text-forest-800 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-sage-600" />
          </div>
          <h3 className="text-lg font-bold text-forest-900">3. The Feynman Effect</h3>
          <p className="text-xs sm:text-sm text-forest-600 leading-relaxed">
            Teaching is the highest form of learning. When you distill complex algorithms or design systems for a fellow student, your own mastery deepens exponentially.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="text-lg font-bold text-forest-900">4. College Verified Community</h3>
          <p className="text-xs sm:text-sm text-forest-600 leading-relaxed">
            Campus Loop requires institutional email addresses (@stanford.edu, @mit.edu, @berkeley.edu). You know exactly who you're meeting at the library.
          </p>
        </div>
      </div>

      {/* Trust, Pledge & Disputes Details */}
      <div id="pledge" className="bg-white rounded-3xl p-8 sm:p-10 border border-cream-400 shadow-card space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-forest-800 text-cream-200 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-sage-300" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-forest-900">The Campus Loop Community Pledge</h2>
            <p className="text-xs text-forest-500">Every member agrees to these mutual standards</p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-forest-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-cream-200/80 border border-cream-300 space-y-1">
            <h4 className="font-bold text-forest-900">1. Punctuality & Respect</h4>
            <p>Show up on time for scheduled sessions (whether physical in the library or virtual). If an emergency occurs, notify your peer mentor at least 2 hours in advance.</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-200/80 border border-cream-300 space-y-1">
            <h4 className="font-bold text-forest-900">2. Academic Integrity</h4>
            <p>Peer sessions are designed for conceptual explanation, code review, and guided problem-solving. Completing graded assignments, exams, or homework for another student is strictly forbidden.</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-200/80 border border-cream-300 space-y-1" id="disputes">
            <h4 className="font-bold text-forest-900">3. Fair Dispute Resolution</h4>
            <p>If a peer mentor fails to show up or breaches session etiquette, learners can trigger an immediate dispute. Campus administrators review logs and refund escrowed credits promptly.</p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-4">
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-forest-800 text-cream-300 font-bold text-sm shadow-card hover:bg-forest-900 transition-colors"
        >
          <span>Join the Campus Loop</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
