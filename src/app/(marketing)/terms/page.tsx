import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using Note Split. The block count is mechanical. The app is not a summary service and does not take payment.",
};

export default function TermsPage() {
  return (
    <article className="section narrow prose">
      <p className="kicker">Terms</p>
      <h1>The count is the count of the blocks you left.</h1>
      <p>
        Note Split is a desk for pasted notes. SPLIT_COUNT tells you how many non-empty blocks remain after a blank-line split.
        It is not legal advice, not a grade, and not a summary of what the note means. You are responsible for the text you paste.
      </p>
      <p>
        Keepers may edit and delete their own notes and pads. Staff may work across the desk but may not edit roles or delete users.
        Administrators may change roles and delete accounts that no longer own notes or pads. The last administrator cannot be removed.
      </p>
      <p>
        Plans that show a price are descriptions. This app does not collect payment. If a reading room pays for Archive, that arrangement happens outside Note Split.
        The service can be interrupted for maintenance. Filings already stored remain in the database until someone deletes the note.
      </p>
      <p>
        Do not use the desk to store secrets you cannot afford to keep on a single SQLite file, and do not paste material you do not have the right to keep.
        These terms are the working rules of this app, published by Imran Ahmed.
      </p>
    </article>
  );
}
