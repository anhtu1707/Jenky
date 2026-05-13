"use client";

import { useState } from "react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const tabs = [
    { id: "generate", label: "Generate", icon: "🎨" },
    { id: "gallery", label: "Gallery", icon: "🖼️" },
    { id: "history", label: "History", icon: "📜" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-vercel-white shadow-border border-r border-gray-100 z-40">
      <nav className="p-lg space-y-xs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full flex items-center gap-md px-lg py-md rounded-standard text-left transition-all ${
              activeTab === tab.id
                ? "bg-vercel-black text-vercel-white"
                : "text-gray-600 hover:bg-gray-50 hover:text-vercel-black"
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-body-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Queue Status in Sidebar */}
      <div className="absolute bottom-0 left-0 right-0 p-lg border-t border-gray-100">
        <div className="text-caption text-gray-600">
          <p className="mb-xs">Quick Stats</p>
          <div className="space-y-xs text-mono-caption">
            <div className="flex justify-between">
              <span>Queue:</span>
              <span className="text-vercel-black">0</span>
            </div>
            <div className="flex justify-between">
              <span>Generated:</span>
              <span className="text-vercel-black">0</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
