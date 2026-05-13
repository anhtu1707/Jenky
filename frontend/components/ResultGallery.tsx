"use client";

import { GeneratedImage } from "@/lib/types";
import ImageCard from "./ImageCard";

interface ResultGalleryProps {
  images: GeneratedImage[];
}

export default function ResultGallery({ images }: ResultGalleryProps) {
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
