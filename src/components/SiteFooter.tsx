import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  Briefcase,
  Cpu,
  FlaskConical,
  Headphones,
  Heart,
  Landmark,
  Leaf,
  Lightbulb,
  PenLine,
  Search,
  ShoppingCart,
  Smile,
  Sprout,
  User,
} from "lucide-react";
import FooterNewsletter from "./FooterNewsletter";

function CategoryIcon({ slug, name }: { slug: string; name: string }) {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes("mystery") || key.includes("thriller")) return <Search size={18} strokeWidth={1.8} />;
  if (key.includes("romance")) return <Heart size={18} strokeWidth={1.8} />;
  if (key.includes("science")) return <FlaskConical size={18} strokeWidth={1.8} />;
  if (key.includes("health") || key.includes("wellness")) return <Leaf size={18} strokeWidth={1.8} />;
  if (key.includes("ayurveda")) return <Sprout size={18} strokeWidth={1.8} />;
  if (key.includes("business")) return <Briefcase size={18} strokeWidth={1.8} />;
  if (key.includes("self")) return <Lightbulb size={18} strokeWidth={1.8} />;
  if (key.includes("history")) return <Landmark size={18} strokeWidth={1.8} />;
  if (key.includes("child")) return <Smile size={18} strokeWidth={1.8} />;
  if (key.includes("bio")) return <User size={18} strokeWidth={1.8} />;
  if (key.includes("tech")) return <Cpu size={18} strokeWidth={1.8} />;
  return <BookOpen size={18} strokeWidth={1.8} />;
}

export default function SiteFooter({ name, categories }: { name: string; categories: { slug: string; name: string }[] }) {
  const [brand, by] = name.includes(" by ") ? [name.split(" by ")[0], name.split(" by ").slice(1).join(" by ")] : [name, ""];
  const cols: [string, typeof ShoppingCart, [string, string][]][] = [
    ["Shop", ShoppingCart, [["All E-books", "/search"], ["New Releases", "/search?sort=new"], ["Bestsellers", "/search?sort=bestsellers"], ["Offers", "/search?offer=1"], ["By Category", "/#categories"]]],
    ["Account", User, [["My Library", "/library"], ["Orders", "/library"], ["Wishlist", "/wishlist"], ["Sign In / Sign Up", "/login"]]],
    ["Help", Headphones, [["Delivery", "/delivery-policy"], ["Refund & Returns", "/refund-policy"], ["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"], ["Contact Us", "/publish"]]],
    ["Authors", PenLine, [["Publish with us", "/publish"], ["Workspace", "/author"]]],
  ];

  return (
    <footer className="site-footer">
      <svg className="footer-top-wave" viewBox="0 0 600 90" fill="none" aria-hidden="true">
        <path d="M0 0C160 55 380 80 600 20V0H0Z" fill="#e5f1e0" opacity=".6" />
      </svg>
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <div>
                <Link href="/" className="logo">
                  <span className="logo-word footer-logo">
                    <img src="/assets/granthsetu-logo.webp" alt={brand} width={160} height={68} style={{ height: 48, width: "auto" }} />
                  </span>
                  {by && <span className="eyebrow">By {by}</span>}
                </Link>
                <p className="footer-about">A digital e-book platform that connects you to knowledge, stories and learning anytime, anywhere.</p>
              </div>
              <svg className="footer-book-art" viewBox="0 0 120 80" fill="none" aria-hidden="true">
                <path d="M60 22C44 12 20 12 6 20V68C20 60 44 60 60 70C76 60 100 60 114 68V20C100 12 76 12 60 22Z" fill="#fff" stroke="#b9c9b2" strokeWidth="2" />
                <path d="M60 22V70M16 32C30 27 44 27 53 33M16 44C30 39 44 39 53 45M16 56C30 51 44 51 53 57M104 32C90 27 76 27 67 33M104 44C90 39 76 39 67 45M104 56C90 51 76 51 67 57" stroke="#c8d6c2" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <FooterNewsletter />
          </div>

          {cols.map(([title, Icon, links]) => (
            <div key={title} className="footer-col">
              <h2>
                <span className="footer-col-icon" aria-hidden="true">
                  <Icon size={15} strokeWidth={2} />
                </span>
                <span>{title}</span>
              </h2>
              <ul>
                {links.map(([label, href]) => (
                  <li key={`${title}-${label}`}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* {categories.length > 0 && (
          <div className="popular">
            <h2>
              <Bookmark size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>Popular Categories</span>
            </h2>
            <ul>
              {categories.slice(0, 12).map((c) => (
                <li key={c.slug}>
                  <Link className="pop-card" href={`/category/${c.slug}`}>
                    <span className="pop-icon" aria-hidden="true">
                      <CategoryIcon slug={c.slug} name={c.name} />
                    </span>
                    <span className="pop-name">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )} */}
      </div>

      {/* <div className="footer-wave-bar">
        <svg className="footer-wave-svg" viewBox="0 0 1440 36" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 18C280 0 560 32 900 18C1160 7 1320 10 1440 20V36H0V18Z" fill="#12401d" />
        </svg>
        <div className="footer-legal-inner">
          <div className="wrap footer-legal">
            <span>© {new Date().getFullYear()} {name}. All rights reserved.</span>
            <span>Digital e-book store &nbsp;|&nbsp; Read · Learn · Explore · Grow</span>
          </div>
        </div>
      </div> */}
    </footer>
  );
}
