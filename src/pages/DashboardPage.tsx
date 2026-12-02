import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  FolderKanban,
  Map,
  PlayCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import { ProgressRing } from '../components/ProgressRing';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { analyzeSkillGap, calculateRoadmapProgress } from '../lib/scoring';

export const DashboardPage: React.FC = () => {
  const { state } = useApp();
  const career = CAREER_MAP[state.profile.preferredCareer];

  const skillGap = useMemo(
    () => analyzeSkillGap(state.profile.skills, state.profile.preferredCareer),
    [state.profile.skills, state.profile.preferredCareer]
  );

  const roadmapProgress = useMemo(
    () => calculateRoadmapProgress(state.generatedRoadmap, state.completedTopicIds),
    [state.generatedRoadmap, state.completedTopicIds]
  );

  const completedSet = useMemo(() => new Set(state.completedTopicIds), [state.completedTopicIds]);

  const nextRecommendedTopic = useMemo(() => {
    for (const phase of state.generatedRoadmap.phases) {
      const pending = phase.topics.find((t) => !completedSet.has(t.id));
      if (pending) {
        return { phase, topic: pending };
      }
    }
    return null;
  }, [state.generatedRoadmap, completedSet]);

  const recommendedProjects = useMemo(
    () => PROJECTS.filter((p) => p.recommendedCareers.includes(state.profile.preferredCareer)),
    [state.profile.preferredCareer]
  );

  const completedProjectsCount = useMemo(
    () =>
      recommendedProjects.filter((p) => state.projectStatuses[p.id] === 'Done').length,
    [recommendedProjects, state.projectStatuses]
  );

  const pendingSkillsCount = skillGap.needsImprovement.length + skillGap.missing.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <section className="chip-card p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              {state.profile.branch} • Semester {state.profile.semester} •{' '}
              {state.profile.knowledgeLevel}
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
              Welcome back, {state.profile.name}
            </h1>
            <p className="text-sm text-text-muted">
              Selected career goal:{' '}
              <Link
                to={`/careers/${career.id}`}
                className="font-semibold text-primary hover:underline"
              >
                {career.title}
              </Link>{' '}
              — {career.tagline}
            </p>
            <p className="font-mono text-xs text-text-muted">
              Recent activity: <span className="text-text">{state.lastActivityLabel}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <ProgressRing
              percentage={roadmapProgress.percentage}
              size={128}
              label="Roadmap"
              sublabel={`${roadmapProgress.completedCount}/${roadmapProgress.totalCount} topics`}
            />
            <div className="flex flex-col gap-2">
              <Link
                to="/roadmap"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
              >
                Open My Roadmap <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/generator"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-xs font-medium text-text hover:border-primary/50 transition"
              >
                Tune Schedule ({state.roadmapConfig.hoursPerDay}h/day •{' '}
                {state.roadmapConfig.targetWeeks}w)
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Roadmap Completion</span>
            <Map className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {roadmapProgress.percentage}%
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {roadmapProgress.completedCount} of {roadmapProgress.totalCount} active topics done
          </p>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Skills Status</span>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {skillGap.completed.length} Completed{' '}
            <span className="text-base font-normal text-text-muted">
              / {pendingSkillsCount} Pending
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Weighted skill readiness:{' '}
            <span className="font-mono text-accent">{skillGap.readinessPercentage}%</span>
          </p>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Recommended Projects</span>
            <FolderKanban className="h-4 w-4 text-warning" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {recommendedProjects.length}{' '}
            <span className="text-base font-normal text-text-muted">
              ({completedProjectsCount} Done)
            </span>
          </p>
          <Link
            to="/projects"
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Explore {career.shortTitle} projects <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-muted">Completed Resources</span>
            <Target className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {state.completedResourceIds.length}
          </p>
          <Link
            to="/resources"
            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            Browse curated library <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      {/* Recommended Next Activity + Weekly Learning Progress Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 chip-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent">
              <PlayCircle className="h-4 w-4" /> Recommended Next Learning Activity
            </div>
            {nextRecommendedTopic ? (
              <div className="mt-4 space-y-3">
                <span className="inline-block rounded-lg bg-primary/15 border border-primary/30 px-2.5 py-1 font-mono text-xs text-primary">
                  Phase {nextRecommendedTopic.phase.phaseNumber}: {nextRecommendedTopic.phase.title}
                </span>
                <h2 className="font-heading text-xl font-bold text-text">
                  {nextRecommendedTopic.topic.title}
                </h2>
                <p className="text-sm text-text-muted leading-relaxed">
                  {nextRecommendedTopic.topic.learningObjective}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-accent" />
                    ~{nextRecommendedTopic.topic.adjustedHours} hrs
                  </span>
                  <span className="rounded-md border border-border bg-bg px-2 py-0.5">
                    {nextRecommendedTopic.topic.adaptation}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <h2 className="font-heading text-xl font-bold text-success">
                  All Roadmap Topics Completed!
                </h2>
                <p className="text-sm text-text-muted">
                  Outstanding work. Dive into advanced projects or mock technical interviews next.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border flex flex-wrap gap-3">
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover transition"
            >
              Continue Learning <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/skill-gap"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text hover:border-primary/50 transition"
            >
              View Skill Gap ({skillGap.readinessPercentage}%)
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 chip-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-heading text-lg font-semibold text-text">
                Weekly Learning Progress
              </h2>
              <p className="text-xs text-text-muted">
                Seeded demo history updated automatically as you complete topics, resources & projects
              </p>
            </div>
            <span className="rounded-lg border border-border bg-bg px-2.5 py-1 font-mono text-xs text-accent">
              Hours Studied
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={state.weeklyProgress}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="dashHoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2F80FF" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="week"
                  stroke="var(--color-text-muted)"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--color-text-muted)"
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '12px',
                    color: 'var(--color-text)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Study Hours"
                  stroke="#2F80FF"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#dashHoursGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Quick Skill Breakdown & Career Shortcuts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="chip-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-semibold text-text">
              Skill Breakdown for {career.shortTitle}
            </h2>
            <Link to="/skill-gap" className="text-xs font-medium text-primary hover:underline">
              Full Analyzer →
            </Link>
          </div>
          <div className="space-y-3">
            {skillGap.items.map((item) => {
              const barColor =
                item.status === 'Completed'
                  ? 'bg-success'
                  : item.status === 'Needs Improvement'
                  ? 'bg-warning'
                  : 'bg-danger';
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-text">
                      {item.label}{' '}
                      <span className="font-mono text-text-muted">({item.weight}% wt)</span>
                    </span>
                    <span className="font-mono text-text-muted">
                      {item.score}/5 • {item.status}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-bg overflow-hidden border border-border/60">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                      style={{ width: `${(item.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chip-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-lg font-semibold text-text">
                Quick Actions
              </h2>
              <Compass className="h-4 w-4 text-accent" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/careers"
                className="rounded-xl border border-border bg-bg p-3.5 hover:border-primary/50 transition"
              >
                <p className="text-sm font-semibold text-text">Compare 8 Careers</p>
                <p className="mt-1 text-xs text-text-muted">
                  RTL, DV, PD, Analog, DFT, FPGA, Device, Embedded
                </p>
              </Link>
              <Link
                to="/internship"
                className="rounded-xl border border-border bg-bg p-3.5 hover:border-primary/50 transition"
              >
                <p className="text-sm font-semibold text-text">Interview Drills</p>
                <p className="mt-1 text-xs text-text-muted">
                  Verilog, Digital & COA Q&A + Resume Checklist
                </p>
              </Link>
              <Link
                to="/projects"
                className="rounded-xl border border-border bg-bg p-3.5 hover:border-primary/50 transition"
              >
                <p className="text-sm font-semibold text-text">Track Silicon Projects</p>
                <p className="mt-1 text-xs text-text-muted">
                  ALU, UART, FIFO, RISC-V cores & more
                </p>
              </Link>
              <Link
                to="/profile"
                className="rounded-xl border border-border bg-bg p-3.5 hover:border-primary/50 transition"
              >
                <p className="text-sm font-semibold text-text">Profile & JSON Backup</p>
                <p className="mt-1 text-xs text-text-muted">
                  Edit skills, export/import progress, or reset demo
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

