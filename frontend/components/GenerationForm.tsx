"use client";

import { useState } from "react";
import { GenerationRequest } from "@/lib/types";
import ModelSelector, { MODELS } from "./ModelSelector";

interface GenerationFormProps {
  onSubmit: (request: GenerationRequest) => void;
  isGenerating: boolean;
}

export default function GenerationForm({ onSubmit, isGenerating }: GenerationFormProps) {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [model, setModel] = useState<"sd15" | "sdxl" | "flux">("sd15");
  const [count, setCount] = useState(1);
  const [steps, setSteps] = useState(25);
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [seed, setSeed] = useState(-1);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Update defaults when model changes
  const handleModelChange = (newModel: typeof model) => {
    setModel(newModel);
    const modelInfo = MODELS.find((m) => m.id === newModel);
    if (modelInfo) {
      setWidth(modelInfo.defaultSize);
      setHeight(modelInfo.defaultSize);
      setSteps(modelInfo.defaultSteps);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    onSubmit({
      prompt: prompt.trim(),
      negative_prompt: negativePrompt.trim(),
      count,
      steps,
      width,
      height,
      seed,
      model,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-lg">
      {/* Prompt */}
      <div className="space-y-sm">
        <label className="block text-body-medium text-vercel-black">
          Prompt *
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="a beautiful sunset over mountains, oil painting"
          className="w-full min-h-[120px] px-3 py-3 bg-vercel-white text-body text-vercel-black rounded-comfortable shadow-border focus:shadow-focus transition-shadow resize-none"
          disabled={isGenerating}
          required
        />
      </div>

      {/* Negative Prompt */}
      <div className="space-y-sm">
        <label className="block text-body-medium text-vercel-black">
          Negative Prompt
        </label>
        <input
          type="text"
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          placeholder="blurry, low quality, distorted"
          className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
          disabled={isGenerating}
        />
      </div>

      {/* Model Selector */}
      <ModelSelector value={model} onChange={handleModelChange} />

      {/* Batch Count */}
      <div className="space-y-sm">
        <div className="flex items-center justify-between">
          <label className="block text-body-medium text-vercel-black">
            Batch Count
          </label>
          <span className="text-mono-caption text-gray-600">{count}</span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value))}
          className="w-full"
          disabled={isGenerating}
        />
        <div className="flex justify-between text-caption text-gray-600">
          <span>1</span>
          <span>20</span>
        </div>
      </div>

      {/* Advanced Settings Toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-body-medium text-link-blue hover:underline"
      >
        {showAdvanced ? "Hide" : "Show"} Advanced Settings
      </button>

      {/* Advanced Settings */}
      {showAdvanced && (
        <div className="space-y-lg pt-lg border-t border-gray-100">
          {/* Steps */}
          <div className="space-y-sm">
            <div className="flex items-center justify-between">
              <label className="block text-body-medium text-vercel-black">
                Inference Steps
              </label>
              <span className="text-mono-caption text-gray-600">{steps}</span>
            </div>
            <input
              type="range"
              min="1"
              max="150"
              value={steps}
              onChange={(e) => setSteps(parseInt(e.target.value))}
              className="w-full"
              disabled={isGenerating}
            />
            <div className="flex justify-between text-caption text-gray-600">
              <span>1 (fast)</span>
              <span>150 (quality)</span>
            </div>
          </div>

          {/* Dimensions */}
          <div className="grid grid-cols-2 gap-md">
            <div className="space-y-sm">
              <label className="block text-body-medium text-vercel-black">
                Width
              </label>
              <select
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
                disabled={isGenerating}
              >
                <option value="256">256</option>
                <option value="512">512</option>
                <option value="768">768</option>
                <option value="1024">1024</option>
              </select>
            </div>

            <div className="space-y-sm">
              <label className="block text-body-medium text-vercel-black">
                Height
              </label>
              <select
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
                disabled={isGenerating}
              >
                <option value="256">256</option>
                <option value="512">512</option>
                <option value="768">768</option>
                <option value="1024">1024</option>
              </select>
            </div>
          </div>

          {/* Seed */}
          <div className="space-y-sm">
            <label className="block text-body-medium text-vercel-black">
              Seed (-1 = random)
            </label>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(parseInt(e.target.value))}
              className="w-full px-3 py-2.5 bg-vercel-white text-mono-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
              disabled={isGenerating}
            />
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isGenerating || !prompt.trim()}
        className="w-full px-4 py-3 bg-vercel-black text-vercel-white text-button font-medium rounded-standard hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {isGenerating ? "Generating..." : "Generate"}
      </button>
    </form>
  );
}
