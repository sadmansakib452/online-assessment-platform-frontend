import { ENV, USE_DEMO_DATA } from "@/app/config/env";
import { AppError } from "@/app/data/http/errors";
import { httpJson } from "@/app/data/http/client";
import type { CandidateAuthUser } from "@/app/candidate/auth/types";
import type { CandidateExamCard } from "@/app/candidate/types/exam";
import type { CandidateExamDetail } from "@/app/candidate/types/runner";

import demoCandidates from "@/app/data/demo/candidate-users.json";
import demoCandidateExams from "@/app/data/demo/candidate-exams.json";
import demoCandidateExamDetails from "@/app/data/demo/candidate-exam-details.json";

/**
 * Repository layer for the Candidate (Online Test) area.
 *
 * Design goals:
 * - API-ready: switching between demo data and server data is controlled by `.env`.
 * - Error-first: consistent, traceable errors (AppError).
 */
export const candidateRepo = {
  async loginCandidate(email: string, password: string): Promise<CandidateAuthUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();

    if (!normalizedEmail || !normalizedPassword) {
      throw new AppError("VALIDATION_ERROR", "Email and password are required.");
    }

    if (USE_DEMO_DATA) {
      const match = (
        demoCandidates as Array<{
          id: string;
          name: string;
          refId: string;
          email: string;
          password: string;
        }>
      ).find(
        (x) => x.email.trim().toLowerCase() === normalizedEmail && String(x.password) === normalizedPassword
      );

      if (!match) {
        throw new AppError("AUTH_INVALID", "Invalid email or password.");
      }

      return { id: match.id, name: match.name, refId: match.refId, email: match.email };
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError("CONFIG_ERROR", "VITE_API_BASE_URL is required for API mode.");
    }

    // Placeholder endpoint; align with backend later.
    return await httpJson<CandidateAuthUser>(`${baseUrl}/auth/candidate/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async listAvailableExams(): Promise<CandidateExamCard[]> {
    if (USE_DEMO_DATA) {
      return demoCandidateExams as CandidateExamCard[];
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError("CONFIG_ERROR", "VITE_API_BASE_URL is required for API mode.");
    }

    return await httpJson<CandidateExamCard[]>(`${baseUrl}/candidate/exams`);
  },

  async getExamDetail(examId: string): Promise<CandidateExamDetail | null> {
    if (!String(examId ?? "").trim()) {
      throw new AppError("VALIDATION_ERROR", "Exam id is required.");
    }

    if (USE_DEMO_DATA) {
      const row = (demoCandidateExamDetails as CandidateExamDetail[]).find((x) => x.id === examId);
      return row ?? null;
    }

    const baseUrl = ENV.apiBaseUrl;
    if (!baseUrl) {
      throw new AppError("CONFIG_ERROR", "VITE_API_BASE_URL is required for API mode.");
    }

    return await httpJson<CandidateExamDetail>(`${baseUrl}/candidate/exams/${examId}`);
  },
};

