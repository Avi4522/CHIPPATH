import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  HelpCircle,
  Info,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { COMPANIES } from '../data/companies';
import {
  ALL_INTERVIEW_MCQS,
  CAREER_PREP_GUIDES,
  INTERVIEW_AREAS,
  PORTFOLIO_CHECKLIST,
  RESUME_CHECKLIST,
} from '../data/interviewQuestions';
import { InterviewArea } from '../types';

export const InternshipPrepPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [selectedArea, setSelectedArea] = useState<InterviewArea>('Digital Electronics');
  const [selectedGuideId, setSelectedGuideId] = useState<string>(CAREER_PREP_GUIDES[0].id);

  const areaQuestions = useMemo(
    () => ALL_INTERVIEW_MCQS.filter((q) => q.area === selectedArea),
    [selectedArea]
  );

  const quizEntry = state.quizProgress[selectedArea] ?? {
    selectedAnswers: {},
    submitted: false,
    score: 0,
    total: areaQuestions.length,
  };

  const answeredCount = Object.keys(quizEntry.selectedAnswers).length;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizEntry.submitted) return;
    dispatch({
      type: 'SAVE_QUIZ_PROGRESS',
      payload: {
        area: selectedArea,
        entry: {
          ...quizEntry,
          total: areaQuestions.length,
          selectedAnswers: {
            ...quizEntry.selectedAnswers,
            [questionId]: optionIdx,
          },
        },
      },
    });
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    for (const q of areaQuestions) {
      if (quizEntry.selectedAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    }
    dispatch({
      type: 'SAVE_QUIZ_PROGRESS',
      payload: {
        area: selectedArea,
        entry: {
          selectedAnswers: quizEntry.selectedAnswers,
          submitted: true,
          score,
          total: areaQuestions.length,
        },
      },
    });
    pushToast({
      type: score >= 7 ? 'success' : 'info',
      title: `${selectedArea} Quiz Submitted`,
      description: `Score: ${score}/${areaQuestions.length} (${Math.round(
        (score / areaQuestions.length) * 100
      )}%)`,
    });
  };

  const handleResetQuiz = () => {
    dispatch({
      type: 'SAVE_QUIZ_PROGRESS',
      payload: {
        area: selectedArea,
        entry: {
          selectedAnswers: {},
          submitted: false,
          score: 0,
          total: areaQuestions.length,
        },
      },
    });
  };

  const activeGuide =
    CAREER_PREP_GUIDES.find((g) => g.id === selectedGuideId) ?? CAREER_PREP_GUIDES[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
          <Briefcase className="h-3.5 w-3.5 text-primary" /> 11 Quiz Areas • 5 Role Guides • Target Companies
        </span>
        <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
          Interview Preparation Center
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Practice 10-question MCQs across 11 technical, aptitude, and HR domains, review wrong answers, and prepare for semiconductor roles.
        </p>
      </div>

      {/* Interactive MCQ Quiz Section */}
      <section className="chip-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-xl font-bold text-text">
              Interactive Practice Quizzes (11 Areas)
            </h2>
          </div>

          <div className="font-mono text-xs text-text-muted">
            {quizEntry.submitted ? (
              <span className="rounded-lg border border-primary/40 bg-primary/15 px-3 py-1.5 text-primary-light font-semibold">
                Score: {quizEntry.score}/{areaQuestions.length} (
                {Math.round((quizEntry.score / areaQuestions.length) * 100)}%)
              </span>
            ) : (
              <span>
                Answered: {answeredCount}/{areaQuestions.length}
              </span>
            )}
          </div>
        </div>

        {/* 11 Area Pills */}
        <div className="flex flex-wrap gap-2">
          {INTERVIEW_AREAS.map((area) => {
            const saved = state.quizProgress[area];
            const active = selectedArea === area;
            return (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'purple-gradient-bg text-white border-transparent shadow-glow'
                    : 'border-border bg-bg text-text-muted hover:text-text'
                }`}
              >
                <span>{area}</span>
                {saved?.submitted && (
                  <span className="font-mono text-[10px] opacity-90">
                    ({saved.score}/{saved.total})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {areaQuestions.map((q, qIdx) => {
            const chosen = quizEntry.selectedAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <article
                key={q.id}
                className={`rounded-xl border p-4 space-y-3 ${
                  quizEntry.submitted
                    ? isCorrect
                      ? 'border-success/45 bg-success/5'
                      : 'border-danger/45 bg-danger/5'
                    : 'border-border bg-bg/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-text">
                    <span className="font-mono text-primary-light mr-1.5">Q{qIdx + 1}.</span>
                    {q.question}
                  </p>
                  <span className="font-mono text-[11px] text-text-muted shrink-0">
                    {q.difficulty}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isRightOption = q.correctIndex === optIdx;

                    let btnClass =
                      'border-border bg-surface text-text-muted hover:text-text hover:border-primary/40';
                    if (quizEntry.submitted) {
                      if (isRightOption) {
                        btnClass = 'border-success bg-success/15 text-success font-semibold';
                      } else if (isSelected && !isRightOption) {
                        btnClass = 'border-danger bg-danger/15 text-danger';
                      }
                    } else if (isSelected) {
                      btnClass = 'border-primary bg-primary/15 text-text font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizEntry.submitted}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition flex items-center gap-2 ${btnClass}`}
                      >
                        <span className="font-mono font-bold shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {quizEntry.submitted && isRightOption && (
                          <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                        )}
                        {quizEntry.submitted && isSelected && !isRightOption && (
                          <XCircle className="h-4 w-4 text-danger shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizEntry.submitted && (
                  <p className="rounded-lg border border-border bg-surface p-2.5 text-xs text-text-muted">
                    <strong className="text-primary-light">Explanation:</strong> {q.explanation}
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {!quizEntry.submitted ? (
            <button
              type="button"
              disabled={answeredCount === 0}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-2 rounded-xl purple-gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-glow disabled:opacity-40"
            >
              Submit {selectedArea} Quiz ({answeredCount}/{areaQuestions.length} answered)
            </button>
          ) : (
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-text hover:border-primary/50"
            >
              <RotateCcw className="h-4 w-4" /> Retake {selectedArea} Quiz
            </button>
          )}
        </div>
      </section>

      {/* Career-Specific Prep Guides (5) */}
      <section className="chip-card p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-text">
          Career-Specific Interview Guides
        </h2>
        <div className="flex flex-wrap gap-2">
          {CAREER_PREP_GUIDES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGuideId(g.id)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                activeGuide.id === g.id
                  ? 'border-primary bg-primary/15 text-primary-light'
                  : 'border-border bg-bg text-text-muted hover:text-text'
              }`}
            >
              {g.careerTitle}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-bg p-4 space-y-2">
            <p className="font-mono text-xs uppercase text-primary-light">High-Yield Topics</p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-text-muted">
              {activeGuide.focusTopics.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-bg p-4 space-y-2">
            <p className="font-mono text-xs uppercase text-primary-light">Typical Interview Rounds</p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-text-muted">
              {activeGuide.roundStructure.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
            <p className="pt-2 text-xs text-text">
              <strong className="text-primary-light">Pro Tip:</strong> {activeGuide.proTips[0]}
            </p>
          </div>
        </div>
      </section>

      {/* Resume & Portfolio Checklists */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">Resume Checklist</h2>
            </div>
            <span className="font-mono text-xs text-primary-light">
              {state.resumeChecklistIds.length}/{RESUME_CHECKLIST.length}
            </span>
          </div>
          <ul className="space-y-2">
            {RESUME_CHECKLIST.map((item) => {
              const checked = state.resumeChecklistIds.includes(item.id);
              return (
                <li key={item.id} className="rounded-xl border border-border bg-bg p-3">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        dispatch({ type: 'TOGGLE_RESUME_CHECKLIST', payload: item.id })
                      }
                      className="mt-1 h-4 w-4 accent-primary shrink-0"
                    />
                    <div>
                      <p className={`text-xs sm:text-sm font-medium ${checked ? 'line-through text-text-muted' : 'text-text'}`}>
                        {item.title}
                      </p>
                      <p className="text-xs text-text-muted">{item.detail}</p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="chip-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-lg font-semibold text-text">
                Project Portfolio Checklist
              </h2>
            </div>
            <span className="font-mono text-xs text-primary-light">
              {state.portfolioChecklistIds.length}/{PORTFOLIO_CHECKLIST.length}
            </span>
          </div>
          <ul className="space-y-2">
            {PORTFOLIO_CHECKLIST.map((item) => {
              const checked = state.portfolioChecklistIds.includes(item.id);
              return (
                <li key={item.id} className="rounded-xl border border-border bg-bg p-3">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        dispatch({ type: 'TOGGLE_PORTFOLIO_CHECKLIST', payload: item.id })
                      }
                      className="mt-1 h-4 w-4 accent-primary shrink-0"
                    />
                    <div>
                      <p className={`text-xs sm:text-sm font-medium ${checked ? 'line-through text-text-muted' : 'text-text'}`}>
                        {item.title}
                      </p>
                      <p className="text-xs text-text-muted">{item.detail}</p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Target Companies (Illustrative) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-xl font-bold text-text">Target Companies</h2>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-warning/40 bg-warning/10 px-3 py-1 text-xs text-warning">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Illustrative profiles — no live job vacancy claims
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMPANIES.map((company) => (
            <article key={company.id} className="chip-card p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <h3 className="font-heading text-lg font-bold text-text">{company.name}</h3>
                <p className="text-xs text-text-muted">{company.headquartersNote}</p>
                <div className="flex flex-wrap gap-1">
                  {company.focusAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded border border-border bg-bg px-2 py-0.5 text-[11px] text-text"
                    >
                      {area}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-text-muted">
                  <strong className="text-text">Typical Roles:</strong>{' '}
                  {company.typicalEceRoles.join(' • ')}
                </p>
              </div>
              <div className="pt-3 border-t border-border space-y-1">
                <p className="font-mono text-[11px] text-primary-light">
                  {company.officialCareersDomain}
                </p>
                <p className="text-[11px] font-medium text-warning">{company.disclaimer}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </motion.div>
  );
};
