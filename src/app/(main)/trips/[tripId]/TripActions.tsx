"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface TripActionsProps {
  tripId: string;
}

export default function TripActions({ tripId }: TripActionsProps) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/trips/${tripId}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/trips");
        router.refresh();
      }
    } catch {
      setDeleting(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowConfirm(!showConfirm)}
        className="w-10 h-10 rounded-full bg-white/20 backdrop-blur text-white 
                   flex items-center justify-center hover:bg-white/30 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
        </svg>
      </button>

      {showConfirm && (
        <div className="absolute right-0 top-12 bg-white rounded-xl shadow-lg border border-border p-2 min-w-[150px] z-20">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            {deleting ? "删除中..." : "删除旅行"}
          </button>
        </div>
      )}
    </div>
  );
}
