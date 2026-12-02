import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Info,
  Map,
  Play,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProgressRing } from '../components/ProgressRing';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { CERTIFICATIONS } from '../data/certifications';
import { RESOURCES } from '../data/resources';
import { exportRoadmapPdf } from '../lib/pdf';
import { calculateRoadmapProgress } from '../lib/scoring';

const RESOURCE_BY_ID = new globalThis.Map(RESOURCES.map((r) => [r.id, r]));
const COURSE_BY_ID = new globalThis.Map(CERTIFICATIONS.map((c) => [c.id, c]));

export const MyRoadmapPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);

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
        title: 'Roadmap PDF Downloaded',
        description: `Saved CHIPPATH-${career.shortTitle.replace(/\s+/g, '-')}-Roadmap.pdf`,
      });
    } catch {
      pushToast({
        type: 'error',
        title: 'PDF Export Error',
        description: 'Could not generate PDF in this browser.',
      });
    }
  };

  const applyFeasibilityFix = (mode: 'hours' | 'weeks' | 'core') => {
    const req = roadmap.feasibility.requiredHours;
    if (mode === 'hours') {
      const neededHours = Math.min(
        12,
        Math.ceil((req / (6 * roadmap.config.targetWeeks)) * 2) / 2
      );
      dispatch({
        type: 'GENERATE_ROADMAP',
        payload: { ...roadmap.config, hoursPerDay: neededHours },
      });
      pushToast({
        type: 'success',
        title: `Adjusted to ${neededHours} hrs/day`,
        description: 'Timeline recalculated to match required hours.',
      });
    } else if (mode === 'weeks') {
      const neededWeeks = Math.min(
        52,
        Math.ceil(req / (roadmap.config.hoursPerDay * 6))
      );
      dispatch({
        type: 'GENERATE_ROADMAP',
        payload: { ...roadmap.config, targetWeeks: neededWeeks },
      });
      pushToast({
        type: 'success',
        title: `Extended Timeline to ${neededWeeks} Weeks`,
        description: 'Roadmap schedule is now feasible.',
      });
    } else {
      dispatch({
        type: 'GENERATE_ROADMAP',
        payload: { ...roadmap.config, coreOnlyMode: !roadmap.config.coreOnlyMode },
      });
      pushToast({
        type: 'info',
        title: roadmap.config.coreOnlyMode ? 'Showing All Topics' : 'Core Topics Only Enabled',
        description: 'Filtered roadmap modules accordingly.',
      });
    }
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
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <Map className="h-3.5 w-3.5 text-primary" /> 7-Phase Personalized Learning Roadmap
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            {state.profile.customCareerTitle
              ? `${state.profile.customCareerTitle} (Template: ${career.title})`
              : `${career.title} Roadmap`}
          </h1>
          <p className="text-sm text-text-muted">
            Sem {state.profile.semester} • {roadmap.config.skillLevel} •{' '}
            {roadmap.config.hoursPerDay} hrs/day × 6 days/wk × {roadmap.config.targetWeeks} weeks ={' '}
            <strong className="text-text">{roadmap.feasibility.availableHours} hrs available</strong>
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-4 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              <Download className="h-4 w-4" /> Export Roadmap PDF
            </button>
            <Link
              to="/generator"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text hover:border-primary/50"
            >
              <Sliders className="h-4 w-4 text-primary" /> Tune Preferences
            </Link>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text-muted hover:border-danger/60 hover:text-danger"
            >
              <RotateCcw className="h-4 w-4" /> Regenerate / Reset
            </button>
          </div>
        </div>

        <div className="shrink-0">
          <ProgressRing
            percentage={progress.percentage}
            size={124}
            label="Completed"
            sublabel={`${progress.completedCount}/${progress.totalCount} active`}
          />
        </div>
      </section>

      {/* Plan Reasoning & Feasibility Warning */}
      <section className="space-y-3">
        <div className="chip-card p-5 border-primary/35 bg-primary/5 flex items-start gap-3">
          <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-heading text-sm font-semibold text-text">
              Deterministic Rule-Based Personalization (No External AI)
            </h2>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              {roadmap.planReasoning}
            </p>
          </div>
        </div>

        {!roadmap.feasibility.isFeasible && (
          <div className="chip-card p-5 border-warning/50 bg-warning/10 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
              <div>
                <h2 className="font-heading text-sm font-bold text-warning">
                  Timeline Feasibility Warning ({roadmap.feasibility.shortfallHours} hrs over budget)
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-text-muted">
                  Required study hours ({roadmap.feasibility.requiredHours}h) exceed your available hours ({roadmap.feasibility.availableHours}h). Choose an adjustment:
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pl-8">
              <button
                type="button"
                onClick={() => applyFeasibilityFix('hours')}
                className="rounded-xl border border-warning/40 bg-bg px-3.5 py-1.5 text-xs font-semibold text-text hover:border-primary"
              >
                Increase Daily Hours
              </button>
              <button
                type="button"
                onClick={() => applyFeasibilityFix('weeks')}
                className="rounded-xl border border-warning/40 bg-bg px-3.5 py-1.5 text-xs font-semibold text-text hover:border-primary"
              >
                Extend Timeline
              </button>
              <button
                type="button"
                onClick={() => applyFeasibilityFix('core')}
                className="rounded-xl border border-warning/40 bg-bg px-3.5 py-1.5 text-xs font-semibold text-text hover:border-primary"
              >
                {roadmap.config.coreOnlyMode ? 'Show Optional Topics' : 'Focus on Core Topics Only'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 7 Phases */}
      <section className="space-y-5">
        {roadmap.phases.map((phase) => {
          const activeTopics = phase.topics.filter((t) => !t.skipped);
          const doneInPhase = activeTopics.filter((t) => completedSet.has(t.id)).length;
          const phasePct =
            activeTopics.length === 0 ? 100 : Math.round((doneInPhase / activeTopics.length) * 100);

          return (
            <div key={phase.id} className="chip-card p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg purple-gradient-bg px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                      Phase {phase.phaseNumber}
                    </span>
                    <h2 className="font-heading text-lg sm:text-xl font-bold text-text">
                      {phase.title}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-text-muted">{phase.summary}</p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-primary-light">
                    <Clock className="h-3.5 w-3.5" /> {phase.estimatedHours}h
                  </span>
                  <span className="rounded-lg border border-border bg-bg px-2.5 py-1 text-text">
                    {doneInPhase}/{activeTopics.length} ({phasePct}%)
                  </span>
                </div>
              </div>

              {phase.topics.length === 0 ? (
                <p className="text-xs text-text-muted italic">
                  No topics displayed under the current filter.
                </p>
              ) : (
                <div className="space-y-3">
                  {phase.topics.map((topic) => {
                    const isChecked = completedSet.has(topic.id);
                    const isFocused = activeTopicId === topic.id;
                    const tagClass =
                      topic.statusTag === 'Priority (0-1)'
                        ? 'border-danger/40 bg-danger/10 text-danger'
                        : topic.statusTag === 'Quick review'
                        ? 'border-primary/40 bg-primary/10 text-primary-light'
                        : topic.statusTag === 'Skipped (Mastered 5)'
                        ? 'border-success/40 bg-success/10 text-success'
                        : 'border-border bg-bg text-text-muted';

                    return (
                      <article
                        key={topic.id}
                        className={`rounded-xl border p-4 transition ${
                          topic.skipped
                            ? 'border-border/70 bg-bg/40 opacity-85'
                            : isChecked
                            ? 'border-success/45 bg-success/5'
                            : isFocused
                            ? 'border-primary bg-primary/5 shadow-glow'
                            : 'border-border bg-bg/60 hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {!topic.skipped && (
                            <input
                              id={`rm-topic-${topic.id}`}
                              type="checkbox"
                              checked={isChecked}
                              onChange={() =>
                                dispatch({
                                  type: 'TOGGLE_TOPIC',
                                  payload: { topicId: topic.id, topicTitle: topic.name },
                                })
                              }
                              className="mt-1 h-4 w-4 rounded accent-primary cursor-pointer shrink-0"
                            />
                          )}

                          <div className="flex-1 min-w-0 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label
                                htmlFor={topic.skipped ? undefined : `rm-topic-${topic.id}`}
                                className={`text-sm sm:text-base font-bold ${
                                  isChecked
                                    ? 'line-through text-text-muted'
                                    : 'text-text cursor-pointer'
                                }`}
                              >
                                {topic.name}
                              </label>

                              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                <span className={`rounded-md border px-2 py-0.5 ${tagClass}`}>
                                  {topic.statusTag}
                                </span>
                                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-text-muted">
                                  {topic.core ? 'Core' : 'Optional'}
                                </span>
                                {topic.aheadOfSyllabus && (
                                  <span className="rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-warning">
                                    Ahead of your syllabus
                                  </span>
                                )}
                                {!topic.skipped && (
                                  <span className="text-primary-light font-semibold">
                                    {topic.adjustedHours}h
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                              {topic.explanation}
                            </p>

                            <p className="text-xs text-text leading-relaxed">
                              <strong className="text-primary-light">Why it matters:</strong>{' '}
                              {topic.whyItMatters}
                            </p>

                            <p className="font-mono text-[11px] text-text-muted">
                              <strong className="text-text">Reason:</strong> {topic.reason}
                            </p>

                            {/* Details grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs">
                              {topic.prerequisites.length > 0 && (
                                <div className="rounded-lg border border-border bg-surface/60 p-2.5">
                                  <span className="font-mono text-[10px] uppercase text-text-muted">
                                    Prerequisites
                                  </span>
                                  <p className="mt-0.5 text-text">
                                    {topic.prerequisites.join(', ')}
                                  </p>
                                </div>
                              )}
                              {topic.practicalExercises.length > 0 && (
                                <div className="rounded-lg border border-border bg-surface/60 p-2.5">
                                  <span className="font-mono text-[10px] uppercase text-text-muted">
                                    Practical Exercises &amp; Mini-Projects
                                  </span>
                                  <p className="mt-0.5 text-text">
                                    {[...topic.practicalExercises, ...topic.miniProjects].join(' • ')}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Resources & Courses */}
                            {(topic.resources.length > 0 || topic.recommendedCourses.length > 0) && (
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                {topic.resources.map((rid) => {
                                  const res = RESOURCE_BY_ID.get(rid);
                                  if (!res) return null;
                                  return res.url ? (
                                    <a
                                      key={rid}
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-primary-light hover:border-primary/60"
                                    >
                                      <BookOpen className="h-3 w-3" /> {res.name}
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  ) : (
                                    <Link
                                      key={rid}
                                      to="/resources"
                                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] text-text-muted hover:text-text"
                                    >
                                      <BookOpen className="h-3 w-3" /> {res.name}
                                    </Link>
                                  );
                                })}

                                {topic.recommendedCourses.map((cid) => {
                                  const course = COURSE_BY_ID.get(cid);
                                  if (!course) return null;
                                  return (
                                    <Link
                                      key={cid}
                                      to="/certifications"
                                      className="inline-flex items-center gap-1 rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary-light hover:bg-primary/20"
                                    >
                                      <Award className="h-3 w-3" /> {course.platform}: {course.title}
                                    </Link>
                                  );
                                })}
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {topic.skipped ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch({
                                      type: 'TOGGLE_REVIEW_ANYWAY',
                                      payload: { topicId: topic.id, topicName: topic.name },
                                    })
                                  }
                                  className="rounded-xl border border-primary/50 bg-primary/15 px-3 py-1.5 text-xs font-semibold text-primary-light hover:bg-primary/25"
                                >
                                  Review anyway
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveTopicId(topic.id);
                                      pushToast({
                                        type: 'info',
                                        title: 'Active Focus Topic Set',
                                        description: topic.name,
                                      });
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text hover:border-primary/50"
                                  >
                                    <Play className="h-3 w-3 text-primary" /> Start learning
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      dispatch({
                                        type: 'TOGGLE_TOPIC',
                                        payload: { topicId: topic.id, topicTitle: topic.name },
                                      })
                                    }
                                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                                      isChecked
                                        ? 'border-success/40 bg-success/15 text-success'
                                        : 'border-primary/40 bg-primary/15 text-primary-light hover:bg-primary/25'
                                    }`}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {isChecked ? 'Completed' : 'Mark completed'}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset & Regenerate Roadmap?"
        description="This clears completion checkboxes for active roadmap topics and rebuilds all 7 phases from your latest profile and preferences."
        confirmLabel="Regenerate Roadmap"
        onConfirm={() => {
          dispatch({ type: 'RESET_ROADMAP' });
          setConfirmResetOpen(false);
          pushToast({
            type: 'info',
            title: 'Roadmap Regenerated',
            description: 'Rebuilt all 7 phases from your saved skill ratings.',
          });
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </motion.div>
  );
};
