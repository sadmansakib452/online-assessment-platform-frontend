export type CandidateQuestionType = "radio" | "checkbox" | "text";

export type CandidateExamQuestion =
  | {
      id: string;
      type: "radio" | "checkbox";
      prompt: string;
      options: string[];
    }
  | {
      id: string;
      type: "text";
      prompt: string;
    };

export type CandidateExamDetail = {
  id: string;
  title: string;
  durationMinutes: number;
  negativeMarkingLabel: string;
  questions: CandidateExamQuestion[];
};

export type CandidateAnswer =
  | { questionId: string; type: "radio"; selectedIndex: number | null }
  | { questionId: string; type: "checkbox"; selectedIndexes: number[] }
  | { questionId: string; type: "text"; text: string };

export type CandidateAttempt = {
  examId: string;
  startedAtIso: string;
  /**
   * Persisted remaining time (in seconds).
   * This makes the demo flow resilient to refresh.
   */
  remainingSeconds: number;
  currentIndex: number;
  answers: CandidateAnswer[];
  status: "in_progress" | "completed" | "timed_out";
  behavioralEvents?: Array<{
    type: "tab_hidden" | "tab_visible" | "fullscreen_exit" | "fullscreen_enter_failed";
    atIso: string;
  }>;
};

