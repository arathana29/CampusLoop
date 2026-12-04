import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Repeat,
  Coins,
  Bell,
  MessageSquare,
  Bot,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  BookOpen,
  Compass,
} from 'lucide-react';
import { api } from '../api/client';
import { Notification } from '../types';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  // Fetch notifications if user logged in
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      try {
        const data = await api.get<{ notifications: Notification[]; unreadCount: number }>('/notifications');
        setNotifications(data.notifications || []);
        setUnreadNotifCount(data.unreadCount || 0);
      } catch (err) {
        // Silently fail if session expires
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // Poll every 20s
    return () => clearInterval(interval);
  }, [user]);

  // Handle outside click for dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.isRead) {
      try {
        await api.patch(`/notifications/${notif.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        setUnreadNotifCount((c) => Math.max(0, c - 1));
      } catch (e) {
        console.error(e);
      }
    }
    setNotificationsOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-cream-200/90 backdrop-blur-md border-b border-cream-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-cream-300 flex items-center justify-center shadow-subtle group-hover:bg-forest-900 transition-colors">
              <Repeat className="w-5 h-5 text-sage-200 transition-transform group-hover:rotate-180 duration-500" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-forest-900">Campus Loop</span>
                <span className="hidden sm:inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-sage-200/60 text-forest-800">
                  {user?.collegeDomain || 'Campus Network'}
                </span>
              </div>
              <p className="text-[10px] text-forest-600 font-medium hidden md:block">Your Skills. Their Growth. One Campus.</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <Link
              to="/explore"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/explore'
                  ? 'bg-cream-400 text-forest-900 font-semibold'
                  : 'text-forest-700 hover:text-forest-900 hover:bg-cream-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-forest-600" />
                Explore Skills
              </span>
            </Link>

            <Link
              to="/resources"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/resources'
                  ? 'bg-cream-400 text-forest-900 font-semibold'
                  : 'text-forest-700 hover:text-forest-900 hover:bg-cream-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-forest-600" />
                Study Resources
              </span>
            </Link>

            <Link
              to="/about"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/about'
                  ? 'bg-cream-400 text-forest-900 font-semibold'
                  : 'text-forest-700 hover:text-forest-900 hover:bg-cream-300'
              }`}
            >
              How It Works
            </Link>

            {user && (
              <>
                <Link
                  to="/dashboard"
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname.startsWith('/dashboard') &&
                    !location.pathname.includes('/ai') &&
                    !location.pathname.includes('/messages')
                      ? 'bg-forest-800 text-white font-semibold'
                      : 'text-forest-700 hover:text-forest-900 hover:bg-cream-300'
                  }`}
                >
                  Dashboard
                </Link>

                <Link
                  to="/dashboard/ai"
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors text-terracotta-500 hover:text-terracotta-600 hover:bg-terracotta-50 flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  LoopBot AI
                </Link>
              </>
            )}
          </nav>

          {/* Right Action Area */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                {/* Credit Balance Badge */}
                <Link
                  to="/dashboard/credits"
                  className="flex items-center gap-1.5 bg-forest-800 text-cream-300 hover:bg-forest-900 px-3 py-1.5 rounded-full text-xs font-semibold shadow-subtle transition-transform active:scale-95"
                  title="Your Non-monetary Learning Credits Balance"
                >
                  <Coins className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>{user.credits}</span>
                  <span className="text-forest-300 hidden sm:inline">credits</span>
                </Link>

                {/* Messages Icon */}
                <Link
                  to="/dashboard/messages"
                  className="p-2 rounded-lg text-forest-700 hover:text-forest-900 hover:bg-cream-300 transition-colors relative"
                  title="Peer Messages"
                >
                  <MessageSquare className="w-5 h-5" />
                  {user._count?.messagesReceived ? (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-terracotta-400"></span>
                  ) : null}
                </Link>

                {/* Notifications Dropdown */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="p-2 rounded-lg text-forest-700 hover:text-forest-900 hover:bg-cream-300 transition-colors relative"
                    title="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute top-1 right-1 bg-terracotta-400 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-elevated border border-cream-400 py-3 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between px-4 pb-2 border-b border-cream-300">
                        <span className="font-semibold text-sm text-forest-900">Notifications</span>
                        {unreadNotifCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-xs text-forest-600 hover:text-forest-800 font-medium"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-cream-200">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-forest-500">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              className={`p-3.5 hover:bg-cream-200/60 cursor-pointer transition-colors ${
                                !n.isRead ? 'bg-cream-100 font-medium' : 'opacity-85'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-forest-900">{n.title}</p>
                                {!n.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-terracotta-400 shrink-0 mt-1"></span>
                                )}
                              </div>
                              <p className="text-xs text-forest-700 mt-1 line-clamp-2">{n.message}</p>
                              <p className="text-[10px] text-forest-400 mt-1.5">
                                {new Date(n.createdAt).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1 rounded-xl hover:bg-cream-300 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-forest-800 text-cream-200 flex items-center justify-center font-bold text-xs ring-2 ring-forest-800/10">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                      ) : (
                        user.fullName.charAt(0)
                      )}
                    </div>
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-elevated border border-cream-400 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2.5 border-b border-cream-300">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-sm text-forest-900 truncate">{user.fullName}</p>
                          {user.isVerified ? (
                            <span title="College Verified Student">
                              <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            </span>
                          ) : (
                            <Link
                              to="/verify-email"
                              className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium hover:bg-amber-200"
                            >
                              Verify
                            </Link>
                          )}
                        </div>
                        <p className="text-xs text-forest-500 truncate">{user.email}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[10px] font-medium bg-forest-50 text-forest-800 px-2 py-0.5 rounded-full border border-forest-200">
                            {user.role}
                          </span>
                          <span className="text-[10px] text-forest-600">
                            🔥 {user.streakDays} Day Streak
                          </span>
                        </div>
                      </div>

                      <div className="py-1 text-xs">
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-forest-800 hover:bg-cream-200"
                        >
                          <UserIcon className="w-4 h-4 text-forest-600" />
                          Student Dashboard
                        </Link>
                        <Link
                          to="/dashboard/skills"
                          className="flex items-center gap-2 px-4 py-2 text-forest-800 hover:bg-cream-200"
                        >
                          <Repeat className="w-4 h-4 text-forest-600" />
                          My Offered Skills
                        </Link>
                        <Link
                          to="/dashboard/exchanges"
                          className="flex items-center gap-2 px-4 py-2 text-forest-800 hover:bg-cream-200"
                        >
                          <Coins className="w-4 h-4 text-forest-600" />
                          Exchange Requests & Sessions
                        </Link>
                        <Link
                          to="/dashboard/profile"
                          className="flex items-center gap-2 px-4 py-2 text-forest-800 hover:bg-cream-200"
                        >
                          <UserIcon className="w-4 h-4 text-forest-600" />
                          Edit Profile & Availability
                        </Link>
                        <Link
                          to="/dashboard/achievements"
                          className="flex items-center gap-2 px-4 py-2 text-forest-800 hover:bg-cream-200"
                        >
                          <Sparkles className="w-4 h-4 text-forest-600" />
                          Achievements & Badges
                        </Link>

                        {user.role === 'ADMIN' && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2 px-4 py-2 font-semibold text-terracotta-600 hover:bg-terracotta-50 border-t border-cream-200 mt-1"
                          >
                            <ShieldCheck className="w-4 h-4 text-terracotta-500" />
                            Admin Console
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-cream-300 pt-1">
                        <button
                          onClick={logout}
                          className="flex items-center gap-2 w-full px-4 py-2 text-xs text-terracotta-600 hover:bg-terracotta-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-forest-800 hover:text-forest-900 hover:bg-cream-300 rounded-xl transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-cream-300 bg-forest-800 hover:bg-forest-900 rounded-xl shadow-subtle transition-all active:scale-95"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-forest-800 hover:bg-cream-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-cream-200 border-b border-cream-400 px-4 pt-2 pb-5 space-y-2 animate-in slide-in-from-top-2">
          <Link
            to="/explore"
            className="block px-3 py-2 rounded-lg text-sm font-medium text-forest-900 hover:bg-cream-300"
          >
            Explore Skills
          </Link>
          <Link
            to="/resources"
            className="block px-3 py-2 rounded-lg text-sm font-medium text-forest-900 hover:bg-cream-300"
          >
            Study Resources
          </Link>
          <Link
            to="/about"
            className="block px-3 py-2 rounded-lg text-sm font-medium text-forest-900 hover:bg-cream-300"
          >
            How It Works
          </Link>

          {user && (
            <>
              <div className="pt-2 border-t border-cream-300">
                <Link
                  to="/dashboard"
                  className="block px-3 py-2 rounded-lg text-sm font-semibold bg-forest-800 text-cream-300"
                >
                  Student Dashboard
                </Link>
                <Link
                  to="/dashboard/skills"
                  className="block px-3 py-2 rounded-lg text-sm text-forest-800 hover:bg-cream-300"
                >
                  My Offered Skills
                </Link>
                <Link
                  to="/dashboard/exchanges"
                  className="block px-3 py-2 rounded-lg text-sm text-forest-800 hover:bg-cream-300"
                >
                  Exchange Sessions & Requests
                </Link>
                <Link
                  to="/dashboard/credits"
                  className="block px-3 py-2 rounded-lg text-sm text-forest-800 hover:bg-cream-300"
                >
                  Credit Ledger (Balance: {user.credits})
                </Link>
                <Link
                  to="/dashboard/messages"
                  className="block px-3 py-2 rounded-lg text-sm text-forest-800 hover:bg-cream-300"
                >
                  Messages
                </Link>
                <Link
                  to="/dashboard/ai"
                  className="block px-3 py-2 rounded-lg text-sm text-terracotta-600 hover:bg-terracotta-50 font-medium"
                >
                  LoopBot AI Assistant
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="block px-3 py-2 rounded-lg text-sm text-terracotta-700 font-bold"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 text-sm text-terracotta-600 hover:bg-terracotta-50 rounded-lg mt-2"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};
