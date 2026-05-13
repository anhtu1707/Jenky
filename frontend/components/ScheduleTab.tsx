"use client";

import { useState } from "react";
import { Calendar, Clock, Plus, Edit, Trash2 } from "lucide-react";

interface ScheduledPost {
  id: string;
  platform: string;
  content: string;
  scheduledTime: number;
  status: "pending" | "posted" | "failed";
}

export default function ScheduleTab() {
  const [scheduledPosts] = useState<ScheduledPost[]>([]);

  const formatScheduledTime = (timestamp: number) => {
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

  return (
    <div className="space-y-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-md">
          <Calendar size={32} className="text-vercel-black" />
          <h2 className="text-heading-lg">Post Schedule</h2>
        </div>
        <button className="px-4 py-2 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2">
          <Plus size={16} />
          Schedule Post
        </button>
      </div>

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
                    {formatScheduledTime(post.scheduledTime)}
                  </span>
                  <span className="text-body-semibold text-vercel-black">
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
                  <button className="text-gray-600 hover:text-vercel-black transition-colors">
                    <Edit size={18} />
                  </button>
                  <button className="text-gray-400 hover:text-error-red transition-colors">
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
