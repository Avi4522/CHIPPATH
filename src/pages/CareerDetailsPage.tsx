import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  FolderKanban,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREER_MAP } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { RESOURCES } from '../data/resources';
import { SKILL_MAP } from '../data/skills';
import { scoreCareerForStudent } from '../lib/recommendations';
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
        <h1 className="font-heading text-xl font-bold text-text">Specialization Not Found</h1>
        <Link
          to="/careers"
          className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Career Explorer
        </Link>
      </div>
    );
  }

  const gap = analyzeSkillGap(state.profile.skills, career.id);
  const rec = scoreCareerForStudent(state.profile, career);
  const careerProjects = PROJECTS.filter((p) => career.recommendedProjectIds.includes(p.id));
  const careerResources = RESOURCES.filter((r) => career.learningResourceIds.includes(r.id));

  const handleGenerate = () => {
    dispatch({
      type: 'GENERATE_ROADMAP',
      payload: {
        ...state.roadmapConfig,
        careerId: career.id,
      },
    });
    pushToast({
      type: 'success',
      title: `7-Phase Roadmap Ready`,
      description: `Personalized for ${career.title}.`,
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
          <ArrowLeft className="h-4 w-4" /> Back to Career Explorer
        </Link>
        <span className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-primary-light">
          {career.category} • Recommended Sem {career.recommendedSemesters[0]}–
          {career.recommendedSemesters[1]}
        </span>
      </div>

      {/* Hero Summary */}
      <section className="chip-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text">
            {career.title} <span className="text-text-muted font-normal text-lg">({career.roleTitle})</span>
          </h1>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed">
            {career.introduction}
          </p>
          <div className="space-y-1.5 pt-1">
            <p className="font-mono text-xs uppercase tracking-wider text-primary-light">
              Core Responsibilities
            </p>
            <ul className="space-y-1">
              {career.responsibilities.map((r) => (
                <li key={r} className="text-xs sm:text-sm text-text-muted flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="shrink-0 min-w-[240px] rounded-2xl border border-border bg-bg p-5 space-y-3 text-center">
          <div>
            <span className="font-mono text-xs text-text-muted">Match Score / Skill Readiness</span>
            <p className="mt-1 font-heading text-3xl font-bold text-primary-light">
              {rec.matchScore}/100{' '}
              <span className="text-base font-mono text-text-muted">
                ({gap.readinessPercentage}%)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl purple-gradient-bg px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" /> Generate My Roadmap
          </button>
          <Link
            to="/skill-gap"
            onClick={() => dispatch({ type: 'SET_TARGET_CAREER', payload: career.id })}
            className="block text-xs font-medium text-text-muted hover:text-text underline"
          >
            Inspect Skill Gap Breakdown
          </Link>
        </div>
      </section>

      {/* Required Skills + Subjects / Languages / Tools */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Required Skills (Level &amp; Weight)
            </h2>
          </div>
          <div className="space-y-2.5">
            {career.requiredSkills.map((req) => {
              const def = SKILL_MAP[req.skillId];
              const current = state.profile.skills[req.skillId] ?? 0;
              return (
                <div
                  key={req.skillId}
                  className="flex items-center justify-between rounded-xl border border-border bg-bg px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-text">{def.label}</p>
                    <p className="font-mono text-[11px] text-text-muted">
                      Weight: {req.weight}% • Your rating: {current}/5
                    </p>
                  </div>
                  <span className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary-light">
                    Req: {req.requiredLevel}/5
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <div className="chip-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">Academic Subjects</h2>
            </div>
            <ul className="space-y-1.5">
              {career.academicSubjects.map((s) => (
                <li key={s} className="text-sm text-text-muted flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="chip-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Programming Languages &amp; Industry Tools
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {career.programmingLanguages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary-light"
                >
                  {lang}
                </span>
              ))}
              {career.industryTools.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2.5 py-1 text-xs text-text"
                >
                  <Wrench className="h-3 w-3 text-text-muted" /> {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Projects & Resources */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Recommended Projects
              </h2>
            </div>
            <Link to="/projects" className="text-xs font-semibold text-primary hover:underline">
              All Projects →
            </Link>
          </div>
          <div className="space-y-2.5">
            {careerProjects.map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-bg p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-text">{p.title}</p>
                  <span className="font-mono text-[11px] text-primary-light">{p.difficulty}</span>
                </div>
                <p className="mt-1 text-xs text-text-muted">{p.overview}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="chip-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Curated Learning Resources
              </h2>
            </div>
            <Link to="/resources" className="text-xs font-semibold text-primary hover:underline">
              Library →
            </Link>
          </div>
          <div className="space-y-2.5">
            {careerResources.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-bg p-3.5">
                <p className="text-sm font-semibold text-text">{r.name}</p>
                <p className="mt-0.5 font-mono text-[11px] text-primary-light">
                  {r.category} • {r.resourceType}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Internship Prep & Progression */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">
              Internship Preparation Focus
            </h2>
          </div>
          <ul className="space-y-2">
            {career.internshipPreparation.map((tip) => (
              <li key={tip} className="text-sm text-text-muted flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-text">Career Progression</h2>
          </div>
          {career.careerProgression.map((prog) => (
            <p key={prog} className="rounded-xl border border-border bg-bg p-4 text-sm text-text">
              {prog}
            </p>
          ))}
        </div>
      </section>
    </motion.div>
  );
};
