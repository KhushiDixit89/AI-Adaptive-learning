# GuruMitra — AI Adaptive Learning Platform

An adaptive learning web application for school students (Classes 6–12, CBSE / ICSE / UP Board) built with React, TypeScript, Vite, and Supabase.

## Features

- **Onboarding & Syllabus Upload**: Upload subject syllabus PDFs with client-side validation (`.pdf`, max 10 MB) and per-user session persistence.
- **Syllabus Parsing & Analysis**: Reconstructs PDF text lines by coordinates, extracts chapters/topics with strict source-of-truth rules, and displays matched topics.
- **Diagnostic Pre-Assessment**: Generates balanced multi-chapter assessments with hard subject boundaries, deterministic scoring (`knowledge` + `time efficiency`), gap prioritization, and recommended next actions.
- **Adaptive Study Sessions & Universal Quiz Engine**: Guarantees topic-bound quizzes without cross-subject leakage and dynamically computes adaptive timers based on class level, subject complexity, difficulty, and student pace.
- **AI Tutor**: Server-side OpenAI handler (`src/server/aiTutorHandler.ts`) supporting `Simple`, `Analogy`, `Visual`, and `Exam-oriented` learning styles with structured JSON responses.
- **Smart Study Reminders**: Prioritized daily study, weak topic, unfinished lesson, quiz, revision, and streak reminders with snooze and dismissal state.

## Tech Stack

- **Frontend**: React 18, TypeScript 5, Vite 5, Lucide Icons, `canvas-confetti`
- **Document Parsing**: `pdfjs-dist`, `mammoth`
- **Auth & Storage**: Supabase (`@supabase/supabase-js`)
- **AI Integration**: OpenAI API (server-side middleware in Vite dev server) and optional Gemini endpoints
- **Testing**: Node.js built-in test runner (`node:test`) bundled via `esbuild`

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon/publishable key |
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
| `npm test` | Run all offline unit and pipeline tests |
| `npm run test:pipeline` | Run pre-assessment & syllabus parser pipeline tests |
| `npm run test:scoring` | Run diagnostic scoring service tests |
| `npm run test:quiz` | Run quiz engine and adaptive timer tests |
| `npm run test:reminders` | Run smart reminder prioritization tests |
| `npm run test:tutor` | Run AI Tutor handler verification (makes a live invalid-key auth check against OpenAI) |

## Project Structure

```text
src/
├── components/         # UI views, auth screens, ErrorBoundary, modals
├── context/            # AuthContext and StudentContext state providers
├── data/               # Curriculum definitions, quiz bank, tutor knowledge
├── lib/                # Supabase client and syllabus parser
├── server/             # Server-side AI Tutor request handler
├── services/           # Scoring, quiz engine, curriculum, reminders, PDF processing
├── utils/              # Coordinate-aware PDF text extractor
└── types.ts            # Shared TypeScript interfaces
scripts/
└── run-tests.mjs       # Zero-network esbuild + node:test runner
tests/
├── preAssessmentPipeline.test.mjs
├── assessmentScoringService.test.mjs
├── quizEngine.test.mjs
├── reminderService.test.mjs
└── test-ai-tutor.mjs
supabase/
└── schema.sql          # Database schema
```

## Continuous Integration

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` on every push and pull request targeting `main`.
