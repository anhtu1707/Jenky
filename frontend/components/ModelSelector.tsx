"use client";

import { ModelType, ModelInfo } from "@/lib/types";

interface ModelSelectorProps {
  value: ModelType;
  onChange: (model: ModelType) => void;
}

const MODELS: ModelInfo[] = [
  {
    id: "sd15",
    name: "Stable Diffusion 1.5",
    description: "Fast, lightweight (4-6GB VRAM)",
    vram: "4-6GB",
    defaultSize: 512,
    defaultSteps: 25,
  },
  {
    id: "sdxl",
    name: "Stable Diffusion XL",
    description: "High quality (8GB VRAM)",
    vram: "8GB",
    defaultSize: 1024,
    defaultSteps: 25,
  },
  {
    id: "flux",
    name: "FLUX.1-schnell",
    description: "State-of-the-art (12GB+ VRAM)",
    vram: "12GB+",
    defaultSize: 1024,
    defaultSteps: 4,
  },
];

export default function ModelSelector({ value, onChange }: ModelSelectorProps) {
  return (
    <div className="space-y-sm">
      <label className="block text-body-medium text-vercel-black">
        Model
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ModelType)}
        className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
      >
        {MODELS.map((model) => (
          <option key={model.id} value={model.id}>
            {model.name} - {model.description}
          </option>
        ))}
      </select>

      {/* Model info */}
      <div className="text-caption text-gray-600">
        {MODELS.find((m) => m.id === value)?.vram} VRAM required
      </div>
    </div>
  );
}

export { MODELS };
