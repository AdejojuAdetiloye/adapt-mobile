import { api } from "../utils/api";

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer?: string;
  year?: string;
  topic?: string;
  explanation?: string;
  progress?: {
    isAnswered: boolean;
    isCorrect: boolean;
    userAnswer?: string;
    attemptsCount?: number;
  };
};

export type QuestionSession = {
  questions: Question[];
  subjectName: string;
  isPaid: boolean;
  dailyStatus?: {
    questionsRemaining: number;
    dailyLimit: number;
    count: number;
  };
};

export async function getQuestions(
  subjectId: string,
  page = 1,
  pageSize = 50
): Promise<QuestionSession> {
  const res = await api.http.get<any>(
    `/api/questions?subjectId=${encodeURIComponent(subjectId)}&page=${page}&pageSize=${pageSize}&resume=true`
  );
  const data = res.data;
  return {
    questions: Array.isArray(data.questions) ? data.questions : [],
    subjectName: data.subjectName ?? subjectId,
    isPaid: data.isPaid ?? true,
    dailyStatus: data.dailyStatus,
  };
}

export type AnswerResult = {
  success: boolean;
  isCorrect: boolean;
  correctAnswer: string;
  dailyWarning?: string;
  dailyStatus?: { questionsRemaining: number; dailyLimit: number };
  progress: {
    isAnswered: boolean;
    isCorrect: boolean;
    userAnswer: string;
    attemptsCount: number;
    lastAttemptedAt: string;
  };
};

export async function submitAnswer(
  questionId: string,
  userAnswer: string
): Promise<AnswerResult> {
  const res = await api.http.post<AnswerResult>(
    `/api/questions/${questionId}/answer`,
    { userAnswer }
  );
  return res.data;
}
