import type { AggregatedMarketingReport, AiInsightReport } from "@/types/marketing";
import type {
  NotionCreatePageProperties,
  NotionReportPropertySchema,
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

function buildPropertyValue(
  schema: NotionReportPropertySchema,
  value: string | number,
  dateRange?: { start: string; end: string },
) {
  switch (schema.type) {
    case "title":
      return { title: richText(String(value)) };
    case "rich_text":
      return { rich_text: richText(String(value)) };
    case "number":
      return { number: Number(value) };
    case "select":
      return { select: { name: schema.optionName } };
    case "status":
      return { status: { name: schema.optionName } };
    case "date":
      return {
        date: {
          start: dateRange?.start ?? String(value),
          end: dateRange?.end ?? null,
        },
      };
  }
}

// Builds only the Notion database properties payload. Column names must come
// exclusively from notionSchema.ts so future DB remapping stays isolated.
export function buildReportProperties(
  { report, insights }: ReportDocumentInput,
  notionSchema: NotionReportSchema,
): NotionCreatePageProperties {
  const title = `${report.platform} ${notionSchema.reportTitleSuffix}`;

  return {
    [notionSchema.properties.title.name]: buildPropertyValue(notionSchema.properties.title, title),
    [notionSchema.properties.dateRange.name]: buildPropertyValue(
      notionSchema.properties.dateRange,
      report.dateRange.label,
      report.dateRange,
    ),
    [notionSchema.properties.platform.name]: buildPropertyValue(
      notionSchema.properties.platform,
      report.platform,
    ),
    [notionSchema.properties.spend.name]: buildPropertyValue(
      notionSchema.properties.spend,
      report.summary.spend,
    ),
    [notionSchema.properties.revenue.name]: buildPropertyValue(
      notionSchema.properties.revenue,
      report.summary.revenue,
    ),
    [notionSchema.properties.roas.name]: buildPropertyValue(
      notionSchema.properties.roas,
      report.summary.roas,
    ),
    [notionSchema.properties.ctr.name]: buildPropertyValue(notionSchema.properties.ctr, report.summary.ctr),
    [notionSchema.properties.cpc.name]: buildPropertyValue(notionSchema.properties.cpc, report.summary.cpc),
    [notionSchema.properties.cpa.name]: buildPropertyValue(notionSchema.properties.cpa, report.summary.cpa),
    [notionSchema.properties.topIssue.name]: buildPropertyValue(
      notionSchema.properties.topIssue,
      insights.issues[0] ?? "",
    ),
    [notionSchema.properties.topAction.name]: buildPropertyValue(
      notionSchema.properties.topAction,
      insights.actions[0] ?? "",
    ),
    [notionSchema.properties.confidence.name]: buildPropertyValue(
      notionSchema.properties.confidence,
      insights.confidence,
    ),
    [notionSchema.properties.status.name]: buildPropertyValue(
      notionSchema.properties.status,
      notionSchema.properties.status.type === "status" || notionSchema.properties.status.type === "select"
        ? notionSchema.properties.status.optionName
        : "",
    ),
  };
}
