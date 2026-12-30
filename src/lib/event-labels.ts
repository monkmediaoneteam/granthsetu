// Plain words for the event types written to the history, so no admin screen shows a raw code.
const LABELS: Record<string, string> = {
  "admin.order.refunded": "Refunded by admin",
  "payment.captured": "Payment received", "order.paid": "Payment received", "payment.refunded": "Payment refunded", "payment.attempt_failed": "Payment attempt declined",
  "download.failed": "Download failed", "book.released": "Book put on sale",
  "admin.book.created": "Book added", "admin.book.updated": "Book details changed", "admin.book.deleted": "Book deleted", "admin.book.status": "Book status changed",
  "admin.book.archived": "Book hidden", "admin.book.restored": "Book shown again", "admin.book.put_on_sale": "Book put on sale", "admin.book.price": "Book price changed",
  "admin.book.pricing": "Book price changed", "admin.book.file_uploaded": "Book file added", "admin.book.cover_uploaded": "Book image added", "admin.book.cover_linked": "Book image linked",
  "admin.category.saved": "Category saved", "admin.category.deleted": "Category deleted",
  "admin.offer.saved": "Offer saved", "admin.offer.duplicated": "Offer copied", "admin.offer.setup": "Offers turned on", "admin.offer.active": "Offer live", "admin.offer.paused": "Offer paused",
  "admin.offer.archived": "Offer archived", "admin.offer.deleted": "Offer deleted",
  "admin.delivery.reconcile": "Payment checked with Razorpay", "admin.delivery.snapshot.restored": "Missing file added to the order", "admin.email.reviewed": "Download email retried",
  "admin.order.email_resent": "Download email sent again", "admin.order.email_changed": "Customer email changed", "admin.order.downloads_reset": "Downloads reset",
  "admin.demo.loaded": "Demo books added", "admin.demo.removed": "Demo books removed", "admin.seo.saved": "SEO saved", "admin.seo.reset": "SEO reset", "admin.storage.swept": "Unused files deleted",
};
export function eventLabel(type: string): string {
  if (LABELS[type]) return LABELS[type];
  const words = type.replace(/^admin\./, "").replace(/\bbook\b/g, "book").replace(/[._]/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
