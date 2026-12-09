"use client";

import { formatDate, formatDateRange } from "@/lib/utils";

interface TripJournal {
  title: string;
  city: string;
  country?: string | null;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  moments: ReadonlyArray<{
    title: string;
    location?: string | null;
    content?: string | null;
    happenedAt: string;
  }>;
}

function oneLine(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export default function TripJournalDownload({ trip }: { trip: TripJournal }) {
  function downloadJournal() {
    const parts = [
      oneLine(trip.title),
      [oneLine(trip.city), oneLine(trip.country ?? "")].filter(Boolean).join(" · "),
      formatDateRange(trip.startDate, trip.endDate),
      trip.description?.trim(),
      ...trip.moments.map((moment) =>
        [
          oneLine(moment.title),
          [formatDate(moment.happenedAt, "full"), oneLine(moment.location ?? "")].filter(Boolean).join(" · "),
          moment.content?.trim(),
        ].filter(Boolean).join("\n")
      ),
    ];
    const journal = parts.filter(Boolean).join("\n\n");
    const url = URL.createObjectURL(new Blob([journal, "\n"], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    const filename = oneLine(trip.title).replace(/[\\/:*?"<>|]/g, "_").slice(0, 60);
    link.href = url;
    link.download = filename + "-手记.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <button type="button" onClick={downloadJournal} className="btn-secondary text-sm">下载旅行手记（TXT）</button>;
}
