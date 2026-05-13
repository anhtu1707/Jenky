"""Status badge component with pastel colors."""

interface StatusBadgeProps {
  status: "waiting" | "processing" | "success" | "error";
  text: string;
}

export default function StatusBadge({ status, text }: StatusBadgeProps) {
  const colors = {
    waiting: "bg-block-lime text-vercel-black",
    processing: "bg-block-lilac text-vercel-black",
    success: "bg-block-mint text-vercel-black",
    error: "bg-block-pink text-vercel-black",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-pill text-caption font-medium ${colors[status]}`}
    >
      {text}
    </span>
  );
}
