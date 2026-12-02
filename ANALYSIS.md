# CHIPPATH — Repository Analysis & V2 Upgrade Plan

## 1. Current Repository Architecture

- **Tech Stack**: React 18.3, TypeScript 5.6, Vite 5.4, Tailwind CSS 3.4, React Router (`HashRouter`), `lucide-react`, `recharts`, `framer-motion`, `jspdf`, and `vitest` (15 passing unit/data tests).
- **Directory Layout**:
  - `src/types/index.ts`: Domain models for 8 careers, 6 skills, 6 roadmap phases, resources, projects, companies, interview questions, and `AppState`.
  - `src/data/`: Static typed data modules (`careers.ts`, `roadmaps.ts`, `resources.ts`, `projects.ts`, `companies.ts`, `interviewQuestions.ts`).
  - `src/lib/`: `scoring.ts` (skill status & weighted readiness), `roadmapGenerator.ts` (6-phase adaptation & budget scaling), `storage.ts` (LocalStorage under `chippath_state_v1`), `pdf.ts` (`jsPDF` exporter), and `__tests__/`.
  - `src/context/AppContext.tsx`: Global `React.Context + useReducer` state + toast queue.
  - `src/components/`: `AppShell.tsx`, `ChipLogo.tsx`, `ConfirmModal.tsx`, `GlobalSearchModal.tsx`, `ProgressRing.tsx`, `SkeletonCard.tsx`, `ToastContainer.tsx`.
  - `src/pages/`: 12 eagerly loaded pages (`LandingPage`, `OnboardingPage`, `DashboardPage`, `CareerExplorerPage`, `CareerDetailsPage`, `RoadmapGeneratorPage`, `MyRoadmapPage`, `SkillGapPage`, `ResourceLibraryPage`, `ProjectExplorerPage`, `InternshipPrepPage`, `ProfilePage`).

---

## 2. Working Features in Current V1

- `HashRouter` routing across all 12 pages with zero TypeScript errors (`tsc -b && vite build`).
- 3-step onboarding wizard with name/semester validation and 0–5 sliders for 6 skills.
- 8 semiconductor career profiles with search, category filters, and career detail pages.
- Rule-based 6-phase roadmap generator with "Why this plan" explanation, topic completion checkboxes, and `jsPDF` export.
- Weighted Skill Gap Analyzer with Recharts radial bar chart and calculation table.
- Curated Resource Library (8 groups), Project Explorer (10 projects with status toggles), and Internship Prep (checklists, 12 Q&A hint cards, 10 illustrative company cards).
- Profile editing, JSON export/import, and demo reset persisted in `localStorage`.

---

## 3. Incomplete Features & Gaps vs. CHIPPATH V2 Goals

1. **Design System Misalignment**: Current theme uses blue/cyan (`#0A1128`, `#2F80FF`, `#22D3EE`) plus light mode toggle instead of the strict dark-only semiconductor palette (`#06070B`, `#0D1018`, `#111522`, `#252A3A`, `#C9D2DC`, `#8993A4`, `#8A6BFF` / `#B49CFF`, `#39D98A`, `#F5B942`, `#FF657A`), 16px card radius, and `prefers-reduced-motion` toggle/support.
2. **Navigation & Missing Pages**: Missing dedicated **NPTEL & Certifications** (`/certifications`) and **Settings** (`/settings`) pages. Mobile bottom tab bar currently has 5 tabs instead of 4 (`Dashboard`, `Roadmap`, `Careers`, `Projects`) + a `More` drawer.
3. **Landing Page**: Missing the required tagline (*"Discover Your Skills. Explore Your Future. Build Your Career."*), first-time vs returning-user CTA logic (`Get Started` vs `Continue to Dashboard`), and explicit preview sections for roadmap, technical skills, certifications, and internship prep.
4. **Onboarding Depth**: Currently only 6 skills and 3 steps. Needs 4 steps: Personal (with optional college, EC/ECE, academic year), Skill Assessment (grouped accordion across 5 categories / 28 skills, tap-to-rate 0–5, `"I'm just starting"` quick path, custom skills), Career Goal (primary + multiple interests across 14 careers + custom career goal mapped to template), and Study Preferences (hours/day, learning method, target timeline, language, free/paid courses), redirecting to Career Explorer on completion.
5. **Career Recommendation Engine**: Currently 8 careers and no multi-factor match scoring. Needs 14 specializations, deterministic 0–100 score (`40% skill fit + 25% interest match + 20% key-skill overlap >=2 + 15% semester/level fit`), personalized input-based reasons, tie-breaking, primary goal priority banner when another career scores higher, and up to 3-career side-by-side comparison.
6. **Skill Gap Analyzer**: Needs per-career required skill levels (1–5) + weights across the 28-skill taxonomy, `Strong` (`>= required`), `Needs Improvement` (`1..required-1`), `Missing` (`0`), `sum(weight * min(current/required, 1)) / sum(weight) * 100`, radar + progress bar visualizations, and plain-language formula breakdown.
7. **Roadmap Engine**: Needs 7 phases across all 14 careers, rich topic metadata (explanation, why it matters, prerequisites, resources, courses, practical exercises, mini-projects, core vs optional flag, recommended semester range), exact personalization rules (`0-1` -> `1.25x` priority, `2-3` -> normal, `4` -> `Quick review` `0.5x`, `5` -> skipped with `Review anyway` toggle), semester-aware ordering (`Ahead of your syllabus`), and feasibility warning (`hours/day * 6 * weeks`) with interactive resolution actions.
8. **NPTEL & Certifications + Resource Library + Projects + Interview Quizzes**:
   - Need Certification Center across 7 platforms with verified links and availability disclaimer.
   - Resource Library needs expansion from 8 groups to 15 categories with ≥4 curated items each (60+ resources) and Save/Bookmark state.
   - Project Explorer needs all 18 Beginner/Intermediate/Advanced projects with implementation steps, prerequisites, components, Save/Start/Status, and validated GitHub portfolio URL tracking.
   - Interview Prep needs interactive MCQ quizzes (≥10 MCQs per technical area across all 11 areas = 110+ MCQs) with scoring, wrong-answer review, career-specific prep guides, and saved progress.

