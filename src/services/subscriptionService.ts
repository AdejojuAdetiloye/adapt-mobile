import { api } from "../utils/api";

export type Subscription = {
  id: string;
  userId: string;
  subjectId: string;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "cancelled";
  subject: {
    id: string;
    name: string;
    code: string;
    category: string;
    price: number;
  } | null;
};

export async function getMySubscriptions(): Promise<Subscription[]> {
  const res = await api.http.get<{ subscriptions: Subscription[] }>(
    "/api/subscriptions/mine"
  );
  return res.data.subscriptions ?? [];
}

export function calcDaysLeft(endDate: string): { days: number; isExpired: boolean } {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return { days: 0, isExpired: true };
  return { days: Math.floor(diff / 86_400_000), isExpired: false };
}
