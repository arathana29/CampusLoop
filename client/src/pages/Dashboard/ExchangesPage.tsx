import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Repeat,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Star,
  Coins,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { api } from '../../api/client';
import { Exchange } from '../../types';

export const ExchangesPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();

  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'requests' | 'scheduled' | 'completed' | 'disputed'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [schedulingExchange, setSchedulingExchange] = useState<Exchange | null>(null);
  const [scheduledAt, setScheduledAt] = useState('');
  const [meetingType, setMeetingType] = useState<'ONLINE_MEET' | 'CAMPUS_LIBRARY' | 'STUDENT_CENTER' | 'LAB'>('CAMPUS_LIBRARY');
  const [meetingLocation, setMeetingLocation] = useState('Central Library, Study Pod 2B');
  const [durationMinutes, setDurationMinutes] = useState(60);

  const [reviewingExchange, setReviewingExchange] = useState<Exchange | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const [disputingExchange, setDisputingExchange] = useState<Exchange | null>(null);
  const [disputeReason, setDisputeReason] = useState('Peer No-Show');
  const [disputeDetails, setDisputeDetails] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const fetchExchanges = async () => {
    try {
      const data = await api.get<{ exchanges: Exchange[] }>('/exchanges/my?role=all');
      setExchanges(data.exchanges || []);
    } catch (err) {
      console.error('Failed to load exchanges:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExchanges();
  }, [user]);

  // Handle Accept or Reject
  const handleStatusAction = async (id: string, action: 'ACCEPT' | 'REJECT' | 'COMPLETE' | 'CANCEL') => {
    try {
      const res = await api.patch(`/exchanges/${id}/status`, { action });
      setBannerNotice(res.message);
      await fetchExchanges();
      await refreshUser();
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Action failed.');
    }
  };

  // Handle Schedule Submit
  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingExchange) return;
    setIsSubmitting(true);

    try {
      await api.patch(`/exchanges/${schedulingExchange.id}/status`, {
        action: 'SCHEDULE',
        scheduledAt,
        meetingType,
        meetingLocation,
        durationMinutes,
      });

      setSchedulingExchange(null);
      setBannerNotice('Session confirmed and scheduled!');
      await fetchExchanges();
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Scheduling failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Review Submit
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingExchange) return;
    setIsSubmitting(true);

    try {
      await api.post(`/exchanges/${reviewingExchange.id}/review`, {
        rating,
        comment,
      });

      setReviewingExchange(null);
      setBannerNotice('Review submitted successfully! Thank you for rating your peer.');
      await fetchExchanges();
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Review submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Dispute Submit
  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputingExchange) return;
    setIsSubmitting(true);

    try {
      await api.patch(`/exchanges/${disputingExchange.id}/status`, {
        action: 'DISPUTE',
        reason: disputeReason,
        details: disputeDetails,
      });

      setDisputingExchange(null);
      setBannerNotice('Dispute submitted to campus moderators for review.');
      await fetchExchanges();
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to file dispute.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter exchanges by active tab
  const filteredExchanges = exchanges.filter((e) => {
    if (activeTab === 'requests') return e.status === 'PENDING';
    if (activeTab === 'scheduled') return e.status === 'SCHEDULED' || e.status === 'ACCEPTED';
    if (activeTab === 'completed') return e.status === 'COMPLETED';
    if (activeTab === 'disputed') return e.status === 'DISPUTED';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-400">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Skill Exchange Sessions & Requests
          </h1>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            Manage peer bookings, schedule meetings, release completed session credits, and rate tutors.
          </p>
        </div>

        <Link
          to="/explore"
          className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <span>Find Skills to Learn</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {bannerNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{bannerNotice}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-cream-400 pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: `All Exchanges (${exchanges.length})` },
          { id: 'requests', label: 'Pending Requests' },
          { id: 'scheduled', label: 'Upcoming / Scheduled' },
          { id: 'completed', label: 'Completed' },
          { id: 'disputed', label: 'Disputes' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-forest-800 text-cream-200 shadow-subtle'
                : 'text-forest-700 hover:bg-cream-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Exchanges List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-cream-200 animate-pulse border border-cream-400"></div>
          ))}
        </div>
      ) : filteredExchanges.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-cream-400 max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 mx-auto flex items-center justify-center">
            <Repeat className="w-6 h-6 text-forest-700" />
          </div>
          <div>
            <h3 className="font-bold text-base text-forest-900">No exchanges in this category</h3>
            <p className="text-xs text-forest-600 mt-1">
              Explore available peer skills and send a session request to get started!
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-block px-5 py-2.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900"
          >
            Explore Peer Skills
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExchanges.map((ex) => {
            const isTeacher = ex.teacherId === user?.id;
            const partner = isTeacher ? ex.learner : ex.teacher;

            return (
              <div
                key={ex.id}
                className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card hover:shadow-elevated transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Left side: Information */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isTeacher
                          ? 'bg-forest-50 text-forest-800 border border-forest-200'
                          : 'bg-cream-300 text-forest-900 font-bold'
                      }`}
                    >
                      {isTeacher ? 'You are Teaching' : 'You are Learning'}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        ex.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ex.status === 'SCHEDULED'
                          ? 'bg-blue-100 text-blue-800'
                          : ex.status === 'ACCEPTED'
                          ? 'bg-purple-100 text-purple-800'
                          : ex.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : ex.status === 'DISPUTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-cream-300 text-forest-500'
                      }`}
                    >
                      {ex.status}
                    </span>

                    <span className="text-xs font-extrabold text-forest-900 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      {ex.creditAmount} credits
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-forest-900">
                    {ex.skill.title}
                  </h3>

                  <p className="text-xs text-forest-700 font-medium">
                    Session Focus: <span className="font-normal italic">"{ex.topic}"</span>
                  </p>

                  {ex.notes && (
                    <p className="text-[11px] text-forest-500">
                      Notes: {ex.notes}
                    </p>
                  )}

                  {/* Partner details */}
                  <div className="flex items-center gap-2 pt-1 text-xs text-forest-600">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-[10px]">
                      {partner.avatarUrl ? (
                        <img src={partner.avatarUrl} alt={partner.fullName} className="w-full h-full object-cover" />
                      ) : (
                        partner.fullName.charAt(0)
                      )}
                    </div>
                    <span>
                      {partner.fullName} ({partner.department})
                    </span>
                    <Link
                      to={`/dashboard/messages?peer=${partner.id}`}
                      className="text-forest-800 hover:text-forest-900 font-bold ml-2 flex items-center gap-1 text-[11px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Chat
                    </Link>
                  </div>

                  {/* Schedule Details if available */}
                  {ex.sessionSchedule && (
                    <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 flex flex-wrap items-center gap-4 text-xs text-forest-800 mt-2">
                      <span className="flex items-center gap-1 font-bold">
                        <Clock className="w-3.5 h-3.5 text-forest-600" />
                        {new Date(ex.sessionSchedule.scheduledAt).toLocaleString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span>📍 {ex.sessionSchedule.meetingLocation}</span>
                    </div>
                  )}

                  {/* Review if exists */}
                  {ex.review && (
                    <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2 mt-2">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">{ex.review.rating}★ Review:</span>
                        <p className="italic text-forest-700">"{ex.review.comment}"</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right side: Action Buttons based on status & role */}
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
                  {/* PENDING State Actions */}
                  {ex.status === 'PENDING' && isTeacher && (
                    <>
                      <button
                        onClick={() => handleStatusAction(ex.id, 'ACCEPT')}
                        className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Accept Request</span>
                      </button>
                      <button
                        onClick={() => handleStatusAction(ex.id, 'REJECT')}
                        className="px-4 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-terracotta-600 text-xs font-bold transition-colors"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {/* ACCEPTED State Actions -> Schedule */}
                  {ex.status === 'ACCEPTED' && (
                    <button
                      onClick={() => {
                        setSchedulingExchange(ex);
                        setScheduledAt(new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16));
                      }}
                      className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center justify-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Set Schedule & Location</span>
                    </button>
                  )}

                  {/* SCHEDULED State Actions -> Complete, Reschedule, Dispute */}
                  {ex.status === 'SCHEDULED' && (
                    <>
                      <button
                        onClick={() => handleStatusAction(ex.id, 'COMPLETE')}
                        className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center justify-center gap-1.5"
                        title="Mark session finished and trigger non-monetary credit settlement"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Mark Session Completed</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSchedulingExchange(ex);
                            setScheduledAt(
                              ex.sessionSchedule?.scheduledAt
                                ? new Date(ex.sessionSchedule.scheduledAt).toISOString().slice(0, 16)
                                : ''
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-cream-200 text-forest-800 text-[11px] font-bold hover:bg-cream-300"
                        >
                          Reschedule
                        </button>

                        <button
                          onClick={() => setDisputingExchange(ex)}
                          className="px-3 py-1.5 rounded-lg bg-terracotta-50 text-terracotta-600 text-[11px] font-bold hover:bg-terracotta-100"
                        >
                          Dispute
                        </button>
                      </div>
                    </>
                  )}

                  {/* COMPLETED State Actions -> Review */}
                  {ex.status === 'COMPLETED' && !isTeacher && !ex.review && (
                    <button
                      onClick={() => setReviewingExchange(ex)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-subtle flex items-center justify-center gap-1.5"
                    >
                      <Star className="w-4 h-4 fill-white" />
                      <span>Leave Review & Rating</span>
                    </button>
                  )}

                  {/* DISPUTED Badge */}
                  {ex.status === 'DISPUTED' && (
                    <span className="text-xs text-terracotta-700 bg-terracotta-50 px-3 py-1.5 rounded-xl border border-terracotta-200 font-semibold flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      Under Admin Review
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Modal */}
      {schedulingExchange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div>
                <h3 className="font-extrabold text-lg text-forest-900">Schedule Session</h3>
                <p className="text-xs text-forest-600">
                  Finalize meeting date, time, and location for "{schedulingExchange.skill.title}"
                </p>
              </div>
              <button
                onClick={() => setSchedulingExchange(null)}
                className="text-forest-400 hover:text-forest-800 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Session Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">
                    Meeting Type
                  </label>
                  <select
                    value={meetingType}
                    onChange={(e) => setMeetingType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  >
                    <option value="CAMPUS_LIBRARY">Campus Library</option>
                    <option value="STUDENT_CENTER">Student Center</option>
                    <option value="ONLINE_MEET">Online Virtual Meet</option>
                    <option value="LAB">Department Lab</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={180}
                    step={15}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Meeting Location / Room / Virtual Link
                </label>
                <input
                  type="text"
                  required
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  placeholder="e.g. Central Library 2nd Floor Pod B or https://meet.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSchedulingExchange(null)}
                  className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle flex items-center gap-2"
                >
                  <span>Confirm Schedule</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewingExchange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div>
                <h3 className="font-extrabold text-lg text-forest-900">Leave Peer Review</h3>
                <p className="text-xs text-forest-600">
                  Rate your session with {reviewingExchange.teacher.fullName}
                </p>
              </div>
              <button
                onClick={() => setReviewingExchange(null)}
                className="text-forest-400 hover:text-forest-800 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-2">
                  Star Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 text-amber-500 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          s <= rating ? 'fill-amber-500' : 'text-cream-400'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="font-bold text-sm text-forest-900 ml-2">{rating} out of 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Written Feedback / Testimonial
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How clear were explanations? What did you master? Would you recommend this mentor?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewingExchange(null)}
                  className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle"
                >
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {disputingExchange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-terracotta-600" />
                <div>
                  <h3 className="font-extrabold text-lg text-forest-900">File Campus Dispute</h3>
                  <p className="text-xs text-forest-600">
                    Dispute session for "{disputingExchange.skill.title}"
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDisputingExchange(null)}
                className="text-forest-400 hover:text-forest-800 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDisputeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Reason for Dispute
                </label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900"
                >
                  <option value="Peer No-Show">Peer No-Show (Did not attend scheduled session)</option>
                  <option value="Severe Tardiness">Severe Tardiness (&gt; 30 minutes late)</option>
                  <option value="Unprepared Mentor">Unprepared / Incompetent session conduct</option>
                  <option value="Inappropriate Behavior">Inappropriate or disrespectful conduct</option>
                  <option value="Technical Failure">Technical failure preventing session</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Detailed Explanation
                </label>
                <textarea
                  rows={3}
                  required
                  value={disputeDetails}
                  onChange={(e) => setDisputeDetails(e.target.value)}
                  placeholder="Provide details for campus moderators to review..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDisputingExchange(null)}
                  className="px-4 py-2 text-xs font-bold text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white font-bold text-xs shadow-subtle"
                >
                  <span>Submit to Admin</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
