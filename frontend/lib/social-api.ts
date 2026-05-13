// Social media API client
import { API_BASE_URL } from "./api";

// Types
export interface PlatformConnection {
  platform: string;
  connected: boolean;
  username?: string;
}

export interface Post {
  id: string;
  platform: string;
  content: string;
  status: "draft" | "published" | "scheduled" | "failed";
  created_at: string;
  scheduled_time?: string;
  published_at?: string;
  media_urls: string[];
  platform_post_id?: string;
}

export interface ScheduledPost {
  id: string;
  platform: string;
  content: string;
  scheduled_time: string;
  status: "pending" | "posted" | "failed";
  created_at: string;
}

export interface AIMessage {
  message: string;
  tool_calls: any[];
  suggestions: string[];
}

// Auth APIs
export async function getAuthUrl(platform: string): Promise<{ auth_url: string; platform: string }> {
  const response = await fetch(`${API_BASE_URL}/social/auth/${platform}`);
  if (!response.ok) throw new Error("Failed to get auth URL");
  return response.json();
}

export async function handleAuthCallback(platform: string, code: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE_URL}/social/auth/${platform}/callback?code=${code}`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("Auth callback failed");
  return response.json();
}

export async function getConnections(): Promise<{ connections: PlatformConnection[] }> {
  const response = await fetch(`${API_BASE_URL}/social/connections`);
  if (!response.ok) throw new Error("Failed to get connections");
  return response.json();
}

// Post APIs
export async function createPost(data: {
  platform: string;
  content: string;
  scheduled_time?: string;
  media_urls?: string[];
}): Promise<Post> {
  const response = await fetch(`${API_BASE_URL}/social/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create post");
  return response.json();
}

export async function getPosts(platform?: string, status?: string): Promise<{ posts: Post[] }> {
  const params = new URLSearchParams();
  if (platform) params.append("platform", platform);
  if (status) params.append("status", status);

  const response = await fetch(`${API_BASE_URL}/social/posts?${params}`);
  if (!response.ok) throw new Error("Failed to get posts");
  return response.json();
}

export async function getPost(postId: string): Promise<Post> {
  const response = await fetch(`${API_BASE_URL}/social/posts/${postId}`);
  if (!response.ok) throw new Error("Failed to get post");
  return response.json();
}

export async function updatePost(postId: string, updates: any): Promise<Post> {
  const response = await fetch(`${API_BASE_URL}/social/posts/${postId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error("Failed to update post");
  return response.json();
}

export async function deletePost(postId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE_URL}/social/posts/${postId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete post");
  return response.json();
}

export async function publishPost(postId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE_URL}/social/posts/${postId}/publish`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("Failed to publish post");
  return response.json();
}

// Schedule APIs
export async function createSchedule(data: {
  platform: string;
  content: string;
  auto_schedule?: boolean;
  preferred_time?: string;
}): Promise<ScheduledPost> {
  const response = await fetch(`${API_BASE_URL}/social/schedule`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create schedule");
  return response.json();
}

export async function getScheduledPosts(platform?: string): Promise<{ scheduled_posts: ScheduledPost[] }> {
  const params = new URLSearchParams();
  if (platform) params.append("platform", platform);

  const response = await fetch(`${API_BASE_URL}/social/schedule?${params}`);
  if (!response.ok) throw new Error("Failed to get scheduled posts");
  return response.json();
}

export async function getSchedulingSuggestions(platform: string): Promise<{ suggestions: any[] }> {
  const response = await fetch(`${API_BASE_URL}/social/schedule/suggestions?platform=${platform}`);
  if (!response.ok) throw new Error("Failed to get suggestions");
  return response.json();
}

export async function deleteScheduledPost(postId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE_URL}/social/schedule/${postId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete scheduled post");
  return response.json();
}

// AI Assistant APIs
export async function chatWithAssistant(message: string, context?: any): Promise<AIMessage> {
  const response = await fetch(`${API_BASE_URL}/social/assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, context }),
  });
  if (!response.ok) throw new Error("Failed to chat with assistant");
  return response.json();
}

export async function getAssistantTools(): Promise<{ tools: any }> {
  const response = await fetch(`${API_BASE_URL}/social/assistant/tools`);
  if (!response.ok) throw new Error("Failed to get assistant tools");
  return response.json();
}
