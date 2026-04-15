import { api } from "../utils/api";

export type UserStats = {
  questionsAttempted: number;
  topicsCovered: number;
  lastSession: string;
};

export async function getUserStats(): Promise<UserStats> {
  const res = await api.http.get<UserStats>("/api/auth/me/stats");
  return res.data;
}
