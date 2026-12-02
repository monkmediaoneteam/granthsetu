import Link from "next/link";

function splitAccent(text: string): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= 1) return [text, ""];
  const last = parts.pop()!;
  return [parts.join(" "), last];
}

export default function AuthorChips({
  authors,
  heading = "Meet the Authors",
  subheading = "A diverse group of writers, thinkers, and subject experts bringing valuable knowledge to you.",
}: {
  authors: { id: string; name: string; photo_url: string | null }[];
  heading?: string;
  subheading?: string;
}) {
  if (!authors.length) return null;
  const initials = (name: string) =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const displayHeading = heading === "Meet the authors" ? "Meet the Authors" : heading;
  const [lead, accent] = splitAccent(displayHeading);

  return (
    <section className="wrap section">
      <div className="authors-band">
        <div className="authors-art" aria-hidden="true">
          <svg viewBox="0 0 380 180" fill="none">
            <path d="M60 0C125 92 230 148 380 164V0H60Z" fill="#e7f3e4" opacity=".75" />
            <g transform="translate(220 34) rotate(-8)">
              <path d="M58 24C42 14 20 14 6 22V76C20 68 42 68 58 78C74 68 96 68 110 76V22C96 14 74 14 58 24Z" fill="#f7fbf6" stroke="#b9d8b5" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M58 24V78M16 34C30 29 44 29 52 35M16 46C30 41 44 41 52 47M16 58C30 53 44 53 52 59M100 34C86 29 72 29 64 35M100 46C86 41 72 41 64 47M100 58C86 53 72 53 64 59" stroke="#cbe3c8" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        <div className="authors-head reveal">
          <div className="authors-eyebrow">
            <span className="authors-rule" aria-hidden="true" />
            <span>Our Team</span>
          </div>
          {displayHeading && (
            <h2>
              <span className="authors-title-lead">{lead}</span>
              {accent && <> <span className="authors-title-accent">{accent}</span></>}
            </h2>
          )}
          {subheading && <p className="authors-sub">{subheading}</p>}
        </div>

        <ul className="author-row">
          {authors.map((a) => (
            <li key={a.id} className="reveal">
              <Link className="author-chip" href={`/authors/${encodeURIComponent(a.id)}`}>
                <span className="author-face">
                  {a.photo_url ? (
                    <img src={a.photo_url} alt="" loading="lazy" />
                  ) : (
                    <span className="author-initials" aria-hidden="true">
                      {initials(a.name)}
                    </span>
                  )}
                </span>
                <span className="author-name">{a.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
