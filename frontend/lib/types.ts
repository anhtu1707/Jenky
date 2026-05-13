// TypeScript interfaces for frontend

export interface GenerationRequest {
  prompt: string;
  negative_prompt?: string;
  count: number;
  steps: number;
  width: number;
  height: number;
  guidance_scale?: number;
  seed?: number;
  model: string;
}

export interface BatchResponse {
  batch_id: string;
  count: number;
  queue_depth: number;
  job_ids: string[];
  ws_url: string;
}

export interface WebSocketEvent {
  event: "processing" | "done" | "error";
  job_id: string;
  batch_id: string;
  index: number;
  total: number;
  image?: string;  // base64
  seed?: number;
  error?: string;
  is_last: boolean;
  queue_position: number;
}

export interface GeneratedImage {
  id: string;
  image: string;  // base64
  prompt: string;
  seed: number;
  model: string;
  index: number;
  timestamp: number;
}

export interface QueueStatus {
  pending_jobs: number;
  current_job?: string;
}

export type ModelType = "sd15" | "sdxl" | "flux";

export interface ModelInfo {
  id: ModelType;
  name: string;
  description: string;
  vram: string;
  defaultSize: number;
  defaultSteps: number;
}
