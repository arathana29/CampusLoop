import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Plus,
  Repeat,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Clock,
  Coins,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { api } from '../../api/client';
import { Skill } from '../../types';

export const MySkillsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming');
  const [proficiency, setProficiency] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'>('Advanced');
  const [hourlyCreditCost, setHourlyCreditCost] = useState(20);
  const [description, setDescription] = useState('');
  const [learningOutcomes, setLearningOutcomes] = useState('');
  const [availability, setAvailability] = useState('');
  const [tags, setTags] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const categories = [
    'Programming',
    'Design',
    'Mathematics',
    'Science',
    'Languages',
    'Business',
    'Music',
    'Exam Prep',
  ];

  const fetchMySkills = async () => {
    try {
      const data = await api.get<{ skills: Skill[] }>(`/skills?userId=${user?.id}`);
      setSkills((data.skills || []).filter((s) => s.userId === user?.id));
    } catch (err) {
      console.error('Failed to fetch my skills:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMySkills();

    // Check if query param ?action=new is set
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      openCreateModal();
    }
  }, [user, location.search]);

  const openCreateModal = () => {
    setEditingSkill(null);
    setTitle('');
    setCategory('Programming');
    setProficiency('Advanced');
    setHourlyCreditCost(20);
    setDescription('');
    setLearningOutcomes('');
    setAvailability(user?.availabilitySchedule || 'Weekdays 4-7 PM');
    setTags('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (s: Skill) => {
    setEditingSkill(s);
    setTitle(s.title);
    setCategory(s.category);
    setProficiency(s.proficiency);
    setHourlyCreditCost(s.hourlyCreditCost);
    setDescription(s.description);
    setLearningOutcomes(s.learningOutcomes);
    setAvailability(s.availability);
    setTags(s.tags);
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (editingSkill) {
        await api.put(`/skills/${editingSkill.id}`, {
          title,
          category,
          proficiency,
          hourlyCreditCost,
          description,
          learningOutcomes,
          availability,
          tags,
        });
        setSuccess('Skill listing updated successfully!');
      } else {
        await api.post('/skills', {
          title,
          category,
          proficiency,
          hourlyCreditCost,
          description,
          learningOutcomes,
          availability,
          tags,
        });
        setSuccess('New skill published to the campus directory!');
        await refreshUser();
      }

      setIsModalOpen(false);
      fetchMySkills();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save skill listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this skill listing?')) return;
    try {
      await api.delete(`/skills/${id}`);
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setSuccess('Skill deleted.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete skill.');
    }
  };

  const handleToggleActive = async (s: Skill) => {
    try {
      await api.put(`/skills/${s.id}`, { isActive: !s.isActive });
      setSkills((prev) =>
        prev.map((item) => (item.id === s.id ? { ...item, isActive: !item.isActive } : item))
      );
    } catch (err: any) {
      console.error('Failed to toggle status:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-400">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            My Offered Skills
          </h1>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            Manage your peer teaching offerings, set credit rates, and adjust your availability.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Skill</span>
        </button>
      </div>

      {success && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Grid of Listings */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-3xl bg-cream-200 animate-pulse border border-cream-400"></div>
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-cream-400 max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 mx-auto flex items-center justify-center">
            <Repeat className="w-6 h-6 text-forest-700" />
          </div>
          <div>
            <h3 className="font-bold text-base text-forest-900">No skills published yet</h3>
            <p className="text-xs text-forest-600 mt-1">
              Share what you know to help fellow campus scholars and earn credits.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900"
          >
            Create Your First Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((s) => (
            <div
              key={s.id}
              className={`bg-white rounded-3xl p-6 border shadow-card flex flex-col justify-between transition-all ${
                s.isActive ? 'border-cream-400' : 'border-cream-300 opacity-70 bg-cream-100/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200 text-[11px]">
                      {s.category}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cream-200 text-forest-700">
                      {s.proficiency}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-cream-300 text-forest-500'
                    }`}
                  >
                    {s.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>

                <Link to={`/skills/${s.id}`}>
                  <h3 className="font-bold text-base text-forest-900 hover:text-forest-700 line-clamp-1">
                    {s.title}
                  </h3>
                </Link>

                <p className="text-xs text-forest-600 line-clamp-2 mt-2 leading-relaxed">
                  {s.description}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-forest-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="truncate">{s.availability}</span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-4 mt-5 border-t border-cream-200 flex items-center justify-between">
                <div>
                  <span className="text-sm font-extrabold text-forest-900">{s.hourlyCreditCost}</span>
                  <span className="text-[10px] text-forest-500 ml-1">credits/hr</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleToggleActive(s)}
                    className="p-1.5 rounded-lg text-forest-600 hover:bg-cream-200"
                    title={s.isActive ? 'Pause listing' : 'Activate listing'}
                  >
                    {s.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => openEditModal(s)}
                    className="p-1.5 rounded-lg text-forest-600 hover:bg-cream-200"
                    title="Edit listing"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(s.id)}
                    className="p-1.5 rounded-lg text-terracotta-600 hover:bg-terracotta-50"
                    title="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div>
                <h3 className="font-extrabold text-lg text-forest-900">
                  {editingSkill ? 'Edit Skill Listing' : 'Publish New Skill Offering'}
                </h3>
                <p className="text-xs text-forest-600">
                  Visible to verified students across campus
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-forest-400 hover:text-forest-800 font-bold text-lg p-1"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-terracotta-50 border border-terracotta-200 text-xs text-terracotta-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-terracotta-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Listing Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Data Structures & LeetCode Problem Solving"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">Proficiency</label>
                  <select
                    value={proficiency}
                    onChange={(e) => setProficiency(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  >
                    {['Beginner', 'Intermediate', 'Advanced', 'Expert'].map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">
                    Rate (Credits/hr)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={hourlyCreditCost}
                    onChange={(e) => setHourlyCreditCost(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Detailed Course / Skill Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your background and what you'll teach..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Key Learning Outcomes
                </label>
                <textarea
                  rows={2}
                  required
                  value={learningOutcomes}
                  onChange={(e) => setLearningOutcomes(e.target.value)}
                  placeholder="What will the learner be able to do independently after this session?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Availability Slots
                </label>
                <input
                  type="text"
                  required
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. Tuesdays & Thursdays 4-8 PM"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Tags & Course Codes (Comma separated)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. CS201, Python, Algorithms, Trees"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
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
                    <span>{editingSkill ? 'Save Changes' : 'Publish Skill Listing'}</span>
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
