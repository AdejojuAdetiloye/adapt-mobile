import { api } from "../utils/api";

export type Module = {
  id: string;
  subjectId: string;
  title: string;
  order: number;
  topics?: Topic[];
};

export type Topic = {
  id: string;
  moduleId: string;
  title: string;
  outline?: string[];
  order: number;
};

export type LessonSegment = {
  id: string;
  type: "explanation" | "example" | "checkpoint" | "summary";
  text: string;
};

export type StartLessonResponse = {
  sessionId: string;
  topicId: string;
  topicTitle: string;
  segment: LessonSegment | null;
  state: string;
  hasMore: boolean;
};

export type NextSegmentResponse = {
  segment: LessonSegment | null;
  state: string;
  hasMore: boolean;
};

export async function getModulesForSubject(subjectId: string): Promise<Module[]> {
  const res = await api.http.get<{ modules: Module[] }>(
    `/api/teaching-materials/subjects/${subjectId}/modules`
  );
  return res.data.modules ?? [];
}

export async function startLesson(topicId: string): Promise<StartLessonResponse> {
  const res = await api.http.post<StartLessonResponse>("/api/ai/lessons/start", {
    topicId,
  });
  return res.data;
}

export async function getNextSegment(sessionId: string): Promise<NextSegmentResponse> {
  const res = await api.http.post<NextSegmentResponse>(
    `/api/ai/lessons/${sessionId}/next`
  );
  return res.data;
}

export async function askLessonQuestion(
  sessionId: string,
  questionText: string
): Promise<{ answer: string; state: string }> {
  const res = await api.http.post<{ answer: string; state: string }>(
    `/api/ai/lessons/${sessionId}/question`,
    { questionText }
  );
  return res.data;
}
