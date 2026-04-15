import { api } from "../utils/api";

export type Course = {
  id: string;
  title: string;
  description: string;
  price?: number;
  imageUrl: string;
  duration: {
    value: number;
    unit: "days" | "weeks" | "months" | "years";
  };
  isPurchased?: boolean;
  expiryDate?: string;
  timeLeft?: string;
  createdAt: string;
};

export type CoursePurchase = {
  id: string;
  course: {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    duration: { value: number; unit: string };
  } | null;
  amount: number;
  purchaseDate: string;
  expiryDate: string;
  timeLeft: string;
  isExpired: boolean;
  status: string;
};

export async function getCourses(): Promise<Course[]> {
  const res = await api.http.get<{ courses: Course[] }>("/api/courses");
  return res.data.courses ?? [];
}

export async function getMyPurchases(): Promise<CoursePurchase[]> {
  const res = await api.http.get<{ purchases: CoursePurchase[] }>(
    "/api/courses/my/purchases"
  );
  return res.data.purchases ?? [];
}

export async function purchaseCourse(courseId: string): Promise<{
  purchaseId: string;
  reference: string;
  authorizationUrl: string;
  amount: number;
}> {
  const res = await api.http.post(`/api/courses/${courseId}/purchase`);
  return res.data;
}
