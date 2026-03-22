import type { Client } from "@notionhq/client";

export type NotionCreatePageParams = Parameters<Client["pages"]["create"]>[0];
export type NotionCreatePageProperties = NonNullable<NotionCreatePageParams["properties"]>;
export type NotionAppendBlockChildrenParams = Parameters<Client["blocks"]["children"]["append"]>[0];
export type NotionBlockRequest = NotionAppendBlockChildrenParams["children"][number];
export type NotionNestedBlockRequest = NonNullable<
  Extract<NotionBlockRequest, { toggle: unknown }>["toggle"]["children"]
>[number];
export type NotionColumnBlockRequest = NonNullable<
  Extract<NotionBlockRequest, { column_list: unknown }>["column_list"]["children"]
>[number];

export type NotionSupportedPropertyType =
  | "title"
  | "rich_text"
  | "number"
  | "select"
  | "status"
  | "date";

export type NotionReportPropertySchema =
  | {
      name: string;
      type: "title";
    }
  | {
      name: string;
      type: "rich_text";
    }
  | {
      name: string;
      type: "number";
    }
  | {
      name: string;
      type: "select";
      optionName: string;
    }
  | {
      name: string;
      type: "status";
      optionName: string;
    }
  | {
      name: string;
      type: "date";
    };

export type NotionReportSchema = {
  reportTitleSuffix: string;
  properties: {
    title: NotionReportPropertySchema;
    dateRange: NotionReportPropertySchema;
    platform: NotionReportPropertySchema;
    spend: NotionReportPropertySchema;
    revenue: NotionReportPropertySchema;
    roas: NotionReportPropertySchema;
    ctr: NotionReportPropertySchema;
    cpc: NotionReportPropertySchema;
    cpa: NotionReportPropertySchema;
    topIssue: NotionReportPropertySchema;
    topAction: NotionReportPropertySchema;
    confidence: NotionReportPropertySchema;
    status: NotionReportPropertySchema;
  };
};
