"""Animated progress bar component."""

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
}

export default function ProgressBar({ current, total, className = "" }: ProgressBarProps) {
  const percentage = Math.round((current / total) * 100);

  return (
    <div className={`w-full ${className}`}>
      {/* Progress text */}
      <div className="flex items-center justify-between mb-sm">
        <span className="text-mono-caption text-gray-600">
          {current} / {total}
        </span>
        <span className="text-mono-caption text-gray-600">
          {percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-100 rounded-pill overflow-hidden">
        <div
          className="h-full bg-block-lilac transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
