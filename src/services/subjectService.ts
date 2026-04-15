import { api } from "../utils/api";

export type Subject = {
  _id?: string;
  id?: string;
  name: string;
  category?: string;
  description?: string;
};

export async function listSubjects() {
  const res = await api.http.get<{ subjects: Subject[] } | Subject[]>("/api/subjects");
  const data = res.data as any;
  if (Array.isArray(data)) return data as Subject[];
  return (data.subjects ?? []) as Subject[];
}

