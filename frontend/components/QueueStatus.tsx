"use client";

import StatusBadge from "./StatusBadge";
import ProgressBar from "./ProgressBar";

interface QueueStatusProps {
  queueDepth: number;
  currentJob: {
    index: number;
    total: number;
    status: "waiting" | "processing" | "success" | "error";
  } | null;
}

export default function QueueStatus({ queueDepth, currentJob }: QueueStatusProps) {
  return (
    <div className="space-y-lg">
      <h3 className="text-heading-lg">Queue Status</h3>

      {/* Current Job */}
      {currentJob && (
        <div className="space-y-md">
          <div className="flex items-center justify-between">
            <span className="text-body-medium text-vercel-black">
              Current Job
            </span>
            <StatusBadge
              status={currentJob.status}
              text={currentJob.status.toUpperCase()}
            />
          </div>

          <ProgressBar current={currentJob.index} total={currentJob.total} />
        </div>
      )}

      {/* Queue Depth */}
      <div className="p-lg bg-gray-50 rounded-comfortable">
        <div className="flex items-center justify-between">
          <span className="text-body text-gray-600">Pending Jobs</span>
          <span className="text-heading-lg text-vercel-black">
            {queueDepth}
          </span>
        </div>
      </div>

      {/* Empty State */}
      {!currentJob && queueDepth === 0 && (
        <div className="text-center py-xl">
          <p className="text-body text-gray-600">
            No jobs in queue. Submit a generation to get started.
          </p>
        </div>
      )}
    </div>
  );
}
