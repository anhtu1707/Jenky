"use client";

import { GeneratedImage } from "@/lib/types";
import ImageCard from "./ImageCard";
import { Download, Trash2 } from "lucide-react";

interface ResultGalleryProps {
  images: GeneratedImage[];
  onClearGallery?: () => void;
}

export default function ResultGallery({ images, onClearGallery }: ResultGalleryProps) {
  const handleDownloadAll = () => {
    images.forEach((image, index) => {
      setTimeout(() => {
        const link = document.createElement("a");
        link.href = `data:image/png;base64,${image.image}`;
        link.download = `jenky_${image.seed}_${Date.now()}_${index}.png`;
        link.click();
      }, index * 100); // Stagger downloads by 100ms
    });
  };

  if (images.length === 0) {
    return (
      <div className="text-center py-hero">
        <p className="text-body-large text-gray-600">
          No images generated yet. Start by submitting a prompt above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-heading-lg">
          Generated Images ({images.length})
        </h3>
        <div className="flex items-center gap-md">
          <button
            onClick={handleDownloadAll}
            className="px-4 py-2 bg-vercel-white text-vercel-black text-button rounded-standard shadow-border hover:shadow-elevation transition-shadow flex items-center gap-2"
          >
            <Download size={16} />
            Download All
          </button>
          {onClearGallery && (
            <button
              onClick={onClearGallery}
              className="px-4 py-2 bg-vercel-white text-gray-600 text-button rounded-standard shadow-border hover:shadow-elevation hover:text-vercel-black transition-all flex items-center gap-2"
            >
              <Trash2 size={16} />
              Clear Gallery
            </button>
          )}
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-xl">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}
      </div>
    </div>
  );
}
