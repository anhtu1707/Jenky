"use client";

import { useState, useEffect } from "react";
import { Share2, Plus, Edit, Trash2, ExternalLink, Loader2 } from "lucide-react";
import { getConnections, getPosts, createPost, deletePost, publishPost, type Post, type PlatformConnection } from "@/lib/social-api";

export default function PostsTab() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [connections, setConnections] = useState<PlatformConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNewPostModal, setShowNewPostModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [connectionsData, postsData] = await Promise.all([
        getConnections(),
        getPosts()
      ]);
      setConnections(connectionsData.connections);
      setPosts(postsData.posts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (platform: string) => {
    try {
      // Placeholder - will implement OAuth flow
      alert(`OAuth flow for ${platform} will be implemented`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed");
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Delete this post?")) return;

    try {
      await deletePost(postId);
      setPosts(posts.filter(p => p.id !== postId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    }
  };

  const handlePublishPost = async (postId: string) => {
    try {
      await publishPost(postId);
      // Reload posts to get updated status
      const postsData = await getPosts();
      setPosts(postsData.posts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish post");
    }
  };

  const hasConnections = connections.some(c => c.connected);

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
          <Share2 size={32} className="text-vercel-black" />
          <h2 className="text-heading-lg">Social Media Posts</h2>
        </div>
        <button
          onClick={() => setShowNewPostModal(true)}
          disabled={!hasConnections}
          className="px-4 py-2 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={16} />
          New Post
        </button>
      </div>

      {!hasConnections ? (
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
            {connections.map((conn) => (
              <button
                key={conn.platform}
                onClick={() => handleConnect(conn.platform)}
                className="bg-vercel-white shadow-card rounded-comfortable p-lg hover:shadow-elevation transition-shadow"
              >
                <div className="text-body-semibold text-vercel-black mb-xs capitalize">
                  {conn.platform}
                </div>
                <div className="text-caption text-gray-600">
                  {conn.connected ? "Connected" : "Connect"}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-gray-50 rounded-comfortable p-xl text-center py-hero">
          <Share2 size={64} className="mx-auto mb-lg text-gray-400" />
          <h3 className="text-heading-lg text-vercel-black mb-sm">
            No Posts Yet
          </h3>
          <p className="text-body text-gray-600">
            Create your first post to get started.
          </p>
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
                  <span className="text-body-semibold text-vercel-black capitalize">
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
                  {post.status === "draft" && (
                    <button
                      onClick={() => handlePublishPost(post.id)}
                      className="text-gray-600 hover:text-vercel-black transition-colors"
                      title="Publish"
                    >
                      <ExternalLink size={18} />
                    </button>
                  )}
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
              {post.created_at && (
                <p className="text-caption text-gray-400 mt-sm">
                  {new Date(post.created_at).toLocaleString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
