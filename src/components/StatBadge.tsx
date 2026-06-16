interface StatBadgeProps {
  icon: string;
  value: number;
  label: string;
}

export default function StatBadge({ icon, value, label }: StatBadgeProps) {
  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-xl border border-border/50">
      <span className="text-2xl mb-1">{icon}</span>
      <span className="font-serif text-2xl font-bold text-ink">{value}</span>
      <span className="text-xs text-ink-light mt-0.5">{label}</span>
    </div>
  );
}
