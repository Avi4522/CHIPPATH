import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  FolderKanban,
  HelpCircle,
  Map,
  Search,
  X,
} from 'lucide-react';
import { CAREERS } from '../data/careers';
import { CERTIFICATIONS } from '../data/certifications';
import { COMPANIES } from '../data/companies';
import { ALL_INTERVIEW_MCQS } from '../data/interviewQuestions';
import { PROJECTS } from '../data/projects';
import { RESOURCES } from '../data/resources';
import { useApp } from '../context/AppContext';

interface SearchResult {
  id: string;
  category:
    | 'Career'
    | 'Roadmap Topic'
    | 'Certification'
    | 'Resource'
    | 'Project'
    | 'Company'
    | 'Quiz Question';
  title: string;
  subtitle: string;
  route: string;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const { state } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const allItems = useMemo<SearchResult[]>(() => {
    const careerItems: SearchResult[] = CAREERS.map((c) => ({
      id: `career-${c.id}`,
      category: 'Career',
      title: c.title,
      subtitle: `${c.category} • ${c.keyTags.join(', ')}`,
      route: `/careers/${c.id}`,
    }));

    const topicItems: SearchResult[] = state.generatedRoadmap.phases.flatMap((phase) =>
      phase.topics.map((t) => ({
        id: `topic-${t.id}`,
        category: 'Roadmap Topic' as const,
        title: t.name,
        subtitle: `Phase ${phase.phaseNumber}: ${phase.title} • ${t.adjustedHours} hrs`,
        route: '/roadmap',
      }))
    );

    const certItems: SearchResult[] = CERTIFICATIONS.map((c) => ({
      id: `cert-${c.id}`,
      category: 'Certification',
      title: c.title,
      subtitle: `${c.platform} • ${c.difficulty}`,
      route: '/certifications',
    }));

    const resourceItems: SearchResult[] = RESOURCES.map((r) => ({
      id: `res-${r.id}`,
      category: 'Resource',
      title: r.name,
      subtitle: `${r.category} • ${r.resourceType} (${r.difficulty})`,
      route: '/resources',
    }));

    const projectItems: SearchResult[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      category: 'Project',
      title: p.title,
      subtitle: `${p.difficulty} • ${p.toolsAndSoftware.slice(0, 2).join(', ')}`,
      route: '/projects',
    }));

    const companyItems: SearchResult[] = COMPANIES.map((co) => ({
      id: `comp-${co.id}`,
      category: 'Company',
      title: co.name,
      subtitle: co.focusAreas.slice(0, 2).join(' • '),
      route: '/internship',
    }));

    const iqItems: SearchResult[] = ALL_INTERVIEW_MCQS.slice(0, 30).map((q) => ({
      id: `iq-${q.id}`,
      category: 'Quiz Question',
      title: q.question,
      subtitle: `${q.area} • ${q.difficulty}`,
      route: '/internship',
    }));

    return [
      ...careerItems,
      ...topicItems,
      ...certItems,
      ...projectItems,
      ...resourceItems,
      ...companyItems,
      ...iqItems,
    ];
  }, [state.generatedRoadmap]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  if (!open) return null;

  const iconFor = (cat: SearchResult['category']) => {
    switch (cat) {
      case 'Career':
        return <Compass className="h-4 w-4 text-primary" />;
      case 'Roadmap Topic':
        return <Map className="h-4 w-4 text-primary-light" />;
      case 'Certification':
        return <Award className="h-4 w-4 text-primary" />;
      case 'Resource':
        return <BookOpen className="h-4 w-4 text-success" />;
      case 'Project':
        return <FolderKanban className="h-4 w-4 text-warning" />;
      case 'Company':
        return <Briefcase className="h-4 w-4 text-primary" />;
      case 'Quiz Question':
        return <HelpCircle className="h-4 w-4 text-primary-light" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={onClose}
    >
      <div
        className="chip-card w-full max-w-2xl overflow-hidden shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-5 w-5 text-text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 14 careers, NPTEL certs, resources, projects, companies..."
            className="w-full bg-transparent text-sm text-text placeholder:text-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1 text-text-muted hover:bg-surface-elevated hover:text-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-text">No matches found for &ldquo;{query}&rdquo;</p>
              <p className="mt-1 text-xs text-text-muted">
                Try searching &ldquo;Verilog&rdquo;, &ldquo;RISC-V&rdquo;, &ldquo;NPTEL&rdquo;, or &ldquo;Embedded&rdquo;.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.route);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-surface-elevated"
                  >
                    <div className="rounded-lg bg-bg p-2 border border-border">
                      {iconFor(item.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text">{item.title}</p>
                      <p className="truncate text-xs text-text-muted">{item.subtitle}</p>
                    </div>
                    <span className="shrink-0 rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] text-primary-light border border-border">
                      {item.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
