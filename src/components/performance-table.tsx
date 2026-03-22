import type { BreakdownRow } from "@/types/marketing";
import { formatCurrency, formatPercent, formatRatio } from "@/lib/format";

type PerformanceTableProps = {
  title: string;
  rows: BreakdownRow[];
};

export function PerformanceTable({ title, rows }: PerformanceTableProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="mt-1 text-sm text-slate-500">업로드한 CSV를 기준으로 계산한 확정 KPI 집계입니다.</p>
        </div>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>
              <th className="pb-3 pr-4 font-medium">이름</th>
              <th className="pb-3 pr-4 font-medium">광고비</th>
              <th className="pb-3 pr-4 font-medium">매출</th>
              <th className="pb-3 pr-4 font-medium">ROAS</th>
              <th className="pb-3 pr-4 font-medium">CTR</th>
              <th className="pb-3 pr-4 font-medium">CPA</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 last:border-b-0">
                <td className="py-4 pr-4">
                  <div className="font-medium text-slate-900">{row.label}</div>
                  {row.secondaryLabel ? (
                    <div className="text-xs text-slate-500">{row.secondaryLabel}</div>
                  ) : null}
                </td>
                <td className="py-4 pr-4 text-slate-700">{formatCurrency(row.spend)}</td>
                <td className="py-4 pr-4 text-slate-700">{formatCurrency(row.revenue)}</td>
                <td className="py-4 pr-4 text-slate-700">{formatRatio(row.roas)}</td>
                <td className="py-4 pr-4 text-slate-700">{formatPercent(row.ctr)}</td>
                <td className="py-4 pr-4 text-slate-700">{formatCurrency(row.cpa)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
