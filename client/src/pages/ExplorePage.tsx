import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  Star,
  Coins,
  Repeat,
  Sparkles,
  ArrowRight,
  User as UserIcon,
  BookOpen,
  Calendar,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';
import { api } from '../api/client';
import { Skill } from '../types';

export const ExplorePage: React.FC = () => {
  const { user } = useAuth();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [recommendedSkills, setRecommendedSkills] = useState<Skill[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'recommended'>('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProficiency, setSelectedProficiency] = useState('All');
  const [maxCredits, setMaxCredits] = useState<number>(50);
  const [sortBy, setSortBy] = useState('rating');
  const [isLoading, setIsLoading] = useState(true);

  const categories = [
    'All',
    'Programming',
    'Design',
    'Mathematics',
    'Science',
    'Languages',
    'Business',
    'Music',
    'Exam Prep',
  ];

  const proficiencies = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

  // Fetch all filtered skills
  useEffect(() => {
    const fetchSkills = async () => {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (searchQuery.trim()) queryParams.set('q', searchQuery.trim());
        if (selectedCategory !== 'All') queryParams.set('category', selectedCategory);
        if (selectedProficiency !== 'All') queryParams.set('proficiency', selectedProficiency);
        if (maxCredits < 50) queryParams.set('maxCredits', maxCredits.toString());
        queryParams.set('sort', sortBy);

        const data = await api.get<{ skills: Skill[] }>(`/skills?${queryParams.toString()}`);
        setSkills(data.skills || []);
      } catch (err) {
        console.error('Failed to fetch skills:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchSkills, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedProficiency, maxCredits, sortBy]);

  // Fetch personalized recommendations if logged in
  useEffect(() => {
    if (!user) return;
    const fetchRecommended = async () => {
      try {
        const data = await api.get<{ recommended: Skill[] }>('/skills/recommended');
        setRecommendedSkills(data.recommended || []);
      } catch (e) {
        console.error('Failed to load recommended skills:', e);
      }
    };
    fetchRecommended();
  }, [user]);

  const displaySkills = activeTab === 'recommended' && user ? recommendedSkills : skills;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Title & Search Bar */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-900 tracking-tight">
            Explore Campus Peer Skills
          </h1>
          <p className="text-sm text-forest-600 mt-1">
            Discover peer mentors, schedule 1-on-1 swaps, and expand your horizons using campus credits.
          </p>
        </div>

        {/* Tab Toggle (if user logged in) */}
        {user && (
          <div className="flex items-center gap-2 border-b border-cream-400 pb-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'all'
                  ? 'bg-forest-800 text-cream-200'
                  : 'text-forest-700 hover:bg-cream-300'
              }`}
            >
              All Campus Skills ({skills.length})
            </button>
            <button
              onClick={() => setActiveTab('recommended')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                activeTab === 'recommended'
                  ? 'bg-terracotta-500 text-white'
                  : 'text-terracotta-600 hover:bg-terracotta-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommended For You ({recommendedSkills.length})</span>
            </button>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-cream-400 shadow-subtle space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-forest-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search skills, course tags (e.g. CS201, React, Calculus, French)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 placeholder:text-forest-400 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
              />
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-semibold text-forest-600 whitespace-nowrap hidden sm:inline">
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full md:w-48 px-3 py-2.5 rounded-2xl bg-cream-100 border border-cream-400 text-xs font-semibold text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                <option value="rating">Highest Rated ★</option>
                <option value="newest">Recently Added</option>
                <option value="cost_asc">Lowest Credits (Cost)</option>
                <option value="cost_desc">Highest Credits (Cost)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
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

          {/* Secondary Filters: Proficiency & Max Credits */}
          <div className="pt-2 border-t border-cream-300 flex flex-wrap items-center justify-between gap-4 text-xs text-forest-700">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-forest-800">Proficiency:</span>
              <div className="flex items-center gap-1">
                {proficiencies.map((prof) => (
                  <button
                    key={prof}
                    onClick={() => setSelectedProficiency(prof)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      selectedProficiency === prof
                        ? 'bg-sage-200 text-forest-900 font-bold'
                        : 'text-forest-600 hover:bg-cream-200'
                    }`}
                  >
                    {prof}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-forest-800">Max Rate:</span>
              <span className="font-bold text-forest-900">{maxCredits >= 50 ? 'Any' : `${maxCredits} credits/hr`}</span>
              <input
                type="range"
                min="10"
                max="50"
                step="5"
                value={maxCredits}
                onChange={(e) => setMaxCredits(parseInt(e.target.value, 10))}
                className="w-24 accent-forest-800 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Banner if Tab Active */}
      {activeTab === 'recommended' && user && (
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-0.5">
            <p className="font-bold">Transparent Personalized Recommendations</p>
            <p>
              Ranked dynamically by matching your learning interests ({user.skillsToLearn || 'general'}), shared department ({user.department}), peer ratings, and tutor availability.
            </p>
          </div>
        </div>
      )}

      {/* Skills Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-3xl bg-cream-200 animate-pulse border border-cream-400"></div>
          ))}
        </div>
      ) : displaySkills.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-cream-400 max-w-lg mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-cream-200 text-forest-700 mx-auto flex items-center justify-center">
            <Search className="w-6 h-6 text-forest-500" />
          </div>
          <div>
            <h3 className="font-bold text-base text-forest-900">No matching skills found</h3>
            <p className="text-xs text-forest-600 mt-1">
              Try adjusting your category filter, max credit rate, or search keywords.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedProficiency('All');
              setMaxCredits(50);
            }}
            className="px-4 py-2 rounded-xl bg-forest-800 text-cream-200 text-xs font-semibold hover:bg-forest-900"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displaySkills.map((skill) => (
            <div
              key={skill.id}
              className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Recommendation Reason Pill (If Present) */}
                {skill.matchReason && (
                  <div className="mb-3 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] font-semibold text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="truncate">{skill.matchReason}</span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 border border-forest-200">
                      {skill.category}
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cream-200 text-forest-700">
                      {skill.proficiency}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-forest-900 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{skill.averageRating}</span>
                    <span className="text-forest-400 font-normal">({skill.reviewCount})</span>
                  </div>
                </div>

                <Link to={`/skills/${skill.id}`}>
                  <h3 className="font-bold text-base text-forest-900 line-clamp-1 group-hover:text-forest-700 transition-colors mt-2">
                    {skill.title}
                  </h3>
                </Link>

                <p className="text-xs text-forest-600 line-clamp-2 mt-2 leading-relaxed">
                  {skill.description}
                </p>

                {/* Availability preview */}
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-forest-500">
                  <Clock className="w-3.5 h-3.5 text-forest-400" />
                  <span className="truncate">{skill.availability}</span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-5 mt-5 border-t border-cream-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs ring-1 ring-forest-800/20">
                    {skill.user.avatarUrl ? (
                      <img src={skill.user.avatarUrl} alt={skill.user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      skill.user.fullName.charAt(0)
                    )}
                  </div>
                  <div className="text-[11px]">
                    <p className="font-bold text-forest-900 leading-tight">{skill.user.fullName}</p>
                    <p className="text-forest-500">{skill.user.department}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-forest-900">{skill.hourlyCreditCost}</span>
                    <span className="text-[10px] text-forest-500 block leading-tight">credits/hr</span>
                  </div>

                  <Link
                    to={`/skills/${skill.id}`}
                    className="px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
