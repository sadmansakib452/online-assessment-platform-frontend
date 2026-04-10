# Backend Requirements — Online Assessment Platform (Frontend → Backend Handoff)

Hey Backend Team,

This document is the official API contract handoff from the frontend implementation of the **Online Assessment Platform**. The frontend is already completed in **demo mode** (JSON + `localStorage`) and is **API-ready** via `VITE_API_BASE_URL`.

If `VITE_API_BASE_URL` is set, the frontend will call the endpoints specified below using JSON requests/responses.

---

## 1) Scope & assumptions

### 1.1 Current frontend architecture (important)

- All network calls are centralized in repo layers:
  - Employer: `src/app/data/repos/employerRepo.ts`
  - Candidate: `src/app/candidate/data/candidateRepo.ts`
- HTTP helper:
  - `src/app/data/http/client.ts` (`httpJson`)
  - `src/app/data/http/errors.ts` (`AppError`)
- Demo/API toggle:
  - API mode is enabled when `VITE_API_BASE_URL` is present.
  - Demo mode uses `src/app/data/demo/*.json` + some `localStorage` overlays (see section 6).

### 1.2 Authentication (current frontend behavior)

The current frontend **does not send** auth headers or cookies (no `Authorization` header, no `credentials: "include"`).

For now, you can implement endpoints without auth enforcement, or later we can enhance the frontend to send:
- a JWT (recommended) in `Authorization: Bearer <token>`, or
- session cookies (requires frontend changes for `credentials: "include"`).

The frontend route protection is currently client-side (stored user profile in `localStorage`).

---

## 2) Error handling contract

Frontend error parsing is **text-based** on non-2xx responses:

- On non-2xx, frontend reads `response.text()` and shows it in UI as part of the error message.
- On 2xx, frontend expects valid JSON.

### 2.1 Recommendation for backend

To provide clean UX without changing the frontend:
- Return **plain text** error bodies for non-2xx (e.g. `"Invalid email or password"`).
- Or if you must return JSON errors, also return a readable plain-text body (or we will update frontend to parse JSON errors later).

### 2.2 Suggested status codes

- `400` for validation errors
- `401` for invalid credentials
- `404` for missing resources
- `500` for server errors

---

## 3) API base URL

Frontend uses:

- `VITE_API_BASE_URL` (example: `http://localhost:3000`)

All endpoints below are relative to that base URL.

---

## 4) Endpoints (required)

### 4.1 Auth — Employer login

**POST** `/auth/employer/login`

- **Purpose**: authenticate an employer user and return employer profile for UI header.
- **Request body**:

```json
{
  "email": "employer@demo.com",
  "password": "demo1234"
}
```

- **Success response (200)** — `AuthUser`:

```json
{
  "id": "emp_1",
  "name": "Arif Hossain",
  "refId": "16101121",
  "email": "employer@demo.com"
}
```

- **Error (401)**: plain text message (example): `Invalid email or password.`

---

### 4.2 Auth — Candidate login

**POST** `/auth/candidate/login`

- **Purpose**: authenticate a candidate user and return candidate profile for UI header.
- **Request body**:

```json
{
  "email": "candidate@demo.com",
  "password": "demo1234"
}
```

- **Success response (200)** — `CandidateAuthUser`:

```json
{
  "id": "cand_1",
  "name": "Md. Naimur Rahman",
  "refId": "12341341",
  "email": "candidate@demo.com"
}
```

- **Error (401)**: plain text message (example): `Invalid email or password.`

---

### 4.3 Employer — List exams (dashboard)

**GET** `/employer/exams`

- **Purpose**: list online tests for employer dashboard card view.
- **Success response (200)** — `Exam[]`:

```json
[
  {
    "id": "exam_1",
    "title": "Psychometric Test for MTO",
    "candidatesCount": 120,
    "questionSetCount": 3,
    "examSlotCount": 4
  }
]
```

Notes:
- Dashboard expects `title` and the 3 stats for cards.
- For edit flow, the frontend later loads the full exam detail via `GET /employer/exams/:examId`.

---

### 4.4 Employer — Get exam detail (create/edit wizard)

**GET** `/employer/exams/:examId`

- **Path params**: `examId: string`
- **Purpose**: fetch full exam for edit mode (basic info + questions).
- **Success response (200)** — `Exam` (see DTOs below).
- **Error (404)**: plain text `Exam not found.`