---

## 4. Bugs & UI/UX Problems Identified in Current Code

1. **First-time vs Returning User Detection**: `loadState()` immediately seeds `onboardingCompleted: true`, preventing the Landing Page from distinguishing first-time visitors from returning students (we should introduce a clean `hasSavedProfile` / `isDemoProfile` flag while still offering one-click "Try Seeded Demo").
2. **No Backward-Compatible Migration**: `parseAndValidateState()` returns `null` whenever `version !== 1`, wiping older state instead of backing it up and migrating cleanly.
3. **Bundle Chunk Size Warning**: `src/App.tsx` eagerly imports every page + `recharts` + `jspdf`, producing a 1.3 MB main chunk. Route-level `React.lazy` + `Suspense` will improve initial load performance.
4. **Form Sync in `ProfilePage`**: Uses `window.setTimeout` after reset instead of syncing cleanly via `useEffect` on profile/reset updates.
5. **Global `window` / `document` Assumptions**: Ensure PDF export, reduced-motion class/media query, and LocalStorage backup helpers guard safely against edge cases.

---

## 5. V2 Upgrade Plan (Phased)

- **Phase 1 — Foundation**: Configure exact V2 dark-only design tokens in `src/index.css` and `tailwind.config.js`, `prefers-reduced-motion` support, updated `AppShell` (10 desktop nav items + 4 mobile bottom tabs + `More` drawer), `src/types/index.ts` for all V2 models, `src/lib/storage.ts` v1→v2 backup & migration (`chippath_state_v1_backup` -> `chippath_state_v2`), and `AppContext` actions.
- **Phase 2 — Logic & Data**: Build `src/lib/recommendations.ts`, `src/lib/scoring.ts`, `src/lib/roadmapGenerator.ts`, and `src/lib/pdf.ts` with comprehensive Vitest unit tests (including v1->v2 migration tests). Author rich typed `src/data/` modules for 14 careers, 14 7-phase roadmaps, 28 skills, 60+ resources across 15 categories, certifications across 7 platforms, 18 projects, and 110+ MCQs across 11 interview areas + 5 career prep guides.
- **Phase 3 — Landing Page & Onboarding Wizard**: Upgrade `LandingPage.tsx` (with all 9 required sections & first-time/returning CTA) and 4-step `OnboardingPage.tsx` (accordion skills, custom skills, 14+custom career goals, study preferences -> redirect to Career Explorer).
- **Phase 4 — Career Explorer, Roadmap, Skill Gap, Dashboard**: Upgrade `CareerExplorerPage` (recommendations, reasons, 3-career compare), `CareerDetailsPage`, `MyRoadmapPage` (7 phases, `Review anyway`, feasibility warning, PDF export), `RoadmapGeneratorPage`, `SkillGapPage` (radar + progress bars + exact math), and `DashboardPage` (dynamic metrics, charts, quick cards).
- **Phase 5 — Resources, Certifications, Projects, Interview Prep, Profile, Settings**: Upgrade `ResourceLibraryPage`, build `CertificationsPage`, upgrade `ProjectExplorerPage` (18 projects + GitHub URL validation), upgrade `InternshipPrepPage` (11 MCQ quiz areas + career guides + companies), and split/upgrade `ProfilePage` + `SettingsPage`.
- **Phase 6 — Polish & Full QA**: Add route lazy-loading with `Suspense` + `SkeletonCard`, update `README.md`, run all Vitest unit tests + `npm run build`, and verify every requirement.
