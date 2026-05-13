"use client";

import { useState, useEffect } from "react";
import { Save, RotateCcw } from "lucide-react";

interface Settings {
  defaultModel: "sd15" | "sdxl" | "flux";
  defaultSteps: number;
  defaultBatchCount: number;
  autoSaveHistory: boolean;
  maxHistoryItems: number;
}

const DEFAULT_SETTINGS: Settings = {
  defaultModel: "sd15",
  defaultSteps: 25,
  defaultBatchCount: 1,
  autoSaveHistory: true,
  maxHistoryItems: 50,
};

export default function SettingsTab() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const saved = localStorage.getItem("jenky_settings");
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load settings:", e);
      }
    }
  }, []);

  const saveSettings = () => {
    localStorage.setItem("jenky_settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const resetSettings = () => {
    if (confirm("Reset all settings to default?")) {
      setSettings(DEFAULT_SETTINGS);
      localStorage.setItem("jenky_settings", JSON.stringify(DEFAULT_SETTINGS));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="space-y-lg">
      <div className="flex items-center justify-between">
        <h2 className="text-heading-lg">Settings</h2>
        <div className="flex items-center gap-md">
          <button
            onClick={resetSettings}
            className="px-4 py-2 bg-vercel-white text-gray-600 text-button rounded-standard shadow-border hover:shadow-elevation hover:text-vercel-black transition-all flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            onClick={saveSettings}
            className="px-4 py-2 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2"
          >
            <Save size={16} />
            {saved ? "Saved!" : "Save"}
          </button>
        </div>
      </div>

      <div className="bg-vercel-white shadow-card rounded-comfortable p-xl space-y-xl">
        {/* Default Model */}
        <div className="space-y-sm">
          <label className="block text-body-medium text-vercel-black">
            Default Model
          </label>
          <select
            value={settings.defaultModel}
            onChange={(e) =>
              setSettings({ ...settings, defaultModel: e.target.value as any })
            }
            className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
          >
            <option value="sd15">SD 1.5 (Fast, 512x512)</option>
            <option value="sdxl">SDXL (High Quality, 1024x1024)</option>
            <option value="flux">FLUX (Best Quality, 1024x1024)</option>
          </select>
        </div>

        {/* Default Steps */}
        <div className="space-y-sm">
          <div className="flex items-center justify-between">
            <label className="block text-body-medium text-vercel-black">
              Default Inference Steps
            </label>
            <span className="text-mono-caption text-gray-600">
              {settings.defaultSteps}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={settings.defaultSteps}
            onChange={(e) =>
              setSettings({ ...settings, defaultSteps: parseInt(e.target.value) })
            }
            className="w-full"
          />
          <div className="flex justify-between text-caption text-gray-600">
            <span>1</span>
            <span>100</span>
          </div>
        </div>

        {/* Default Batch Count */}
        <div className="space-y-sm">
          <div className="flex items-center justify-between">
            <label className="block text-body-medium text-vercel-black">
              Default Batch Count
            </label>
            <span className="text-mono-caption text-gray-600">
              {settings.defaultBatchCount}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="20"
            value={settings.defaultBatchCount}
            onChange={(e) =>
              setSettings({
                ...settings,
                defaultBatchCount: parseInt(e.target.value),
              })
            }
            className="w-full"
          />
          <div className="flex justify-between text-caption text-gray-600">
            <span>1</span>
            <span>20</span>
          </div>
        </div>

        {/* Auto Save History */}
        <div className="flex items-center justify-between">
          <div>
            <label className="block text-body-medium text-vercel-black mb-xs">
              Auto-Save History
            </label>
            <p className="text-caption text-gray-600">
              Automatically save generation history to localStorage
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSaveHistory}
              onChange={(e) =>
                setSettings({ ...settings, autoSaveHistory: e.target.checked })
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-vercel-black rounded-pill peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-pill after:h-5 after:w-5 after:transition-all peer-checked:bg-vercel-black"></div>
          </label>
        </div>

        {/* Max History Items */}
        <div className="space-y-sm">
          <div className="flex items-center justify-between">
            <label className="block text-body-medium text-vercel-black">
              Max History Items
            </label>
            <span className="text-mono-caption text-gray-600">
              {settings.maxHistoryItems}
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="10"
            value={settings.maxHistoryItems}
            onChange={(e) =>
              setSettings({
                ...settings,
                maxHistoryItems: parseInt(e.target.value),
              })
            }
            className="w-full"
          />
          <div className="flex justify-between text-caption text-gray-600">
            <span>10</span>
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-gray-50 rounded-comfortable p-lg">
        <p className="text-caption text-gray-600">
          Settings are saved locally in your browser. Clearing browser data will reset
          all settings.
        </p>
      </div>
    </div>
  );
}
