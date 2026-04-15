import { api } from "../utils/api";

export type ChatResponse = {
  chatId: string;
  lastMessage: string;
  messageLog: Array<{
    role: "user" | "assistant";
    content: string;
    createdAt: string;
  }>;
};

export async function sendAIMessage(
  message: string,
  questionId?: string
): Promise<ChatResponse> {
  const res = await api.http.post<ChatResponse>("/api/ai/chat", {
    message,
    questionId,
  });
  return res.data;
}

export type ExplainResponse = {
  elaboratedExplanation: string;
  audioBase64: string | null;
  contentType: string | null;
};

export async function explainQuestion(
  questionId: string,
  question?: {
    text: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
  }
): Promise<ExplainResponse> {
  const res = await api.http.post<ExplainResponse>("/api/ai/explain-with-audio", {
    questionId,
    question,
  });
  return res.data;
}
