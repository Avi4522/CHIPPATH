# CHIPPATH — Your Roadmap to the Semiconductor Industry

A static client-side web application built for ECE students to move from their current academic baseline to semiconductor industry readiness using rule-based personalized roadmaps, weighted skill-gap analysis, curated learning resources, hardware projects, and interview preparation.

## Tech Stack
- **Frontend**: Vite + React + TypeScript + Tailwind CSS
- **Routing**: React Router (`HashRouter` for any static host)
- **Visuals & Charts**: Lucide Icons, Recharts, Framer Motion, SVG circuit-trace background & gradient progress rings
- **PDF Export**: `jsPDF`
- **State & Persistence**: React Context + `useReducer`, persisted in `localStorage` under `chippath_state_v1` with safe JSON parsing and seeded ECE Semester 5 demo fallback

## Features
1. **Landing Page**: Hero, feature grid, 8-track matrix, how-it-works, and dark/light theme toggle.
2. **Student Onboarding Wizard**: 3-step validated form capturing name, branch, semester, knowledge level, 0–5 skill ratings (C, C++, Python, Digital Electronics, Verilog, Computer Architecture), and preferred career.
3. **Dashboard**: Overall progress ring, completed/pending skills, next recommended learning activity, recommended projects count, and Recharts weekly learning chart.
4. **Career Explorer & Career Details**: 8 distinct tracks (RTL Design, Design Verification, Physical Design, Analog Design, DFT, FPGA Design, Semiconductor Device, Embedded Systems) with search, category/skill filters, weighted skill breakdown, tools, projects, and "Generate my roadmap".
5. **Roadmap Generator & My Learning Roadmap**: Rule-based engine that skips intro topics where skill ≥ 4, shortens strong topics, expands weak topics (≤ 2), scales phase durations to `hours/day × weeks`, displays a transparent "Why this plan" calculation, and exports to PDF.
6. **Skill Gap Analyzer**: Classifies skills into Completed (4–5), Needs Improvement (2–3), and Missing (0–1), shows weighted skill readiness %, radial chart, and calculation table.
7. **Resource Library**: Curated NPTEL, free courses, practice platforms, official docs, YouTube channels, and books grouped across 8 core subjects with verified links (or "Search this on the official site") and completion toggles.
8. **Project Explorer**: 10 semiconductor hardware projects (ALU, UART, SPI, Async FIFO, Traffic Light, Single-Cycle & 5-Stage Pipelined RISC-V, SRAM Controller, Digital Clock, FPGA DSP) with status tracking (`Not started`, `In progress`, `Done`) and career/level recommendations.
9. **Internship Preparation**: Resume & portfolio checklists, technical interview topics, expandable Q&A cards (Verilog, Digital Electronics, COA), and 10 illustrative company cards.
10. **My Profile**: Edit all onboarding fields, toggle dark/light theme, export/import JSON progress, and reset to seeded demo data.

## Running Locally
```bash
npm install
npm run dev
```

## Production Build & Unit Tests
```bash
npm test
npm run build
```

## 3-Minute Demo Presentation Script
1. **Start on the Landing Page (`/`)**: Introduce CHIPPATH's mission for ECE students and highlight the 8 semiconductor career tracks and dark/light silicon design system.
2. **Open the Seeded Dashboard (`/#/dashboard`)**: Point out the live ECE Semester 5 RTL Design Engineer workspace—progress ring, recommended next topic, and weekly hours chart.
3. **Inspect Skill Gap Math (`/#/skill-gap`)**: Show how ratings map to Completed (≥4), Needs Improvement (2–3), and Missing (0–1) and how career weights compute readiness %.
4. **Generate a Different Roadmap (`/#/generator` → `/#/roadmap`)**: Switch to Design Verification or Analog Design, adjust hours/day and weeks, and show the "Why this plan" rule-based calculation, topic checkboxes, and PDF export.
5. **Explore Projects & Interview Prep (`/#/projects`, `/#/internship`)**: Toggle a project status to `Done`, expand a Verilog/COA interview hint, and show persistence across a browser refresh.

