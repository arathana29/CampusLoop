import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Repeat, ShieldCheck, ArrowRight, AlertCircle, KeyRound, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-xl bg-forest-800 text-cream-200 flex items-center justify-center shadow-subtle">
            <Repeat className="w-5 h-5 text-sage-200" />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Welcome back to Campus Loop
        </h2>
        <p className="text-xs sm:text-sm text-forest-600">
          Sign in using your institutional email credentials
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
          {/* Quick-Fill Demo Bar */}
          <div className="p-3.5 rounded-2xl bg-cream-200/80 border border-cream-300 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-forest-800">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
                1-Click Demo Accounts:
              </span>
              <span className="text-forest-500 text-[10px]">Dev Testing</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleDemoFill('alex.chen@campus.edu', 'StudentPass123!')}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-forest-50 border border-cream-400 text-forest-900 text-left font-semibold text-[11px] transition-colors"
              >
                👨‍💻 Alex (Student)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('maya.lin@campus.edu', 'TutorPass123!')}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-forest-50 border border-cream-400 text-forest-900 text-left font-semibold text-[11px] transition-colors"
              >
                🎨 Maya (Tutor)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('admin@campus.edu', 'AdminPass123!')}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-terracotta-50 border border-cream-400 text-terracotta-700 text-left font-semibold text-[11px] transition-colors"
              >
                🛡️ Admin (Sterling)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('elena.rostova@campus.edu', 'StudentPass123!')}
                className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-cream-400 text-amber-800 text-left font-semibold text-[11px] transition-colors"
              >
                ⏳ Elena (Unverified)
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                College Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@campus.edu"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 placeholder:text-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-forest-800">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-semibold text-terracotta-600 hover:text-terracotta-700"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 placeholder:text-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-sm shadow-subtle hover:shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-cream-300 text-center text-xs text-forest-600">
            <span>New student on campus? </span>
            <Link to="/register" className="font-bold text-forest-900 hover:underline">
              Create an account (+50 credits)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
