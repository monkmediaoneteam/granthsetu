import { Download, Infinity as Lifetime, Headphones, ShieldCheck } from "lucide-react";

const ITEMS = [[Download, "Instant download", "Right after payment"], [ShieldCheck, "Secure checkout", "UPI, cards and netbanking"], [Lifetime, "Your library", "Re-download any time"], [Headphones, "Real support", "We reply within a day"]] as const;

export default function ServiceStrip() {
  return <section className="wrap service-strip" aria-label="Why buy here"><ul>{ITEMS.map(([Icon, title, text]) => <li key={title}><Icon size={22} aria-hidden="true" /><div><strong>{title}</strong><span>{text}</span></div></li>)}</ul></section>;
}
