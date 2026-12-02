import React, { useMemo, useState } from 'react';
import { Award, Bookmark, CheckCircle2, ExternalLink, Info, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CAREERS, CAREER_MAP } from '../data/careers';
import { CERTIFICATIONS } from '../data/certifications';
import { CareerId, CertificationPlatform } from '../types';

const PLATFORMS: Array<'All' | CertificationPlatform> = [
  'All',
  'NPTEL',
  'SWAYAM',
  'Coursera',
  'edX',
  'Udemy',
  'Cisco Networking Academy',
  'MATLAB Academy',
];

export const CertificationsPage: React.FC = () => {
  const { state, dispatch, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'All' | CertificationPlatform>('All');
  const [specFilter, setSpecFilter] = useState<'All' | CareerId>('All');

  const completedSet = useMemo(() => new Set(state.completedCourseIds), [state.completedCourseIds]);
  const savedSet = useMemo(() => new Set(state.savedCourseIds), [state.savedCourseIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CERTIFICATIONS.filter((course) => {
      if (platformFilter !== 'All' && course.platform !== platformFilter) return false;
      if (specFilter !== 'All' && course.specialization !== specFilter) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.platform.toLowerCase().includes(q)
      );
    });
  }, [search, platformFilter, specFilter]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary-light">
            <Award className="h-3.5 w-3.5 text-primary" /> NPTEL, SWAYAM &amp; Global Platforms
          </span>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-text">
            NPTEL &amp; Certification Center
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Curated EC/ECE courses organized by specialization. Save courses and track completions cleanly.
          </p>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-xs shrink-0">
          <span className="rounded-xl border border-border bg-surface px-3 py-2 text-text">
            Saved: <strong className="text-primary-light">{state.savedCourseIds.length}</strong>
          </span>
          <span className="rounded-xl border border-border bg-surface px-3 py-2 text-text">
            Completed:{' '}
            <strong className="text-success">
              {state.completedCourseIds.length}/{CERTIFICATIONS.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Integrity Notice */}
      <div className="chip-card p-4 border-warning/40 bg-warning/5 flex items-start gap-3">
        <Info className="h-5 w-5 text-warning shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          <strong className="text-text">General Course Catalog Notice:</strong> Enrollment windows, exam schedules, and fee structures change per academic cycle.{' '}
          <strong className="text-warning">
            Check current availability and fees on the official site
          </strong>{' '}
          before registering.
        </p>
      </div>

      {/* Filters */}
      <div className="chip-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses (Verilog, CMOS, Embedded, MATLAB)..."
            aria-label="Search certifications"
            className="w-full rounded-xl border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value as 'All' | CareerId)}
            aria-label="Filter by specialization"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
          >
            <option value="All">All Specializations</option>
            {CAREERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as 'All' | CertificationPlatform)}
            aria-label="Filter by platform"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All 7 Platforms' : p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {filtered.length === 0 ? (
        <div className="chip-card p-10 text-center space-y-2">
          <p className="font-heading text-lg font-semibold text-text">No courses match these filters</p>
          <p className="text-sm text-text-muted">Try selecting All Specializations or All Platforms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((course) => {
            const done = completedSet.has(course.id);
            const saved = savedSet.has(course.id);
            const career = CAREER_MAP[course.specialization];

            return (
              <article
                key={course.id}
                className={`chip-card chip-card-hover p-6 flex flex-col justify-between space-y-4 ${
                  done ? 'border-success/45' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg purple-gradient-bg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {course.platform}
                    </span>
                    <span className="font-mono text-[11px] text-primary-light">
                      {career.title} • {course.difficulty}
                    </span>
                  </div>

                  <h2 className="font-heading text-lg font-bold text-text">{course.title}</h2>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                    {course.description}
                  </p>

                  <div className="rounded-xl border border-border bg-bg p-3 space-y-1 text-xs">
                    {course.duration && (
                      <p className="text-text">
                        <strong className="text-primary-light">Format:</strong> {course.duration}
                      </p>
                    )}
                    {course.certificateInfo && (
                      <p className="text-text-muted">
                        <strong className="text-text">Certificate:</strong> {course.certificateInfo}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-warning">
                      Check current availability and fees on the official site
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2.5">
                  {course.url ? (
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      Official Platform <ExternalLink className="h-3.5 w-3.5" />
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
                        dispatch({ type: 'TOGGLE_SAVE_COURSE', payload: { courseId: course.id } })
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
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
                          type: 'TOGGLE_COURSE',
                          payload: { courseId: course.id, courseTitle: course.title },
                        });
                        pushToast({
                          type: done ? 'info' : 'success',
                          title: done ? 'Marked Incomplete' : 'Course Completed',
                          description: course.title,
                        });
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                        done
                          ? 'border-success/40 bg-success/15 text-success'
                          : 'border-border bg-bg text-text hover:border-primary/50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {done ? 'Completed' : 'Mark Completed'}
                    </button>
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
