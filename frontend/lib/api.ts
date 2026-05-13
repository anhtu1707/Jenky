// API client for backend communication

import {
  GenerationRequest,
  BatchResponse,
  QueueStatus,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export { API_BASE_URL };

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "APIError";
  }
}

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: response.statusText }));
      throw new APIError(response.status, error.detail || "Request failed");
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new Error(`Network error: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function submitBatch(
  request: GenerationRequest
): Promise<BatchResponse> {
  return fetchAPI<BatchResponse>("/generate/batch", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function getQueueStatus(): Promise<QueueStatus> {
  return fetchAPI<QueueStatus>("/queue/status");
}

export async function getModels(): Promise<{ models: string[] }> {
  return fetchAPI<{ models: string[] }>("/models/list");
}

export async function healthCheck(): Promise<{
  status: string;
  gpu: any;
  models: string[];
}> {
  return fetchAPI("/health");
}

export { APIError };
