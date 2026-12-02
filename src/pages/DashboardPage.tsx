import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FolderKanban,
  Map,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
import { CERTIFICATIONS } from '../data/certifications';
import { ALL_INTERVIEW_MCQS, INTERVIEW_AREAS } from '../data/interviewQuestions';
import { PROJECTS } from '../data/projects';
import { recommendCareers } from '../lib/recommendations';
import { analyzeSkillGap, calculateRoadmapProgress } from '../lib/scoring';

export const DashboardPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const career = CAREER_MAP[state.profile.preferredCareer];

  const recommendations = useMemo(() => recommendCareers(state.profile), [state.profile]);
  const topRecommended = recommendations.ranked[0];

  const skillGap = useMemo(
    () => analyzeSkillGap(state.profile.skills, state.profile.preferredCareer),
    [state.profile.skills, state.profile.preferredCareer]
  );

  const roadmapProgress = useMemo(
    () => calculateRoadmapProgress(state.generatedRoadmap, state.completedTopicIds),
    [state.generatedRoadmap, state.completedTopicIds]
  );

  const completedSet = useMemo(() => new Set(state.completedTopicIds), [state.completedTopicIds]);

  const nextActivity = useMemo(() => {
    for (const phase of state.generatedRoadmap.phases) {
      const nextTopic = phase.topics.find((t) => !t.skipped && !completedSet.has(t.id));
      if (nextTopic) return { phase, topic: nextTopic };
    }
    return null;
  }, [state.generatedRoadmap, completedSet]);

  const suggestedCourses = useMemo(
    () =>
      CERTIFICATIONS.filter((c) => c.specialization === state.profile.preferredCareer).slice(0, 3),
    [state.profile.preferredCareer]
  );

  const recommendedProjects = useMemo(
    () => PROJECTS.filter((p) => p.recommendedCareers.includes(state.profile.preferredCareer)),
    [state.profile.preferredCareer]
  );

  const completedProjectsCount = useMemo(
    () =>
      Object.values(state.projectTrackers).filter((t) => t.status === 'Completed').length,
    [state.projectTrackers]
  );

  const submittedQuizzesCount = useMemo(
    () => Object.values(state.quizProgress).filter((q) => q.submitted).length,
    [state.quizProgress]
  );

  const certProgressPct = Math.round(
    (state.completedCourseIds.length / Math.max(1, CERTIFICATIONS.length)) * 100
  );
  const interviewProgressPct = Math.round(
    (submittedQuizzesCount / INTERVIEW_AREAS.length) * 100
  );

  const proficiencyChartData = useMemo(
    () =>
      skillGap.items.map((item) => ({
        name: item.label.length > 14 ? `${item.label.slice(0, 12)}…` : item.label,
        Current: item.currentLevel,
        Required: item.requiredLevel,
      })),
    [skillGap.items]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Onboarding Prompt if not completed */}
      {!state.profile.onboardingCompleted && (
        <section className="chip-card p-5 border-primary/50 bg-primary/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-bold text-text">
              Complete Your 4-Step Onboarding Profile
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Rate your EC/ECE skills across 5 domains to unlock tailored career scores and a custom 7-phase roadmap—or load the seeded demo profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'LOAD_DEMO_DATA' });
                pushToast({
                  type: 'info',
                  title: 'Demo Profile Loaded',
                  description: 'Loaded ECE Semester 5 RTL Design demo data.',
                });
              }}
              className="rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text hover:border-primary/50"
            >
              Load Demo Data
            </button>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-xl purple-gradient-bg px-4 py-2 text-xs font-semibold text-white shadow-glow"
            >
              <Sparkles className="h-3.5 w-3.5" /> Start Onboarding
            </Link>
          </div>
        </section>
      )}

      {/* Hero Welcome Card */}
      <section className="chip-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-xs text-primary-light">
            <span>{state.profile.branch}</span>
            <span>•</span>
            <span>Semester {state.profile.semester} ({state.profile.academicYear})</span>
            <span>•</span>
            <span>{state.profile.knowledgeLevel}</span>
            {state.profile.college && <span>• {state.profile.college}</span>}
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            Welcome, {state.profile.name.trim() || 'EC / ECE Student'}
          </h1>

          <p className="text-sm text-text-muted">
            Primary Career Goal:{' '}
            <Link to={`/careers/${career.id}`} className="font-semibold text-primary-light hover:underline">
              {state.profile.customCareerTitle || career.title}
            </Link>{' '}
            • Top Recommended Match:{' '}
            <strong className="text-text">
              {topRecommended.career.title} ({topRecommended.matchScore}/100)
            </strong>
          </p>

          <p className="font-mono text-xs text-text-muted">
            Last activity: <span className="text-text">{state.lastActivityLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 shrink-0">
          <ProgressRing
            percentage={roadmapProgress.percentage}
            size={124}
            label="Roadmap"
            sublabel={`${roadmapProgress.completedCount}/${roadmapProgress.totalCount} topics`}
          />
          <ProgressRing
            percentage={skillGap.readinessPercentage}
            size={124}
            label="Readiness"
            sublabel={`${career.shortTitle}`}
          />
        </div>
      </section>

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Skills Readiness</span>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {skillGap.strong.length} Strong{' '}
            <span className="text-sm font-normal text-text-muted">
              / {skillGap.missing.length} Missing
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {skillGap.needsImprovement.length} needing improvement
          </p>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Certifications Progress</span>
            <Award className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {state.completedCourseIds.length}{' '}
            <span className="text-sm font-normal text-text-muted">
              / {CERTIFICATIONS.length} ({certProgressPct}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {state.savedCourseIds.length} saved courses
          </p>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Projects Completed</span>
            <FolderKanban className="h-4 w-4 text-warning" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {completedProjectsCount}{' '}
            <span className="text-sm font-normal text-text-muted">
              / {PROJECTS.length} total
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {recommendedProjects.length} recommended for {career.shortTitle}
          </p>
        </div>

        <div className="chip-card chip-card-hover p-5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Interview Prep Progress</span>
            <Briefcase className="h-4 w-4 text-primary-light" />
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-text">
            {submittedQuizzesCount}/{INTERVIEW_AREAS.length}{' '}
            <span className="text-sm font-normal text-text-muted">
              areas ({interviewProgressPct}%)
            </span>
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {ALL_INTERVIEW_MCQS.length} practice MCQs available
          </p>
        </div>
      </section>

      {/* Recommended Next Activity + Weekly Learning Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 chip-card p-6 flex flex-col justify-between space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
              <PlayCircle className="h-4 w-4 text-primary" /> Recommended Next Activity
            </span>
            {nextActivity ? (
              <div className="mt-3 space-y-2">
                <span className="inline-block rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-primary-light">
                  Phase {nextActivity.phase.phaseNumber}: {nextActivity.phase.title}
                </span>
                <h2 className="font-heading text-xl font-bold text-text">
                  {nextActivity.topic.name}
                </h2>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {nextActivity.topic.explanation}
                </p>
                <p className="font-mono text-xs text-primary-light">
                  {nextActivity.topic.adjustedHours}h • {nextActivity.topic.statusTag}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-success font-medium">
                All active roadmap topics are completed! Drill interviews or ship an advanced project next.
              </p>
            )}
          </div>

          <Link
            to="/roadmap"
            className="inline-flex items-center justify-center gap-2 rounded-xl purple-gradient-bg px-4 py-2.5 text-sm font-semibold text-white shadow-glow"
          >
            Continue in My Roadmap <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="lg:col-span-7 chip-card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-text">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-text-muted">
                {state.profile.isDemoProfile
                  ? 'Seeded demo baseline updated live by your actions'
                  : 'Updates automatically as you complete topics, courses, projects & quizzes'}
              </p>
            </div>
          </div>

          {state.weeklyProgress.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg/50 text-center p-6">
              <p className="text-sm font-medium text-text">No recorded study activity yet</p>
              <p className="mt-1 text-xs text-text-muted">
                Mark a roadmap topic, resource, certification, or quiz completed to begin tracking real activity.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={state.weeklyProgress} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="purpleArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8A6BFF" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#B49CFF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#252A3A" />
                  <XAxis dataKey="week" stroke="#8993A4" fontSize={12} tickLine={false} />
                  <YAxis stroke="#8993A4" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111522',
                      borderColor: '#252A3A',
                      borderRadius: '12px',
                      color: '#C9D2DC',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Study Hours"
                    stroke="#8A6BFF"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#purpleArea)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Skill Proficiency Chart + Suggested Courses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 chip-card p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading text-lg font-semibold text-text">
              Skill Proficiency ({career.shortTitle})
            </h2>
            <Link to="/skill-gap" className="text-xs font-semibold text-primary hover:underline">
              Skill Gap Analyzer →
            </Link>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={proficiencyChartData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#252A3A" />
                <XAxis dataKey="name" stroke="#8993A4" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 5]} stroke="#8993A4" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111522',
                    borderColor: '#252A3A',
                    borderRadius: '12px',
                    color: '#C9D2DC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Current" fill="#8A6BFF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Required" fill="#252A3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-text">
              Suggested Courses &amp; Projects
            </h2>
            <Link to="/certifications" className="text-xs font-semibold text-primary hover:underline">
              All Courses →
            </Link>
          </div>

          <div className="space-y-2.5">
            {suggestedCourses.map((c) => (
              <Link
                key={c.id}
                to="/certifications"
                className="block rounded-xl border border-border bg-bg p-3 hover:border-primary/50 transition"
              >
                <p className="font-mono text-[10px] text-primary-light">{c.platform}</p>
                <p className="text-xs sm:text-sm font-semibold text-text">{c.title}</p>
              </Link>
            ))}
            {recommendedProjects.slice(0, 2).map((p) => (
              <Link
                key={p.id}
                to="/projects"
                className="block rounded-xl border border-border bg-bg p-3 hover:border-primary/50 transition"
              >
                <p className="font-mono text-[10px] text-warning">Recommended Project • {p.difficulty}</p>
                <p className="text-xs sm:text-sm font-semibold text-text">{p.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Quick Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { to: '/careers', label: 'Career Explorer', icon: Compass },
          { to: '/roadmap', label: 'My Roadmap', icon: Map },
          { to: '/skill-gap', label: 'Skill Gap Analyzer', icon: Activity },
          { to: '/certifications', label: 'Courses', icon: BookOpen },
          { to: '/projects', label: 'Projects', icon: FolderKanban },
          { to: '/internship', label: 'Interview Prep', icon: Briefcase },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="chip-card chip-card-hover p-4 flex flex-col items-start gap-2.5"
            >
              <div className="rounded-lg border border-primary/35 bg-primary/10 p-2 text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-text">{card.label}</span>
            </Link>
          );
        })}
      </section>
    </motion.div>
  );
};
