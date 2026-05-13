"use client";

import { Video } from "lucide-react";

export default function GenerateVideoTab() {
  return (
    <div className="space-y-lg">
      <div className="flex items-center gap-md">
        <Video size={32} className="text-vercel-black" />
        <h2 className="text-heading-lg">Generate Video</h2>
      </div>

      <div className="bg-gray-50 rounded-comfortable p-xl text-center py-hero">
        <Video size={64} className="mx-auto mb-lg text-gray-400" />
        <h3 className="text-heading-lg text-vercel-black mb-sm">
          Video Generation Coming Soon
        </h3>
        <p className="text-body text-gray-600 max-w-2xl mx-auto">
          AI-powered video generation with Stable Video Diffusion and AnimateDiff.
          Create short videos from text prompts or animate existing images.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
        <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
          <h4 className="text-body-semibold text-vercel-black mb-sm">
            Text-to-Video
          </h4>
          <p className="text-caption text-gray-600">
            Generate videos directly from text descriptions using AI models.
          </p>
        </div>

        <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
          <h4 className="text-body-semibold text-vercel-black mb-sm">
            Image-to-Video
          </h4>
          <p className="text-caption text-gray-600">
            Animate static images into short video clips with motion.
          </p>
        </div>

        <div className="bg-vercel-white shadow-card rounded-comfortable p-lg">
          <h4 className="text-body-semibold text-vercel-black mb-sm">
            Batch Processing
          </h4>
          <p className="text-caption text-gray-600">
            Generate multiple videos in sequence with queue management.
          </p>
        </div>
      </div>
    </div>
  );
}
