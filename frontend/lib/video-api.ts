// Video generation API client
import { API_BASE_URL } from "./api";

export interface VideoGenerationRequest {
  prompt: string;
  negative_prompt?: string;
  num_frames?: number;
  fps?: number;
  width?: number;
  height?: number;
  num_inference_steps?: number;
  guidance_scale?: number;
  seed?: number;
  model?: "svd" | "animatediff";
}

export interface VideoGenerationResponse {
  success: boolean;
  filepath: string;
  seed: number;
  model: string;
  num_frames: number;
  fps: number;
  duration_seconds: number;
}

export async function generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
  const response = await fetch(`${API_BASE_URL}/video/generate/single`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Video generation failed" }));
    throw new Error(error.detail || "Failed to generate video");
  }

  return response.json();
}

export async function getVideoModels(): Promise<{ models: string[] }> {
  const response = await fetch(`${API_BASE_URL}/video/models/list`);

  if (!response.ok) {
    throw new Error("Failed to get video models");
  }

  return response.json();
}