---

### 4.5 Employer — Create exam

**POST** `/employer/exams`

- **Purpose**: create a new exam (from the wizard).
- **Request body** (frontend sends the exam object it builds; minimal required fields are shown below):

```json
{
  "title": "Psychometric Test for MTO",
  "candidatesCount": 120,
  "questionSetCount": 3,
  "examSlotCount": 4,
  "basicInfo": {
    "totalCandidates": 120,
    "totalSlots": 4,
    "totalQuestionSet": 3,
    "questionType": "MCQ",
    "startTime": "10:00",
    "endTime": "10:30",
    "durationMinutes": 30
  },
  "questions": [
    {
      "id": "q_1",
      "title": "Which of the following indicators is used to measure market volatility?",
      "type": "radio",
      "options": [
        { "id": "o1", "text": "RSI", "isCorrect": false },
        { "id": "o2", "text": "MACD", "isCorrect": false },
        { "id": "o3", "text": "Bollinger Bands", "isCorrect": true }
      ],
      "textAnswer": ""
    }
  ]
}
```

- **Success response (200/201)** — created `Exam` (must include `id`)
- **Error (400)**: validation error message text

---

### 4.6 Employer — Update exam

**PUT** `/employer/exams/:examId`

- **Path params**: `examId: string`
- **Purpose**: update an existing exam (edit wizard).
- **Request body**: full `Exam` object (frontend sends updated exam as JSON).
- **Success response (200)**: updated `Exam`
- **Error (404)**: `Exam not found.`

---

### 4.7 Employer — List candidates of an exam

**GET** `/employer/exams/:examId/candidates`

- **Path params**: `examId: string`
- **Purpose**: employer view of candidates list for a specific exam.
- **Success response (200)** — `Candidate[]`:

```json
[
  {
    "id": "cand_1",
    "name": "Candidate Name",
    "refId": "12341341",
    "email": "candidate@example.com"
  }
]
```

---

### 4.8 Employer — Candidate result for an exam

**GET** `/employer/exams/:examId/candidates/:candidateId/result`

- **Path params**: `examId: string`, `candidateId: string`
- **Purpose**: employer view of detailed result breakdown (supports MCQ + text answers).
- **Success response (200)** — `CandidateResult`:

```json
{
  "examId": "exam_1",
  "candidateId": "cand_1",
  "totalScore": 14,
  "maxScore": 20,
  "items": [
    {
      "id": "r1",
      "type": "radio",
      "questionTitle": "Which indicator measures volatility?",
      "options": ["RSI", "MACD", "Bollinger Bands"],
      "correctOptionIndexes": [2],
      "candidateOptionIndexes": [2],
      "score": 1
    },
    {
      "id": "r2",
      "type": "text",
      "questionTitle": "Write a short note on risk management.",
      "candidateTextAnswer": "My answer...",
      "expectedTextAnswer": "Suggested rubric...",
      "score": 0
    }
  ]
}
```

---

### 4.9 Candidate — List available exams (candidate dashboard)

**GET** `/candidate/exams`

- **Purpose**: candidate dashboard exam cards.
- **Success response (200)** — `CandidateExamCard[]`:

```json
[
  {
    "id": "cand_exam_1",
    "title": "Psychometric Test for Management Trainee Officer",
    "durationMinutes": 30,
    "questionCount": 20,
    "negativeMarkingLabel": "-0.25/wrong"
  }
]
```

---

### 4.10 Candidate — Get exam detail (exam runner)

**GET** `/candidate/exams/:examId`

- **Path params**: `examId: string`
- **Purpose**: load questions for the exam runner (radio/checkbox/text).
- **Success response (200)** — `CandidateExamDetail`:

```json
{
  "id": "cand_exam_1",
  "title": "Psychometric Test for Management Trainee Officer",
  "durationMinutes": 30,
  "negativeMarkingLabel": "-0.25/wrong",
  "questions": [
    {
      "id": "q1",
      "type": "radio",
      "prompt": "Which indicator measures volatility?",
      "options": ["RSI", "MACD", "Bollinger Bands"]
    },
    {
      "id": "q2",
      "type": "checkbox",
      "prompt": "Select all technical indicators.",
      "options": ["RSI", "MACD", "Bollinger Bands"]
    },
    {
      "id": "q3",
      "type": "text",
      "prompt": "Write a short note on risk management."
    }
  ]
}
```

