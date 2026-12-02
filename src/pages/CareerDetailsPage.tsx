import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Cpu,
  FolderKanban,
  ListOrdered,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CAREER_MAP, SKILL_KEYS, SKILL_LABELS } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { useApp } from '../context/AppContext';
import { analyzeSkillGap } from '../lib/scoring';
import { CareerId } from '../types';

export const CareerDetailsPage: React.FC = () => {
  const { careerId } = useParams<{ careerId: string }>();
  const navigate = useNavigate();
  const { state, dispatch, pushToast } = useApp();

  const career = careerId && careerId in CAREER_MAP ? CAREER_MAP[careerId as CareerId] : null;

  if (!career) {
    return (
      <div className="chip-card p-10 text-center space-y-3">
        <h1 className="font-heading text-xl font-bold text-text">Career Track Not Found</h1>
        <p className="text-sm text-text-muted">
          The requested semiconductor track does not exist.
        </p>
        <Link
          to="/careers"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Career Explorer
        </Link>
      </div>
    );
  }

  const gap = analyzeSkillGap(state.profile.skills, career.id);
  const careerProjects = PROJECTS.filter((p) => career.recommendedProjectIds.includes(p.id));

  const handleGenerateMyRoadmap = () => {
    dispatch({
      type: 'GENERATE_ROADMAP',
      payload: {
        ...state.roadmapConfig,
        careerId: career.id,
      },
    });
    pushToast({
      type: 'success',
      title: `Roadmap Generated for ${career.shortTitle}`,
      description: 'Scaled to your daily study hours and current skill ratings.',
    });
    navigate('/roadmap');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/careers"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text"
        >
          <ArrowLeft className="h-4 w-4" /> All Careers
        </Link>
        <span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-accent">
          {career.category}
        </span>
      </div>

      {/* Hero Card */}
      <section className="chip-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            {career.title}
          </h1>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            {career.overview}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {career.keyTags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-border bg-bg px-2.5 py-1 font-mono text-xs text-accent"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 shrink-0 min-w-[230px] rounded-2xl border border-border bg-bg p-5">
          <div className="text-center">
            <span className="font-mono text-xs text-text-muted">Current Skill Readiness</span>
            <p className="mt-1 font-heading text-3xl font-bold text-primary">
              {gap.readinessPercentage}%
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateMyRoadmap}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover shadow-glow transition"
          >
            <Sparkles className="h-4 w-4" /> Generate my roadmap
          </button>
          <Link
            to="/generator"
            className="text-center text-xs font-medium text-text-muted hover:text-text underline"
          >
            Customize hours & weeks first
          </Link>
        </div>
      </section>

      {/* Skills & Weights + Subjects */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Required Technical Skills
            </h2>
          </div>
          <ul className="space-y-2">
            {career.requiredTechnicalSkills.map((skill) => (
              <li
                key={skill}
                className="flex items-start gap-2.5 text-sm text-text-muted"
              >
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <span>{skill}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-border">
            <p className="font-mono text-xs uppercase tracking-wider text-text-muted mb-2.5">
              Skill Weights Used in Readiness Score
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SKILL_KEYS.map((k) => (
                <div
                  key={k}
                  className="flex items-center justify-between rounded-lg bg-bg border border-border px-3 py-1.5 text-xs"
                >
                  <span className="text-text-muted truncate">{SKILL_LABELS[k]}</span>
                  <span className="font-mono font-semibold text-accent">
                    {career.skillWeights[k]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="chip-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-accent" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Required Core Subjects
              </h2>
            </div>
            <ul className="space-y-2">
              {career.requiredSubjects.map((subj) => (
                <li key={subj} className="flex items-start gap-2.5 text-sm text-text-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{subj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="chip-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-warning" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Recommended Tools & Simulators
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {career.recommendedTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-xl border border-border bg-bg px-3 py-1.5 text-xs font-medium text-text"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Learning Sequence & Project Ideas */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-success" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Recommended Learning Sequence
            </h2>
          </div>
          <ol className="space-y-3">
            {career.learningSequence.map((step, idx) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 border border-primary/40 font-mono text-xs font-bold text-primary">
                  {idx + 1}
                </span>
                <span className="text-sm text-text pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-warning" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Recommended Project Ideas
              </h2>
            </div>
            <Link to="/projects" className="text-xs font-medium text-primary hover:underline">
              Open Project Explorer →
            </Link>
          </div>
          <div className="space-y-3">
            {careerProjects.map((proj) => (
              <div key={proj.id} className="rounded-xl border border-border bg-bg p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-text">{proj.title}</p>
                  <span className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-accent">
                    {proj.difficulty}
                  </span>
                </div>
                <p className="mt-1 text-xs text-text-muted line-clamp-2">{proj.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Opportunities */}
      <section className="chip-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-lg font-semibold text-text">
            Career Opportunities & Entry Roles
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {career.careerOpportunities.map((opp) => (
            <div key={opp} className="rounded-xl border border-border bg-bg p-3.5">
              <p className="text-sm font-medium text-text">{opp}</p>
              <p className="mt-1 font-mono text-[11px] text-text-muted">Semiconductor Track</p>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

