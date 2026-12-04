import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Repeat, KeyRound, ArrowRight, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../api/client';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const data = await api.post<{ devResetCode: string; message: string }>('/auth/forgot-password', { email });
      setDevCode(data.devResetCode);
      setCode(data.devResetCode);
      setSuccess('Reset code generated successfully! Enter code and new password.');
      setStep(2);
    } catch (err: any) {
      setError(err.message || 'Email not found.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await api.post('/auth/reset-password', { email, code, newPassword });
      setSuccess('Password updated successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-forest-800 text-cream-200 mx-auto flex items-center justify-center shadow-subtle mb-2">
          <KeyRound className="w-5 h-5 text-sage-200" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Reset Your Password
        </h2>
        <p className="text-xs sm:text-sm text-forest-600">
          Recover access to your verified student account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
          {error && (
            <div className="p-3.5 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {step === 1 ? (
            <form className="space-y-4" onSubmit={handleRequestCode}>
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Registered College Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.chen@campus.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-sm shadow-subtle flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Generate Reset Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleResetPassword}>
              {devCode && (
                <div className="p-3 rounded-2xl bg-sage-50 border border-sage-300 text-xs text-forest-900 flex items-center justify-between">
                  <span>Dev Reset Code: <strong>{devCode}</strong></span>
                  <span className="text-[10px] text-forest-600">Auto-filled</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  6-Digit Reset Code
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 font-mono text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-sm shadow-subtle flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Confirm New Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-cream-300 text-center text-xs text-forest-600">
            <Link to="/login" className="font-semibold text-forest-800 hover:underline">
              ← Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
