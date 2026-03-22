"use client";

import { useState, useTransition } from "react";

import { formatConfidence, formatCurrency, formatInteger, formatPercent, formatRatio } from "@/lib/format";
import { analyzeResponseSchema, type AnalyzeResponse } from "@/types/marketing";
import { KpiCard } from "@/components/kpi-card";
import { InsightList } from "@/components/insight-list";
import { PerformanceTable } from "@/components/performance-table";

type DashboardClientProps = {
  initialCsv: string;
};

export function DashboardClient({ initialCsv }: DashboardClientProps) {
  const [csv, setCsv] = useState(initialCsv);
  const [fileName, setFileName] = useState("내장 목업 샘플");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function submitAnalysis(nextCsv: string) {
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          csv: nextCsv,
        }),
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Analysis failed.";

        throw new Error(message);
      }

      const parsedPayload = analyzeResponseSchema.safeParse(payload);

      if (!parsedPayload.success) {
        throw new Error("분석 응답 형식이 올바르지 않습니다. 서버 설정을 확인해 주세요.");
      }

      setResult(parsedPayload.data);
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Unexpected error while analyzing CSV.";
      setResult(null);
      setError(message);
    }
  }

  function handleAnalyze() {
    startTransition(() => {
      void submitAnalysis(csv);
    });
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const content = await file.text();
    setCsv(content);
    setFileName(file.name);
    setError(null);
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:px-10">
      <section className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-sm">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Performance Marketing Automation Demo
            </span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              메타 광고 CSV를 업로드하면 성과 해석과 실행 액션까지 정리해 Notion에 저장합니다.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              D2C 식품 이커머스 CEO 미팅용 데모입니다. KPI 계산은 코드에서 결정적으로 처리하고, AI는
              성과 진단, 요약, 권장 액션 제안에만 사용해 결과가 실무적이고 바로 보고 가능한 형태로 나오도록
              구성했습니다.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setCsv(initialCsv);
                setFileName("내장 목업 샘플");
                setError(null);
              }}
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-400 hover:bg-slate-50"
            >
              목업 CSV 불러오기
            </button>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isPending}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isPending ? "분석 중..." : "분석 후 Notion 저장"}
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">CSV 원본</h2>
              <p className="mt-1 text-sm text-slate-500">{fileName}</p>
            </div>
            <label className="inline-flex cursor-pointer items-center rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-white">
              CSV 업로드
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />
            </label>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-950 p-4">
            <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap text-xs leading-6 text-slate-100">
              {csv}
            </pre>
          </div>
          {error ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">자동화 흐름</h2>
          <div className="mt-4 space-y-4">
            {[
              "1. 메타 광고 CSV를 파싱하고 필수 컬럼을 검증합니다.",
              "2. 캠페인, 소재, 일자 기준으로 KPI를 집계합니다.",
              "3. 구조화된 성과 요약을 OpenAI에 전달해 경영진용 인사이트를 생성합니다.",
              "4. 최종 리포트를 Notion 데이터베이스에 저장하고 상세 본문을 자동으로 붙입니다.",
            ].map((step) => (
              <div key={step} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700">
                {step}
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-900">
            필요한 환경 변수: <code>OPENAI_API_KEY</code>, <code>NOTION_API_KEY</code>,{" "}
            <code>NOTION_DATABASE_ID</code>
          </div>
        </div>
      </section>

      {result ? (
        <>
          <section className="rounded-3xl border border-emerald-200 bg-emerald-50 px-6 py-5 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Notion Upload Complete
            </p>
            <p className="mt-2 text-base font-medium text-emerald-950">
              Notion 저장이 완료되었습니다. 리포트 페이지가 정상적으로 생성되었습니다.
            </p>
            <a
              href={result.notion.pageUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex text-sm font-semibold text-emerald-800 underline decoration-emerald-400 underline-offset-4"
            >
              생성된 Notion 페이지 바로 열기
            </a>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <KpiCard label="광고비" value={formatCurrency(result.report.summary.spend)} />
            <KpiCard label="매출" value={formatCurrency(result.report.summary.revenue)} tone="accent" />
            <KpiCard label="ROAS" value={formatRatio(result.report.summary.roas)} />
            <KpiCard label="CTR" value={formatPercent(result.report.summary.ctr)} />
            <KpiCard label="CPA" value={formatCurrency(result.report.summary.cpa)} />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">AI Headline</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                    {result.insights.headline}
                  </h2>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
                  <div className="text-slate-500">신뢰도</div>
                  <div className="mt-1 font-semibold text-slate-950">
                    {formatConfidence(result.insights.confidence)}
                  </div>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="text-sm text-slate-500">분석 기간</div>
                  <div className="mt-1 font-semibold text-slate-950">{result.report.dateRange.label}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="text-sm text-slate-500">플랫폼</div>
                  <div className="mt-1 font-semibold text-slate-950">{result.report.platform}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="text-sm text-slate-500">처리 행 수</div>
                  <div className="mt-1 font-semibold text-slate-950">{formatInteger(result.report.recordCount)}</div>
                </div>
              </div>
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
                <div className="text-sm font-medium text-emerald-800">Notion 저장 상태</div>
                <div className="mt-1 text-sm text-emerald-900">
                  리포트가 성공적으로 저장되었습니다.{" "}
                  <a
                    href={result.notion.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline decoration-emerald-400 underline-offset-4"
                  >
                    Notion 페이지 열기
                  </a>
                </div>
              </div>
            </div>
            <InsightList title="핵심 요약" items={result.insights.summary} />
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <InsightList title="주요 이슈" items={result.insights.issues} />
            <InsightList title="권장 액션" items={result.insights.actions} />
          </section>

          <section className="grid gap-6">
            <PerformanceTable title="캠페인 성과" rows={result.report.campaigns} />
            <PerformanceTable title="소재 성과" rows={result.report.creatives} />
            <PerformanceTable title="일자별 성과" rows={result.report.days} />
          </section>
        </>
      ) : null}
    </main>
  );
}
