import Link from "next/link";
import { LANGUAGE_NATIVE } from "@/lib/languages";

function LandmarkIcon({ name }: { name: string }) {
  const key = name.trim().toLowerCase();
  switch (key) {
    case "gujarati":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M20 4L23 11H17L20 4ZM15 12H25L28 19H12L15 12ZM10 20H30V34H10V20Z" fill="currentColor" opacity=".85" />
          <path d="M17 34V25C17 23.3 18.3 22 20 22C21.7 22 23 23.3 23 25V34H17Z" fill="#fff" />
          <path d="M6 34H34" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "hindi":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M11 10H29V14H11V10ZM13 14H27V34H13V14Z" fill="currentColor" opacity=".85" />
          <path d="M17 34V23C17 20.8 18.3 19 20 19C21.7 19 23 20.8 23 23V34H17Z" fill="#fff" />
          <path d="M8 34H32M10 10L12 7H28L30 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "marathi":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M7 14H33V34H7V14Z" fill="currentColor" opacity=".85" />
          <path d="M7 14V10H11V14M14 14V10H18V14M22 14V10H26V14M29 14V10H33V14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 34V24C16 21.8 17.8 20 20 20C22.2 20 24 21.8 24 24V34H16Z" fill="#fff" />
        </svg>
      );
    case "bengali":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M6 27H34M11 27V13L14 10L17 13V27M23 27V13L26 10L29 13V27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 25C10 17 12 14 14 13C17 19 23 19 26 13C28 14 30 17 34 25" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "punjabi":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M10 21H30V33H10V21ZM15 16C15 12.7 17.2 10 20 10C22.8 10 25 12.7 25 16V21H15V16Z" fill="currentColor" opacity=".85" />
          <path d="M20 6V10M8 21V15M32 21V15M6 33H34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 33V26H22V33" fill="#fff" />
        </svg>
      );
    case "kannada":
    case "tamil":
    case "telugu":
    case "malayalam":
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M14 10H26L28 16H12L14 10ZM11 17H29L31 24H9L11 17ZM8 25H32V34H8V25Z" fill="currentColor" opacity=".85" />
          <path d="M17 34V27H23V34H17Z" fill="#fff" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M20 13C16 10 10 10 6 12V30C10 28 16 28 20 31C24 28 30 28 34 30V12C30 10 24 10 20 13Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="currentColor" fillOpacity=".16" />
          <path d="M20 13V31" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
  }
}

export default function LanguageStrip({
  languages,
  heading = "Read in your Language",
}: {
  languages: { name: string; count: number }[];
  heading?: string;
}) {
  if (languages.length < 2) return null;
  const displayHeading = heading === "Read in your language" ? "Read in your Language" : heading;

  return (
    <section className="wrap section">
      <div className="lang-band">
        <div className="lang-art-bg" aria-hidden="true">
          <span className="lang-glyph g1">ગ</span>
          <span className="lang-glyph g2">आ</span>
          <span className="lang-glyph g3">म</span>
          <span className="lang-glyph g4">বা</span>
          <span className="lang-glyph g5">ಕ</span>
          <svg className="lang-open-book" viewBox="0 0 220 140" fill="none">
            <path d="M110 38C82 22 40 22 12 36V122C40 108 82 108 110 124C138 108 180 108 208 122V36C180 22 138 22 110 38Z" fill="#ffffff" fillOpacity=".9" stroke="#2f7a4d" strokeWidth="3" strokeLinejoin="round" />
            <path d="M110 38V124" stroke="#1f5a3a" strokeWidth="3" />
            <path d="M28 54C52 45 80 46 96 55M28 72C52 63 80 64 96 73M28 90C52 81 80 82 96 91M192 54C168 45 140 46 124 55M192 72C168 63 140 64 124 73M192 90C168 81 140 82 124 91" stroke="#5bc58a" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        {displayHeading && (
          <div className="lang-head reveal">
            <h2>{displayHeading}</h2>
            <span className="lang-rule" aria-hidden="true" />
          </div>
        )}

        <ul className="lang-row">
          {languages.map((l, idx) => (
            <li key={l.name} className="reveal">
              <Link
                className={`lang-chip${idx === 0 ? " lang-chip-active" : ""}`}
                href={`/search?language=${encodeURIComponent(l.name)}`}
              >
                <span className="lang-meta">
                  <span className="lang-native">{LANGUAGE_NATIVE[l.name] ?? l.name}</span>
                  <span className="lang-name">{l.name}</span>
                </span>
                <span className="lang-icon">
                  <LandmarkIcon name={l.name} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
