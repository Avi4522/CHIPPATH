import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderKanban,
  Github,
  Play,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { KnowledgeLevel, ProjectStatus } from '../types';

const STATUS_OPTIONS: ProjectStatus[] = ['Not started', 'In progress', 'Completed'];
const DIFFICULTIES: Array<'All' | KnowledgeLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return true; // empty is allowed (clearing link)
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const ProjectExplorerPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | KnowledgeLevel>('All');
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const [urlErrors, setUrlErrors] = useState<Record<string, string>>({});

  const career = CAREER_MAP[state.profile.preferredCareer];

  const isRecommended = (projectId: string, projDiff: KnowledgeLevel) => {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return false;
    const careerMatch = project.recommendedCareers.includes(state.profile.preferredCareer);
    const levelMatch =
      state.profile.knowledgeLevel === 'Beginner'
        ? projDiff === 'Beginner' || projDiff === 'Intermediate'
        : state.profile.knowledgeLevel === 'Intermediate'
        ? true
        : projDiff === 'Intermediate' || projDiff === 'Advanced';
    return careerMatch && levelMatch;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (onlyRecommended && !isRecommended(p.id, p.difficulty)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.problemStatement.toLowerCase().includes(q) ||
        p.overview.toLowerCase().includes(q) ||
        p.toolsAndSoftware.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, difficulty, onlyRecommended, state.profile.preferredCareer, state.profile.knowledgeLevel]);

  const completedCount = useMemo(
    () =>
      PROJECTS.filter((p) => state.projectTrackers[p.id]?.status === 'Completed').length,
    [state.projectTrackers]
  );

  const handleSavePortfolioUrl = (projectId: string) => {
    const raw = (urlDrafts[projectId] ?? state.projectTrackers[projectId]?.portfolioUrl ?? '').trim();
    if (!isValidHttpUrl(raw)) {
      setUrlErrors((prev) => ({
        ...prev,
        [projectId]: 'Enter a valid URL starting with https:// or http:// (e.g., https://github.com/user/repo).',
      }));
      return;
    }
    setUrlErrors((prev) => ({ ...prev, [projectId]: '' }));
    dispatch({
      type: 'UPDATE_PROJECT_TRACKER',
      payload: { projectId, patch: { portfolioUrl: raw } },
    });
    pushToast({
      type: 'success',
      title: raw ? 'GitHub Portfolio Link Saved' : 'Portfolio Link Cleared',
      description: raw || undefined,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <FolderKanban className="h-3.5 w-3.5 text-primary" /> {PROJECTS.length} Graded EC / VLSI Builds
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Project Explorer
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Recommended highlights match <strong className="text-text">{career.title}</strong> ({state.profile.knowledgeLevel}). Track status and attach your GitHub repository link.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs text-text shrink-0">
          Completed: <strong className="text-success">{completedCount}/{PROJECTS.length}</strong>
        </div>
      </div>

      {/* Filters */}
      <div className="chip-card p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects (RISC-V, AXI4-Lite, Arduino, FIFO, KiCad)..."
            aria-label="Search projects"
            className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as 'All' | KnowledgeLevel)}
          aria-label="Filter by difficulty"
          className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
        >
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Difficulties' : d}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setOnlyRecommended((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
            onlyRecommended
              ? 'border-primary bg-primary/15 text-primary-light'
              : 'border-border bg-bg text-text-muted hover:text-text'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Recommended for {career.shortTitle}
        </button>
      </div>

      {/* Project Cards */}
      {filtered.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No matching projects</p>
          <p className="text-sm text-text-muted">Clear filters to browse all {PROJECTS.length} hardware projects.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((project) => {
            const tracker = state.projectTrackers[project.id] ?? {
              status: 'Not started',
              saved: false,
              portfolioUrl: '',
            };
            const rec = isRecommended(project.id, project.difficulty);
            const showSteps = Boolean(expandedSteps[project.id]);
            const draftUrl = urlDrafts[project.id] ?? tracker.portfolioUrl;
            const err = urlErrors[project.id];

            const diffClass =
              project.difficulty === 'Beginner'
                ? 'border-success/40 bg-success/10 text-success'
                : project.difficulty === 'Intermediate'
                ? 'border-warning/40 bg-warning/10 text-warning'
                : 'border-danger/40 bg-danger/10 text-danger';

            return (
              <article
                key={project.id}
                className={`chip-card chip-card-hover p-6 flex flex-col justify-between space-y-4 ${
                  rec ? 'border-primary/45' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] ${diffClass}`}>
                        {project.difficulty}
                      </span>
                      {rec && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] text-primary-light">
                          <Sparkles className="h-3 w-3" /> Recommended
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_PROJECT_TRACKER',
                          payload: { projectId: project.id, patch: { saved: !tracker.saved } },
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition ${
                        tracker.saved
                          ? 'border-primary/50 bg-primary/15 text-primary-light'
                          : 'border-border bg-bg text-text-muted hover:text-text'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" /> {tracker.saved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h2 className="font-heading text-xl font-bold text-text">{project.title}</h2>
                  <p className="text-xs font-medium text-primary-light leading-relaxed">
                    Problem: {project.problemStatement}
                  </p>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {project.overview}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-border bg-bg p-3">
                      <span className="font-mono text-[10px] uppercase text-text-muted">
                        Components / Modules
                      </span>
                      <p className="mt-1 text-text">{project.requiredComponents.join(', ')}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-bg p-3">
                      <span className="font-mono text-[10px] uppercase text-text-muted">
                        Prerequisites
                      </span>
                      <p className="mt-1 text-text">{project.technicalPrerequisites.join(', ')}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-text-muted">
                    <Wrench className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Tools: {project.toolsAndSoftware.join(', ')}</span>
                  </div>

                  <div className="rounded-xl border border-border bg-bg/70 p-3 text-xs text-text-muted space-y-1">
                    <p>
                      <strong className="text-text">Expected Output:</strong> {project.expectedOutput}
                    </p>
                    <p>
                      <strong className="text-text">Learning Outcomes:</strong>{' '}
                      {project.learningOutcomes.join(' ')}
                    </p>
                  </div>

                  {/* Expandable Implementation Steps */}
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSteps((prev) => ({ ...prev, [project.id]: !showSteps }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      {showSteps ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" /> Hide Implementation Steps
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" /> View Implementation Steps (
                          {project.implementationSteps.length})
                        </>
                      )}
                    </button>

                    {showSteps && (
                      <ol className="mt-2 space-y-1.5 rounded-xl border border-border bg-bg p-3 text-xs text-text-muted">
                        {project.implementationSteps.map((step, i) => (
                          <li key={step}>
                            <strong className="font-mono text-primary-light">{i + 1}.</strong> {step}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {project.githubReference && (
                    <a
                      href={project.githubReference}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      Official Reference <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {/* Portfolio URL + Status Controls */}
                <div className="pt-4 border-t border-border space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`proj-url-${project.id}`}
                      className="flex items-center gap-1.5 font-mono text-[11px] text-text-muted"
                    >
                      <Github className="h-3.5 w-3.5 text-primary" /> Your GitHub Portfolio Link
                    </label>
                    <div className="flex gap-2">
                      <input
                        id={`proj-url-${project.id}`}
                        type="url"
                        value={draftUrl}
                        onChange={(e) => {
                          setUrlDrafts((prev) => ({ ...prev, [project.id]: e.target.value }));
                          if (err) setUrlErrors((prev) => ({ ...prev, [project.id]: '' }));
                        }}
                        placeholder="https://github.com/username/project-repo"
                        className={`flex-1 rounded-xl border bg-bg px-3 py-1.5 text-xs text-text placeholder:text-text-muted focus:outline-none ${
                          err ? 'border-danger' : 'border-border focus:border-primary'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePortfolioUrl(project.id)}
                        className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary/60"
                      >
                        Save Link
                      </button>
                    </div>
                    {err && (
                      <p className="text-[11px] font-medium text-danger" role="alert">
                        {err}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {tracker.status === 'Not started' ? (
                      <button
                        type="button"
                        onClick={() => {
                          dispatch({
                            type: 'UPDATE_PROJECT_TRACKER',
                            payload: { projectId: project.id, patch: { status: 'In progress' } },
                          });
                          pushToast({
                            type: 'info',
                            title: `Started "${project.title}"`,
                            description: 'Status set to In progress.',
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl purple-gradient-bg px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Play className="h-3 w-3" /> Start Project
                      </button>
                    ) : (
                      <span className="font-mono text-xs text-text-muted">Status</span>
                    )}

                    <div className="inline-flex rounded-xl border border-border bg-bg p-1">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = tracker.status === opt;
                        const activeStyle =
                          opt === 'Completed'
                            ? 'bg-success text-bg'
                            : opt === 'In progress'
                            ? 'bg-warning text-bg'
                            : 'bg-surface-elevated text-text';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              dispatch({
                                type: 'UPDATE_PROJECT_TRACKER',
                                payload: { projectId: project.id, patch: { status: opt } },
                              });
                              pushToast({
                                type: opt === 'Completed' ? 'success' : 'info',
                                title: project.title,
                                description: `Status: ${opt}`,
                              });
                            }}
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                              active ? activeStyle : 'text-text-muted hover:text-text'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
