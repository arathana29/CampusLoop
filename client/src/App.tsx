import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { ExplorePage } from './pages/ExplorePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { OnboardingPage } from './pages/OnboardingPage';

// Dashboard & Core Pages
import { DashboardOverview } from './pages/Dashboard/DashboardOverview';
import { SkillDetailPage } from './pages/Dashboard/SkillDetailPage';
import { MySkillsPage } from './pages/Dashboard/MySkillsPage';
import { ExchangesPage } from './pages/Dashboard/ExchangesPage';
import { CreditLedgerPage } from './pages/Dashboard/CreditLedgerPage';
import { ResourcesPage } from './pages/Dashboard/ResourcesPage';
import { MessagesPage } from './pages/Dashboard/MessagesPage';
import { AIAssistantPage } from './pages/Dashboard/AIAssistantPage';
import { AchievementsPage } from './pages/Dashboard/AchievementsPage';
import { ProfilePage } from './pages/Dashboard/ProfilePage';

// Admin Page
import { AdminDashboard } from './pages/Admin/AdminDashboard';

export function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-cream-300 text-forest-900 selection:bg-sage-200">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/skills/:id" element={<SkillDetailPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Onboarding */}
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Student Dashboard Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardOverview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/skills"
                element={
                  <ProtectedRoute>
                    <MySkillsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/exchanges"
                element={
                  <ProtectedRoute>
                    <ExchangesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/credits"
                element={
                  <ProtectedRoute>
                    <CreditLedgerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/resources"
                element={<ResourcesPage />}
              />
              <Route
                path="/dashboard/messages"
                element={
                  <ProtectedRoute>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/ai"
                element={
                  <ProtectedRoute>
                    <AIAssistantPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/achievements"
                element={
                  <ProtectedRoute>
                    <AchievementsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
