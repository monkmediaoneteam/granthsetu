"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    setEmail("");
  }

  return (
    <div className="footer-stay">
      <div className="footer-stay-head">
        <span className="footer-stay-icon" aria-hidden="true">
          <Mail size={16} strokeWidth={2} />
        </span>
        <div>
          <strong>Stay Updated</strong>
          <p>Get new releases, offers and reading recommendations.</p>
        </div>
      </div>
      {sent ? (
        <p className="footer-stay-ok" role="status">Thanks for subscribing! We&apos;ll keep you posted.</p>
      ) : (
        <form className="footer-stay-form" onSubmit={onSubmit}>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address for updates"
          />
          <button type="submit" aria-label="Subscribe">
            <Send size={15} strokeWidth={2.2} />
          </button>
        </form>
      )}
    </div>
  );
}
