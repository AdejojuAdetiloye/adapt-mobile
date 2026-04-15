import { api } from "../utils/api";

// ── Types ────────────────────────────────────────────────────────────────────

export type AdminOverviewStats = {
  totalUsers: number;
  activeSubscriptions: number;
  totalQuestions: number;
  aiChats: number;
  subjectsStats: { name: string; questions: number; category: string }[];
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin" | "school_admin" | "lecturer";
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminSubscription = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subjectId: string;
  subjectName: string;
  subjectCategory: string;
  subjectPrice: number;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "pending" | "cancelled";
  daysLeft: number;
  amountPaid: number;
  paymentReference: string | null;
  createdAt: string;
};

export type AdminCoursePurchase = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  reference: string;
  status: "success" | "failed" | "pending";
  purchaseDate: string;
  expiryDate: string;
  daysLeft: number;
  isExpired: boolean;
  createdAt: string;
};

export type RecentUpload = {
  fileName: string;
  questionCount: number;
  date: string;
  subject: string;
  subjectId?: string;
};

export type AdminCourse = {
  id: string;
  title: string;
  description: string;
  price?: number;
  imageUrl: string;
  duration: { value: number; unit: string };
  createdAt: string;
};

export type AdminSubject = {
  id: string;
  name: string;
  code: string;
  category: string;
  questionCount?: number;
  createdAt?: string;
};

export type Transaction = {
  id: string;
  type: "subscription" | "course";
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  reference: string;
  status: "success" | "failed" | "pending";
  createdAt: string;
  courseTitle?: string;
};

export type DuplicateGroup = {
  normalizedText: string;
  count: number;
  questions: { id: string; text: string; year: string; topic: string }[];
};

export type DuplicatesScanResponse = {
  subjectId: string;
  subjectName: string;
  totalQuestions: number;
  duplicateGroups: DuplicateGroup[];
  totalDuplicateQuestions: number;
};

// ── API calls ────────────────────────────────────────────────────────────────

export async function getAdminOverview(): Promise<AdminOverviewStats> {
  const res = await api.http.get<AdminOverviewStats>("/api/admin/overview");
  return res.data;
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const res = await api.http.get<{ users: AdminUser[] }>("/api/admin/users");
  return res.data.users ?? [];
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await api.http.delete(`/api/admin/users/${userId}`);
}

export async function getAdminSubscriptions(
  startDate?: string,
  endDate?: string
): Promise<AdminSubscription[]> {
  const params: Record<string, string> = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const res = await api.http.get<{ subscriptions: AdminSubscription[] }>(
    "/api/admin/subscriptions",
    { params }
  );
  return res.data.subscriptions ?? [];
}

export async function getAdminCoursePurchases(
  startDate?: string,
  endDate?: string
): Promise<AdminCoursePurchase[]> {
  const params: Record<string, string> = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  const res = await api.http.get<{ purchases: AdminCoursePurchase[] }>(
    "/api/admin/course-purchases",
    { params }
  );
  return res.data.purchases ?? [];
}

export async function getRecentUploads(): Promise<RecentUpload[]> {
  const res = await api.http.get<{ uploads: RecentUpload[] }>(
    "/api/admin/recent-uploads"
  );
  return res.data.uploads ?? [];
}

export async function getAdminCourses(): Promise<AdminCourse[]> {
  const res = await api.http.get<{ courses: AdminCourse[] }>("/api/admin/courses");
  return res.data.courses ?? [];
}

export async function createAdminCourse(data: {
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  duration: { value: number; unit: string };
}): Promise<AdminCourse> {
  const res = await api.http.post<{ course: AdminCourse }>("/api/admin/courses", data);
  return res.data.course;
}

export async function deleteAdminCourse(id: string): Promise<void> {
  await api.http.delete(`/api/admin/courses/${id}`);
}

export async function getAdminSubjects(): Promise<AdminSubject[]> {
  const res = await api.http.get<{ subjects: AdminSubject[] }>("/api/admin/subjects");
  return res.data.subjects ?? [];
}

export async function createAdminSubject(data: {
  name: string;
  code: string;
  category: string;
}): Promise<AdminSubject> {
  const res = await api.http.post<{ subject: AdminSubject }>("/api/admin/subjects", data);
  return res.data.subject;
}

export async function deleteAdminSubject(id: string): Promise<void> {
  await api.http.delete(`/api/admin/subjects/${id}`);
}

export async function getTransactions(): Promise<Transaction[]> {
  const res = await api.http.get<{ transactions: Transaction[] }>(
    "/api/admin/transactions"
  );
  return res.data.transactions ?? [];
}

export async function getSubjectDuplicateGroups(
  subjectId: string
): Promise<DuplicatesScanResponse> {
  const res = await api.http.get<DuplicatesScanResponse>(
    `/api/admin/subjects/${subjectId}/questions/duplicates`
  );
  return res.data;
}

export async function removeSubjectDuplicates(
  subjectId: string
): Promise<{ removed: number; kept: number }> {
  const res = await api.http.post<{ removed: number; kept: number }>(
    `/api/admin/subjects/${subjectId}/questions/remove-duplicates`
  );
  return res.data;
}
