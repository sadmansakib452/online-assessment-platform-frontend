import { ENV, USE_DEMO_DATA } from "@/app/config/env";
import type {
  Candidate,
  CandidateResult,
  Exam,
  Id,
} from "@/app/types/employer";
import { httpJson } from "@/app/data/http/client";
import { AppError } from "@/app/data/http/errors";
import {
  createExamId,
  readStoredExams,
  upsertExam,
} from "@/app/data/demo/examStore";
import type { AuthUser } from "@/app/auth/types";

import demoExams from "@/app/data/demo/exams.json";
import demoCandidates from "@/app/data/demo/candidates.json";
import demoResults from "@/app/data/demo/results.json";
import demoEmployers from "@/app/data/demo/employers.json";

/**
 * Repository layer for the Employer (Manage Online Test) area.
 *
 * Design goals:
 * - API-ready: switching between demo data and server data is controlled by `.env`.
 * - Error-first: consistent, traceable errors (AppError).
 */
export const employerRepo = {
  async loginEmployer(email: string, password: string): Promise<AuthUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (!normalizedEmail || !normalizedPassword) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Email and password are required.",
      );
    }

    if (USE_DEMO_DATA) {
      const match = (
        demoEmployers as Array<{
          id: string;
          name: string;
          refId: string;
          email: string;
          password: string;
        }>
      ).find(
        (x) =>
          x.email.trim().toLowerCase() === normalizedEmail &&
          String(x.password) === normalizedPassword,
      );

      if (!match) {
        throw new AppError("AUTH_INVALID", "Invalid email or password.");
      }

      return {
        id: match.id,
        name: match.name,
        refId: match.refId,
        email: match.email,
      };
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    // Placeholder endpoint; align with backend later.
    return await httpJson<AuthUser>(`${baseUrl}/auth/employer/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async listExams(): Promise<Exam[]> {
    if (USE_DEMO_DATA) {
      // Demo mode:
      // - Use bundled JSON as seed data
      // - Overlay with locally created exams (stored in localStorage)
      const seed = demoExams as Exam[];
      const stored = readStoredExams();
      const map = new Map<string, Exam>();
      for (const x of seed) map.set(x.id, x);
      for (const x of stored) map.set(x.id, x);
      return Array.from(map.values());
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      // Defensive: USE_DEMO_DATA should have caught this.
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    // Placeholder endpoint; can be aligned with backend later.
    return await httpJson<Exam[]>(`${baseUrl}/employer/exams`);
  },

  async getExamById(examId: Id): Promise<Exam | null> {
    if (USE_DEMO_DATA) {
      const seed = demoExams as Exam[];
      const stored = readStoredExams();
      const map = new Map<string, Exam>();
      for (const x of seed) map.set(x.id, x);
      for (const x of stored) map.set(x.id, x);
      return map.get(examId) ?? null;
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    return await httpJson<Exam>(`${baseUrl}/employer/exams/${examId}`);
  },

  async createExam(input: Partial<Exam> & Pick<Exam, "title">): Promise<Exam> {
    if (USE_DEMO_DATA) {
      const exam: Exam = {
        id:
          input.id && String(input.id).trim()
            ? (input.id as Id)
            : createExamId(),
        title: input.title,
        candidatesCount: input.candidatesCount ?? null,
        questionSetCount: input.questionSetCount ?? null,
        examSlotCount: input.examSlotCount ?? null,
        basicInfo: input.basicInfo,
        questions: input.questions ?? [],
      };
      upsertExam(exam);
      return exam;
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    return await httpJson<Exam>(`${baseUrl}/employer/exams`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async updateExam(examId: Id, next: Exam): Promise<Exam> {
    if (USE_DEMO_DATA) {
      if (!String(examId).trim()) {
        throw new AppError(
          "VALIDATION_ERROR",
          "Exam id is required to update an exam.",
        );
      }
      const exam: Exam = { ...next, id: examId };
      upsertExam(exam);
      return exam;
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    return await httpJson<Exam>(`${baseUrl}/employer/exams/${examId}`, {
      method: "PUT",
      body: JSON.stringify(next),
    });
  },

  async listCandidates(examId: Id): Promise<Candidate[]> {
    if (USE_DEMO_DATA) {
      const row = (
        demoCandidates as Array<{ examId: Id; candidates: Candidate[] }>
      ).find((x) => x.examId === examId);
      return row?.candidates ?? [];
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    return await httpJson<Candidate[]>(
      `${baseUrl}/employer/exams/${examId}/candidates`,
    );
  },

  async getCandidateResult(
    examId: Id,
    candidateId: Id,
  ): Promise<CandidateResult | null> {
    if (USE_DEMO_DATA) {
      const row = (demoResults as CandidateResult[]).find(
        (x) => x.examId === examId && x.candidateId === candidateId,
      );
      return row ?? null;
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError(
        "CONFIG_ERROR",
        "VITE_API_BASE_URL is required for API mode.",
      );
    }

    return await httpJson<CandidateResult>(
      `${baseUrl}/employer/exams/${examId}/candidates/${candidateId}/result`,
    );
  },
};
