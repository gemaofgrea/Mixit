import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

function normalizeApiBase(raw?: string): string {
  const value = (raw || "http://localhost:4000/api/v1").trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(value) || value.startsWith("/")) {
    return value;
  }
  return `https://${value}`;
}

const BASE_URL = normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<{ message?: string }>) => {
    const message = error.response?.data?.message || error.message || "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
