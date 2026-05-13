"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, Lightbulb, Wand2, Loader2 } from "lucide-react";
import { chatWithAssistant, type AIMessage } from "@/lib/social-api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  tool_calls?: any[];
  suggestions?: string[];
}

export default function AIAssistantTab() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsProcessing(true);
    setError(null);

    try {
      const response: AIMessage = await chatWithAssistant(input);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.message,
        timestamp: Date.now(),
        tool_calls: response.tool_calls,
        suggestions: response.suggestions,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get response");
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  return (
    <div className="space-y-lg">
      {error && (
        <div className="bg-block-pink border-l-4 border-error-red p-lg rounded-comfortable">
          <p className="text-body text-vercel-black">{error}</p>
        </div>
      )}

      <div className="flex items-center gap-md">
        <MessageSquare size={32} className="text-vercel-black" />
        <h2 className="text-heading-lg">AI Assistant</h2>
      </div>

      {messages.length === 0 ? (
        <div className="bg-gray-50 rounded-comfortable p-xl text-center py-hero">
          <Sparkles size={64} className="mx-auto mb-lg text-gray-400" />
          <h3 className="text-heading-lg text-vercel-black mb-sm">
            Your AI-Powered Social Media Assistant
          </h3>
          <p className="text-body text-gray-600 max-w-2xl mx-auto mb-lg">
            Get help with content creation, scheduling, and social media strategy.
            Just describe what you need and the AI will assist you with the right tools.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg max-w-4xl mx-auto">
            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg text-left">
              <Lightbulb size={32} className="mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Content Ideas
              </h4>
              <p className="text-caption text-gray-600">
                Generate creative content ideas tailored to your audience and platform.
              </p>
            </div>

            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg text-left">
              <Wand2 size={32} className="mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Content Writing
              </h4>
              <p className="text-caption text-gray-600">
                AI-assisted writing for captions, posts, and engaging social media content.
              </p>
            </div>

            <div className="bg-vercel-white shadow-card rounded-comfortable p-lg text-left">
              <MessageSquare size={32} className="mb-md text-vercel-black" />
              <h4 className="text-body-semibold text-vercel-black mb-sm">
                Tool Calling
              </h4>
              <p className="text-caption text-gray-600">
                AI can call tools to generate images, schedule posts, and manage your content.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-vercel-white shadow-card rounded-comfortable p-xl">
          <div className="space-y-md mb-lg max-h-[500px] overflow-y-auto">
            {messages.map((message) => (
              <div key={message.id}>
                <div
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-2xl px-lg py-md rounded-comfortable ${
                      message.role === "user"
                        ? "bg-vercel-black text-vercel-white"
                        : "bg-gray-50 text-vercel-black"
                    }`}
                  >
                    <p className="text-body whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>

                {/* Tool calls indicator */}
                {message.tool_calls && message.tool_calls.length > 0 && (
                  <div className="flex justify-start mt-sm">
                    <div className="max-w-2xl px-md py-sm rounded-standard bg-block-lilac">
                      <p className="text-caption text-vercel-black">
                        Called tools: {message.tool_calls.map(tc => tc.tool).join(", ")}
                      </p>
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="flex justify-start mt-sm">
                    <div className="flex flex-wrap gap-xs">
                      {message.suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="px-md py-xs bg-vercel-white text-caption text-gray-600 rounded-standard shadow-border hover:shadow-elevation transition-shadow"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="max-w-2xl px-lg py-md rounded-comfortable bg-gray-50 flex items-center gap-md">
                  <Loader2 size={18} className="animate-spin text-gray-600" />
                  <p className="text-body text-gray-600">Thinking...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-vercel-white shadow-card rounded-comfortable p-lg">
        <div className="flex gap-md">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI to help with content creation, scheduling, or social media management..."
            className="flex-1 px-4 py-3 bg-gray-50 text-body text-vercel-black rounded-standard focus:outline-none focus:ring-2 focus:ring-vercel-black"
            disabled={isProcessing}
          />
          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="px-6 py-3 bg-vercel-black text-vercel-white text-button rounded-standard hover:bg-gray-900 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={18} />
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
