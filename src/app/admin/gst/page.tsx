import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { parseGstConfig } from "@/lib/gst";
import { readSiteSetting } from "@/lib/site-settings";
import AdminShell from "@/components/AdminShell";
import GstForm from "./GstForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "GST settings", robots: { index: false, follow: false } };

export default async function GstPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  if (!(await isAdmin())) redirect("/admin/login");
  const stored = await readSiteSetting("gst"), config = parseGstConfig(stored.value);
  return <AdminShell active="gst" title="GST settings" subtitle="Whether GST is added at checkout, and at what rate.">
    {stored.missing && <p className="mb-4 rounded-2 border border-danger/30 bg-danger/10 px-4 py-3 text-[15px] text-danger" role="alert">Changes cannot be saved yet: apply the database migration <code>012-site-settings.sql</code>.</p>}
    {saved && <p className="mb-4 rounded-2 border border-brand/30 bg-brand/5 px-4 py-3 text-[15px] text-brand" role="status">{config.enabled ? "Saved. GST is on for new orders." : "Saved. GST is off: customers pay the listed price."}</p>}
    <GstForm initial={config} />
  </AdminShell>;
}
