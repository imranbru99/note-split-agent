import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Note Split is a notebook desk for people who separate thoughts with a blank line and want the count filed, not summarized.",
};

export default function AboutPage() {
  return (
    <article className="section narrow">
      <p className="kicker">About</p>
      <h1>A desk for the blank line you already type.</h1>
      <div className="prose" style={{ marginTop: "1rem" }}>
        <p>
          Jonah Pell keeps a field notebook. After a long lecture he pastes three blocks separated by blank lines and wants the page to say 3, not a paragraph about what the lecture meant.
          The bindery reminder is one line. It should file as 1. That is the whole product.
        </p>
        <p>
          Note Split is published by Imran Ahmed. The sheet is cream, the rules are graphite, and the left edge is torn the way a page leaves a pad.
          A dark and light toggle sits in the header so the same rules can sit on a charcoal sheet at night.
        </p>
        <p>
          Staff in a reading room can see every pad and file open notes. They cannot change a role or delete a user. Administrators can.
          Messages typed on the contact page stay in the database. Nothing is emailed, uploaded, or sent to a model.
        </p>
        <p>
          Read the <Link href="/method">method</Link>, the <Link href="/examples">examples</Link>, or the <Link href="/blog">journal</Link> if you want the rule in longer form.
        </p>
      </div>
    </article>
  );
}
