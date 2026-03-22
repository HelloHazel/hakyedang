import { format, parseISO } from "date-fns";

import { formatConfidence, formatCurrency, formatPercent, formatRatio } from "@/lib/format";
import type { AggregatedMarketingReport, AiInsightReport, BreakdownRow } from "@/types/marketing";
import type {
  NotionBlockRequest,
  NotionColumnBlockRequest,
  NotionNestedBlockRequest,
  NotionReportSchema,
} from "@/types/notion";

type ReportDocumentInput = {
  report: AggregatedMarketingReport;
  insights: AiInsightReport;
};

function richText(content: string) {
  return [
    {
      type: "text" as const,
      text: {
        content,
      },
    },
  ];
}

function paragraph(content: string): NotionBlockRequest {
  return {
    object: "block",
    type: "paragraph",
    paragraph: {
      rich_text: richText(content),
    },
  };
}

function heading2(content: string): NotionBlockRequest {
  return {
    object: "block",
    type: "heading_2",
    heading_2: {
      rich_text: richText(content),
    },
  };
}

function heading3(content: string): NotionBlockRequest {
  return {
    object: "block",
    type: "heading_3",
    heading_3: {
      rich_text: richText(content),
    },
  };
}

function divider(): NotionBlockRequest {
  return {
    object: "block",
    type: "divider",
    divider: {},
  };
}

function bullet(content: string): NotionBlockRequest {
  return {
    object: "block",
    type: "bulleted_list_item",
    bulleted_list_item: {
      rich_text: richText(content),
    },
  };
}

function todo(content: string): NotionBlockRequest {
  return {
    object: "block",
    type: "to_do",
    to_do: {
      rich_text: richText(content),
      checked: false,
    },
  };
}

function callout(content: string, iconEmoji: string): NotionBlockRequest {
  return {
    object: "block",
    type: "callout",
    callout: {
      rich_text: richText(content),
      icon: {
        type: "emoji",
        emoji: iconEmoji,
      },
    },
  };
}

function toggle(title: string, children: NotionNestedBlockRequest[]): NotionBlockRequest {
  return {
    object: "block",
    type: "toggle",
    toggle: {
      rich_text: richText(title),
      children,
    },
  };
}

function buildMetricColumn(label: string, value: string, iconEmoji: string): NotionBlockRequest {
  return {
    object: "block",
    type: "column",
    column: {
      width_ratio: 0.33,
      children: [
        callout(`${label}\n${value}`, iconEmoji),
      ] as NotionNestedBlockRequest[],
    },
  };
}

function buildMetricColumns(metrics: Array<{ label: string; value: string; icon: string }>): NotionBlockRequest {
  return {
    object: "block",
    type: "column_list",
    column_list: {
      children: metrics.map(
        (metric) => buildMetricColumn(metric.label, metric.value, metric.icon) as NotionColumnBlockRequest,
      ),
    },
  };
}

function buildHeaderColumns(
  report: AggregatedMarketingReport,
  insights: AiInsightReport,
  notionSchema: NotionReportSchema,
): NotionBlockRequest {
  const statusLabel =
    notionSchema.properties.status.type === "select" || notionSchema.properties.status.type === "status"
      ? notionSchema.properties.status.optionName
      : "Draft";
  const platformLabel =
    notionSchema.properties.platform.type === "select" || notionSchema.properties.platform.type === "status"
      ? notionSchema.properties.platform.optionName
      : report.platform;

  return {
    object: "block",
    type: "column_list",
    column_list: {
      children: [
        {
          object: "block",
          type: "column",
          column: {
            width_ratio: 0.45,
            children: [
              callout(
                `기간: ${report.dateRange.label}\n플랫폼: ${platformLabel}\n상태: ${statusLabel}`,
                "🗂️",
              ),
            ] as NotionNestedBlockRequest[],
          },
        },
        {
          object: "block",
          type: "column",
          column: {
            width_ratio: 0.55,
            children: [callout(insights.headline, "📌")] as NotionNestedBlockRequest[],
          },
        },
      ] as NotionColumnBlockRequest[],
    },
  };
}

function formatBreakdownRow(row: BreakdownRow) {
  return `${row.label}${row.secondaryLabel ? ` (${row.secondaryLabel})` : ""} | 광고비 ${formatCurrency(
    row.spend,
  )} | 매출 ${formatCurrency(row.revenue)} | ROAS ${formatRatio(row.roas)} | CTR ${formatPercent(
    row.ctr,
  )} | CPA ${formatCurrency(row.cpa)}`;
}

function buildBreakdownToggle(title: string, rows: BreakdownRow[]) {
  return toggle(
    title,
    rows.slice(0, 8).map((row) => bullet(formatBreakdownRow(row)) as NotionNestedBlockRequest),
  );
}

// Builds only the human-readable Notion page body blocks. Page layout and
// readability live here, separate from database property mapping.
export function buildReportBlocks(
  { report, insights }: ReportDocumentInput,
  notionSchema: NotionReportSchema,
): NotionBlockRequest[] {
  const reportTitle = `${report.platform} ${notionSchema.reportTitleSuffix}`;
  const reportDate = format(parseISO(report.dateRange.end), "yyyy년 M월 d일");

  return [
    heading2(reportTitle),
    paragraph(`리포트 기준일 ${reportDate}`),
    buildHeaderColumns(report, insights, notionSchema),
    divider(),
    heading2("KPI 요약"),
    buildMetricColumns([
      { label: "Spend", value: formatCurrency(report.summary.spend), icon: "💸" },
      { label: "Revenue", value: formatCurrency(report.summary.revenue), icon: "💰" },
      { label: "ROAS", value: formatRatio(report.summary.roas), icon: "📈" },
    ]),
    buildMetricColumns([
      { label: "CTR", value: formatPercent(report.summary.ctr), icon: "🖱️" },
      { label: "CPC", value: formatCurrency(report.summary.cpc), icon: "🎯" },
      { label: "CPA", value: formatCurrency(report.summary.cpa), icon: "🧾" },
    ]),
    divider(),
    heading2("핵심 인사이트"),
    callout(`Top Issue\n${insights.issues[0] ?? "핵심 이슈가 없습니다."}`, "⚠️"),
    callout(`Top Action\n${insights.actions[0] ?? "권장 액션이 없습니다."}`, "✅"),
    callout(`Confidence\n${formatConfidence(insights.confidence)}`, "🔎"),
    heading3("추가 요약"),
    ...insights.summary.map((item) => bullet(item)),
    divider(),
    heading2("실행 액션"),
    ...insights.actions.map((item) => todo(item)),
    divider(),
    heading2("상세 분석"),
    buildBreakdownToggle("상위 캠페인 보기", report.campaigns),
    buildBreakdownToggle("상위 소재 보기", report.creatives),
    buildBreakdownToggle("일자별 성과 보기", report.days),
  ];
}
