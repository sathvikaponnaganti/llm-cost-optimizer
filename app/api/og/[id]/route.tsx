import { ImageResponse } from "next/og";
import { ogHeadline } from "@/lib/og-text";
import { isReportId } from "@/lib/report-id";
import { fetchReport } from "@/lib/supabase";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let found = false;
  let current = 0;
  let optimised = 0;
  let monthly = 0;

  // The id is checked before touching the database, so junk requests never reach it.
  if (isReportId(id)) {
    try {
      const row = await fetchReport(id);
      if (row) {
        found = true;
        current = Number(row.current_cost);
        optimised = Number(row.optimised_cost);
        monthly = Number(row.monthly_savings);
      }
    } catch (error) {
      console.error("og image load failed:", error instanceof Error ? error.message : error);
    }
  }

  const text = ogHeadline(found, monthly);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0b1220",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#9fb3d1" }}>LLM Cost Optimizer</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 108, fontWeight: 700 }}>{text.big}</div>
          <div style={{ display: "flex", fontSize: 38, color: "#cbd5e1", marginTop: 12 }}>{text.small}</div>
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#9fb3d1" }}>
          {found
            ? `${usd.format(current)} per month today, ${usd.format(optimised)} optimised`
            : "Free, instant, no login"}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": found
          ? "public, max-age=3600, s-maxage=86400"
          : "public, max-age=60, s-maxage=60",
      },
    },
  );
}