import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/shells";

export const metadata: Metadata = { title: "Server error", robots: { index: false, follow: false } };

export default function ServerErrorPage() {
  return (
    <MarketingShell>
      <section className="narrow section">
        <p className="kicker">Server error</p>
        <h1>The desk could not complete that request.</h1>
        <p className="lede">
          Go back, try the page again, or write through the contact form if the same view keeps failing. Nothing here invents a missing count.
        </p>
        <div className="cluster" style={{ marginTop: "1rem" }}>
          <Link className="btn" href="/">Home</Link>
          <Link className="btn btn-secondary" href="/contact">Contact</Link>
        </div>
      </section>
    </MarketingShell>
  );
}
