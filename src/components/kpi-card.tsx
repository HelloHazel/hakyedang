type KpiCardProps = {
  label: string;
  value: string;
  tone?: "default" | "accent";
};

export function KpiCard({ label, value, tone = "default" }: KpiCardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        tone === "accent"
          ? "border-emerald-200 bg-emerald-50/80"
          : "border-slate-200 bg-white/90"
      }`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
    </div>
  );
}
