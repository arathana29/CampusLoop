import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight, AlertCircle, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../api/client';

export const VerifyEmailPage: React.FC = () => {
  const { user, verifyEmail, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const initialCode = (location.state as any)?.devVerificationCode || user?.verificationToken || '123456';
  const email = (location.state as any)?.email || user?.email || 'your campus email';

  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerify = async (codeToUse?: string) => {
    setError(null);
    setIsSubmitting(true);
    const finalCode = codeToUse || code;

    try {
      await verifyEmail(finalCode);
      await refreshUser();
      setSuccess('College email verified successfully! Unlocking full campus capabilities...');
      setTimeout(() => {
        navigate('/onboarding', { replace: true });
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      const data = await api.post<{ devVerificationCode: string }>('/auth/resend-verification');
      setCode(data.devVerificationCode);
      setSuccess(`New dev verification code generated: ${data.devVerificationCode}`);
    } catch (err: any) {
      setError('Failed to regenerate verification code.');
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-forest-800 text-cream-200 mx-auto flex items-center justify-center shadow-subtle mb-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Verify Your College Email
        </h2>
        <p className="text-xs sm:text-sm text-forest-600">
          Institutional confirmation for <span className="font-semibold text-forest-900">{email}</span>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
          {/* Clearly Labelled Local Dev Box */}
          <div className="p-4 rounded-2xl bg-sage-50 border border-sage-300 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Local Development Verification Flow</span>
            </div>
            <p className="text-[11px] text-forest-700 leading-relaxed">
              In this environment, email credentials are mocked. Your instant verification code for this account is:
            </p>
            <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-sage-300 font-mono text-sm font-extrabold text-forest-900">
              <span>{initialCode}</span>
              <button
                type="button"
                onClick={() => handleVerify(initialCode)}
                className="text-[11px] bg-forest-800 text-cream-200 px-2.5 py-1 rounded-lg font-sans font-bold hover:bg-forest-900 transition-colors"
              >
                1-Click Auto-Verify
              </button>
            </div>
          </div>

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

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify();
            }}
          >
            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                Enter 6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="w-full text-center tracking-widest font-mono text-lg py-2.5 px-3 rounded-xl bg-cream-100 border border-cream-400 text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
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
                  <span>Verify Email & Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-cream-300 flex items-center justify-between text-xs text-forest-600">
            <button
              type="button"
              onClick={handleResend}
              className="flex items-center gap-1 hover:text-forest-900 font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate code</span>
            </button>
            <Link to="/onboarding" className="font-semibold text-forest-800 hover:underline">
              Skip to onboarding →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
