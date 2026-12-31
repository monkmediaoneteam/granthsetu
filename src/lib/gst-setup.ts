import { sql } from "./db";

/** Adds the GST columns to orders (migrations/013-order-gst.sql), once. */
export async function setupOrderGst(migration: string) {
  const [row] = await sql`select count(*)::int as n from information_schema.columns where table_name = 'orders'
    and column_name in ('gst_rate','gst_mode','cgst','sgst','igst','gstin')` as { n: number }[];
  if (row?.n === 6) return;
  for (const statement of migration.replace(/^--.*$/gm, "").split(/;\s*\n/).map((s) => s.trim().replace(/;$/, "")).filter(Boolean))
    await sql(Object.assign([statement], { raw: [statement] }) as unknown as TemplateStringsArray);
}
