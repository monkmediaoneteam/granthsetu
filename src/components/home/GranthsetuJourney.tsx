"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Download, Library, Search, ShieldCheck, UploadCloud } from "lucide-react";

const STEPS = [
  {
    n: 1,
    title: "Curated E-Book Discovery",
    desc: "Browse verified digital titles across genres, authors, and Indian languages.",
    href: "/search",
    Icon: Search,
  },
  {
    n: 2,
    title: "Look Inside Preview",
    desc: "Read key highlights and sample details before you decide to buy.",
    href: "#look-inside",
    Icon: BookOpen,
  },
  {
    n: 3,
    title: "Instant Secure Checkout",
    desc: "Pay smoothly via UPI, cards, or netbanking with Razorpay protection.",
    href: "/cart",
    Icon: ShieldCheck,
  },
  {
    n: 4,
    title: "Immediate PDF Download",
    desc: "Get your licensed digital edition right after payment, with no waiting.",
    href: "/library",
    Icon: Download,
  },
  {
    n: 5,
    title: "Lifetime Personal Library",
    desc: "Access and re-download your purchased books anytime from your account.",
    href: "/library",
    Icon: Library,
  },
  {
    n: 6,
    title: "Publish With Granthsetu",
    desc: "Submit your own manuscript for editorial review and reach readers directly.",
    href: "/publish",
    Icon: UploadCloud,
  },
] as const;

export default function GranthsetuJourney() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight * 0.48;
      let bestIdx = 0;
      let bestDist = Infinity;
      stepRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const dist = Math.abs(rect.top + rect.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      if (bestDist < Infinity) setActive(bestIdx);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="journey" className="wrap section">
      <div className="journey-band">
        <div className="journey-left">
          <div className="journey-art">
            <img
              src="/assets/granthsetu-journey.jpg"
              alt="Granthsetu digital reading devices and books"
            />
          </div>

          <span className="journey-rule" aria-hidden="true" />
          <h2>
            Your <span className="journey-accent">Granthsetu</span> Journey
          </h2>
          <p>Discover, read, and publish digital books effortlessly—built for readers and authors across languages.</p>
          <Link href="/search" className="journey-btn">
            <BookOpen size={17} strokeWidth={2.2} aria-hidden="true" />
            <span>Explore E-books</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="journey-divider" aria-hidden="true">
          <span
            className="journey-pointer"
            style={{ top: `calc(${((active + 0.5) / STEPS.length) * 100}% - 8px)` }}
          />
        </div>

        <ol className="journey-steps">
          {STEPS.map((s, idx) => {
            const Icon = s.Icon;
            return (
              <li
                key={s.n}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                className={`journey-step${active === idx ? " is-active" : ""}`}
                onMouseEnter={() => setActive(idx)}
                onFocus={() => setActive(idx)}
              >
                <span className="journey-num">{s.n}</span>
                <Link href={s.href} className="journey-card">
                  <span className="journey-icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.9} />
                  </span>
                  <span className="journey-copy">
                    <strong>{s.title}</strong>
                    <span>{s.desc}</span>
                  </span>
                  <span className="journey-wm" aria-hidden="true">
                    <Icon size={34} strokeWidth={1.4} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
