import type { ApiResponse, Release } from "./types";

const API_URL = import.meta.env.VITE_API_URL || "";
const BASE = `${API_URL}/api/releases`;

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json: ApiResponse<T> = await res.json();
  if (!json.success) throw new Error(json.error || "Unknown error");
  return json.data;
}

export const api = {
  getReleases: () => request<Release[]>(BASE),

  createRelease: (data: {
    name: string;
    dueDate: string;
    additionalInfo?: string;
  }) =>
    request<Release>(BASE, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateRelease: (id: number, additionalInfo: string) =>
    request<Release>(`${BASE}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ additionalInfo }),
    }),

  deleteRelease: (id: number) =>
    request<null>(`${BASE}/${id}`, { method: "DELETE" }),

  toggleStep: (releaseId: number, stepKey: string, completed: boolean) =>
    request<Release>(`${BASE}/${releaseId}/steps/${stepKey}`, {
      method: "PATCH",
      body: JSON.stringify({ completed }),
    }),
};
