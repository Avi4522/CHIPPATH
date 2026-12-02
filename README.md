# CHIPPATH — Discover Your Skills. Explore Your Future. Build Your Career.

An EC/ECE Student Career Guidance Platform built with Vite, React, TypeScript, Tailwind CSS, React Router (`HashRouter`), Recharts, Framer Motion, Lucide Icons, and `jsPDF`.

## Key Features
- **Semiconductor Dark Design System**: `#06070B` primary background, `#111522` cards, `#252A3A` borders, `#8A6BFF → #B49CFF` purple highlights, Space Grotesk + Inter + JetBrains Mono, `prefers-reduced-motion` support, and responsive desktop sidebar + 4-tab mobile bar + `More` drawer.
- **4-Step Onboarding Wizard**: Personal/academic info (`EC` / `ECE`, Sem 1–8, Year, Level), 28-skill grouped accordion across 5 categories (`0–5` rating + `"I'm just starting"` + custom skills), primary + multiple career interests across 14 tracks (or custom goal mapped to template), and study preferences.
- **Deterministic Career Recommendation Engine (`src/lib/recommendations.ts`)**: Ranks all 14 specializations (`0–100` using 40% skill fit + 25% interest + 20% key-skill overlap ≥2 + 15% semester/level fit) with input-grounded reasons and side-by-side comparison of up to 3 careers.
- **Weighted Skill Gap Analyzer (`src/lib/scoring.ts`)**: Evaluates `Strong` (`current >= required`), `Needs Improvement` (`1..required-1`), and `Missing` (`0`) using `sum(weight × min(current/required, 1)) / sum(weight) × 100`, with interactive radar chart and progress bars.
- **7-Phase Adaptive Roadmap Engine (`src/lib/roadmapGenerator.ts`)**: Covers Fundamentals through Internship & Interview Prep across all 14 tracks. Applies `1.25x` priority (`0–1`), standard (`2–3`), `0.5x` Quick review (`4`), and Skipped + `"Review anyway"` (`5`), orders by semester readiness (`Ahead of your syllabus`), checks 6-day feasibility (`hours/day × 6 × weeks`), and exports to PDF (`jsPDF`).
- **NPTEL & Certification Center + Resource Library**: 17 curated certifications across 7 platforms and 60 resources across 15 EC/ECE categories with save/complete tracking and verified official domain links.
- **Project Explorer & Interview Preparation Center**: 17 graded hardware projects with GitHub portfolio URL validation, 110 MCQs across 11 technical/aptitude/HR areas with explanations and wrong-answer review, 5 career-specific prep guides, checklists, and 10 illustrative company cards.
- **Safe V1 → V2 LocalStorage Migration (`src/lib/storage.ts`)**: Backs up `chippath_state_v1` under `chippath_state_v1_backup` before migrating to `chippath_state_v2`.

## Running Locally
```bash
npm install
npm run dev
```

## Testing & Production Build
```bash
npm test
npm run build
```

## 3-Minute Demo Script
1. **Landing Page (`/#/`)**: Highlight the semiconductor dark purple UI, tagline, 14-track overview, and first-time `"Get Started"` vs. returning `"Continue to Dashboard"` CTA (or click `"Try Demo Profile"`).
2. **4-Step Onboarding (`/#/onboarding`)**: Demonstrate validation, tap skills in the 5-category accordion, add a custom skill, choose a primary career + additional interests, and finish to land on Career Explorer.
3. **Career Explorer & Compare (`/#/careers`)**: Inspect deterministic match scores, input-grounded reasons, and select 2–3 tracks for side-by-side comparison.
4. **Skill Gap Analyzer (`/#/skill-gap`)**: Walk through the radar chart, Strong / Needs Improvement / Missing columns, and exact weighted readiness formula.
5. **7-Phase Roadmap & PDF (`/#/roadmap`)**: Show `Priority (0–1)`, `Quick review (4)`, `"Ahead of your syllabus"`, `"Review anyway"` for `5/5`, feasibility warnings, topic checkboxes, and `Export Roadmap PDF`.
6. **Projects, Certifications & Interview Quizzes (`/#/projects`, `/#/certifications`, `/#/internship`)**: Validate a GitHub URL on a project, mark a course done, and submit a 10-question quiz to review explanations.
7. **Profile & Settings (`/#/profile`, `/#/settings`)**: Edit a skill rating, export JSON, and verify LocalStorage persistence across refresh.
