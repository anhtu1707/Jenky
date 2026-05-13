"use client";

import { useState, useEffect } from "react";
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
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load prompt history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("jenky_prompt_history");
    if (saved) {
      try {
        setPromptHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load prompt history:", e);
      }
    }
  }, []);

  // Save prompt to history
  const saveToHistory = (promptText: string) => {
    if (!promptText.trim()) return;

    const newHistory = [
      promptText,
      ...promptHistory.filter((p) => p !== promptText),
    ].slice(0, 10); // Keep last 10 prompts

    setPromptHistory(newHistory);
    localStorage.setItem("jenky_prompt_history", JSON.stringify(newHistory));
  };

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

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    // Save to history
    saveToHistory(prompt.trim());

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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Enter or Cmd+Enter to submit
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prompt, negativePrompt, count, steps, width, height, seed, model, isGenerating]);

  return (
    <form onSubmit={handleSubmit} className="space-y-lg">
      {/* Prompt */}
      <div className="space-y-sm">
        <div className="flex items-center justify-between">
          <label className="block text-body-medium text-vercel-black">
            Prompt *
          </label>
          {promptHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="text-caption text-link-blue hover:underline"
            >
              {showHistory ? "Hide" : "Show"} History
            </button>
          )}
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="a beautiful sunset over mountains, oil painting"
          className="w-full min-h-[120px] px-3 py-3 bg-vercel-white text-body text-vercel-black rounded-comfortable shadow-border focus:shadow-focus transition-shadow resize-none"
          disabled={isGenerating}
          required
        />
        {showHistory && promptHistory.length > 0 && (
          <div className="bg-gray-50 rounded-standard p-sm space-y-xs max-h-[200px] overflow-y-auto">
            <p className="text-caption text-gray-600 mb-xs">Recent prompts:</p>
            {promptHistory.map((historyPrompt, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setPrompt(historyPrompt);
                  setShowHistory(false);
                }}
                className="w-full text-left px-2 py-1.5 text-body text-vercel-black hover:bg-vercel-white rounded-subtle transition-colors"
              >
                {historyPrompt.length > 80
                  ? historyPrompt.substring(0, 80) + "..."
                  : historyPrompt}
              </button>
            ))}
          </div>
        )}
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
      <div className="space-y-xs">
        <button
          type="submit"
          disabled={isGenerating || !prompt.trim()}
          className="w-full px-4 py-3 bg-vercel-black text-vercel-white text-button font-medium rounded-standard hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isGenerating ? "Generating..." : "Generate"}
        </button>
        <p className="text-caption text-gray-600 text-center">
          Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-mono-caption">Ctrl+Enter</kbd> to submit
        </p>
      </div>
    </form>
  );
}
