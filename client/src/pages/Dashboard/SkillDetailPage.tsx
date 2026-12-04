import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Star,
  Coins,
  Repeat,
  ShieldCheck,
  Clock,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { api } from '../../api/client';
import { Skill } from '../../types';

export const SkillDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [skill, setSkill] = useState<Skill | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSkill = async () => {
      try {
        const data = await api.get<{ skill: Skill }>(`/skills/${id}`);
        setSkill(data.skill);
      } catch (err: any) {
        setError(err.message || 'Failed to load skill details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSkill();
  }, [id]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!user) {
      navigate('/login');
      return;
    }

    if (!user.isVerified) {
      setModalError('College email verification is required to book a peer exchange session.');
      return;
    }

    if (user.credits < (skill?.hourlyCreditCost || 0)) {
      setModalError(`Insufficient credits. You have ${user.credits} credits, but this session requires ${skill?.hourlyCreditCost}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/exchanges', {
        skillId: skill!.id,
        topic: topic.trim(),
        notes: notes.trim(),
      });
      setIsModalOpen(false);
      navigate(`/dashboard/exchanges?id=${res.exchange.id}`);
    } catch (err: any) {
      setModalError(err.message || 'Failed to submit exchange request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-semibold text-forest-700">Loading skill details...</p>
      </div>
    );
  }

  if (error || !skill) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-terracotta-500 mx-auto" />
        <h2 className="text-xl font-bold text-forest-900">Skill listing not found</h2>
        <p className="text-xs text-forest-600">{error || 'This skill listing may have been deactivated or removed.'}</p>
        <Link
          to="/explore"
          className="inline-block px-5 py-2.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900"
        >
          ← Return to Skills Explorer
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === skill.userId;
  const reviews = skill.user.reviewsReceived || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore</span>
        </Link>
      </div>

      {/* Main Grid: Details + Teacher Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Skill Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-cream-300">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-200">
                  {skill.category}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cream-200 text-forest-700">
                  {skill.proficiency} Level
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-amber-50 text-amber-900 px-3 py-1 rounded-full border border-amber-200 text-xs font-bold">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{skill.averageRating}</span>
                <span className="text-forest-500 font-normal">({skill.reviewCount} reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight leading-tight">
              {skill.title}
            </h1>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-forest-500">
                Course & Skill Overview
              </h3>
              <p className="text-sm text-forest-700 leading-relaxed whitespace-pre-line">
                {skill.description}
              </p>
            </div>

            {/* Learning Outcomes */}
            <div className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-2">
              <h3 className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>What You Will Master During This Session:</span>
              </h3>
              <p className="text-xs text-forest-700 leading-relaxed pl-5">
                {skill.learningOutcomes}
              </p>
            </div>

            {/* Availability */}
            <div className="flex items-center gap-2 text-xs text-forest-700">
              <Clock className="w-4 h-4 text-forest-500" />
              <span>
                <strong>Tutor's Availability:</strong> {skill.availability}
              </span>
            </div>

            {/* Tags */}
            {skill.tags && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-cream-200">
                {skill.tags.split(',').map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-medium bg-cream-200 text-forest-800 px-2 py-0.5 rounded-lg"
                  >
                    #{tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Student Reviews Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-cream-300">
              <h3 className="font-bold text-base text-forest-900 flex items-center gap-2">
                <span>Peer Feedback & Testimonials</span>
                <span className="text-xs text-forest-500">({reviews.length})</span>
              </h3>
              <div className="flex items-center gap-1 text-xs font-bold text-forest-900">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{skill.averageRating} / 5.0</span>
              </div>
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-forest-500 py-4 text-center">
                No written reviews for this mentor yet. Complete a session to leave the first review!
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-cream-100 border border-cream-300 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs">
                          {rev.reviewer?.fullName.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-forest-900">
                            {rev.reviewer?.fullName || 'Verified Classmate'}
                          </p>
                          <p className="text-[10px] text-forest-500">
                            {rev.reviewer?.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-cream-400'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-forest-700 italic">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Peer Mentor Card & Booking Widget */}
        <div className="space-y-6">
          {/* Peer Mentor Card */}
          <div className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card space-y-6">
            <div className="text-center space-y-3">
              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-2xl ring-4 ring-forest-800/10 shadow-subtle">
                {skill.user.avatarUrl ? (
                  <img src={skill.user.avatarUrl} alt={skill.user.fullName} className="w-full h-full object-cover" />
                ) : (
                  skill.user.fullName.charAt(0)
                )}
              </div>

              <div>
                <div className="flex items-center justify-center gap-1.5">
                  <h3 className="font-bold text-lg text-forest-900">{skill.user.fullName}</h3>
                  {skill.user.isVerified && (
                    <span title="Verified College Email">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-forest-600">{skill.user.department}</p>
                <p className="text-[11px] text-forest-500">{skill.user.yearOfStudy}</p>
              </div>

              {skill.user.bio && (
                <p className="text-xs text-forest-600 italic bg-cream-100 p-3 rounded-2xl border border-cream-300">
                  "{skill.user.bio}"
                </p>
              )}
            </div>

            {/* Rate & Booking Box */}
            <div className="pt-4 border-t border-cream-300 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-forest-600 font-semibold">Session Exchange Rate</span>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-forest-900">{skill.hourlyCreditCost}</span>
                  <span className="text-xs text-forest-500 ml-1">credits / hr</span>
                </div>
              </div>

              {isOwner ? (
                <Link
                  to="/dashboard/skills"
                  className="w-full py-3 px-4 rounded-xl bg-cream-400 hover:bg-cream-500 text-forest-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>This is your listing (Manage)</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="w-full py-3.5 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-sm shadow-subtle hover:shadow-card flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Repeat className="w-4 h-4 text-sage-200" />
                  <span>Request Skill Exchange</span>
                </button>
              )}

              {user && !isOwner && (
                <div className="text-center text-[11px] text-forest-500">
                  Your current balance:{' '}
                  <strong className="text-forest-900 font-bold">{user.credits} credits</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Exchange Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-6 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div>
                <h3 className="font-extrabold text-lg text-forest-900">Request Skill Exchange</h3>
                <p className="text-xs text-forest-600">
                  Book a session with <strong className="text-forest-900">{skill.user.fullName}</strong>
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-forest-400 hover:text-forest-800 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  What specific concept or problem do you want to tackle?
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Graph Algorithms (BFS/DFS) before Midterm 2"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Preferred timeslots or extra notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Free this Thursday after 4 PM in the library or Google Meet."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between text-xs">
                <span className="text-forest-600">Credits transferred upon completion:</span>
                <span className="font-mono font-bold text-forest-900">
                  {skill.hourlyCreditCost} credits
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-cream-200 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Send Exchange Request</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
