"use client";

import { useState, useEffect } from "react";
import { Save, RotateCcw, Server, Image, Video, Palette, Database, Key, Bell, Shield } from "lucide-react";

interface Settings {
  // Generation Settings
  defaultModel: "sd15" | "sdxl" | "flux";
  defaultSteps: number;
  defaultBatchCount: number;
  defaultWidth: number;
  defaultHeight: number;
  defaultGuidanceScale: number;
  defaultNegativePrompt: string;

  // Video Settings
  defaultVideoModel: "svd" | "animatediff";
  defaultVideoFrames: number;
  defaultVideoFPS: number;

  // History & Storage
  autoSaveHistory: boolean;
  maxHistoryItems: number;
  autoDeleteOldImages: boolean;
  maxStorageDays: number;

  // UI Preferences
  theme: "light" | "dark" | "auto";
  showAdvancedOptions: boolean;
  enableNotifications: boolean;
  autoOpenGallery: boolean;

  // API Settings
  backendUrl: string;
  apiTimeout: number;
  maxRetries: number;

  // Social Media
  defaultPlatform: "facebook" | "twitter" | "instagram" | "linkedin";
  autoSchedule: boolean;

  // AI Assistant
  aiModel: "gpt-4" | "claude-3-sonnet";
  aiTemperature: number;
}

const DEFAULT_SETTINGS: Settings = {
  // Generation Settings
  defaultModel: "sd15",
  defaultSteps: 25,
  defaultBatchCount: 1,
  defaultWidth: 512,
  defaultHeight: 512,
  defaultGuidanceScale: 7.5,
  defaultNegativePrompt: "",

  // Video Settings
  defaultVideoModel: "svd",
  defaultVideoFrames: 16,
  defaultVideoFPS: 8,

  // History & Storage
  autoSaveHistory: true,
  maxHistoryItems: 50,
  autoDeleteOldImages: false,
  maxStorageDays: 30,

  // UI Preferences
  theme: "light",
  showAdvancedOptions: false,
  enableNotifications: true,
  autoOpenGallery: true,

  // API Settings
  backendUrl: "http://localhost:8000",
  apiTimeout: 120000,
  maxRetries: 3,

  // Social Media
  defaultPlatform: "facebook",
  autoSchedule: false,

  // AI Assistant
  aiModel: "gpt-4",
  aiTemperature: 0.7,
};

