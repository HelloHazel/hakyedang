import Papa from "papaparse";
import { format, parseISO } from "date-fns";
import { isValid } from "date-fns";

import type {
  AggregatedMarketingReport,
  BreakdownRow,
  CsvRowInput,
  KpiSummary,
  MarketingRecord,
  RequiredCsvColumn,
} from "@/types/marketing";
import { requiredCsvColumns } from "@/types/marketing";

function parseNumericField(value: string | undefined, field: string, index: number) {
  const normalized = (value ?? "").replace(/,/g, "").trim();

  if (!normalized) {
    throw new Error(`Row ${index + 2} is missing numeric field "${field}".`);
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Row ${index + 2} has an invalid number for "${field}": ${value}`);
  }

  return parsed;
}

function round(value: number) {
  return Number(value.toFixed(2));
}

function safeDivide(numerator: number, denominator: number) {
  if (denominator === 0) {
    return 0;
  }

  return numerator / denominator;
}

function buildSummary(records: MarketingRecord[]): KpiSummary {
  const spend = records.reduce((sum, record) => sum + record.spend, 0);
  const impressions = records.reduce((sum, record) => sum + record.impressions, 0);
  const clicks = records.reduce((sum, record) => sum + record.clicks, 0);
  const addToCart = records.reduce((sum, record) => sum + record.addToCart, 0);
  const purchases = records.reduce((sum, record) => sum + record.purchases, 0);
  const revenue = records.reduce((sum, record) => sum + record.revenue, 0);

  return {
    spend: round(spend),
    impressions: round(impressions),
    clicks: round(clicks),
    addToCart: round(addToCart),
    purchases: round(purchases),
    revenue: round(revenue),
    ctr: round(safeDivide(clicks, impressions) * 100),
    cpc: round(safeDivide(spend, clicks)),
    cpa: round(safeDivide(spend, purchases)),
    roas: round(safeDivide(revenue, spend)),
  };
}

function sortBreakdowns(rows: BreakdownRow[]) {
  return rows.sort((left, right) => {
    if (right.spend !== left.spend) {
      return right.spend - left.spend;
    }

    return left.label.localeCompare(right.label);
  });
}

function createGroupedRows(
  records: MarketingRecord[],
  getKey: (record: MarketingRecord) => string,
  getLabel: (record: MarketingRecord) => { label: string; secondaryLabel?: string },
) {
  const groups = new Map<string, MarketingRecord[]>();

  for (const record of records) {
    const key = getKey(record);
    const existing = groups.get(key) ?? [];
    existing.push(record);
    groups.set(key, existing);
  }

  return Array.from(groups.entries()).map(([id, groupRecords]) => {
    const first = groupRecords[0];
    const kpis = buildSummary(groupRecords);
    const labels = getLabel(first);

    return {
      id,
      ...labels,
      ...kpis,
    };
  });
}

function buildDateRange(records: MarketingRecord[]) {
  const orderedDates = Array.from(new Set(records.map((record) => record.date))).sort();
  const start = orderedDates[0];
  const end = orderedDates[orderedDates.length - 1];

  return {
    start,
    end,
    label: `${format(parseISO(start), "MMM d, yyyy")} - ${format(parseISO(end), "MMM d, yyyy")}`,
  };
}

export function parseMarketingCsv(csv: string) {
  const parsed = Papa.parse<CsvRowInput>(csv.trim(), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (parsed.errors.length > 0) {
    const firstError = parsed.errors[0];
    throw new Error(`CSV parsing failed on row ${firstError.row ?? "unknown"}: ${firstError.message}`);
  }

  const fields = parsed.meta.fields ?? [];
  const missingColumns = requiredCsvColumns.filter(
    (column) => !fields.includes(column),
  );

  if (missingColumns.length > 0) {
    throw new Error(`CSV is missing required columns: ${missingColumns.join(", ")}`);
  }

  const records = parsed.data.map((row, index) => mapRowToRecord(row, index));

  if (records.length === 0) {
    throw new Error("CSV has no data rows to analyze.");
  }

  return records;
}

function requireField(row: CsvRowInput, field: RequiredCsvColumn, index: number) {
  const value = row[field]?.trim();

  if (!value) {
    throw new Error(`Row ${index + 2} is missing "${field}".`);
  }

  return value;
}

function parseDateField(row: CsvRowInput, index: number) {
  const value = requireField(row, "date", index);
  const parsed = parseISO(value);

  if (!isValid(parsed) || format(parsed, "yyyy-MM-dd") !== value) {
    throw new Error(`Row ${index + 2} has an invalid date "${value}". Expected yyyy-MM-dd.`);
  }

  return value;
}

function mapRowToRecord(row: CsvRowInput, index: number): MarketingRecord {
  return {
    date: parseDateField(row, index),
    campaignName: requireField(row, "campaign_name", index),
    adsetName: requireField(row, "adset_name", index),
    adName: requireField(row, "ad_name", index),
    spend: parseNumericField(row.spend, "spend", index),
    impressions: parseNumericField(row.impressions, "impressions", index),
    clicks: parseNumericField(row.clicks, "clicks", index),
    addToCart: parseNumericField(row.add_to_cart, "add_to_cart", index),
    purchases: parseNumericField(row.purchases, "purchases", index),
    revenue: parseNumericField(row.purchase_value, "purchase_value", index),
    platform: requireField(row, "platform", index),
  };
}

export function aggregateMarketingRecords(records: MarketingRecord[]): AggregatedMarketingReport {
  const dateRange = buildDateRange(records);
  const platforms = Array.from(new Set(records.map((record) => record.platform))).sort();
  const campaigns = sortBreakdowns(
    createGroupedRows(
      records,
      (record) => record.campaignName,
      (record) => ({ label: record.campaignName }),
    ),
  );
  const creatives = sortBreakdowns(
    createGroupedRows(
      records,
      (record) => `${record.campaignName}::${record.adName}`,
      (record) => ({
        label: record.adName,
        secondaryLabel: `${record.campaignName} / ${record.adsetName}`,
      }),
    ),
  );
  const days = createGroupedRows(
    records,
    (record) => record.date,
    (record) => ({
      label: format(parseISO(record.date), "MMM d"),
      secondaryLabel: record.date,
    }),
  ).sort((left, right) => left.id.localeCompare(right.id));

  return {
    dateRange,
    platform: platforms.join(", "),
    recordCount: records.length,
    summary: buildSummary(records),
    campaigns,
    creatives,
    days,
  };
}

export function buildAnalysisPayload(report: AggregatedMarketingReport) {
  return {
    dateRange: report.dateRange,
    platform: report.platform,
    recordCount: report.recordCount,
    summary: report.summary,
    campaigns: report.campaigns.slice(0, 5),
    creatives: report.creatives.slice(0, 5),
    days: report.days,
  };
}
