"use client";

import { useState } from "react";
import { Video, Loader2, Download, Play } from "lucide-react";
import { generateVideo, getVideoModels, type VideoGenerationRequest, type VideoGenerationResponse } from "@/lib/video-api";

export default function GenerateVideoTab() {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [model, setModel] = useState<"svd" | "animatediff">("svd");
  const [numFrames, setNumFrames] = useState(16);
  const [fps, setFps] = useState(8);
  const [steps, setSteps] = useState(25);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<VideoGenerationResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedVideo(null);

    try {
      const request: VideoGenerationRequest = {
        prompt: prompt.trim(),
        negative_prompt: negativePrompt.trim(),
        num_frames: numFrames,
        fps: fps,
        num_inference_steps: steps,
        model: model,
        width: 512,
        height: 512,
        seed: -1,
      };

      const response = await generateVideo(request);
      setGeneratedVideo(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate video");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-lg">
      <div className="flex items-center gap-md">
        <Video size={32} className="text-vercel-black" />
        <h2 className="text-heading-lg">Generate Video</h2>
      </div>

      {error && (
        <div className="bg-block-pink border-l-4 border-error-red p-lg rounded-comfortable">
          <p className="text-body text-vercel-black">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-xl">
        {/* Generation Form */}
        <div className="lg:col-span-2">
          <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
            <h3 className="text-heading-lg mb-lg">Generate</h3>

            <form onSubmit={handleSubmit} className="space-y-lg">
              {/* Prompt */}
              <div className="space-y-sm">
                <label className="block text-body-medium text-vercel-black">
                  Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the video you want to generate..."
                  className="w-full px-4 py-3 bg-gray-50 text-body text-vercel-black rounded-standard focus:outline-none focus:ring-2 focus:ring-vercel-black resize-none"
                  rows={3}
                  disabled={isGenerating}
                />
              </div>

              {/* Negative Prompt */}
              <div className="space-y-sm">
                <label className="block text-body-medium text-vercel-black">
                  Negative Prompt (Optional)
                </label>
                <textarea
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="What to avoid in the video..."
                  className="w-full px-4 py-3 bg-gray-50 text-body text-vercel-black rounded-standard focus:outline-none focus:ring-2 focus:ring-vercel-black resize-none"
                  rows={2}
                  disabled={isGenerating}
                />
              </div>

              {/* Model Selection */}
              <div className="space-y-sm">
                <label className="block text-body-medium text-vercel-black">
                  Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value as "svd" | "animatediff")}
                  className="w-full px-4 py-3 bg-gray-50 text-body text-vercel-black rounded-standard focus:outline-none focus:ring-2 focus:ring-vercel-black"
                  disabled={isGenerating}
                >
                  <option value="svd">Stable Video Diffusion (SVD)</option>
                  <option value="animatediff">AnimateDiff</option>
                </select>
              </div>

              {/* Parameters */}
              <div className="grid grid-cols-2 gap-lg">
                <div className="space-y-sm">
                  <div className="flex items-center justify-between">
                    <label className="block text-body-medium text-vercel-black">
                      Frames
                    </label>
                    <span className="text-mono-caption text-gray-600">{numFrames}</span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="64"
                    step="8"
                    value={numFrames}
                    onChange={(e) => setNumFrames(parseInt(e.target.value))}
                    className="w-full"
                    disabled={isGenerating}
                  />
                </div>

                <div className="space-y-sm">
                  <div className="flex items-center justify-between">
                    <label className="block text-body-medium text-vercel-black">
                      FPS
                    </label>
                    <span className="text-mono-caption text-gray-600">{fps}</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="30"
                    step="2"
                    value={fps}
                    onChange={(e) => setFps(parseInt(e.target.value))}
                    className="w-full"
                    disabled={isGenerating}
                  />
                </div>

                <div className="space-y-sm">
                  <div className="flex items-center justify-between">
                    <label className="block text-body-medium text-vercel-black">
                      Steps
                    </label>
                    <span className="text-mono-caption text-gray-600">{steps}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    step="5"
                    value={steps}
                    onChange={(e) => setSteps(parseInt(e.target.value))}
                    className="w-full"
                    disabled={isGenerating}
                  />
                </div>

                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">
                    Duration
                  </label>
                  <div className="text-mono-caption text-gray-600">
                    {(numFrames / fps).toFixed(1)}s
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!prompt.trim() || isGenerating}
                className="w-full px-6 py-3 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    Generate Video
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Info Panel */}
        <div>
          <div className="bg-vercel-white shadow-card rounded-comfortable p-xl space-y-lg">
            <div>
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Video Generation
              </h4>
              <p className="text-caption text-gray-600">
                AI-powered video generation with Stable Video Diffusion and AnimateDiff.
              </p>
            </div>

            <div className="space-y-sm">
              <h5 className="text-body-semibold text-vercel-black">Note:</h5>
              <p className="text-caption text-gray-600">
                Currently generating placeholder videos. Real video generation requires additional model weights and dependencies.
              </p>
            </div>

            {generatedVideo && (
              <div className="pt-lg border-t border-gray-100">
                <h5 className="text-body-semibold text-vercel-black mb-sm">
                  Generated Video
                </h5>
                <div className="space-y-xs text-caption text-gray-600">
                  <p>Frames: {generatedVideo.num_frames}</p>
                  <p>FPS: {generatedVideo.fps}</p>
                  <p>Duration: {generatedVideo.duration_seconds.toFixed(1)}s</p>
                  <p>Seed: {generatedVideo.seed}</p>
                </div>
                <button className="mt-md w-full px-4 py-2 bg-vercel-white text-vercel-black text-button rounded-standard shadow-border hover:shadow-elevation transition-all flex items-center justify-center gap-2">
                  <Download size={16} />
                  Download Video
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
