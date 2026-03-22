import { z } from "zod";

export const requiredCsvColumns = [
  "date",
  "campaign_name",
  "adset_name",
  "ad_name",
  "spend",
  "impressions",
  "clicks",
  "add_to_cart",
  "purchases",
  "purchase_value",
  "platform",
] as const;

export type RequiredCsvColumn = (typeof requiredCsvColumns)[number];

export type CsvRowInput = Record<string, string>;

export type MarketingRecord = {
  date: string;
  campaignName: string;
  adsetName: string;
  adName: string;
  spend: number;
  impressions: number;
  clicks: number;
  addToCart: number;
  purchases: number;
  revenue: number;
  platform: string;
};

export type KpiSummary = {
  spend: number;
  impressions: number;
  clicks: number;
  addToCart: number;
  purchases: number;
  revenue: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
};

export type BreakdownRow = KpiSummary & {
  id: string;
  label: string;
  secondaryLabel?: string;
};

export type AggregatedMarketingReport = {
  dateRange: {
    start: string;
    end: string;
    label: string;
  };
  platform: string;
  recordCount: number;
  summary: KpiSummary;
  campaigns: BreakdownRow[];
  creatives: BreakdownRow[];
  days: BreakdownRow[];
};

export const aiInsightSchema = z.object({
  headline: z.string().min(1).max(180),
  summary: z.array(z.string().min(1).max(220)).min(3).max(4),
  issues: z.array(z.string().min(1).max(220)).min(2).max(4),
  actions: z.array(z.string().min(1).max(220)).min(3).max(5),
  confidence: z.number().min(0).max(100),
});

export type AiInsightReport = z.infer<typeof aiInsightSchema>;

export type AnalyzeResponse = {
  report: AggregatedMarketingReport;
  insights: AiInsightReport;
  notion: {
    status: "saved";
    pageId: string;
    pageUrl: string;
  };
};

export const kpiSummarySchema = z.object({
  spend: z.number(),
  impressions: z.number(),
  clicks: z.number(),
  addToCart: z.number(),
  purchases: z.number(),
  revenue: z.number(),
  ctr: z.number(),
  cpc: z.number(),
  cpa: z.number(),
  roas: z.number(),
});

export const breakdownRowSchema = kpiSummarySchema.extend({
  id: z.string(),
  label: z.string(),
  secondaryLabel: z.string().optional(),
});

export const aggregatedMarketingReportSchema = z.object({
  dateRange: z.object({
    start: z.string(),
    end: z.string(),
    label: z.string(),
  }),
  platform: z.string(),
  recordCount: z.number(),
  summary: kpiSummarySchema,
  campaigns: z.array(breakdownRowSchema),
  creatives: z.array(breakdownRowSchema),
  days: z.array(breakdownRowSchema),
});

export const analyzeResponseSchema = z.object({
  report: aggregatedMarketingReportSchema,
  insights: aiInsightSchema,
  notion: z.object({
    status: z.literal("saved"),
    pageId: z.string(),
    pageUrl: z.string().url(),
  }),
});
