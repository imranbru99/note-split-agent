import Link from "next/link";
import { MarketingShell } from "@/components/shells";

export default function NotFound() {
  return (
    <MarketingShell>
      <section className="narrow section">
        <p className="kicker">Missing page</p>
        <h1>That address is not on the desk.</h1>
        <p className="lede">The link may be old, or the note may have been deleted.</p>
        <div className="cluster" style={{ marginTop: "1rem" }}>
          <Link className="btn" href="/">Home</Link>
          <Link className="btn btn-secondary" href="/desk">Desk</Link>
        </div>
      </section>
    </MarketingShell>
  );
}
