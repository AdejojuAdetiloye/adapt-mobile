import { api } from "../utils/api";

export interface Institution {
  id: string;
  name: string;
  type: "university" | "polytechnic" | "college" | "secondary";
}

export interface Department {
  id: string;
  institutionId: string;
  name: string;
}

export async function getInstitutions(): Promise<Institution[]> {
  const res = await api.http.get<{ institutions: Institution[] }>("/api/institutions");
  return res.data.institutions;
}

export async function searchInstitutions(q: string): Promise<Institution[]> {
  const res = await api.http.get<{ institutions: Institution[] }>(
    `/api/institutions/search?q=${encodeURIComponent(q)}&limit=20`
  );
  return res.data.institutions;
}

export async function getDepartments(institutionId: string): Promise<Department[]> {
  const res = await api.http.get<{ departments: Department[] }>(
    `/api/institutions/${institutionId}/departments`
  );
  return res.data.departments;
}
