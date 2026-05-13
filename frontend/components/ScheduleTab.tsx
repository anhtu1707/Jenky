"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, Plus, Edit, Trash2, Loader2, Sparkles } from "lucide-react";
import { getScheduledPosts, deleteScheduledPost, getSchedulingSuggestions, type ScheduledPost } from "@/lib/social-api";

export default function ScheduleTab() {
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    loadScheduledPosts();
  }, []);

  const loadScheduledPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getScheduledPosts();
      setScheduledPosts(data.scheduled_posts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scheduled posts");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Delete this scheduled post?")) return;

    try {
      await deleteScheduledPost(postId);
      setScheduledPosts(scheduledPosts.filter(p => p.id !== postId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    }
  };

  const handleShowSuggestions = async (platform: string) => {
    try {
      const data = await getSchedulingSuggestions(platform);
      setSuggestions(data.suggestions);
      setShowSuggestions(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get suggestions");
    }
  };

  const formatScheduledTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (diff < 0) return date.toLocaleString();
    if (hours < 1) return "In less than 1 hour";
    if (hours < 24) return `In ${hours} hours`;
    if (days < 7) return `In ${days} days`;
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-hero">
        <Loader2 size={48} className="animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-lg">
      {error && (
        <div className="bg-block-pink border-l-4 border-error-red p-lg rounded-comfortable">
          <p className="text-body text-vercel-black">{error}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-md">
          <Calendar size={32} className="text-vercel-black" />
          <h2 className="text-heading-lg">Post Schedule</h2>
        </div>
        <div className="flex items-center gap-md">
          <button
            onClick={() => handleShowSuggestions("facebook")}
            className="px-4 py-2 bg-vercel-white text-gray-600 text-button rounded-standard shadow-border hover:shadow-elevation transition-all flex items-center gap-2"
          >
            <Sparkles size={16} />
            AI Suggestions
          </button>
          <button className="px-4 py-2 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2">
            <Plus size={16} />
            Schedule Post
          </button>
        </div>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="bg-block-lilac rounded-comfortable p-lg">
          <div className="flex items-center justify-between mb-md">
            <h3 className="text-body-semibold text-vercel-black">AI Scheduling Suggestions</h3>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-gray-600 hover:text-vercel-black"
            >
              Close
            </button>
          </div>
          <div className="space-y-sm">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="bg-vercel-white rounded-standard p-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-body-semibold text-vercel-black">
                      {new Date(suggestion.time).toLocaleString()}
                    </p>
                    <p className="text-caption text-gray-600">{suggestion.reason}</p>
                  </div>
                  <div className="text-body-semibold text-vercel-black">
                    {Math.round(suggestion.engagement_score * 100)}% engagement
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {scheduledPosts.length === 0 ? (
        <div className="bg-gray-50 rounded-comfortable p-xl text-center py-hero">
          <Calendar size={64} className="mx-auto mb-lg text-gray-400" />
          <h3 className="text-heading-lg text-vercel-black mb-sm">
            AI-Powered Post Scheduling
          </h3>
          <p className="text-body text-gray-600 max-w-2xl mx-auto mb-lg">
            Let AI automatically schedule your posts at optimal times for maximum engagement.
            Analyze your audience activity and post when they are most active.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg max-w-4xl mx-auto">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
              <Clock size={32} className="mx-auto mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Optimal Timing
              </h4>
              <p className="text-caption text-gray-600">
                AI analyzes your audience activity patterns to find the best posting times.
              </p>
            </div>

            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
              <Calendar size={32} className="mx-auto mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Batch Scheduling
              </h4>
              <p className="text-caption text-gray-600">
                Schedule multiple posts across different platforms at once.
              </p>
            </div>

            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
              <Plus size={32} className="mx-auto mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Auto-Queue
              </h4>
              <p className="text-caption text-gray-600">
                Automatically queue content and maintain consistent posting schedule.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-md">
          {scheduledPosts.map((post) => (
            <div
              key={post.id}
              className="bg-vercel-white shadow-card rounded-comfortable p-lg"
            >
              <div className="flex items-start justify-between mb-sm">
                <div className="flex items-center gap-md">
                  <Clock size={18} className="text-gray-600" />
                  <span className="text-body text-gray-600">
                    {formatScheduledTime(post.scheduled_time)}
                  </span>
                  <span className="text-body-semibold text-vercel-black capitalize">
                    {post.platform}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-standard text-caption ${
                      post.status === "posted"
                        ? "bg-block-mint text-vercel-black"
                        : post.status === "failed"
                        ? "bg-block-pink text-vercel-black"
                        : "bg-block-lilac text-vercel-black"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <div className="flex items-center gap-sm">
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="text-gray-400 hover:text-error-red transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <p className="text-body text-gray-600">{post.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
