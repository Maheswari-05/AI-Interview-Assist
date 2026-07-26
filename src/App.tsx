import React, { useState, Suspense, lazy } from 'react';
import { AuthProvider } from './contexts/AuthContext.js';
import { InterviewProvider } from './contexts/InterviewContext.js';
import { OfflineProvider } from './contexts/OfflineContext.js';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { OfflineModeIndicator } from './components/OfflineModeIndicator.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';

import { LandingPage } from './pages/LandingPage.js';
import { AuthPage } from './pages/AuthPage.js';
import { DashboardPage } from './pages/DashboardPage.js';

// Lazy load pages for code splitting
const UploadResumePage = lazy(() => import('./pages/UploadResumePage.js'));
const InterviewSetupPage = lazy(() => import('./pages/InterviewSetupPage.js'));
const LiveInterviewPage = lazy(() => import('./pages/LiveInterviewPage.js'));
const InterviewResultPage = lazy(() => import('./pages/InterviewResultPage.js'));
const ProgressAnalyticsPage = lazy(() => import('./pages/ProgressAnalyticsPage.js'));
const ProfileSettingsPage = lazy(() => import('./pages/ProfileSettingsPage.js'));
const ArchitectureDocsPage = lazy(() => import('./pages/ArchitectureDocsPage.js'));
const InterviewHistoryPage = lazy(() => import('./pages/InterviewHistoryPage.js'));

/**
 * Loading Fallback Component
 * Shown while lazy-loaded pages are being fetched
 */
const PageLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-[#F7EFE4] flex items-center justify-center">
    <div className="text-center space-y-4">
      <div className="w-12 h-12 border-3 border-[#B6844F]/30 border-t-[#B6844F] rounded-full animate-spin mx-auto"></div>
      <p className="text-sm font-semibold text-[#57534E]">Loading page...</p>
    </div>
  </div>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [pageParams, setPageParams] = useState<any>({});

  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    // Render eager-loaded pages without Suspense
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={handleNavigate} />;
      case 'auth':
        return <AuthPage onNavigate={handleNavigate} />;
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      
      // Lazy-loaded pages wrapped in Suspense
      case 'resume':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <UploadResumePage onNavigate={handleNavigate} />
          </Suspense>
        );
      case 'setup':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <InterviewSetupPage onNavigate={handleNavigate} />
          </Suspense>
        );
      case 'live':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <LiveInterviewPage onNavigate={handleNavigate} />
          </Suspense>
        );
      case 'result':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <InterviewResultPage sessionId={pageParams.sessionId} onNavigate={handleNavigate} />
          </Suspense>
        );
      case 'analytics':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <ProgressAnalyticsPage onNavigate={handleNavigate} />
          </Suspense>
        );
      case 'profile':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <ProfileSettingsPage />
          </Suspense>
        );
      case 'architecture':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <ArchitectureDocsPage />
          </Suspense>
        );
      case 'history':
        return (
          <Suspense fallback={<PageLoadingFallback />}>
            <InterviewHistoryPage onNavigate={handleNavigate} />
          </Suspense>
        );
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <ErrorBoundary>
      <OfflineProvider>
        <AuthProvider>
          <InterviewProvider>
            <div className="min-h-screen bg-[#F7EFE4] text-[#1C1917] flex flex-col font-sans antialiased">
              <OfflineModeIndicator position="top" variant="banner" />
              <Navbar currentPage={currentPage} onNavigate={handleNavigate} />
              <main className="flex-1 bg-[#F7EFE4] pt-[90px] lg:pt-[70px]">
                {renderPage()}
              </main>
              <Footer onNavigate={handleNavigate} />
            </div>
          </InterviewProvider>
        </AuthProvider>
      </OfflineProvider>
    </ErrorBoundary>
  );
}

