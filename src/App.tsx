import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider } from './context/AppContext';
import { CareerDetailsPage } from './pages/CareerDetailsPage';
import { CareerExplorerPage } from './pages/CareerExplorerPage';
import { DashboardPage } from './pages/DashboardPage';
import { InternshipPrepPage } from './pages/InternshipPrepPage';
import { LandingPage } from './pages/LandingPage';
import { MyRoadmapPage } from './pages/MyRoadmapPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectExplorerPage } from './pages/ProjectExplorerPage';
import { ResourceLibraryPage } from './pages/ResourceLibraryPage';
import { RoadmapGeneratorPage } from './pages/RoadmapGeneratorPage';
import { SkillGapPage } from './pages/SkillGapPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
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
            <Route path="/projects" element={<ProjectExplorerPage />} />
            <Route path="/internship" element={<InternshipPrepPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </HashRouter>
    </AppProvider>
  );
};

export default App;

