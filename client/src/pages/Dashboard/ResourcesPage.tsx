import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Search,
  Upload,
  Download,
  Bookmark,
  BookmarkCheck,
  Flag,
  FileText,
  CheckCircle2,
  AlertCircle,
  Coins,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { api } from '../../api/client';
import { Resource } from '../../types';

export const ResourcesPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();

  const [resources, setResources] = useState<Resource[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<'all' | 'bookmarks'>('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [category, setCategory] = useState('Notes');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Report Modal State
  const [reportingResource, setReportingResource] = useState<Resource | null>(null);
  const [reportReason, setReportReason] = useState('Incorrect or Misleading Material');

  const categories = ['All', 'Notes', 'Past Papers', 'Cheatsheet', 'Lab Manual', 'Project Guide'];

  const fetchResources = async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchQuery.trim()) queryParams.set('q', searchQuery.trim());
      if (selectedCategory !== 'All') queryParams.set('category', selectedCategory);

      const [resData, bookmarkData] = await Promise.all([
        api.get<{ resources: Resource[] }>(`/resources?${queryParams.toString()}`),
        user ? api.get<{ bookmarks: Resource[] }>('/resources/my/bookmarks') : Promise.resolve({ bookmarks: [] }),
      ]);

      setResources(resData.resources || []);
      const bSet = new Set((bookmarkData.bookmarks || []).map((b: Resource) => b.id));
      setBookmarkedIds(bSet);
    } catch (err) {
      console.error('Failed to load resources:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchResources, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, user]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'upload') {
      setIsUploadModalOpen(true);
    }
  }, [location.search]);

  // Handle Bookmark Toggle
  const handleToggleBookmark = async (resId: string) => {
    if (!user) {
      alert('Please log in to save resources to your bookmarks.');
      return;
    }

    try {
      const data = await api.post(`/resources/${resId}/bookmark`);
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (data.isBookmarked) {
          next.add(resId);
        } else {
          next.delete(resId);
        }
        return next;
      });
    } catch (err: any) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  // Handle Download
  const handleDownload = (resId: string) => {
    window.open(`/api/resources/${resId}/download`, '_blank');
    setResources((prev) =>
      prev.map((r) => (r.id === resId ? { ...r, downloadsCount: r.downloadsCount + 1 } : r))
    );
  };

  // Handle Upload Submit
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('courseCode', courseCode.trim().toUpperCase());
      formData.append('department', department);
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('file', file);

      const res = await api.post('/resources/upload', formData);
      setSuccess('Resource shared successfully! +10 campus credits awarded to your balance.');
      await refreshUser();
      setIsUploadModalOpen(false);
      setTitle('');
      setCourseCode('');
      setDescription('');
      setFile(null);
      await fetchResources();
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to upload resource.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Report Submit
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingResource) return;

    try {
      await api.post(`/resources/${reportingResource.id}/report`, { reason: reportReason });
      setReportingResource(null);
      setSuccess('Report submitted. Our moderation team will inspect this resource.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to submit report.');
    }
  };

  const displayResources =
    activeTab === 'bookmarks'
      ? resources.filter((r) => bookmarkedIds.has(r.id))
      : resources;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-400">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
            Peer Study Notes & Past Exams
          </h1>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            Free academic repository. Share your course summaries to earn +10 credits instantly.
          </p>
        </div>

        <button
          onClick={() => {
            if (!user) {
              alert('Please log in with your verified college email to share study materials.');
              return;
            }
            setIsUploadModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-bold shadow-subtle flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Course Resource (+10 Credits)</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {/* Search & Tabs */}
      <div className="space-y-4">
        {user && (
          <div className="flex items-center gap-2 border-b border-cream-400 pb-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'all'
                  ? 'bg-forest-800 text-cream-200 shadow-subtle'
                  : 'text-forest-700 hover:bg-cream-300'
              }`}
            >
              All Resources ({resources.length})
            </button>
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                activeTab === 'bookmarks'
                  ? 'bg-forest-800 text-cream-200 shadow-subtle'
                  : 'text-forest-700 hover:bg-cream-300'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved Bookmarks ({bookmarkedIds.size})</span>
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-cream-400 shadow-subtle space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-forest-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by course code (e.g. CS201, MATH210), topic, or exam title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 placeholder:text-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-forest-800 text-cream-200'
                    : 'bg-cream-200/80 text-forest-700 hover:bg-cream-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-3xl bg-cream-200 animate-pulse border border-cream-400"></div>
          ))}
        </div>
      ) : displayResources.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-cream-400 max-w-md mx-auto space-y-3">
          <FileText className="w-10 h-10 text-forest-400 mx-auto" />
          <h3 className="font-bold text-base text-forest-900">No resources found</h3>
          <p className="text-xs text-forest-600">
            Be the first to upload course notes or exam solutions for your classmates!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayResources.map((res) => {
            const isBookmarked = bookmarkedIds.has(res.id);
            const sizeInMb = (res.fileSize / (1024 * 1024)).toFixed(1);

            return (
              <div
                key={res.id}
                className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200 font-mono">
                      {res.courseCode}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cream-200 text-forest-700">
                      {res.category}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-forest-900 line-clamp-2 leading-snug">
                    {res.title}
                  </h3>

                  <p className="text-xs text-forest-600 line-clamp-2 mt-2 leading-relaxed">
                    {res.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-forest-500">
                    <span>{res.fileName}</span>
                    <span>{sizeInMb} MB</span>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-4 mt-5 border-t border-cream-200 flex items-center justify-between">
                  <div className="text-[11px] text-forest-600">
                    <p className="font-bold text-forest-900">{res.uploader.fullName}</p>
                    <p className="text-[10px] text-forest-400">{res.downloadsCount} downloads</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleBookmark(res.id)}
                      className="p-2 rounded-xl text-forest-700 hover:bg-cream-200 transition-colors"
                      title={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-forest-800 fill-forest-800" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => handleDownload(res.id)}
                      className="p-2 rounded-xl bg-forest-800 text-cream-200 hover:bg-forest-900 transition-colors flex items-center gap-1 text-xs font-bold"
                      title="Download file safely"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setReportingResource(res)}
                      className="p-2 rounded-xl text-forest-400 hover:text-terracotta-600 hover:bg-terracotta-50 transition-colors"
                      title="Report resource"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Resource Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-cream-400 shadow-elevated space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-cream-300">
              <div>
                <h3 className="font-extrabold text-lg text-forest-900">Upload Study Resource</h3>
                <p className="text-xs text-forest-600">
                  Earn <strong className="text-forest-900">+10 credits</strong> when sharing notes with classmates
                </p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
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

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CS201 Midterm 1 Study Cheatsheet & Big-O Table"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="e.g. CS201, MATH210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-forest-800 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                  >
                    {['Notes', 'Past Papers', 'Cheatsheet', 'Lab Manual', 'Project Guide'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize what topics, exam years, or problems are covered..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  File Attachment (PDF, DOCX, ZIP, PPTX - Max 25MB)
                </label>
                <input
                  type="file"
                  required
                  accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.zip,.md"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-forest-800 file:text-cream-200 hover:file:bg-forest-900 cursor-pointer"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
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
                    <span>Upload & Earn +10 Credits</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportingResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-cream-400 shadow-elevated space-y-4">
            <h3 className="font-extrabold text-base text-forest-900">Report Resource</h3>
            <p className="text-xs text-forest-600">
              Flagging "{reportingResource.title}" for campus moderator review.
            </p>

            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                >
                  <option value="Incorrect or Misleading Material">Incorrect or Misleading Material</option>
                  <option value="Copyright or Honor Code Violation">Copyright or Honor Code Violation</option>
                  <option value="Spam or Corrupted File">Spam or Corrupted File</option>
                  <option value="Inappropriate Content">Inappropriate Content</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportingResource(null)}
                  className="px-3 py-1.5 text-xs text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-terracotta-600 text-white text-xs font-bold hover:bg-terracotta-700"
                >
                  Submit Flag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
