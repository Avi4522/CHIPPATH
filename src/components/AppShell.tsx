import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Map,
  Menu,
  Moon,
  Search,
  Sliders,
  Sparkles,
  Sun,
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

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/careers', label: 'Career Explorer', icon: Compass },
  { to: '/generator', label: 'Roadmap Generator', icon: Sliders },
  { to: '/roadmap', label: 'My Roadmap', icon: Map },
  { to: '/skill-gap', label: 'Skill Gap Analyzer', icon: Activity },
  { to: '/resources', label: 'Resource Library', icon: BookOpen },
  { to: '/projects', label: 'Project Explorer', icon: FolderKanban },
  { to: '/internship', label: 'Internship Prep', icon: Briefcase },
  { to: '/onboarding', label: 'Onboarding Wizard', icon: Sparkles },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
];

const MOBILE_TABS: NavItem[] = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/roadmap', label: 'Roadmap', icon: Map },
  { to: '/careers', label: 'Careers', icon: Compass },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export const AppShell: React.FC = () => {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const currentCareer = CAREER_MAP[state.profile.preferredCareer];

  useEffect(() => {
    setMobileDrawerOpen(false);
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
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-border bg-surface/95 backdrop-blur-md sticky top-0 h-screen transition-all duration-200 z-30 ${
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
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/35 shadow-glow'
                      : 'text-text-muted hover:bg-surface-elevated hover:text-text border border-transparent'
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
            <div className="rounded-xl bg-bg/70 border border-border p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-accent">
                Active Target
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-text">
                {currentCareer.title}
              </p>
              <p className="mt-0.5 text-[11px] text-text-muted">
                {state.profile.branch} • Sem {state.profile.semester}
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-surface/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl border border-border bg-surface-elevated p-2 text-text hover:border-primary/50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Go to landing page"
              >
                <ChipLogo size={28} showWordmark={true} />
              </button>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-full border border-border bg-bg px-3 py-1">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              <span className="font-mono text-xs text-text-muted">
                Goal: <strong className="text-text">{currentCareer.shortTitle}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2 text-xs sm:text-sm text-text-muted hover:border-primary/50 hover:text-text transition"
            >
              <Search className="h-4 w-4 text-accent" />
              <span className="hidden sm:inline">Search careers, topics, resources...</span>
              <span className="sm:hidden">Search</span>
              <kbd className="hidden md:inline-block rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] border border-border">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
              aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="rounded-xl border border-border bg-bg p-2 text-text hover:border-primary/50 transition"
              title={`Theme: ${state.theme}`}
            >
              {state.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-warning" />
              ) : (
                <Moon className="h-4 w-4 text-primary" />
              )}
            </button>
          </div>
        </header>

        {/* Routed Page Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] bg-surface border-r border-border h-full flex flex-col p-4 shadow-soft">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <ChipLogo size={30} showWordmark />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-text-muted hover:bg-surface-elevated"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 flex-1 overflow-y-auto space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-primary/15 text-primary border border-primary/35'
                          : 'text-text-muted hover:bg-surface-elevated hover:text-text'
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

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-border bg-surface/95 backdrop-blur-md px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile quick tabs"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
};

