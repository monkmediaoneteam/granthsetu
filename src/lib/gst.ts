// GST on orders. All money is integer paise. Prices in the store are before GST: when GST is on, it is added at checkout.
// It is off until the owner switches it on in Admin > GST settings.

export type GstMode = "intra" | "inter";
export type GstConfig = { enabled: boolean; ratePercent: number; mode: GstMode; gstin: string };
export type GstTotals = {
  /** The one rate charged, or 0 when the order mixes rates (see `rates`). */
  gst_rate: number; gst_mode: GstMode; tax: number; cgst: number; sgst: number; igst: number;
  rates: { rate: number; taxable: number; tax: number }[];
};

export const GST_OFF: GstConfig = { enabled: false, ratePercent: 0, mode: "intra", gstin: "" };

const cleanRate = (value: unknown): number | null => {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n * 100) / 100 : null;
};

/** The saved setting. Anything missing or unreadable means GST is off. */
export function parseGstConfig(raw: unknown): GstConfig {
  if (!raw || typeof raw !== "object") return { ...GST_OFF };
  const o = raw as Record<string, unknown>;
  return { enabled: o.enabled === true, ratePercent: cleanRate(o.ratePercent) ?? 0, mode: o.mode === "inter" ? "inter" : "intra",
    gstin: typeof o.gstin === "string" ? o.gstin.trim().toUpperCase().slice(0, 15) : "" };
}

/** 2-digit state code, 10-character PAN, entity digit, Z and a check character. */
export const isGstin = (v: string) => /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(v);

export const formatGstRate = (rate: number) => `${Math.round(rate * 1000) / 1000}%`;

/** A book's own GST rate (kept as facts._gst_rate), or null when it uses the store rate. */
export const productGstRate = (facts: Record<string, unknown> | null | undefined): number | null => cleanRate(facts?._gst_rate);

/** GST for an order's lines. Each line has its own rate (null = the store rate); tax is worked out per rate, then added up. */
export function calculateGst(lines: { price: number; rate: number | null }[], config: GstConfig): GstTotals {
  const taxable = new Map<number, number>();
  if (config.enabled) for (const l of lines) {
    const rate = l.rate ?? config.ratePercent;
    if (l.price > 0) taxable.set(rate, (taxable.get(rate) ?? 0) + l.price);
  }
  const rates = [...taxable].sort((a, b) => b[0] - a[0]).map(([rate, amount]) => ({ rate, taxable: amount, tax: Math.round((amount * rate) / 100) }));
  const tax = rates.reduce((s, r) => s + r.tax, 0);
  const cgst = config.mode === "inter" ? 0 : Math.floor(tax / 2);
  return { gst_rate: rates.length === 1 ? rates[0].rate : 0, gst_mode: config.mode, tax, cgst,
    sgst: config.mode === "inter" ? 0 : tax - cgst, igst: config.mode === "inter" ? tax : 0, rates };
}

/** The tax rows a customer sees: CGST and SGST within the state, IGST across states. Orders without a split show "Tax". */
export function gstTaxRows(t: { tax: number; gst_rate?: number | string | null; gst_mode?: string | null; cgst?: number | null; sgst?: number | null }): { label: string; amount: number }[] {
  if (!t.tax) return [];
  if (!t.gst_mode) return [{ label: "Tax", amount: t.tax }];
  const rate = Number(t.gst_rate ?? 0), at = (r: number) => (r > 0 ? ` (${formatGstRate(r)})` : "");
  if (t.gst_mode === "inter") return [{ label: `IGST${at(rate)}`, amount: t.tax }];
  const cgst = t.cgst ?? Math.floor(t.tax / 2);
  return [{ label: `CGST${at(rate / 2)}`, amount: cgst }, { label: `SGST${at(rate / 2)}`, amount: t.tax - cgst }];
}
