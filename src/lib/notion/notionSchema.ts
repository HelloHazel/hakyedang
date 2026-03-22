import type { NotionReportSchema } from "@/types/notion";

// This file is the only place where your real Notion database property names
// and select/status option names should be configured.
export const notionReportSchema: NotionReportSchema = {
  reportTitleSuffix: "광고 성과 리포트",
  properties: {
    // TODO: replace with your real Notion property name
    title: {
      name: "Name",
      type: "title",
    },
    // TODO: replace with your real Notion property name or type
    dateRange: {
      name: "Date Range",
      type: "rich_text",
    },
    // TODO: replace with your real Notion property name or option name
    platform: {
      name: "Platform",
      type: "select",
      optionName: "meta",
    },
    // TODO: replace with your real Notion property name
    spend: {
      name: "Spend",
      type: "number",
    },
    // TODO: replace with your real Notion property name
    revenue: {
      name: "Revenue",
      type: "number",
    },
    // TODO: replace with your real Notion property name
    roas: {
      name: "ROAS",
      type: "number",
    },
    // TODO: replace with your real Notion property name
    ctr: {
      name: "CTR",
      type: "number",
    },
    // TODO: replace with your real Notion property name
    cpc: {
      name: "CPC",
      type: "number",
    },
    // TODO: replace with your real Notion property name
    cpa: {
      name: "CPA",
      type: "number",
    },
    // TODO: replace with your real Notion property name or type
    topIssue: {
      name: "Top Issue",
      type: "rich_text",
    },
    // TODO: replace with your real Notion property name or type
    topAction: {
      name: "Top Action",
      type: "rich_text",
    },
    // TODO: replace with your real Notion property name
    confidence: {
      name: "Confidence",
      type: "number",
    },
    // TODO: replace with your real Notion property name or option name
    status: {
      name: "Status",
      type: "select",
      optionName: "Draft",
    },
  },
};
