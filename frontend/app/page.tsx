"use client";

import { useState, useEffect, useCallback } from "react";
import GenerationForm from "@/components/GenerationForm";
import QueueStatus from "@/components/QueueStatus";
import ResultGallery from "@/components/ResultGallery";
import Sidebar from "@/components/Sidebar";
import HistoryTab from "@/components/HistoryTab";
import SettingsTab from "@/components/SettingsTab";
import GenerateVideoTab from "@/components/GenerateVideoTab";
import PostsTab from "@/components/PostsTab";
import ScheduleTab from "@/components/ScheduleTab";
import AIAssistantTab from "@/components/AIAssistantTab";
import { GenerationRequest, GeneratedImage, WebSocketEvent } from "@/lib/types";
import { submitBatch, getQueueStatus } from "@/lib/api";
import { GenerationWebSocket } from "@/lib/websocket";
import { AlertTriangle, X } from "lucide-react";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("generate-image");
  const [isGenerating, setIsGenerating] = useState(false);
  const [queueDepth, setQueueDepth] = useState(0);
  const [currentJob, setCurrentJob] = useState<{
    index: number;
    total: number;
    status: "waiting" | "processing" | "success" | "error";
  } | null>(null);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [ws, setWs] = useState<GenerationWebSocket | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Poll queue status
  useEffect(() => {
    const pollQueue = async () => {
      try {
        const status = await getQueueStatus();
        setQueueDepth(status.pending_jobs);
      } catch (err) {
        console.error("Failed to fetch queue status:", err);
      }
    };

    // Poll every 2 seconds when not generating
    const interval = setInterval(pollQueue, 2000);
    pollQueue(); // Initial fetch

    return () => clearInterval(interval);
  }, []);

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      ws?.disconnect();
    };
  }, [ws]);

  const handleSubmit = useCallback(async (request: GenerationRequest) => {
    setError(null);
    setIsGenerating(true);
    setCurrentJob({ index: 0, total: request.count, status: "waiting" });

    try {
      // Submit batch to backend
      const response = await submitBatch(request);
      console.log("Batch submitted:", response.batch_id);

      // Connect WebSocket for real-time updates
      const websocket = new GenerationWebSocket(response.batch_id, {
        onConnect: () => {
          console.log("WebSocket connected");
        },

        onProcessing: (event: WebSocketEvent) => {
          console.log(`Processing ${event.index}/${event.total}`);
          setCurrentJob({
            index: event.index,
            total: event.total,
            status: "processing",
          });
          setQueueDepth(event.queue_position);
        },

        onDone: (event: WebSocketEvent) => {
          console.log(`Done ${event.index}/${event.total}`);

          // Add image to gallery
          if (event.image && event.seed !== undefined) {
            const newImage: GeneratedImage = {
              id: event.job_id,
              image: event.image,
              prompt: request.prompt,
              seed: event.seed,
              model: request.model,
              index: event.index,
              timestamp: Date.now(),
            };

            setImages((prev) => [newImage, ...prev]); // Prepend new image
          }

          setCurrentJob({
            index: event.index,
            total: event.total,
            status: "success",
          });

          // If last job, cleanup
          if (event.is_last) {
            console.log("Batch complete!");
            setTimeout(() => {
              setIsGenerating(false);
              setCurrentJob(null);
              websocket.disconnect();
            }, 1000);
          }
        },

        onError: (event: WebSocketEvent) => {
          console.error(`Error ${event.index}/${event.total}:`, event.error);
          setError(event.error || "Generation failed");
          setCurrentJob({
            index: event.index,
            total: event.total,
            status: "error",
          });

          // If last job, cleanup
          if (event.is_last) {
            setTimeout(() => {
              setIsGenerating(false);
              setCurrentJob(null);
              websocket.disconnect();
            }, 2000);
          }
        },

        onDisconnect: () => {
          console.log("WebSocket disconnected");
        },
      });

      websocket.connect();
      setWs(websocket);
    } catch (err) {
      console.error("Failed to submit batch:", err);
      setError(err instanceof Error ? err.message : "Failed to submit batch");
      setIsGenerating(false);
      setCurrentJob(null);
    }
  }, []);

  const handleClearGallery = useCallback(() => {
    if (confirm("Clear all generated images?")) {
      setImages([]);
    }
  }, []);

  return (
    <main className="min-h-screen bg-vercel-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-vercel-white shadow-border h-16 flex items-center px-xl">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <h1 className="text-heading-lg font-semibold">Jenky</h1>
          <div className="flex items-center gap-md">
            <span className="text-body text-gray-600">Local AI Generation</span>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        queueDepth={queueDepth}
        totalGenerated={images.length}
      />

      {/* Main Content with Sidebar Offset */}
      <div className="ml-64">
        {/* Error Banner */}
        {error && (
          <section className="max-w-7xl mx-auto px-xl pt-lg">
            <div className="bg-block-pink border-l-4 border-error-red p-lg rounded-comfortable">
              <div className="flex items-start gap-md">
                <AlertTriangle size={24} className="text-error-red flex-shrink-0" />
                <div>
                  <h3 className="text-body-semibold text-vercel-black mb-sm">
                    Generation Error
                  </h3>
                  <p className="text-body text-gray-600">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-gray-600 hover:text-vercel-black"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab Content */}
        {activeTab === "generate-image" && (
          <>
            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-xl py-hero">
              <div className="text-center">
                <h2 className="text-display-hero text-vercel-black mb-lg">
                  Generate Images with AI
                </h2>
                <p className="text-body-large text-gray-600 max-w-2xl mx-auto">
                  Self-hosted image generation with Stable Diffusion, SDXL, and FLUX.
                  Batch processing with real-time progress tracking.
                </p>
              </div>
            </section>

            {/* Main Content */}
            <section className="max-w-7xl mx-auto px-xl pb-section">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-xl">
                {/* Generation Form */}
                <div className="lg:col-span-2">
                  <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
                    <h3 className="text-heading-lg mb-lg">Generate</h3>
                    <GenerationForm
                      onSubmit={handleSubmit}
                      isGenerating={isGenerating}
                    />
                  </div>
                </div>

                {/* Queue Status */}
                <div>
                  <div className="bg-vercel-white shadow-card rounded-comfortable p-xl sticky top-24">
                    <QueueStatus queueDepth={queueDepth} currentJob={currentJob} />
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "generate-video" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <GenerateVideoTab />
            </div>
          </section>
        )}

        {activeTab === "posts" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <PostsTab />
            </div>
          </section>
        )}

        {activeTab === "schedule" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <ScheduleTab />
            </div>
          </section>
        )}

        {activeTab === "ai-assistant" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <AIAssistantTab />
            </div>
          </section>
        )}

        {activeTab === "gallery" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <ResultGallery images={images} onClearGallery={handleClearGallery} />
            </div>
          </section>
        )}

        {activeTab === "history" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <HistoryTab />
            </div>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="max-w-7xl mx-auto px-xl py-section">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
              <SettingsTab />
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="border-t border-gray-100 py-xl">
        </footer>
      </div>
    </main>
  );
}
