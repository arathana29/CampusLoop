import React from 'react';
import { Link } from 'react-router-dom';
import { Repeat, ShieldCheck, Heart, Sparkles, BookOpen, Coins } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-forest-950 text-cream-400 pt-16 pb-12 border-t border-forest-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-forest-900/60">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-800 text-sage-200 flex items-center justify-center border border-forest-700">
                <Repeat className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-cream-200 tracking-tight">Campus Loop</span>
            </Link>
            <p className="text-xs text-forest-300 leading-relaxed">
              Your Skills. Their Growth. One Campus. A college-exclusive platform empowering verified students to teach, learn, and grow without financial barriers.
            </p>
            <div className="flex items-center gap-2 text-xs text-sage-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Restricted to verified college domains</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cream-200">Platform</h4>
            <ul className="space-y-2 text-xs text-forest-300">
              <li>
                <Link to="/explore" className="hover:text-cream-200 transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sage-400" /> Explore Peer Skills
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-cream-200 transition-colors flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-sage-400" /> Study Notes & Past Exams
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-cream-200 transition-colors">
                  How The Credit Loop Works
                </Link>
              </li>
              <li>
                <Link to="/dashboard/credits" className="hover:text-cream-200 transition-colors flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-300" /> Non-Monetary Credit Ledger
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cream-200">Trust & Community</h4>
            <ul className="space-y-2 text-xs text-forest-300">
              <li>
                <Link to="/about#pledge" className="hover:text-cream-200 transition-colors">
                  Campus Honor Pledge
                </Link>
              </li>
              <li>
                <Link to="/about#verification" className="hover:text-cream-200 transition-colors">
                  Institutional Verification
                </Link>
              </li>
              <li>
                <Link to="/about#disputes" className="hover:text-cream-200 transition-colors">
                  Dispute Resolution Process
                </Link>
              </li>
              <li>
                <Link to="/about#anti-fraud" className="hover:text-cream-200 transition-colors">
                  Anti-Cheating Credit System
                </Link>
              </li>
            </ul>
          </div>

          {/* Demo & Architecture note */}
          <div className="space-y-3 bg-forest-900/40 p-4 rounded-2xl border border-forest-800">
            <h4 className="text-xs font-bold text-cream-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Development Status
            </h4>
            <p className="text-[11px] text-forest-300 leading-relaxed">
              Full-Stack React 19 + TypeScript + Node.js Express + Prisma SQLite engine. Atomic ACID transactions power the closed non-monetary credit ledger.
            </p>
            <div className="pt-1 text-[10px] text-forest-400">
              Local port: <code className="text-sage-200">http://localhost:5173</code>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-forest-400 gap-4">
          <p>© {new Date().getFullYear()} Campus Loop. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with craft for academic peer empowerment <Heart className="w-3 h-3 text-terracotta-400 fill-terracotta-400" />
          </p>
        </div>
      </div>
    </footer>
  );
};
