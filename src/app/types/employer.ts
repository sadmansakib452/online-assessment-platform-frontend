export type Id = string;

export type Exam = {
  id: Id;
  title: string;
  candidatesCount: number | null;
  questionSetCount: number | null;
  examSlotCount: number | null;
  /**
   * Extra fields used by the Manage Online Test flow.
   * These are optional so demo seed data (cards-only) stays valid.
   */
  basicInfo?: {
    totalCandidates?: number | null;
    totalSlots?: number | null;
    totalQuestionSet?: number | null;
    questionType?: string;
    startTime?: string;
    endTime?: string;
    durationMinutes?: number | null;
  };
  questions?: ExamQuestion[];
};

export type Candidate = {
  id: Id;
  name: string;
  refId?: string;
  email?: string;
};

export type CandidateResultSummary = {
  examId: Id;
  candidateId: Id;
  totalScore: number;
  maxScore: number;
};

export type QuestionType = "checkbox" | "radio" | "text";

export type ExamQuestionOption = {
  id: Id;
  text: string;
  isCorrect: boolean;
};

export type ExamQuestion = {
  id: Id;
  score: number;
  type: QuestionType;
  prompt: string;
  options: ExamQuestionOption[];
  textAnswer: string;
};

export type CandidateResultItem =
  | {
      questionId: Id;
      type: "checkbox" | "radio";
      score: number;
      prompt: string;
      options: string[];
      correctOptionIndexes: number[];
      candidateOptionIndexes: number[];
    }
  | {
      questionId: Id;
      type: "text";
      score: number;
      prompt: string;
      correctText: string;
      candidateText: string;
    };

export type CandidateResult = CandidateResultSummary & {
  items: CandidateResultItem[];
};

