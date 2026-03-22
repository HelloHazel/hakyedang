import { Client } from "@notionhq/client";

import { buildReportBlocks } from "@/lib/notion/buildReportBlocks";
import { buildReportProperties } from "@/lib/notion/buildReportProperties";
import { notionReportSchema } from "@/lib/notion/notionSchema";
import type { AiInsightReport, AggregatedMarketingReport } from "@/types/marketing";
import type {
  NotionAppendBlockChildrenParams,
  NotionCreatePageParams,
  NotionReportSchema,
} from "@/types/notion";

type RetrieveDatabaseResponse = Awaited<ReturnType<Client["databases"]["retrieve"]>>;
type RetrieveDataSourceResponse = Awaited<ReturnType<Client["dataSources"]["retrieve"]>>;
type DataSourceProperty = {
  type: string;
  select?: {
    options?: Array<{
      name: string;
    }>;
  };
  status?: {
    options?: Array<{
      name: string;
    }>;
  };
};
type DataSourceProperties = Record<string, DataSourceProperty>;

function getNotionClient() {
  const auth = process.env.NOTION_API_KEY;

  if (!auth) {
    throw new Error("Missing NOTION_API_KEY.");
  }

  return new Client({ auth });
}

function resolvePrimaryDataSourceId(database: RetrieveDatabaseResponse) {
  if (!("data_sources" in database) || !Array.isArray(database.data_sources)) {
    throw new Error("Unable to inspect the Notion database metadata.");
  }

  const primaryDataSource = database.data_sources[0];

  if (!primaryDataSource?.id) {
    throw new Error("No data source was found inside the Notion database.");
  }

  return primaryDataSource.id;
}

function validateConfiguredProperty(
  properties: DataSourceProperties,
  propertySchema: NotionReportSchema["properties"][keyof NotionReportSchema["properties"]],
) {
  const property = properties[propertySchema.name];

  if (!property) {
    throw new Error(`Notion database is missing the configured property "${propertySchema.name}".`);
  }

  if (property.type !== propertySchema.type) {
    throw new Error(
      `Notion property "${propertySchema.name}" must be of type "${propertySchema.type}", but found "${property.type}".`,
    );
  }

  if (propertySchema.type === "select") {
    const options = property.select?.options?.map((option) => option.name) ?? [];
    if (!options.includes(propertySchema.optionName)) {
      throw new Error(
        `Notion select property "${propertySchema.name}" must include the option "${propertySchema.optionName}".`,
      );
    }
  }

  if (propertySchema.type === "status") {
    const options = property.status?.options?.map((option) => option.name) ?? [];
    if (!options.includes(propertySchema.optionName)) {
      throw new Error(
        `Notion status property "${propertySchema.name}" must include the option "${propertySchema.optionName}".`,
      );
    }
  }
}

function validateNotionSchema(dataSource: RetrieveDataSourceResponse, schema: NotionReportSchema) {
  if (!("properties" in dataSource)) {
    throw new Error("Unable to inspect the Notion data source schema.");
  }

  const properties = dataSource.properties as DataSourceProperties;

  for (const propertySchema of Object.values(schema.properties)) {
    validateConfiguredProperty(properties, propertySchema);
  }
}

// Handles only Notion API orchestration: resolve data source, validate configured
// schema, create the page, then append body blocks.
export async function uploadReportToNotion(report: AggregatedMarketingReport, insights: AiInsightReport) {
  const notion = getNotionClient();
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!databaseId) {
    throw new Error("Missing NOTION_DATABASE_ID.");
  }

  const database = await notion.databases.retrieve({
    database_id: databaseId,
  });
  const dataSourceId = resolvePrimaryDataSourceId(database);
  const dataSource = await notion.dataSources.retrieve({
    data_source_id: dataSourceId,
  });

  validateNotionSchema(dataSource, notionReportSchema);

  const properties = buildReportProperties({ report, insights }, notionReportSchema);
  const blocks = buildReportBlocks({ report, insights }, notionReportSchema);

  const page = await notion.pages.create({
    parent: {
      data_source_id: dataSourceId,
    },
    properties,
  } as NotionCreatePageParams);

  await notion.blocks.children.append({
    block_id: page.id,
    children: blocks,
  } as NotionAppendBlockChildrenParams);

  const pageUrl =
    "url" in page && typeof page.url === "string"
      ? page.url
      : `https://www.notion.so/${page.id.replace(/-/g, "")}`;

  return {
    pageId: page.id,
    pageUrl,
  };
}
