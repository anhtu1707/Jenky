"use client";

import { useState, useEffect } from "react";
import { Clock, Trash2 } from "lucide-react";

interface HistoryItem {
  id: string;
  prompt: string;
  model: string;
  count: number;
  timestamp: number;
}

export default function HistoryTab() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    // Load history from localStorage
    const saved = localStorage.getItem("jenky_generation_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history:", e);
      }
    }
  }, []);

  const clearHistory = () => {
    if (confirm("Clear all generation history?")) {
      localStorage.removeItem("jenky_generation_history");
      setHistory([]);
    }
  };

  const deleteItem = (id: string) => {
    const newHistory = history.filter((item) => item.id !== id);
    setHistory(newHistory);
    localStorage.setItem("jenky_generation_history", JSON.stringify(newHistory));
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-hero">
        <Clock size={48} className="mx-auto mb-lg text-gray-400" />
        <h3 className="text-heading-lg text-vercel-black mb-sm">No History Yet</h3>
        <p className="text-body text-gray-600">
          Your generation history will appear here after you create images.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-lg">
      <div className="flex items-center justify-between">
        <h2 className="text-heading-lg">Generation History</h2>
        <button
          onClick={clearHistory}
          className="px-4 py-2 bg-vercel-white text-gray-600 text-button rounded-standard shadow-border hover:shadow-elevation hover:text-vercel-black transition-all flex items-center gap-2"
        >
          <Trash2 size={16} />
          Clear History
        </button>
      </div>

      <div className="space-y-md">
        {history.map((item) => (
          <div
            key={item.id}
            className="bg-vercel-white shadow-card rounded-comfortable p-lg flex items-start justify-between"
          >
            <div className="flex-1">
              <p className="text-body text-vercel-black mb-sm">{item.prompt}</p>
              <div className="flex items-center gap-lg text-caption text-gray-600">
                <span className="flex items-center gap-xs">
                  <Clock size={14} />
                  {formatDate(item.timestamp)}
                </span>
                <span>Model: {item.model.toUpperCase()}</span>
                <span>Count: {item.count}</span>
              </div>
            </div>
            <button
              onClick={() => deleteItem(item.id)}
              className="text-gray-400 hover:text-error-red transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
