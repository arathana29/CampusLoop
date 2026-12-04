import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Repeat, ShieldCheck, ArrowRight, AlertCircle, Coins, Sparkles } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [yearOfStudy, setYearOfStudy] = useState('Sophomore (2nd Year)');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const departments = [
    'Computer Science',
    'Applied Mathematics & Statistics',
    'Design & HCI',
    'Electrical & Computer Engineering',
    'Finance & Economics',
    'Modern Languages & Linguistics',
    'Physics & Astronomy',
    'Biological Sciences',
    'Psychology & Cognitive Science',
    'Mechanical Engineering',
  ];

  const years = [
    'Freshman (1st Year)',
    'Sophomore (2nd Year)',
    'Junior (3rd Year)',
    'Senior (4th Year)',
    'Graduate / Master’s',
    'PhD Candidate',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await register({
        fullName,
        email,
        password,
        department,
        yearOfStudy,
      });

      // Navigate to verification flow with dev code
      navigate('/verify-email', {
        state: { devVerificationCode: res.devVerificationCode, email },
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-xl bg-forest-800 text-cream-200 flex items-center justify-center shadow-subtle">
            <Repeat className="w-5 h-5 text-sage-200" />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
          Join the Campus Loop
        </h2>
        <p className="text-xs sm:text-sm text-forest-600">
          Sign up with your college email and receive <strong className="text-forest-900 font-bold">+50 welcome credits</strong>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-cream-400 shadow-card space-y-6">
          <div className="p-3 rounded-2xl bg-forest-50 border border-forest-200 flex items-center gap-2.5 text-xs text-forest-800">
            <Coins className="w-5 h-5 text-amber-500 shrink-0" />
            <span>
              <strong>50 Peer Credits:</strong> Automatically deposited to your ledger upon registration to book your first exchange!
            </span>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Maya Lin"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">
                College Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@campus.edu or @stanford.edu"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
              <p className="text-[10px] text-forest-500 mt-1">
                Accepted: @campus.edu, @stanford.edu, @mit.edu, @berkeley.edu, @cmu.edu, or any valid institution.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-800 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">Department / Major</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs font-medium text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">Year of Study</label>
                <select
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs font-medium text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-sm shadow-subtle hover:shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Account & Get 50 Credits</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-cream-300 text-center text-xs text-forest-600">
            <span>Already have an account? </span>
            <Link to="/login" className="font-bold text-forest-900 hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
