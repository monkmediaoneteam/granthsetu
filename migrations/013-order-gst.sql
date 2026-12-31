-- GST charged on an order, kept with the order so a later change of rate or GSTIN never alters an old invoice.
-- Applied from Admin > GST settings the first time GST is switched on. Additive and safe to run again.
alter table orders add column if not exists gst_rate numeric(5,2);
alter table orders add column if not exists gst_mode text;
alter table orders add column if not exists cgst integer;
alter table orders add column if not exists sgst integer;
alter table orders add column if not exists igst integer;
alter table orders add column if not exists gstin text;
