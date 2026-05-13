"use client";

import { useState } from "react";
import {
  Sparkles,
  Image,
  Video,
  Calendar,
  Share2,
  MessageSquare,
  Settings,
  ChevronDown,
  ChevronRight
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  queueDepth?: number;
  totalGenerated?: number;
}

export default function Sidebar({ activeTab, onTabChange, queueDepth = 0, totalGenerated = 0 }: SidebarProps) {
  const [contentExpanded, setContentExpanded] = useState(true);
  const [socialExpanded, setSocialExpanded] = useState(true);

  const contentTabs = [
    { id: "generate-image", label: "Generate Image", icon: Image },
    { id: "generate-video", label: "Generate Video", icon: Video },
  ];

  const socialTabs = [
    { id: "posts", label: "Posts", icon: Share2 },
    { id: "schedule", label: "Schedule", icon: Calendar },
    { id: "ai-assistant", label: "AI Assistant", icon: MessageSquare },
  ];

  const renderTab = (tab: any) => {
    const Icon = tab.icon;
    return (
      <button
        key={tab.id}
        onClick={() => onTabChange(tab.id)}
        className={`w-full flex items-center gap-md px-lg py-md rounded-standard text-left transition-all ${
          activeTab === tab.id
            ? "bg-vercel-black text-vercel-white"
            : "text-gray-600 hover:bg-gray-50 hover:text-vercel-black"
        }`}
      >
        <Icon size={18} />
        <span className="text-body-medium">{tab.label}</span>
      </button>
    );
  };

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-vercel-white shadow-border border-r border-gray-100 z-40 overflow-y-auto">
      <nav className="p-lg space-y-lg">
        {/* Content Creation Section */}
        <div>
          <button
            onClick={() => setContentExpanded(!contentExpanded)}
            className="w-full flex items-center justify-between px-lg py-sm text-caption text-gray-600 hover:text-vercel-black transition-colors"
          >
            <span className="font-medium">CONTENT CREATION</span>
            {contentExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {contentExpanded && (
            <div className="mt-xs space-y-xs">
              {contentTabs.map(renderTab)}
            </div>
          )}
        </div>

        {/* Social Media Section */}
        <div>
          <button
            onClick={() => setSocialExpanded(!socialExpanded)}
            className="w-full flex items-center justify-between px-lg py-sm text-caption text-gray-600 hover:text-vercel-black transition-colors"
          >
            <span className="font-medium">SOCIAL MEDIA</span>
            {socialExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {socialExpanded && (
            <div className="mt-xs space-y-xs">
              {socialTabs.map(renderTab)}
            </div>
          )}
        </div>

        {/* Settings */}
        <div>
          <button
            onClick={() => onTabChange("settings")}
            className={`w-full flex items-center gap-md px-lg py-md rounded-standard text-left transition-all ${
              activeTab === "settings"
                ? "bg-vercel-black text-vercel-white"
                : "text-gray-600 hover:bg-gray-50 hover:text-vercel-black"
            }`}
          >
            <Settings size={18} />
            <span className="text-body-medium">Settings</span>
          </button>
        </div>
      </nav>

      {/* Quick Stats */}
      <div className="absolute bottom-0 left-0 right-0 p-lg border-t border-gray-100 bg-vercel-white">
        <div className="text-caption text-gray-600">
          <p className="mb-xs font-medium">QUICK STATS</p>
          <div className="space-y-xs text-mono-caption">
            <div className="flex justify-between">
              <span>Queue:</span>
              <span className="text-vercel-black">{queueDepth}</span>
            </div>
            <div className="flex justify-between">
              <span>Generated:</span>
              <span className="text-vercel-black">{totalGenerated}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
