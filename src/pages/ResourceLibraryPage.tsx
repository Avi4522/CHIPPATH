import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink, Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { RESOURCE_TOPIC_GROUPS, RESOURCES } from '../data/resources';
import { KnowledgeLevel, ResourceSourceType, ResourceTopicGroup } from '../types';

const SOURCE_TYPES: Array<'All' | ResourceSourceType> = [
  'All',
  'NPTEL',
  'Free Course',
  'YouTube Channel',
  'Official Docs',
  'Book',
  'Practice Platform',
];

const LEVELS: Array<'All' | KnowledgeLevel> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const ResourceLibraryPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState<'All' | ResourceTopicGroup>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | ResourceSourceType>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | KnowledgeLevel>('All');

  const completedSet = useMemo(
    () => new Set(state.completedResourceIds),
    [state.completedResourceIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCES.filter((res) => {
      if (topicFilter !== 'All' && res.topic !== topicFilter) return false;
      if (sourceFilter !== 'All' && res.sourceType !== sourceFilter) return false;
      if (levelFilter !== 'All' && res.level !== levelFilter) return false;
      if (!q) return true;
      return (
        res.name.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.topic.toLowerCase().includes(q) ||
        res.sourceType.toLowerCase().includes(q)
      );
    });
  }, [search, topicFilter, sourceFilter, levelFilter]);

  const grouped = useMemo(() => {
    return RESOURCE_TOPIC_GROUPS.map((group) => ({
      group,
      items: filtered.filter((r) => r.topic === group),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const hasActiveFilters =
    Boolean(search) || topicFilter !== 'All' || sourceFilter !== 'All' || levelFilter !== 'All';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <BookOpen className="h-3.5 w-3.5" /> Curated ECE & VLSI Learning Hub
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            Resource Library
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Trusted NPTEL lectures, practice sandboxes, official manuals, and classic textbooks grouped across 8 core semiconductor subjects.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface px-4 py-2 font-mono text-xs text-text">
          Completed:{' '}
          <strong className="text-success">
            {state.completedResourceIds.length}/{RESOURCES.length}
          </strong>
        </div>
      </div>

      {/* Filters */}
      <div className="chip-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources (e.g., HDLBits, Razavi, STA, NPTEL)..."
              aria-label="Search resources"
              className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as 'All' | ResourceTopicGroup)}
              aria-label="Filter by subject group"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              <option value="All">All 8 Subject Groups</option>
              {RESOURCE_TOPIC_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'All' | ResourceSourceType)}
              aria-label="Filter by source type"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {SOURCE_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sources' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'All' | KnowledgeLevel)}
              aria-label="Filter by difficulty level"
              className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l === 'All' ? 'All Levels' : l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTopicFilter('All');
                setSourceFilter('All');
                setLevelFilter('All');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-danger hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Grouped Results */}
      {grouped.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No resources match these filters</p>
          <p className="text-sm text-text-muted">
            Reset filters to view all {RESOURCES.length} curated resources across 8 topics.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ group, items }) => (
            <section key={group} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-text">{group}</h2>
                <span className="font-mono text-xs text-text-muted">{items.length} items</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((res) => {
                  const done = completedSet.has(res.id);
                  return (
                    <article
                      key={res.id}
                      className={`chip-card chip-card-hover p-5 flex flex-col justify-between ${
                        done ? 'border-success/45' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-accent">
                            {res.sourceType}
                          </span>
                          <span className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-text-muted">
                            {res.level}
                          </span>
                        </div>
                        <h3 className="mt-3 font-heading text-base font-bold text-text">
                          {res.name}
                        </h3>
                        <p className="mt-1.5 text-xs sm:text-sm text-text-muted leading-relaxed">
                          {res.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3">
                        {res.url ? (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            Visit Official Site <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span className="font-mono text-[11px] text-text-muted italic">
                            Search this on the official site
                          </span>
                        )}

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
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                            done
                              ? 'border-success/40 bg-success/15 text-success'
                              : 'border-border bg-bg text-text hover:border-primary/50'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {done ? 'Completed' : 'Mark Completed'}
                        </button>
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

