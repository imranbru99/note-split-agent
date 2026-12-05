import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell } from "@/components/shells";

export const metadata: Metadata = { title: "Forbidden", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <MarketingShell>
      <section className="narrow section">
        <p className="kicker">Forbidden</p>
        <h1>That area is for staff and administrators.</h1>
        <p className="lede">Keepers paste their own notes. Role changes and user deletion stay with an administrator.</p>
        <div className="cluster" style={{ marginTop: "1rem" }}>
          <Link className="btn" href="/desk">Back to the desk</Link>
          <Link className="btn btn-secondary" href="/">Home</Link>
        </div>
      </section>
    </MarketingShell>
  );
}
