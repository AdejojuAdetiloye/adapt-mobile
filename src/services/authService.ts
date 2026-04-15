import { api } from "../utils/api";

export type AuthResponse = {
  accessToken: string;
  /** Some older builds returned "token" — support both for safety */
  token?: string;
  user: { _id?: string; id?: string; email?: string; name?: string; role?: string };
};

export async function login(email: string, password: string) {
  const res = await api.http.post<AuthResponse>("/api/auth/login", { email, password });
  return res.data;
}

export type RegisterOptions = {
  institutionId?: string;
  institutionName?: string;
  institutionType?: "university" | "polytechnic" | "college" | "secondary";
  departmentId?: string;
  departmentName?: string;
};

export async function register(
  name: string,
  email: string,
  password: string,
  options?: RegisterOptions
) {
  const res = await api.http.post<AuthResponse>("/api/auth/register", {
    name,
    email,
    password,
    ...options,
  });
  return res.data;
}

export async function registerLecturer(
  name: string,
  email: string,
  password: string,
  options: RegisterOptions
) {
  const res = await api.http.post<AuthResponse>("/api/auth/register-lecturer", {
    name,
    email,
    password,
    ...options,
  });
  return res.data;
}

export async function me() {
  const res = await api.http.get<{ user: { _id?: string; id?: string; email?: string; name?: string; role?: string } }>(
    "/api/auth/me"
  );
  return res.data.user;
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const res = await api.http.post<{ message: string }>("/api/auth/forgot-password", { email });
  return res.data;
}

export async function resetPassword(
  token: string,
  userId: string,
  newPassword: string
): Promise<{ message: string }> {
  const res = await api.http.post<{ message: string }>("/api/auth/reset-password", {
    token,
    userId,
    newPassword,
  });
  return res.data;
}

