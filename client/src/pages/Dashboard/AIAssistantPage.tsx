import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  BookOpen,
  Repeat,
  Compass,
  ArrowRight,
  Info,
  Star,
  User,
} from 'lucide-react';
import { api } from '../../api/client';

interface ChatEntry {
  role: 'user' | 'assistant';
  content: string;
  engine?: string;
  engineLabel?: string;
  matchedSkills?: any[];
  matchedResources?: any[];
}

export const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      role: 'assistant',
      content: `Hello! I am **LoopBot**, your campus peer-learning guide. 🎓

Ask me about any course, topic, or concept you want to conquer. I can find top peer mentors on campus, suggest shared notes, and design a customized 3-step learning roadmap for you.`,
      engineLabel: 'Campus Loop Discovery Engine',
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const quickPrompts = [
    'I need help with Data Structures & Trees before midterms',
    'Who can teach me Figma UI Design systems and Auto-Layout?',
    'I want to practice French conversational fluency',
    'Suggest a learning path for Multivariable Calculus & Linear Algebra',
  ];

  const handleSend = async (queryText?: string) => {
    const text = (queryText || inputQuery).trim();
    if (!text || isLoading) return;

    setInputQuery('');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setIsLoading(true);

    try {
      const data = await api.post('/ai/assistant', { message: text });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          engine: data.engine,
          engineLabel: data.engineLabel,
          matchedSkills: data.matchedSkills || [],
          matchedResources: data.matchedResources || [],
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an issue processing your query. Please try again.',
          engineLabel: 'System Error',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-400">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
              LoopBot — Campus Learning Guide
            </h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta-50 text-terracotta-700 border border-terracotta-200">
              AI & Smart Heuristics
            </span>
          </div>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            Skill discovery assistant, resource matcher, and personalized campus study paths.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-forest-600 bg-cream-200 px-3 py-1.5 rounded-xl border border-cream-300">
          <Info className="w-4 h-4 text-forest-500" />
          <span>Local Engine & Gemini Compatible</span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-cream-400 shadow-card flex flex-col min-h-[550px] overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-cream-50/40">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              {/* Engine Badge for Assistant */}
              {msg.role === 'assistant' && msg.engineLabel && (
                <span className="text-[10px] font-semibold text-forest-500 mb-1 px-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-terracotta-500" />
                  {msg.engineLabel}
                </span>
              )}

              <div
                className={`max-w-2xl px-5 py-4 rounded-3xl text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-subtle ${
                  msg.role === 'user'
                    ? 'bg-forest-800 text-cream-200 rounded-br-none'
                    : 'bg-white text-forest-900 border border-cream-400 rounded-tl-none'
                }`}
              >
                {msg.content}
              </div>

              {/* Matched Skills Cards */}
              {msg.matchedSkills && msg.matchedSkills.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full">
                  {msg.matchedSkills.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-2xl bg-cream-100 border border-cream-300 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-forest-800 px-2 py-0.5 rounded-md bg-white">
                          {s.category}
                        </span>
                        <span className="font-bold text-forest-900 font-mono">
                          {s.hourlyCreditCost} credits
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-forest-900 line-clamp-1">{s.title}</h4>
                      <p className="text-[10px] text-forest-500">Tutor: {s.teacherName}</p>
                      <Link
                        to={`/skills/${s.id}`}
                        className="text-[11px] font-bold text-forest-800 hover:underline flex items-center gap-1 pt-1"
                      >
                        <span>View & Book Session</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {/* Matched Resources Cards */}
              {msg.matchedResources && msg.matchedResources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2 max-w-2xl w-full">
                  {msg.matchedResources.map((r) => (
                    <Link
                      key={r.id}
                      to="/resources"
                      className="p-2 rounded-xl bg-white border border-cream-300 text-[11px] font-semibold text-forest-800 hover:bg-cream-100 flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-forest-600" />
                      <span>
                        [{r.courseCode}] {r.title}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-forest-600 bg-cream-100 py-3 px-4 rounded-2xl w-fit">
              <div className="w-3 h-3 border-2 border-forest-800 border-t-transparent rounded-full animate-spin"></div>
              <span>LoopBot is analyzing campus listings and course paths...</span>
            </div>
          )}
        </div>

        {/* Quick Prompts Bar */}
        <div className="px-4 py-2 border-t border-cream-300 bg-cream-100/60 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-bold text-forest-500 uppercase tracking-wider shrink-0">
            Suggested:
          </span>
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(p)}
              className="px-2.5 py-1 rounded-xl bg-white hover:bg-forest-50 border border-cream-300 text-[11px] font-medium text-forest-800 whitespace-nowrap transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Query Input */}
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-4 border-t border-cream-300 bg-white flex items-center gap-2">
          <input
            type="text"
            placeholder="Ask LoopBot what you want to learn or prepare for..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 px-4 py-3 rounded-2xl bg-cream-100 border border-cream-400 text-xs sm:text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800 focus:bg-white"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-200 font-bold text-xs shadow-subtle transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
