import React, { useMemo, useState } from 'react';
import { Bookmark, BookOpen, CheckCircle2, ExternalLink, Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { RESOURCE_CATEGORIES, RESOURCES } from '../data/resources';
import { KnowledgeLevel, ResourceCategory, ResourceType } from '../types';

const RESOURCE_TYPES: Array<'All' | ResourceType> = [
  'All',
  'Video Lectures',
  'Free Course',
  'Reference Book',
  'Documentation',
  'Practice Platform',
  'Simulation Tool',
  'Official Software',
];

const DIFFICULTIES: Array<'All' | KnowledgeLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const ResourceLibraryPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ResourceCategory>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | ResourceType>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | KnowledgeLevel>('All');
  const [onlySaved, setOnlySaved] = useState(false);

  const completedSet = useMemo(() => new Set(state.completedResourceIds), [state.completedResourceIds]);
  const savedSet = useMemo(() => new Set(state.savedResourceIds), [state.savedResourceIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCES.filter((res) => {
      if (categoryFilter !== 'All' && res.category !== categoryFilter) return false;
      if (typeFilter !== 'All' && res.resourceType !== typeFilter) return false;
      if (difficultyFilter !== 'All' && res.difficulty !== difficultyFilter) return false;
      if (onlySaved && !savedSet.has(res.id)) return false;
      if (!q) return true;
      return (
        res.name.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.category.toLowerCase().includes(q) ||
        res.resourceType.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter, typeFilter, difficultyFilter, onlySaved, savedSet]);

  const grouped = useMemo(
    () =>
      RESOURCE_CATEGORIES.map((cat) => ({
        category: cat,
        items: filtered.filter((r) => r.category === cat),
      })).filter((g) => g.items.length > 0),
    [filtered]
  );

  const hasFilters =
    Boolean(search) ||
    categoryFilter !== 'All' ||
    typeFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    onlySaved;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <BookOpen className="h-3.5 w-3.5 text-primary" /> 15 EC / ECE Categories ({RESOURCES.length} Curated Items)
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Learning Resource Library
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Curated video lectures, free courses, reference books, official documentation, simulators, and practice platforms.
          </p>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
          <span className="rounded-xl border border-border bg-surface px-3 py-2 text-text">
            Saved: <strong className="text-primary-light">{state.savedResourceIds.length}</strong>
          </span>
          <span className="rounded-xl border border-border bg-surface px-3 py-2 text-text">
            Done:{' '}
            <strong className="text-success">
              {state.completedResourceIds.length}/{RESOURCES.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="chip-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources (HDLBits, KiCad, NPTEL, Razavi)..."
              aria-label="Search resources"
              className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | ResourceCategory)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              <option value="All">All 15 Categories</option>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All' | ResourceType)}
              aria-label="Filter by resource type"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Resource Types' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | KnowledgeLevel)}
              aria-label="Filter by difficulty"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Levels' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              onlySaved
                ? 'border-primary bg-primary/15 text-primary-light'
                : 'border-border bg-bg text-text-muted hover:text-text'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" /> Saved Only
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('All');
                setTypeFilter('All');
                setDifficultyFilter('All');
                setOnlySaved(false);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Grouped Results */}
      {grouped.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No resources match these filters</p>
          <p className="text-sm text-text-muted">Clear filters to explore all {RESOURCES.length} resources.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ category, items }) => (
            <section key={category} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-text">{category}</h2>
                <span className="font-mono text-xs text-text-muted">{items.length} items</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((res) => {
                  const done = completedSet.has(res.id);
                  const saved = savedSet.has(res.id);

                  return (
                    <article
                      key={res.id}
                      className={`chip-card chip-card-hover p-5 flex flex-col justify-between ${
                        done ? 'border-success/45' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-primary-light">
                            {res.resourceType}
                          </span>
                          <span className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-text-muted">
                            {res.difficulty}
                          </span>
                        </div>
                        <h3 className="mt-3 font-heading text-base font-bold text-text">{res.name}</h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-text-muted leading-relaxed">
                          {res.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2.5">
                        {res.url ? (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            Official Link <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span className="font-mono text-[11px] text-text-muted italic">
                            Search this on the official site
                          </span>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              dispatch({ type: 'TOGGLE_SAVE_RESOURCE', payload: { resourceId: res.id } })
                            }
                            aria-label={saved ? 'Remove bookmark' : 'Save resource'}
                            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                              saved
                                ? 'border-primary/50 bg-primary/15 text-primary-light'
                                : 'border-border bg-bg text-text-muted hover:text-text'
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" /> {saved ? 'Saved' : 'Save'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              dispatch({
                                type: 'TOGGLE_RESOURCE',
                                payload: { resourceId: res.id, resourceName: res.name },
                              });
                              pushToast({
                                type: done ? 'info' : 'success',
                                title: done ? 'Marked Incomplete' : 'Resource Completed',
                                description: res.name,
                              });
                            }}
                            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                              done
                                ? 'border-success/40 bg-success/15 text-success'
                                : 'border-border bg-bg text-text hover:border-primary/50'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {done ? 'Completed' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </motion.div>
  );
};
