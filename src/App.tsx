import React, { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { SkeletonCard } from './components/SkeletonCard';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider } from './context/AppContext';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CareerExplorerPage = lazy(() =>
  import('./pages/CareerExplorerPage').then((m) => ({ default: m.CareerExplorerPage }))
);
const CareerDetailsPage = lazy(() =>
  import('./pages/CareerDetailsPage').then((m) => ({ default: m.CareerDetailsPage }))
);
const RoadmapGeneratorPage = lazy(() =>
  import('./pages/RoadmapGeneratorPage').then((m) => ({ default: m.RoadmapGeneratorPage }))
);
const MyRoadmapPage = lazy(() =>
  import('./pages/MyRoadmapPage').then((m) => ({ default: m.MyRoadmapPage }))
);
const SkillGapPage = lazy(() =>
  import('./pages/SkillGapPage').then((m) => ({ default: m.SkillGapPage }))
);
const ResourceLibraryPage = lazy(() =>
  import('./pages/ResourceLibraryPage').then((m) => ({ default: m.ResourceLibraryPage }))
);
const CertificationsPage = lazy(() =>
  import('./pages/CertificationsPage').then((m) => ({ default: m.CertificationsPage }))
);
const ProjectExplorerPage = lazy(() =>
  import('./pages/ProjectExplorerPage').then((m) => ({ default: m.ProjectExplorerPage }))
);
const InternshipPrepPage = lazy(() =>
  import('./pages/InternshipPrepPage').then((m) => ({ default: m.InternshipPrepPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const PageLoader: React.FC = () => (
  <div className="max-w-6xl mx-auto p-6 space-y-4">
    <SkeletonCard lines={4} />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SkeletonCard lines={3} />
      <SkeletonCard lines={3} />
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route element={<AppShell />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/careers" element={<CareerExplorerPage />} />
              <Route path="/careers/:careerId" element={<CareerDetailsPage />} />
              <Route path="/generator" element={<RoadmapGeneratorPage />} />
              <Route path="/roadmap" element={<MyRoadmapPage />} />
              <Route path="/skill-gap" element={<SkillGapPage />} />
              <Route path="/resources" element={<ResourceLibraryPage />} />
              <Route path="/certifications" element={<CertificationsPage />} />
              <Route path="/projects" element={<ProjectExplorerPage />} />
              <Route path="/internship" element={<InternshipPrepPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastContainer />
      </HashRouter>
    </AppProvider>
  );
};

export default App;
