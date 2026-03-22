import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";

import { aiInsightSchema, type AiInsightReport, type AggregatedMarketingReport } from "@/types/marketing";
import { buildAnalysisPayload } from "@/lib/marketing";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY.");
  }

  return new OpenAI({ apiKey });
}

function buildFallbackInsights(report: AggregatedMarketingReport): AiInsightReport {
  const topCampaign = report.campaigns[0];
  const weakestCreative = [...report.creatives].sort((left, right) => left.roas - right.roas)[0];
  const bestDay = [...report.days].sort((left, right) => right.roas - left.roas)[0];

  const headline =
    report.summary.roas >= 3
      ? "리타겟팅 중심 효율은 견조하며, 신규 유입 캠페인 개선 여지가 분명합니다."
      : report.summary.roas >= 2
        ? "전반 성과는 유지되고 있지만, 소재 효율 편차를 줄여야 수익성이 더 좋아집니다."
        : "광고 효율 방어는 가능하지만, 현재 구조만으로는 매출 확대 여력이 제한적입니다.";

  return aiInsightSchema.parse({
    headline,
    summary: [
      `총 광고비는 ${report.summary.spend.toFixed(2)}, 총 매출은 ${report.summary.revenue.toFixed(2)}이며 전체 ROAS는 ${report.summary.roas.toFixed(2)}입니다.`,
      topCampaign
        ? `가장 큰 집행 비중의 캠페인은 "${topCampaign.label}"이며 ROAS ${topCampaign.roas.toFixed(2)}, CPA ${topCampaign.cpa.toFixed(2)}를 기록했습니다.`
        : "캠페인별 상위 성과 데이터는 정상적으로 집계되었습니다.",
      bestDay
        ? `일자 기준으로는 ${bestDay.label} 성과가 가장 좋았고, 해당 일의 ROAS는 ${bestDay.roas.toFixed(2)}였습니다.`
        : "일자별 성과도 함께 집계되어 추세 확인이 가능합니다.",
    ],
    issues: [
      weakestCreative
        ? `하위 소재 "${weakestCreative.label}"의 효율이 낮아 예산 대비 매출 기여도가 떨어집니다.`
        : "일부 소재의 효율 편차가 존재할 가능성이 높습니다.",
      report.summary.cpa > 20
        ? `현재 CPA가 ${report.summary.cpa.toFixed(2)}로 높아 신규 고객 확보 비용 관리가 필요합니다.`
        : "성과가 나오는 그룹과 그렇지 않은 그룹 간 예산 배분 최적화가 필요합니다.",
    ],
    actions: [
      topCampaign
        ? `"${topCampaign.label}"의 구조를 기준으로 예산을 재배분하고 저효율 그룹 예산을 단계적으로 축소하세요.`
        : "성과 상위 캠페인 중심으로 예산 재배분을 진행하세요.",
      weakestCreative
        ? `"${weakestCreative.label}" 대체용 신규 소재 2~3개를 빠르게 추가 테스트하세요.`
        : "저효율 소재 교체를 위한 신규 크리에이티브 테스트를 바로 시작하세요.",
      "리타겟팅과 신규 유입을 분리해 주간 단위로 ROAS와 CPA 기준 운영 룰을 고정하세요.",
    ],
    confidence: 61,
  });
}

export async function generateMarketingInsights(
  report: AggregatedMarketingReport,
): Promise<AiInsightReport> {
  try {
    const client = getOpenAIClient();
    const model = "gpt-4.1-mini";
    const payload = buildAnalysisPayload(report);

    const completion = await client.chat.completions.parse({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a senior performance marketing strategist for a D2C food ecommerce company. Use the provided KPI payload only. Do not invent metrics. Diagnose performance, highlight the most important issues, and recommend practical next actions for a CEO-ready report. Write the output in Korean.",
        },
        {
          role: "user",
          content: `Analyze this Meta Ads performance payload for a Korean D2C food ecommerce CEO meeting and return a concise executive-ready report.\n\n${JSON.stringify(
            payload,
            null,
            2,
          )}`,
        },
      ],
      response_format: zodResponseFormat(aiInsightSchema, "marketing_insight_report"),
    });

    const parsed = completion.choices[0]?.message.parsed;

    if (!parsed) {
      throw new Error("OpenAI did not return a parsed insight payload.");
    }

    return aiInsightSchema.parse(parsed);
  } catch (error) {
    if (error instanceof OpenAI.APIError && error.status === 429) {
      return buildFallbackInsights(report);
    }

    throw error;
  }
}
