import React, { useMemo, useState } from 'react';
import { FolderKanban, Search, Sparkles, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { KnowledgeLevel, ProjectStatus } from '../types';

const STATUS_OPTIONS: ProjectStatus[] = ['Not started', 'In progress', 'Done'];
const DIFFICULTIES: Array<'All' | KnowledgeLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const ProjectExplorerPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | KnowledgeLevel>('All');
  const [onlyRecommended, setOnlyRecommended] = useState(false);

  const career = CAREER_MAP[state.profile.preferredCareer];

  const isRecommendedForUser = (projectId: string, projectDifficulty: KnowledgeLevel) => {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return false;
    const careerMatch = project.recommendedCareers.includes(state.profile.preferredCareer);
    const levelMatch =
      state.profile.knowledgeLevel === 'Beginner'
        ? projectDifficulty === 'Beginner' || projectDifficulty === 'Intermediate'
        : state.profile.knowledgeLevel === 'Intermediate'
        ? true
        : projectDifficulty === 'Intermediate' || projectDifficulty === 'Advanced';
    return careerMatch && levelMatch;
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PROJECTS.filter((proj) => {
      if (difficulty !== 'All' && proj.difficulty !== difficulty) return false;
      if (onlyRecommended && !isRecommendedForUser(proj.id, proj.difficulty)) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        proj.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
        proj.toolsRequired.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, difficulty, onlyRecommended, state.profile.preferredCareer, state.profile.knowledgeLevel]);

  const doneCount = useMemo(
    () => PROJECTS.filter((p) => state.projectStatuses[p.id] === 'Done').length,
    [state.projectStatuses]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <FolderKanban className="h-3.5 w-3.5" /> Portfolio-Grade Hardware Projects
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Project Explorer
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            10 curated semiconductor hardware projects. Recommendations highlight builds tailored to{' '}
            <strong className="text-text">{career.title}</strong> ({state.profile.knowledgeLevel}).
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs text-text shrink-0">
          Projects Done: <strong className="text-success">{doneCount}/{PROJECTS.length}</strong>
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
            placeholder="Search projects, skills, or tools (e.g., RISC-V, FIFO, Vivado)..."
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
              ? 'border-primary bg-primary/15 text-primary'
              : 'border-border bg-bg text-text-muted hover:text-text'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Recommended for {career.shortTitle}
        </button>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No matching projects</p>
          <p className="text-sm text-text-muted">
            Clear your search or toggle off the career recommendation filter to browse all 10 projects.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredProjects.map((project) => {
            const status = state.projectStatuses[project.id] ?? 'Not started';
            const recommended = isRecommendedForUser(project.id, project.difficulty);

            const diffBadge =
              project.difficulty === 'Beginner'
                ? 'border-success/40 bg-success/10 text-success'
                : project.difficulty === 'Intermediate'
                ? 'border-warning/40 bg-warning/10 text-warning'
                : 'border-danger/40 bg-danger/10 text-danger';

            return (
              <article
                key={project.id}
                className={`chip-card chip-card-hover p-6 flex flex-col justify-between ${
                  recommended ? 'border-primary/45' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-md border px-2.5 py-0.5 font-mono text-[11px] ${diffBadge}`}>
                      {project.difficulty}
                    </span>
                    {recommended && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 border border-primary/35 px-2.5 py-0.5 font-mono text-[11px] text-accent">
                        <Sparkles className="h-3 w-3" /> Recommended for You
                      </span>
                    )}
                  </div>

                  <h2 className="font-heading text-xl font-bold text-text">{project.title}</h2>
                  <p className="text-sm text-text-muted leading-relaxed">{project.description}</p>

                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {project.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-border bg-bg px-2 py-0.5 text-[11px] text-text"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <Wrench className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span>Tools: {project.toolsRequired.join(', ')}</span>
                    </div>

                    <div className="rounded-xl border border-border bg-bg/70 p-3 text-xs text-text-muted">
                      <strong className="text-text">Expected Outcome:</strong>{' '}
                      {project.expectedOutcome}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs text-text-muted">Project Status</span>
                  <div className="inline-flex rounded-xl border border-border bg-bg p-1">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = status === opt;
                      const activeClass =
                        opt === 'Done'
                          ? 'bg-success text-white'
                          : opt === 'In progress'
                          ? 'bg-warning text-slate-950'
                          : 'bg-surface-elevated text-text';
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            dispatch({
                              type: 'SET_PROJECT_STATUS',
                              payload: { projectId: project.id, status: opt },
                            });
                            pushToast({
                              type: opt === 'Done' ? 'success' : 'info',
                              title: `${project.title}`,
                              description: `Status updated to "${opt}"`,
                            });
                          }}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            active ? activeClass : 'text-text-muted hover:text-text'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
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

