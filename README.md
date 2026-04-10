# Online Assessment Platform (Frontend)

A **React + Vite** implementation of a simplified **Online Assessment Platform** with two wings:

- **Employer Panel**: create and manage online tests, view candidates and results
- **Candidate Panel**: sign in, view assigned tests, take an exam with timer + behavioral tracking

This repository is **frontend-only** and runs end-to-end in **demo mode** (no backend required). It is also **API-ready** via `VITE_API_BASE_URL` so you can connect a backend later without rewriting the UI.

## Highlights

- **Two-role experience**: separate Employer and Candidate login flows with a clear “switch role” link
- **Employer dashboard**: online tests in card view with search + pagination + edit
- **Create/Edit online test**: multi-step wizard (Basic Info → Question Sets)
- **Question management**: add/edit/delete questions in a modal (Radio / Checkbox / Text)
- **Candidate exam runner**:
  - question answering (radio/checkbox/text)
  - **timer countdown**
  - **auto-submit on timeout**
  - manual submit
  - **behavioral tracking** (tab switch + fullscreen exit)
- **Error-first UX**: consistent loading/error/empty states and traceable data-layer errors
- **Demo-data-first architecture** with a clean repository layer (easy backend integration later)

## Demo credentials

Use these demo accounts to explore both panels.

### Employer

- **Email**: `employer@demo.com`
- **Password**: `demo1234`

### Candidate

- **Email**: `candidate@demo.com`
- **Password**: `demo1234`

## Tech stack

- **React + Vite**
- **React Router** (data router via `createBrowserRouter`)
- **TypeScript**
- **Tailwind CSS v4**
- **Radix UI** (Dialog / Dropdown) + `lucide-react` icons

## Getting started

### Prerequisites

- Node.js (LTS recommended)

### Install & run

```bash
npm i
npm run dev
```

### Production build

```bash
npm run build
```

## Demo mode vs API mode

By default the app runs in **demo mode** using JSON files under `src/app/data/demo/` and safe `localStorage` overlays for persistence.

If you later implement a backend, you can switch to **API mode** by setting `VITE_API_BASE_URL`.

1) Copy env file:

```bash
cp .env.example .env
```

2) Set the base URL in `.env`:

```bash
VITE_API_BASE_URL=http://localhost:3000
```

When `VITE_API_BASE_URL` is empty/undefined, the app stays in demo mode.

## Feature map (aligned with the original task)

### Employer Panel

- **Login Page**: mock authentication + redirect to dashboard
- **Dashboard**: exam cards (name, candidates, question sets, slots) + “View Candidates”
- **Create Online Test (Multi-step)**:
  - **Step 1 — Basic Info**: Title, Total Candidates, Slots, Question Sets, Question Type, Start/End Time, Duration
  - **Step 2 — Question Sets**: add/edit/delete questions (Checkbox / Radio / Text)
- **Candidates & results**: list candidates for an exam and view a candidate’s result

### Candidate Panel

- **Login Page**: mock authentication + redirect to candidate dashboard
- **Dashboard**: available exam cards (Duration / Questions / Negative Marking) + Start button
- **Exam Screen**:
  - question UI (radio/checkbox/text)
  - timer countdown
  - manual submit
  - auto-submit UX on timeout
  - behavioral tracking: tab switch detection + fullscreen exit detection

## Routes (quick reference)

### Employer

- **`/`**: Employer login
- **`/dashboard`**: Employer dashboard (tests list)
- **`/manage`**: Create online test (wizard)
- **`/manage/:examId`**: Edit online test
- **`/exams/:examId/candidates`**: Candidates list (employer view)
- **`/exams/:examId/candidates/:candidateId/result`**: Candidate result (employer view)

### Candidate

- **`/candidate`**: Candidate login
- **`/candidate/dashboard`**: Candidate dashboard (available exams)
- **`/candidate/exams/:examId`**: Exam runner
- **`/candidate/exams/:examId/completed`**: “Test Completed” screen

## Folder structure (what to look at)

The repo is intentionally split so each wing is easy to reason about.

```text
src/
  app/
    pages/
      manage-online-test/           # Employer wing (wizard + related screens)
      online-test/                  # Candidate wing (login, dashboard, exam runner)
    components/
      employer/                     # Shared employer UI (navbar/footer/shell)
      candidate/                    # Candidate shell + panel-specific UI
    auth/                           # Employer auth context + route guard
    candidate/
      auth/                         # Candidate auth context + route guard
      data/                         # Candidate repository (demo/API switch)
      types/                        # Candidate domain types (exam cards, runner models)
    data/
      demo/                         # Demo JSON data (no-backend mode)
      http/                         # httpJson client + AppError
      repos/                        # Employer repository (demo/API switch)
```

## Architecture & implementation notes

- **Error-first architecture**
  - Data layer errors are standardized via `AppError`
  - UI pages render explicit **loading / error / empty** states before the happy path
- **Repository pattern**
  - Demo mode and API mode share the same UI; only the repo changes behavior based on `VITE_API_BASE_URL`
- **Demo persistence**
  - `localStorage` overlays simulate CRUD flows (create/edit exams, attempts) without a backend
- **Behavioral tracking**
  - Candidate exam logs tab/visibility changes and fullscreen exits (recorded with timestamps)

## Additional questions (task answers)

### MCP Integration

MCP was not integrated directly in this repository. A high-impact use here would be:

- **Figma MCP** to pull frame screenshots + component metadata + tokens, then
  - generate UI diffs (what’s missing vs. design),
  - create implementation checklists,
  - and keep the UI aligned as screens evolve.

This reduces “pixel-gap” drift and speeds up iteration when multiple screens are updated in Figma.

### AI tools for development

Approach that works well for speed + quality:

- **IDE AI assistant** for refactors, boilerplate, and repetitive UI patterns
- **Copilot-style inline suggestions** for fast iteration
- **Prompted code reviews** focusing on accessibility, error handling, and edge cases
- Always combine AI output with: TypeScript checks, lints, and a quick manual UX pass.

### Offline mode during an exam

For a robust offline exam experience:

- Persist **answers + timer state** locally (already done in demo mode)
- When a backend exists, queue submissions in an **outbox**:
  - write attempt updates locally,
  - retry POST when connection returns,
  - apply conflict rules (e.g., first final submission wins, server timestamp authoritative).

## Links

- **Repository**: _(add your GitHub link here)_
- **Live demo**: `https://online-assessment-platform-frontend-three.vercel.app/`
- **Walkthrough video**: _(add link)_

