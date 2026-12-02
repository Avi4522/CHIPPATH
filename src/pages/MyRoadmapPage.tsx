import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Info,
  Map,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProgressRing } from '../components/ProgressRing';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { RESOURCES } from '../data/resources';
import { exportRoadmapPdf } from '../lib/pdf';
import { calculateRoadmapProgress } from '../lib/scoring';

const RESOURCE_MAP = new globalThis.Map(RESOURCES.map((r) => [r.id, r]));

export const MyRoadmapPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [expandedSkipped, setExpandedSkipped] = useState<Record<string, boolean>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const roadmap = state.generatedRoadmap;
  const career = CAREER_MAP[roadmap.config.careerId];
  const progress = useMemo(
    () => calculateRoadmapProgress(roadmap, state.completedTopicIds),
    [roadmap, state.completedTopicIds]
  );
  const completedSet = useMemo(() => new Set(state.completedTopicIds), [state.completedTopicIds]);

  const handleDownloadPdf = () => {
    try {
      exportRoadmapPdf(roadmap, state.profile, state.completedTopicIds);
      pushToast({
        type: 'success',
        title: 'PDF Downloaded',
        description: `Saved CHIPPATH-${career.shortTitle.replace(/\s+/g, '-')}-Roadmap.pdf`,
      });
    } catch {
      pushToast({
        type: 'error',
        title: 'PDF Export Failed',
        description: 'Could not generate the roadmap PDF in this browser.',
      });
    }
  };

  const handleConfirmReset = () => {
    dispatch({ type: 'RESET_ROADMAP' });
    setConfirmResetOpen(false);
    pushToast({
      type: 'info',
      title: 'Roadmap Reset & Regenerated',
      description: 'All phase topic checkboxes were cleared and durations recalculated.',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header Summary */}
      <section className="chip-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <Map className="h-3.5 w-3.5" /> 6-Phase Personalized Roadmap
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            {career.title} Roadmap
          </h1>
          <p className="text-sm text-text-muted">
            {roadmap.config.skillLevel} track • {roadmap.config.hoursPerDay} hrs/day •{' '}
            {roadmap.config.targetWeeks} weeks ({roadmap.summary.targetBudgetHours} total hrs)
          </p>

          <div className="mt-3 flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
            >
              <Download className="h-4 w-4" /> Download PDF
            </button>
            <Link
              to="/generator"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text hover:border-primary/50 transition"
            >
              <Sliders className="h-4 w-4 text-accent" /> Adjust Hours / Career
            </Link>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text-muted hover:border-danger/60 hover:text-danger transition"
            >
              <RotateCcw className="h-4 w-4" /> Reset & Regenerate
            </button>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-4">
          <ProgressRing
            percentage={progress.percentage}
            size={122}
            label="Completed"
            sublabel={`${progress.completedCount}/${progress.totalCount} topics`}
          />
        </div>
      </section>

      {/* Why this plan note */}
      <section className="chip-card p-5 border-primary/35 bg-primary/5">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-heading text-sm font-semibold text-text">
              Why This Plan (Rule-Based Personalization — Not External AI)
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-text-muted">
              {roadmap.summary.explanation}
            </p>
          </div>
        </div>
      </section>

      {/* 6 Phases */}
      <section className="space-y-5">
        {roadmap.phases.map((phase) => {
          const phaseCompleted = phase.topics.filter((t) => completedSet.has(t.id)).length;
          const phaseTotal = phase.topics.length;
          const showSkipped = Boolean(expandedSkipped[phase.id]);

          return (
            <div key={phase.id} className="chip-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-primary/15 border border-primary/30 px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                      Phase {phase.phaseNumber}
                    </span>
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-text">
                      {phase.title}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-text-muted">{phase.summary}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-accent">
                    <Clock className="h-3.5 w-3.5" />
                    {phase.estimatedHours}h (~{phase.estimatedWeeks}w)
                  </span>
                  <span className="rounded-lg border border-border bg-bg px-2.5 py-1 text-text">
                    {phaseCompleted}/{phaseTotal} done
                  </span>
                </div>
              </div>

              {phase.topics.length === 0 ? (
                <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">
                  All introductory topics in this phase were fast-tracked because your self-rating was ≥ 4.
                </div>
              ) : (
                <ul className="space-y-3">
                  {phase.topics.map((topic) => {
                    const isChecked = completedSet.has(topic.id);
                    const adaptationColor =
                      topic.adaptation.startsWith('Shortened')
                        ? 'text-accent border-accent/30 bg-accent/10'
                        : topic.adaptation.startsWith('Expanded')
                        ? 'text-warning border-warning/30 bg-warning/10'
                        : 'text-text-muted border-border bg-bg';

                    return (
                      <li
                        key={topic.id}
                        className={`rounded-xl border p-4 transition ${
                          isChecked
                            ? 'border-success/40 bg-success/5'
                            : 'border-border bg-bg/60 hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            id={`topic-${topic.id}`}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              dispatch({
                                type: 'TOGGLE_TOPIC',
                                payload: { topicId: topic.id, topicTitle: topic.title },
                              })
                            }
                            className="mt-1 h-4 w-4 rounded border-border accent-primary cursor-pointer shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label
                                htmlFor={`topic-${topic.id}`}
                                className={`text-sm sm:text-base font-semibold cursor-pointer ${
                                  isChecked ? 'line-through text-text-muted' : 'text-text'
                                }`}
                              >
                                {topic.title}
                              </label>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${adaptationColor}`}
                                >
                                  {topic.adaptation}
                                </span>
                                <span className="font-mono text-xs text-accent">
                                  {topic.adjustedHours} hrs
                                </span>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                              <strong className="text-text">Objective:</strong>{' '}
                              {topic.learningObjective}
                            </p>

                            {topic.recommendedResourceIds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
                                  <BookOpen className="h-3 w-3" /> Resources:
                                </span>
                                {topic.recommendedResourceIds.map((rid) => {
                                  const res = RESOURCE_MAP.get(rid);
                                  if (!res) return null;
                                  return res.url ? (
                                    <a
                                      key={rid}
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-primary hover:border-primary/60"
                                    >
                                      {res.name}
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  ) : (
                                    <Link
                                      key={rid}
                                      to="/resources"
                                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted hover:text-text"
                                    >
                                      {res.name}
                                    </Link>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          {isChecked && (
                            <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {phase.skippedTopics.length > 0 && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSkipped((prev) => ({ ...prev, [phase.id]: !showSkipped }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                  >
                    {showSkipped ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" /> Hide {phase.skippedTopics.length}{' '}
                        fast-tracked topic(s) (score ≥ 4)
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" /> Show {phase.skippedTopics.length}{' '}
                        fast-tracked topic(s) skipped due to score ≥ 4
                      </>
                    )}
                  </button>
                  {showSkipped && (
                    <div className="mt-2 rounded-xl border border-border bg-bg/50 p-3 space-y-1.5">
                      {phase.skippedTopics.map((st) => (
                        <p key={st.id} className="text-xs text-text-muted">
                          • <strong className="text-text">{st.title}</strong> — {st.adaptation}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset & Regenerate Roadmap?"
        description="This will clear your completion checkboxes for the current roadmap and rebuild all 6 phases from your current skill profile and schedule."
        confirmLabel="Reset Roadmap"
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </motion.div>
  );
};
