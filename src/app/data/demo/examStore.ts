import type { Exam, Id } from "@/app/types/employer";

const STORAGE_KEY = "employer_demo_exams_v1";

type StoredExam = Exam;

/**
 * Error-first rule:
 * - Storage may be corrupted; fall back to empty.
 */
export function readStoredExams(): StoredExam[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredExam[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => typeof x?.id === "string" && typeof x?.title === "string");
  } catch {
    return [];
  }
}

export function writeStoredExams(exams: StoredExam[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
}

export function upsertExam(exam: StoredExam): void {
  const prev = readStoredExams();
  const next = [...prev.filter((x) => x.id !== exam.id), exam];
  writeStoredExams(next);
}

export function createExamId(): Id {
  return `exam_${Math.random().toString(36).slice(2, 10)}`;
}

