"use client";

import { GeneratedImage } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { Download } from "lucide-react";

interface ImageCardProps {
  image: GeneratedImage;
}

export default function ImageCard({ image }: ImageCardProps) {
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${image.image}`;
    link.download = `jenky_${image.seed}_${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="bg-vercel-white shadow-card rounded-large overflow-hidden group">
      {/* Image */}
      <div className="relative aspect-square bg-gray-50">
        <img
          src={`data:image/png;base64,${image.image}`}
          alt={image.prompt}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-vercel-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
          <button
            onClick={handleDownload}
            className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 bg-vercel-white text-vercel-black rounded-standard text-button font-medium flex items-center gap-2"
          >
            <Download size={16} />
            Download
          </button>
        </div>
      </div>

      {/* Metadata */}
      <div className="p-lg space-y-sm">
        <p className="text-body text-vercel-black line-clamp-2">
          {image.prompt}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-mono-caption text-gray-600">
            Seed: {image.seed}
          </span>
          <StatusBadge status="success" text={image.model.toUpperCase()} />
        </div>
      </div>
    </div>
  );
}
