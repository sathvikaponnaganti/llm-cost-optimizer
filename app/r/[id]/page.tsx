import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Results } from "@/components/Results";
import { isReportId } from "@/lib/report-id";
import { publicLinesSchema, toFormLines } from "@/lib/report-schema";
import { siteUrl } from "@/lib/site";
import { fetchReport } from "@/lib/supabase";
import { analyzeWorkload } from "@/lib/workload";

type Props = { params: Promise<{ id: string }> };

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

async function load(id: string) {
  if (!isReportId(id)) return null;
  try {
    const row = await fetchReport(id);
    if (!row) return null;
    const lines = publicLinesSchema.safeParse(row.lines);
    if (!lines.success) return null;
    const result = analyzeWorkload(toFormLines(lines.data));
    return result.ok ? { row, result } : null;
  } catch (error) {
    console.error("report load failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await load(id);
  if (!data) return { title: "Report not found | LLM Cost Optimizer" };

  const monthly = Number(data.row.monthly_savings);
  const title =
    monthly < 50
      ? "An already efficient LLM setup | LLM Cost Optimizer"
      : `Potential savings of ${usd.format(monthly * 12)} a year on LLM costs`;
  const description =
    "A shared LLM cost report: which cheaper models, caching and batch levers could cut an API bill.";
  const image = `${siteUrl()}/api/og/${id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const data = await load(id);
  if (!data) notFound();
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Shared LLM cost report</h1>
      <p className="mt-2 inline-block rounded bg-gray-200 px-2 py-1 text-sm font-medium text-black">
        Read-only snapshot saved on {new Date(data.row.created_at).toISOString().slice(0, 10)}
      </p>
      <p className="mt-2 text-sm">
        This public report shows models, volumes and savings only. No names, emails or company details.
      </p>
      <Results result={data.result} />
      <p className="mt-6">
        <Link href="/" className="underline">
          Run your own free report
        </Link>
      </p>
    </main>
  );
}