export default function SettingsTab() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("generation");

  useEffect(() => {
    // Load settings from localStorage
    const saved = localStorage.getItem("jenky_settings");
    if (saved) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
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

  const sections = [
    { id: "generation", label: "Image Generation", icon: Image },
    { id: "video", label: "Video Generation", icon: Video },
    { id: "storage", label: "Storage & History", icon: Database },
    { id: "ui", label: "UI Preferences", icon: Palette },
    { id: "api", label: "API & Backend", icon: Server },
    { id: "social", label: "Social Media", icon: Bell },
    { id: "ai", label: "AI Assistant", icon: Shield },
  ];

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

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-xl">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-vercel-white shadow-card rounded-comfortable p-md space-y-xs sticky top-24">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full px-4 py-3 rounded-standard text-left flex items-center gap-3 transition-all ${
                    activeSection === section.id
                      ? "bg-vercel-black text-vercel-white"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-body">{section.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <div className="bg-vercel-white shadow-card rounded-comfortable p-xl space-y-xl">
            {/* Image Generation Settings */}
            {activeSection === "generation" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">Image Generation Settings</h3>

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
                  <p className="text-caption text-gray-600">
                    Choose the default AI model for image generation
                  </p>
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
                    <span>1 (Fast)</span>
                    <span>100 (High Quality)</span>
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

                {/* Default Dimensions */}
                <div className="grid grid-cols-2 gap-md">
                  <div className="space-y-sm">
                    <label className="block text-body-medium text-vercel-black">
                      Default Width
                    </label>
                    <select
                      value={settings.defaultWidth}
                      onChange={(e) =>
                        setSettings({ ...settings, defaultWidth: parseInt(e.target.value) })
                      }
                      className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
                    >
                      <option value="512">512px</option>
                      <option value="768">768px</option>
                      <option value="1024">1024px</option>
                    </select>
                  </div>
                  <div className="space-y-sm">
                    <label className="block text-body-medium text-vercel-black">
                      Default Height
                    </label>
                    <select
                      value={settings.defaultHeight}
                      onChange={(e) =>
                        setSettings({ ...settings, defaultHeight: parseInt(e.target.value) })
                      }
                      className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow"
                    >
                      <option value="512">512px</option>
                      <option value="768">768px</option>
                      <option value="1024">1024px</option>
                    </select>
                  </div>
                </div>

                {/* Guidance Scale */}
                <div className="space-y-sm">
                  <div className="flex items-center justify-between">
                    <label className="block text-body-medium text-vercel-black">
                      Default Guidance Scale
                    </label>
                    <span className="text-mono-caption text-gray-600">
                      {settings.defaultGuidanceScale.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    step="0.5"
                    value={settings.defaultGuidanceScale}
                    onChange={(e) =>
                      setSettings({ ...settings, defaultGuidanceScale: parseFloat(e.target.value) })
                    }
                    className="w-full"
                  />
                  <div className="flex justify-between text-caption text-gray-600">
                    <span>1.0 (Creative)</span>
                    <span>20.0 (Strict)</span>
                  </div>
                </div>

                {/* Default Negative Prompt */}
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">
                    Default Negative Prompt
                  </label>
                  <textarea
                    value={settings.defaultNegativePrompt}
                    onChange={(e) =>
                      setSettings({ ...settings, defaultNegativePrompt: e.target.value })
                    }
                    placeholder="ugly, blurry, low quality..."
                    rows={3}
                    className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow resize-none"
                  />
                  <p className="text-caption text-gray-600">
                    Things to avoid in generated images
                  </p>
                </div>
              </div>
            )}

            {/* Video Generation Settings */}
            {activeSection === "video" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">Video Generation Settings</h3>
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">Default Video Model</label>
                  <select value={settings.defaultVideoModel} onChange={(e) => setSettings({ ...settings, defaultVideoModel: e.target.value as any })} className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow">
                    <option value="svd">Stable Video Diffusion (SVD)</option>
                    <option value="animatediff">AnimateDiff</option>
                  </select>
                </div>
              </div>
            )}

            {/* Storage Settings */}
            {activeSection === "storage" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">Storage & History Settings</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-body-medium text-vercel-black mb-xs">Auto-Save History</label>
                    <p className="text-caption text-gray-600">Automatically save generation history</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={settings.autoSaveHistory} onChange={(e) => setSettings({ ...settings, autoSaveHistory: e.target.checked })} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-vercel-black rounded-pill peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-pill after:h-5 after:w-5 after:transition-all peer-checked:bg-vercel-black"></div>
                  </label>
                </div>
              </div>
            )}

            {/* UI Settings */}
            {activeSection === "ui" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">UI Preferences</h3>
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">Theme</label>
                  <select value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value as any })} className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow">
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="auto">Auto (System)</option>
                  </select>
                </div>
              </div>
            )}

            {/* API Settings */}
            {activeSection === "api" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">API & Backend Settings</h3>
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">Backend URL</label>
                  <input type="text" value={settings.backendUrl} onChange={(e) => setSettings({ ...settings, backendUrl: e.target.value })} placeholder="http://localhost:8000" className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow font-mono" />
                </div>
              </div>
            )}

            {/* Social Settings */}
            {activeSection === "social" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">Social Media Settings</h3>
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">Default Platform</label>
                  <select value={settings.defaultPlatform} onChange={(e) => setSettings({ ...settings, defaultPlatform: e.target.value as any })} className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow">
                    <option value="facebook">Facebook</option>
                    <option value="twitter">Twitter</option>
                    <option value="instagram">Instagram</option>
                    <option value="linkedin">LinkedIn</option>
                  </select>
                </div>
              </div>
            )}

            {/* AI Settings */}
            {activeSection === "ai" && (
              <div className="space-y-xl">
                <h3 className="text-heading-md">AI Assistant Settings</h3>
                <div className="space-y-sm">
                  <label className="block text-body-medium text-vercel-black">AI Model</label>
                  <select value={settings.aiModel} onChange={(e) => setSettings({ ...settings, aiModel: e.target.value as any })} className="w-full px-3 py-2.5 bg-vercel-white text-body text-vercel-black rounded-standard shadow-border focus:shadow-focus transition-shadow">
                    <option value="gpt-4">GPT-4 (OpenAI)</option>
                    <option value="claude-3-sonnet">Claude 3 Sonnet (Anthropic)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-comfortable p-lg">
        <p className="text-caption text-gray-600">Settings are saved locally in your browser.</p>
      </div>
    </div>
  );
}
