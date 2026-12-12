import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ToastProvider } from './components/ui/Toast';
import { LandingPage } from './pages/public/LandingPage';
import { PlatformPage } from './pages/public/PlatformPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { DeletionPage } from './pages/DeletionPage';
import { ResidualPage } from './pages/ResidualPage';
import { RetrievalPage } from './pages/RetrievalPage';
import { ResurrectionPage } from './pages/ResurrectionPage';
import { EvidencePage } from './pages/EvidencePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NewVerificationPage } from './pages/NewVerificationPage';
import { VerificationHistoryPage, ReportsPage, NotificationsPage, HelpPage } from './pages/SimplePages';

const AppRouter: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { currentPath, isProtectedRoute, navigate, setRedirectAfterLogin } = useRouter();

  // Route Guard: Redirect unauthenticated visits on protected routes cleanly to /login
  useEffect(() => {
    if (isProtectedRoute(currentPath) && !isAuthenticated) {
      setRedirectAfterLogin(currentPath);
      navigate('/login', { replace: true });
    }
  }, [currentPath, isAuthenticated, isProtectedRoute, navigate, setRedirectAfterLogin]);

  // Public Website Routes
  if (currentPath === '/') {
    return <LandingPage />;
  }
  if (currentPath === '/platform') {
    return <PlatformPage />;
  }
  if (currentPath === '/how-it-works') {
    return <HowItWorksPage />;
  }
  if (currentPath === '/login') {
    return <LoginPage />;
  }

  // Protected Application Routes
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <DashboardLayout>
      {currentPath === '/dashboard' && <DashboardPage />}
      {currentPath === '/inventory' && <InventoryPage />}
      {currentPath === '/deletion-requests' && <DeletionPage />}
      {currentPath === '/residual-detection' && <ResidualPage />}
      {currentPath === '/retrieval-audit' && <RetrievalPage />}
      {currentPath === '/resurrection' && <ResurrectionPage />}
      {currentPath === '/evidence' && <EvidencePage />}
      {currentPath === '/analytics' && <AnalyticsPage />}
      {currentPath === '/settings' && <SettingsPage />}
      {currentPath === '/new-verification' && <NewVerificationPage />}
      {currentPath === '/verification-history' && <VerificationHistoryPage />}
      {currentPath === '/reports' && <ReportsPage />}
      {currentPath === '/notifications' && <NotificationsPage />}
      {currentPath === '/help' && <HelpPage />}
    </DashboardLayout>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AuthProvider>
          <ToastProvider>
            <AppRouter />
          </ToastProvider>
        </AuthProvider>
      </RouterProvider>
    </MotionConfig>
  );
};

export default App;
