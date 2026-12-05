import type { Metadata } from "next";
import { NoteSheet } from "@/components/note-sheet";
import { BINDERY_NOTE, BINDERY_TITLE, LECTURE_NOTE, LECTURE_TITLE, RULE_NOTE, RULE_TITLE } from "@/lib/samples";
import { SPLIT_COUNT } from "@/lib/split";

export const metadata: Metadata = {
  title: "Examples",
  description: "Three seeded shapes: a three-block lecture note, a one-line reminder, and a line with split turned off.",
};

export default function ExamplesPage() {
  const joined = "The ruling is in the first sentence.\nThe seating chart is in the second sentence.";
  return (
    <section className="section wrap stack">
      <div>
        <p className="kicker">Examples</p>
        <h1>Three ways a paste can land.</h1>
        <p className="lede">These sheets use the same SPLIT_COUNT the desk files. The numbers are computed from the text, not typed in as decoration.</p>
      </div>
      <NoteSheet
        title={LECTURE_TITLE}
        body={LECTURE_NOTE}
        margin="Blank lines between three real blocks. Filed count matches the live count."
        splitEnabled
        filedCount={SPLIT_COUNT(LECTURE_NOTE)}
        heading="h2"
      />
      <NoteSheet
        title={BINDERY_TITLE}
        body={BINDERY_NOTE}
        margin="No blank line anywhere in the paste."
        splitEnabled
        filedCount={SPLIT_COUNT(BINDERY_NOTE)}
      />
      <NoteSheet
        title={RULE_TITLE}
        body={RULE_NOTE}
        margin="splitEnabled is off, so this line is not filed even though it would be one block."
        splitEnabled={false}
        filedCount={null}
      />
      <div className="card">
        <h2>A return is not a blank line</h2>
        <p className="muted" style={{ marginTop: "0.45rem" }}>
          This paste has a single line break and no blank line, so SPLIT_COUNT is {SPLIT_COUNT(joined)}.
        </p>
        <pre className="raw-note" style={{ marginTop: "0.6rem" }}>{joined}</pre>
      </div>
    </section>
  );
}
