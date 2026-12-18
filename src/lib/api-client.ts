import { UploadResponse, TaskStatusResponse, QueryRequest, QueryResponse } from "@/types/api";

// Routes through Next.js /api/proxy/[...path] so X-API-Key stays server-side and CORS is avoided
const BASE_URL = "/api/proxy/v1";

export const apiClient = {
  async uploadDocument(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${BASE_URL}/documents/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status: ${response.status}`);
    }
    return response.json();
  },

  async checkTaskStatus(taskId: string): Promise<TaskStatusResponse> {
    const response = await fetch(`${BASE_URL}/tasks/${encodeURIComponent(taskId)}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`Task status check failed with status: ${response.status}`);
    }
    return response.json();
  },

  async analyzeQuery(request: QueryRequest): Promise<QueryResponse> {
    const response = await fetch(`${BASE_URL}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Query failed with status: ${response.status}`);
    }
    return response.json();
  },
};