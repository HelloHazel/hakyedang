import { z } from "zod";

import { aggregateMarketingRecords, parseMarketingCsv } from "@/lib/marketing";
import { uploadReportToNotion } from "@/lib/notion/uploadReportToNotion";
import { generateMarketingInsights } from "@/lib/openai";

export const runtime = "nodejs";

const analyzeRequestSchema = z.object({
  csv: z.string().min(1, "CSV input is required."),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { csv } = analyzeRequestSchema.parse(json);
    const records = parseMarketingCsv(csv);
    const report = aggregateMarketingRecords(records);
    const insights = await generateMarketingInsights(report);
    const notion = await uploadReportToNotion(report, insights);

    return Response.json({
      report,
      insights,
      notion: {
        status: "saved",
        ...notion,
      },
    });
  } catch (error) {
    const isZodError = error instanceof z.ZodError;
    const message = isZodError
      ? error.issues.map((issue) => issue.message).join(" ")
      : error instanceof Error
        ? error.message
        : "Unexpected server error while analyzing the CSV.";
    const status = isZodError
      ? 400
      : message.startsWith("Missing ") || message.startsWith("Notion ")
        ? 500
        : 400;

    return Response.json(
      {
        error: message,
      },
      {
        status,
      },
    );
  }
}
