import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import { logEvent } from "@/lib/db";
import { isGstin, parseGstConfig } from "@/lib/gst";
import { setupOrderGst } from "@/lib/gst-setup";
import { checkOrigin } from "@/lib/reader-auth";
import { readSiteSetting, saveSiteSetting } from "@/lib/site-settings";
import { PublishingError, readLimitedForm } from "@/lib/submissions";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!checkOrigin(req)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
  try {
    const form = await readLimitedForm(req, 8000);
    const enabled = form.get("enabled") === "on", rate = String(form.get("rate") ?? "").replace(/%$/, "").trim();
    if (!/^\d{1,3}(\.\d{1,2})?$/.test(rate) || Number(rate) > 100) return bad("Enter a GST rate from 0 to 100, for example 18 or 2.5.");
    const config = parseGstConfig({ enabled, ratePercent: rate, mode: form.get("mode"), gstin: "" });
    const gstin = String(form.get("gstin") ?? "").replace(/\s/g, "").toUpperCase();
    if (gstin && !isGstin(gstin)) return bad("That GSTIN is not valid. It has 15 characters, like 24ABCDE1234F1Z5.");
    if (enabled && !gstin) return bad("Enter your GSTIN before switching GST on. It is printed on orders that charge GST.");
    if ((await readSiteSetting("gst")).missing) return bad("Settings cannot be saved yet: apply the database migration 012-site-settings.sql.");
    // Orders need somewhere to keep their GST split before the first one is charged.
    if (enabled) await setupOrderGst(await readFile(path.join(process.cwd(), "migrations/013-order-gst.sql"), "utf8"));
    await saveSiteSetting("gst", { ...config, gstin });
    await logEvent(null, "admin.gst.saved", { enabled, ratePercent: config.ratePercent, mode: config.mode, gstin });
    revalidatePath("/", "layout");
    return NextResponse.redirect(new URL("/admin/gst?saved=1", req.url), 303);
  } catch (error) {
    if (error instanceof PublishingError) return bad(error.message, error.status);
    console.error("GST settings update failed", error);
    return bad("Could not save the GST settings. Reload and try again.", 503);
  }
}
