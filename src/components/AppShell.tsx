import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Map,
  MoreHorizontal,
  Search,
  Settings,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { ChipLogo } from './ChipLogo';
import { GlobalSearchModal } from './GlobalSearchModal';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const DESKTOP_NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/careers', label: 'Career Explorer', icon: Compass },
  { to: '/roadmap', label: 'My Roadmap', icon: Map },
  { to: '/skill-gap', label: 'Skill Gap Analyzer', icon: Activity },
  { to: '/resources', label: 'Learning Resources', icon: BookOpen },
  { to: '/certifications', label: 'NPTEL & Certifications', icon: Award },
  { to: '/projects', label: 'Project Explorer', icon: FolderKanban },
  { to: '/internship', label: 'Interview Preparation', icon: Briefcase },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_TABS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', icon: Map },
  { to: '/careers', label: 'Careers', icon: Compass },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
];

const MOBILE_MORE_ITEMS: NavItem[] = [
  { to: '/skill-gap', label: 'Skill Gap Analyzer', icon: Activity },
  { to: '/resources', label: 'Learning Resources', icon: BookOpen },
  { to: '/certifications', label: 'NPTEL & Certifications', icon: Award },
  { to: '/internship', label: 'Interview Preparation', icon: Briefcase },
  { to: '/onboarding', label: 'Onboarding Wizard', icon: Sparkles },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const currentCareer = CAREER_MAP[state.profile.preferredCareer];

  useEffect(() => {
    setMoreDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <div className="min-h-screen bg-bg circuit-bg flex">
      {/* Desktop Persistent Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-border bg-bg-secondary/95 backdrop-blur-md sticky top-0 h-screen transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-border">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center rounded-xl focus-visible:outline-none"
            title="Go to Landing Page"
          >
            <ChipLogo size={32} showWordmark={!sidebarCollapsed} />
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface hover:text-text"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/40 shadow-glow'
                      : 'text-text-muted hover:bg-surface hover:text-text border border-transparent'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-border">
            <div className="rounded-xl bg-surface border border-border p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-primary-light">
                Primary Career Goal
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-text">
                {state.profile.customCareerTitle || currentCareer.title}
              </p>
              <p className="mt-0.5 text-[11px] text-text-muted">
                {state.profile.branch} • Sem {state.profile.semester} ({state.profile.academicYear})
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-bg-secondary/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Go to landing page"
              >
                <ChipLogo size={28} showWordmark />
              </button>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="font-mono text-xs text-text-muted">
                Goal:{' '}
                <strong className="text-text">
                  {state.profile.customCareerTitle || currentCareer.shortTitle}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs sm:text-sm text-text-muted hover:border-primary/50 hover:text-text transition"
            >
              <Search className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline">Search careers, topics, certs, projects...</span>
              <span className="sm:hidden">Search</span>
              <kbd className="hidden md:inline-block rounded bg-bg px-1.5 py-0.5 font-mono text-[10px] border border-border">
                Ctrl+K
              </kbd>
            </button>

            <NavLink
              to="/onboarding"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-text hover:border-primary/50 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary-light" />
              <span>{state.profile.onboardingCompleted ? 'Re-run Wizard' : 'Start Onboarding'}</span>
            </NavLink>
          </div>
        </header>

        {/* Routed Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile "More" Drawer */}
      {moreDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMoreDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[84vw] bg-bg-secondary border-l border-border h-full flex flex-col p-4 shadow-soft">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <ChipLogo size={28} showWordmark />
              <button
                type="button"
                onClick={() => setMoreDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="rounded-lg p-1.5 text-text-muted hover:bg-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 px-2 font-mono text-[10px] uppercase tracking-wider text-text-muted">
              More Sections
            </p>
            <nav className="mt-2 flex-1 overflow-y-auto space-y-1">
              {MOBILE_MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-primary/15 text-primary border border-primary/40'
                          : 'text-text-muted hover:bg-surface hover:text-text'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (4 items + More drawer) */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-border bg-bg-secondary/95 backdrop-blur-md px-1 py-1.5 flex items-center justify-around"
        aria-label="Mobile quick tabs"
      >
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreDrawerOpen(true)}
          aria-expanded={moreDrawerOpen}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition ${
            moreDrawerOpen ? 'text-primary' : 'text-text-muted'
          }`}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
};
