import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat,
  Sparkles,
  ShieldCheck,
  Coins,
  ArrowRight,
  BookOpen,
  Award,
  Users,
  CheckCircle2,
  Star,
  GraduationCap,
  TrendingUp,
  Clock,
  Compass,
} from 'lucide-react';
import { api } from '../api/client';
import { Skill, Resource } from '../types';

export const LandingPage: React.FC = () => {
  const [featuredSkills, setFeaturedSkills] = useState<Skill[]>([]);
  const [featuredResources, setFeaturedResources] = useState<Resource[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillsRes, resourcesRes] = await Promise.all([
          api.get<{ skills: Skill[] }>('/skills?limit=6'),
          api.get<{ resources: Resource[] }>('/resources?limit=3'),
        ]);
        setFeaturedSkills(skillsRes.skills || []);
        setFeaturedResources(resourcesRes.resources || []);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = ['All', 'Programming', 'Design', 'Mathematics', 'Science', 'Languages', 'Business'];

  const filteredSkills =
    activeCategory === 'All'
      ? featuredSkills
      : featuredSkills.filter((s) => s.category.toLowerCase().includes(activeCategory.toLowerCase()));

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Trust Banner Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-400 border border-cream-500/80 text-xs font-semibold text-forest-800 shadow-subtle animate-in fade-in duration-500">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>College-Exclusive Peer Learning Platform</span>
            <span className="text-forest-400">•</span>
            <span className="text-terracotta-500 font-bold">100% Cashless</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-forest-900 tracking-tight leading-[1.12]">
            Your Skills. <br />
            <span className="text-forest-700 underline decoration-sage-300 decoration-wavy decoration-2">
              Their Growth.
            </span>{' '}
            <br />
            One Campus.
          </h1>

          <p className="text-base sm:text-lg text-forest-700 max-w-2xl mx-auto leading-relaxed">
            The verified university network where students trade knowledge instead of money. Teach what you excel in, earn campus credits, and learn any skill from peer mentors.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-300 font-semibold text-sm shadow-card hover:shadow-elevated transition-all flex items-center justify-center gap-2 group"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/explore"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white hover:bg-cream-100 text-forest-900 font-semibold text-sm border border-cream-400 shadow-subtle transition-all flex items-center justify-center gap-2"
            >
              <Compass className="w-4 h-4 text-forest-600" />
              <span>Explore Peer Skills</span>
            </Link>
          </div>

          {/* Micro trust indicators */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-forest-600 font-medium">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Institutional Emails Only</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>50 Free Welcome Credits</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-terracotta-500" />
              <span>Peer Ratings & Dispute Protection</span>
            </div>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-cream-400 shadow-card">
          <div className="text-center p-3">
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-900">100%</p>
            <p className="text-xs sm:text-sm font-semibold text-forest-600 mt-1">Free Peer Barter</p>
            <p className="text-[11px] text-forest-400 mt-0.5">Zero dollars exchanged</p>
          </div>
          <div className="text-center p-3 border-l border-cream-300">
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-900">500+</p>
            <p className="text-xs sm:text-sm font-semibold text-forest-600 mt-1">Verified Scholars</p>
            <p className="text-[11px] text-forest-400 mt-0.5">Across engineering, design & arts</p>
          </div>
          <div className="text-center p-3 border-l border-cream-300">
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-900">1,240+</p>
            <p className="text-xs sm:text-sm font-semibold text-forest-600 mt-1">Hours Taught</p>
            <p className="text-[11px] text-forest-400 mt-0.5">1-on-1 peer sessions</p>
          </div>
          <div className="text-center p-3 border-l border-cream-300">
            <p className="text-3xl sm:text-4xl font-extrabold text-forest-900 flex items-center justify-center gap-1">
              4.9 <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            </p>
            <p className="text-xs sm:text-sm font-semibold text-forest-600 mt-1">Avg Session Rating</p>
            <p className="text-[11px] text-forest-400 mt-0.5">Real reviews by real peers</p>
          </div>
        </div>
      </section>

      {/* How The Campus Loop Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta-500 bg-terracotta-50 px-3 py-1 rounded-full border border-terracotta-200">
            The 3-Step Exchange Loop
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-900">
            How The Campus Loop Works
          </h2>
          <p className="text-sm text-forest-600">
            A virtuous cycle where teaching fellow classmates fuels your own continuous learning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Card 1 */}
          <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card hover:shadow-elevated transition-shadow relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center font-bold text-lg mb-6 border border-forest-100">
              01
            </div>
            <h3 className="text-lg font-bold text-forest-900 mb-2">Teach What You Excel In</h3>
            <p className="text-xs sm:text-sm text-forest-600 leading-relaxed mb-4">
              List the topics you understand deeply—whether it's React, Linear Algebra, French pronunciation, or Figma UI design. Set your credit rate and availability.
            </p>
            <div className="pt-2 text-xs font-semibold text-forest-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Full control over your schedule</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card hover:shadow-elevated transition-shadow relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-terracotta-50 text-terracotta-600 flex items-center justify-center font-bold text-lg mb-6 border border-terracotta-100">
              02
            </div>
            <h3 className="text-lg font-bold text-forest-900 mb-2">Earn Campus Credits</h3>
            <p className="text-xs sm:text-sm text-forest-600 leading-relaxed mb-4">
              Meet in the campus library or online. Once your peer session is confirmed complete, learning credits are automatically transferred into your tamper-proof ledger.
            </p>
            <div className="pt-2 text-xs font-semibold text-terracotta-600 flex items-center gap-1">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Atomic ACID transaction ledger</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-3xl p-8 border border-cream-400 shadow-card hover:shadow-elevated transition-shadow relative overflow-hidden group">
            <div className="w-12 h-12 rounded-2xl bg-sage-100 text-forest-800 flex items-center justify-center font-bold text-lg mb-6 border border-sage-200">
              03
            </div>
            <h3 className="text-lg font-bold text-forest-900 mb-2">Learn Any Skill For Free</h3>
            <p className="text-xs sm:text-sm text-forest-600 leading-relaxed mb-4">
              Spend your credits to book 1-on-1 mentorship with upperclassmen or top scorers in courses you find challenging. Never pay private tutor fees again.
            </p>
            <div className="pt-2 text-xs font-semibold text-forest-800 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-sage-500" />
              <span>Level playing field for every student</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Peer Skills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
              Real Peer Offerings
            </span>
            <h2 className="text-3xl font-extrabold text-forest-900 mt-1">
              Popular Skills Taught on Campus
            </h2>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-forest-800 hover:text-forest-900 flex items-center gap-1"
          >
            <span>View All Skills</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                activeCategory === cat
                  ? 'bg-forest-800 text-cream-200 shadow-subtle'
                  : 'bg-white text-forest-700 hover:bg-cream-400/80 border border-cream-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="bg-white rounded-3xl p-6 border border-cream-400 shadow-card hover:shadow-elevated transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-100">
                    {skill.category}
                  </span>
                  <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded-full text-xs font-bold border border-amber-200">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span>{skill.averageRating}</span>
                  </div>
                </div>

                <h3 className="font-bold text-base text-forest-900 line-clamp-1 group-hover:text-forest-700 transition-colors">
                  {skill.title}
                </h3>
                <p className="text-xs text-forest-600 line-clamp-2 mt-2 leading-relaxed">
                  {skill.description}
                </p>

                {/* Outcomes */}
                <div className="mt-4 p-3 rounded-2xl bg-cream-200/60 border border-cream-300 text-[11px] text-forest-700">
                  <span className="font-semibold block text-forest-800 mb-1">Key Takeaway:</span>
                  <p className="line-clamp-2">{skill.learningOutcomes}</p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-6 mt-6 border-t border-cream-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs">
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
                    className="p-2 rounded-xl bg-forest-800 text-cream-300 hover:bg-forest-900 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Resource Previews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-800 text-cream-300 rounded-3xl p-8 sm:p-12 border border-forest-700 shadow-card">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sage-300">
                Peer Course Materials
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-cream-100 mt-1">
                Study Cheatsheets, Notes & Past Exams
              </h2>
              <p className="text-xs sm:text-sm text-forest-200 mt-2 max-w-xl">
                Upload your curated lecture summaries or past paper solutions to earn +10 credits instantly. Verified student downloads with zero paywalls.
              </p>
            </div>
            <Link
              to="/resources"
              className="px-5 py-2.5 rounded-xl bg-cream-300 text-forest-900 font-bold text-xs hover:bg-cream-200 transition-colors shrink-0"
            >
              Browse Resource Hub
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredResources.map((res) => (
              <div
                key={res.id}
                className="bg-forest-900/60 rounded-2xl p-5 border border-forest-700/80 hover:border-sage-400 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2 text-sage-300 font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-forest-800">{res.courseCode}</span>
                    <span>{res.category}</span>
                  </div>
                  <h4 className="font-bold text-sm text-cream-100 line-clamp-1">{res.title}</h4>
                  <p className="text-xs text-forest-300 line-clamp-2 mt-1.5">{res.description}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-forest-800 flex items-center justify-between text-[11px] text-forest-300">
                  <span>Shared by {res.uploader.fullName}</span>
                  <span className="text-emerald-400 font-medium">Free Access</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Trust & Community Integrity
          </span>
          <h2 className="text-3xl font-extrabold text-forest-900">
            A Safe Space for Campus Learning
          </h2>
          <p className="text-sm text-forest-600">
            Built from the ground up to prevent cheating, spam, and commercial exploitation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-cream-400 shadow-subtle">
            <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <h4 className="font-bold text-sm text-forest-900 mb-1">Institutional Domain Wall</h4>
            <p className="text-xs text-forest-600 leading-relaxed">
              Every member verifies their official college email (@stanford.edu, @mit.edu, @campus.edu) before unlocking full swap capabilities.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-cream-400 shadow-subtle">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-4">
              <Coins className="w-5 h-5 text-amber-600" />
            </div>
            <h4 className="font-bold text-sm text-forest-900 mb-1">Anti-Cheat Credit Ledger</h4>
            <p className="text-xs text-forest-600 leading-relaxed">
              Credits cannot be purchased with fiat money or transferred externally. They can only be earned through genuine peer teaching.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-cream-400 shadow-subtle">
            <div className="w-10 h-10 rounded-xl bg-terracotta-50 text-terracotta-800 flex items-center justify-center mb-4">
              <Star className="w-5 h-5 text-terracotta-500" />
            </div>
            <h4 className="font-bold text-sm text-forest-900 mb-1">Authentic Peer Reviews</h4>
            <p className="text-xs text-forest-600 leading-relaxed">
              Only learners who completed a verified session can leave testimonials and star ratings for their mentor.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-cream-400 shadow-subtle">
            <div className="w-10 h-10 rounded-xl bg-sage-100 text-forest-800 flex items-center justify-center mb-4">
              <Award className="w-5 h-5 text-forest-700" />
            </div>
            <h4 className="font-bold text-sm text-forest-900 mb-1">Campus Dispute Queue</h4>
            <p className="text-xs text-forest-600 leading-relaxed">
              Session no-shows or misconduct are reported directly to the campus admin moderation queue for prompt credit refunds.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-cream-400 rounded-3xl p-8 sm:p-14 text-center border border-cream-500 shadow-subtle space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-forest-800 text-cream-300 mx-auto flex items-center justify-center shadow-subtle">
            <Repeat className="w-7 h-7 text-sage-200" />
          </div>

          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-900">
              Ready to trade skills with your classmates?
            </h2>
            <p className="text-sm text-forest-700">
              Join thousands of campus peers already learning smarter together without spending a dime.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-300 font-semibold text-sm shadow-card transition-all"
            >
              Sign Up With College Email (+50 Credits)
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-cream-100 text-forest-900 font-semibold text-sm border border-cream-400 transition-all"
            >
              Log In With Demo Credentials
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
