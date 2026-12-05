import type { Metadata } from "next";
import Link from "next/link";
import { NoteSheet } from "@/components/note-sheet";
import { APP_NAME } from "@/lib/constants";
import { BINDERY_NOTE, BINDERY_TITLE, LECTURE_NOTE, LECTURE_TITLE } from "@/lib/samples";
import { readSettings } from "@/lib/settings";
import { SPLIT_COUNT } from "@/lib/split";

export const metadata: Metadata = {
  title: "Paste a note, file the block count",
  description: "Note Split counts non-empty blocks separated by blank lines. A note with no blank line is one block. There is no summary.",
};

export default async function HomePage() {
  const settings = await readSettings();
  const lecture = SPLIT_COUNT(LECTURE_NOTE);
  const bindery = SPLIT_COUNT(BINDERY_NOTE);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: APP_NAME,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    description: settings.tagline,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero wrap">
        <p className="kicker">Torn notebook, graphite rules</p>
        <h1>The blank line is the split.</h1>
        <p className="lede">{settings.tagline}</p>
        <div className="actions" style={{ marginTop: "1.1rem" }}>
          <Link className="btn" href="/register">Open a desk</Link>
          <Link className="btn btn-secondary" href="/method">Read the method</Link>
        </div>
      </section>
      <section className="section wrap grid-2">
        <NoteSheet
          title={LECTURE_TITLE}
          body={LECTURE_NOTE}
          margin="Seeded on the field notebook. Three real blocks, separated by blank lines."
          splitEnabled
          filedCount={lecture}
          kicker="Filed from the seed"
        />
        <div className="stack">
          <NoteSheet
            title={BINDERY_TITLE}
            body={BINDERY_NOTE}
            margin="Seeded on the desk blotter. One line, so the count is 1."
            splitEnabled
            filedCount={bindery}
          />
          <div className="card">
            <h2>What the desk refuses to do</h2>
            <p>It does not summarize the paste, score the writing, or send the note anywhere. SPLIT_COUNT is the number of non-empty blocks left after a blank-line split. Turn <strong>splitEnabled</strong> off and the count stays off the filing list.</p>
            <p className="muted" style={{ marginTop: "0.7rem" }}>Pocket is free. Reading room and Archive are arranged outside this app. There is no checkout.</p>
          </div>
        </div>
      </section>
    </>
  );
}
