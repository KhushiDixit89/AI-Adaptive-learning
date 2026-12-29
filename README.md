# GuruMitra — AI Adaptive Learning Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-4F46E5?style=flat-square&logo=github)](https://khushidixit89.github.io/AI-Adaptive-learning/)
[![CI](https://github.com/KhushiDixit89/AI-Adaptive-learning/actions/workflows/ci.yml/badge.svg)](https://github.com/KhushiDixit89/AI-Adaptive-learning/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/KhushiDixit89/AI-Adaptive-learning/actions/workflows/deploy.yml/badge.svg)](https://github.com/KhushiDixit89/AI-Adaptive-learning/actions/workflows/deploy.yml)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)

**GuruMitra** is an AI-powered adaptive learning web application built for school students in **Classes 6–12** across **CBSE, ICSE, and UP Board** curricula. It turns static syllabuses and study materials into personalized diagnostic pre-assessments, topic-bound adaptive quizzes, smart study reminders, and multi-style AI explanations tailored to each student's pace, strengths, and learning gaps.

## Live Demo

- **Live App:** https://khushidixit89.github.io/AI-Adaptive-learning/
- **Repository:** https://github.com/KhushiDixit89/AI-Adaptive-learning

> **Demo Account:** You can explore the full adaptive dashboard immediately using:
> - **Email:** `demo@student.com`
> - **Password:** `Demo@123`
>
> **Note on Static Hosting:** GitHub Pages serves the frontend SPA in client-side/demo mode. Server-side AI endpoints (`/api/ai-tutor` and `/api/ai/*`) run through the Vite dev server middleware when running locally with your API keys configured.

## Why GuruMitra?

Students across Classes 6–12 often struggle with one-size-fits-all study material that ignores their actual syllabus and current mastery level. GuruMitra solves this by:

1. **Grounding assessments in the student's actual syllabus** — extracting chapters and topics from uploaded PDFs with coordinate-aware layout reconstruction and strict subject boundaries.
2. **Measuring both accuracy and efficiency** — scoring diagnostic pre-assessments on knowledge (80%) and time efficiency (20%) to prioritize prerequisite gaps before moving forward.
3. **Adapting pace and explanation style** — tailoring quiz timers to class level, subject complexity, difficulty, and empirical speed, while supporting four explanation styles (`Simple`, `Analogy`, `Visual`, and `Exam-oriented`).

## Key Features

- **Onboarding & Syllabus Upload**: Upload subject syllabus PDFs with client-side validation (`.pdf`, max 10 MB), drag-and-drop support, inline error feedback, and per-user session persistence.
- **Coordinate-Aware PDF Parser**: Reconstructs PDF text lines by `(X, Y)` coordinates, detects Table of Contents blocks and two-line headings, and filters prose/metadata noise.
- **Diagnostic Pre-Assessment Engine**: Builds balanced multi-chapter tests with hard subject isolation, duplicate/boilerplate rejection, gap prioritization, prerequisite mapping, and recommended next actions.
- **Adaptive Study Sessions & Universal Quiz Engine**: Guarantees 3–5 topic-bound questions without cross-subject leakage and dynamically adjusts per-question timers (clamped between 40s and 120s).
- **AI Tutor**: Structured tutor handler (`src/server/aiTutorHandler.ts`) supporting `Simple`, `Analogy`, `Visual`, and `Exam-oriented` modes with follow-up questions and practice checks.
- **Smart Study Reminders**: Prioritized daily study, unfinished lesson, weak topic, pending quiz, revision, and streak reminders with snooze and dismissal persistence.
- **Performance & Resilience**: Lazy-loaded dashboard views (`React.lazy` + `Suspense`), vendor bundle chunking, and a root `ErrorBoundary` for graceful UI recovery.

## Tech Stack

- **Frontend**: React 18, TypeScript 5 (`strict`, `noUnusedLocals`, `noUnusedParameters`), Vite 5, Lucide Icons, `canvas-confetti`
- **Document Parsing**: `pdfjs-dist`, `mammoth`
- **Auth & Storage**: Supabase (`@supabase/supabase-js`) with automatic local demo fallback
- **AI Integration**: OpenAI API (server-side Vite middleware) and optional Gemini endpoints
- **Testing & CI**: Node.js built-in test runner (`node:test`) bundled via `esbuild`, GitHub Actions CI & Pages deployment

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/KhushiDixit89/AI-Adaptive-learning.git
cd AI-Adaptive-learning
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL (optional — falls back to local demo mode if omitted) |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon/publishable key (optional) |
| `OPENAI_API_KEY` | Server-side OpenAI API key for the AI Tutor (do **not** prefix with `VITE_`) |
| `OPENAI_MODEL` | OpenAI model name (default: `gpt-4o-mini`) |

### 3. Run the development server

```bash
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server (includes `/api/ai-tutor` and `/api/ai/*` middleware) |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run all offline unit and pipeline tests (57 tests, 15 suites) |
| `npm run test:pipeline` | Run pre-assessment & syllabus parser pipeline tests |
| `npm run test:scoring` | Run diagnostic scoring service tests |
| `npm run test:quiz` | Run quiz engine and adaptive timer tests |
| `npm run test:reminders` | Run smart reminder prioritization tests |
| `npm run test:curriculum` | Run curriculum service and cross-topic collision guard tests |
| `npm run test:parser` | Run `aiSyllabusParser` helper unit tests |
| `npm run test:pdf` | Run `pdfExtractor` edge-case unit tests |
| `npm run test:tutor` | Run offline AI Tutor handler validation tests |

## Project Structure

```text
.github/workflows/
├── ci.yml                              # Typecheck, test, and build CI workflow
└── deploy.yml                          # GitHub Pages build & deploy workflow
scripts/
└── run-tests.mjs                       # Offline esbuild + node:test runner
src/
├── components/                         # Lazy-loaded views, auth screens, ErrorBoundary, modals
├── context/                            # AuthContext and StudentContext state providers
├── data/                               # Curriculum definitions, quiz bank, tutor knowledge
├── lib/                                # Supabase client and syllabus parser
├── server/                             # Server-side AI Tutor request handler
├── services/                           # Scoring, quiz engine, curriculum, reminders, PDF processing
├── utils/                              # Coordinate-aware PDF text extractor
└── types.ts                            # Shared TypeScript interfaces
tests/
├── preAssessmentPipeline.test.mjs
├── assessmentScoringService.test.mjs
├── quizEngine.test.mjs
├── reminderService.test.mjs
├── curriculumService.test.mjs
├── aiSyllabusParser.test.mjs
├── pdfExtractor.test.mjs
└── aiTutorHandler.test.mjs
supabase/
└── schema.sql                          # Database schema
```

## Deployment (GitHub Pages)

This repository includes an automated GitHub Pages workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

One-time setup in GitHub:
1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. *(Optional)* Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions** to enable Supabase auth & storage on the deployed site.

Every push to `main` builds with `VITE_BASE_PATH=/AI-Adaptive-learning/` and deploys to `https://khushidixit89.github.io/AI-Adaptive-learning/`.

## Continuous Integration

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` on every push and pull request targeting `main`.
