import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return NextResponse.json({
    reportId: `rpt_${Date.now()}`,
    format: searchParams.get("format") ?? "csv",
    range: searchParams.get("range") ?? "30d",
    downloadUrl: "/api/test-site/reports/download/demo.csv",
    generatedAt: new Date().toISOString()
  });
}
