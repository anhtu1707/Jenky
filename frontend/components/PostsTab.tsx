"use client";

import { useState } from "react";
import { Share2, Plus, Edit, Trash2, ExternalLink } from "lucide-react";

interface Post {
  id: string;
  platform: string;
  content: string;
  status: "draft" | "published" | "scheduled";
  timestamp: number;
}

export default function PostsTab() {
  const [posts] = useState<Post[]>([]);

  return (
    <div className="space-y-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-md">
          <Share2 size={32} className="text-vercel-black" />
          <h2 className="text-heading-lg">Social Media Posts</h2>
        </div>
        <button className="px-4 py-2 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2">
          <Plus size={16} />
          New Post
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="bg-gray-50 rounded-comfortable p-xl text-center py-hero">
          <Share2 size={64} className="mx-auto mb-lg text-gray-400" />
          <h3 className="text-heading-lg text-vercel-black mb-sm">
            Connect Your Social Media Accounts
          </h3>
          <p className="text-body text-gray-600 max-w-2xl mx-auto mb-lg">
            Link your social media platforms to manage and publish posts with AI assistance.
            Create engaging content with AI-powered writing tools.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-md max-w-3xl mx-auto">
            <button className="bg-vercel-white shadow-card rounded-comfortable p-lg hover:shadow-elevation transition-shadow">
              <div className="text-body-semibold text-vercel-black mb-xs">Facebook</div>
              <div className="text-caption text-gray-600">Connect</div>
            </button>

            <button className="bg-vercel-white shadow-card rounded-comfortable p-lg hover:shadow-elevation transition-shadow">
              <div className="text-body-semibold text-vercel-black mb-xs">Twitter</div>
              <div className="text-caption text-gray-600">Connect</div>
            </button>

            <button className="bg-vercel-white shadow-card rounded-comfortable p-lg hover:shadow-elevation transition-shadow">
              <div className="text-body-semibold text-vercel-black mb-xs">Instagram</div>
              <div className="text-caption text-gray-600">Connect</div>
            </button>

            <button className="bg-vercel-white shadow-card rounded-comfortable p-lg hover:shadow-elevation transition-shadow">
              <div className="text-body-semibold text-vercel-black mb-xs">LinkedIn</div>
              <div className="text-caption text-gray-600">Connect</div>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-md">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-vercel-white shadow-card rounded-comfortable p-lg"
            >
              <div className="flex items-start justify-between mb-sm">
                <div className="flex items-center gap-md">
                  <span className="text-body-semibold text-vercel-black">
                    {post.platform}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-standard text-caption ${
                      post.status === "published"
                        ? "bg-block-mint text-vercel-black"
                        : post.status === "scheduled"
                        ? "bg-block-lilac text-vercel-black"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <div className="flex items-center gap-sm">
                  <button className="text-gray-600 hover:text-vercel-black transition-colors">
                    <Edit size={18} />
                  </button>
                  <button className="text-gray-600 hover:text-vercel-black transition-colors">
                    <ExternalLink size={18} />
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
