import axios, { AxiosInstance } from "axios";

import { env } from "./env";

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: env.apiBaseUrl,
      timeout: 20_000,
    });

    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });
  }

  setToken(token: string | null) {
    this.token = token;
  }

  get http() {
    return this.client;
  }
}

export const api = new ApiClient();