---

## 5) DTOs / data models (as used by frontend)

### 5.1 `AuthUser` (Employer)

```ts
type AuthUser = {
  id: string;
  name: string;
  refId: string;
  email: string;
};
```

### 5.2 `CandidateAuthUser`

```ts
type CandidateAuthUser = {
  id: string;
  name: string;
  refId: string;
  email: string;
};
```

### 5.3 `Exam` (Employer)

The UI uses the exam in two contexts:
- **Dashboard cards** (title + counts)
- **Create/Edit wizard** (basicInfo + questions)

```ts
type Exam = {
  id: string;
  title: string;
  candidatesCount?: number | null;
  questionSetCount?: number | null;
  examSlotCount?: number | null;
  basicInfo?: {
    totalCandidates?: number;
    totalSlots?: number;
    totalQuestionSet?: number;
    questionType?: string; // e.g. "MCQ" | "Checkbox" | "Text"
    startTime?: string;    // "HH:MM"
    endTime?: string;      // "HH:MM"
    durationMinutes?: number;
  };
  questions?: ExamQuestion[];
};
```

`ExamQuestion`:

```ts
type ExamQuestion = {
  id: string;
  title: string;
  type: "checkbox" | "radio" | "text";
  options: Array<{ id: string; text: string; isCorrect: boolean }>;
  textAnswer: string;
};
```

### 5.4 Employer `Candidate`

```ts
type Candidate = {
  id: string;
  name: string;
  refId?: string;
  email?: string;
};
```

### 5.5 Employer `CandidateResult`

```ts
type CandidateResultItem =
  | {
      id: string;
      type: "radio" | "checkbox";
      questionTitle: string;
      options: string[];
      correctOptionIndexes: number[];
      candidateOptionIndexes: number[];
      score: number;
    }
  | {
      id: string;
      type: "text";
      questionTitle: string;
      candidateTextAnswer: string;
      expectedTextAnswer: string;
      score: number;
    };

type CandidateResult = {
  examId: string;
  candidateId: string;
  totalScore: number;
  maxScore: number;
  items: CandidateResultItem[];
};
```

### 5.6 Candidate `CandidateExamCard`

```ts
type CandidateExamCard = {
  id: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  negativeMarkingLabel: string;
};
```

### 5.7 Candidate `CandidateExamDetail`

```ts
type CandidateExamQuestion =
  | { id: string; type: "radio" | "checkbox"; prompt: string; options: string[] }
  | { id: string; type: "text"; prompt: string };

type CandidateExamDetail = {
  id: string;
  title: string;
  durationMinutes: number;
  negativeMarkingLabel: string;
  questions: CandidateExamQuestion[];
};
```

---

## 6) Demo-mode persistence keys (to understand UI expectations)

These are the keys used by the frontend when running without backend:

- Employer auth user: `employer_auth_user_v1`
- Candidate auth user: `candidate_auth_user_v1`
- Employer exam CRUD overlay: `employer_demo_exams_v1`
- Candidate attempt runner state:
  - `candidate_attempt_v1:<userId|anon>:<examId>`
  - Stores: answers, remaining seconds, current index, and behavioral events

These are **not** required for backend implementation; they explain existing frontend behavior.

---

## 7) Phase 2 (optional) — endpoints to add later

The current frontend exam runner stores attempt/behavior locally only. If you want full server persistence and employer reporting from real attempts, we can add:

### 7.1 Candidate — Submit attempt

**POST** `/candidate/exams/:examId/attempts`

- Request body (proposal):
  - answers (radio/checkbox/text)
  - startedAt, finishedAt, status (`completed` | `timed_out`)
  - behavioral events (tab switch/fullscreen exit timestamps)
- Response:
  - attempt id
  - computed score (optional)
  - server timestamps

We can align exact payload once backend scoring rules are defined.

---

## 8) Implementation notes for backend team

- All requests are sent as **JSON** with `Content-Type: application/json`.
- Frontend does not use query params for these endpoints.
- Please keep error bodies readable (plain text) to avoid extra frontend error parsing work.

Thanks,
Frontend Team

