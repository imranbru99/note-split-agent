import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about blank-line splits, the splitEnabled flag, filings, staff limits, and what Note Split does not do.",
};

const QUESTIONS = [
  {
    q: "What counts as a blank line?",
    a: "A line with nothing on it, or only spaces and tabs. Note Split splits there and drops the empty pieces. Ordinary line breaks inside a paragraph stay inside that block.",
  },
  {
    q: "What if my note has no blank line?",
    a: "It is 1 block, as long as it contains something other than whitespace. Bindery before noon is the seeded example, and its filed count is 1.",
  },
  {
    q: "Does the desk summarize the note?",
    a: "No. There is no summary model. The paste stays as you wrote it. The only derived value is SPLIT_COUNT, the number of non-empty blocks.",
  },
  {
    q: "What does splitEnabled do?",
    a: "When the flag is on, you can file the count and the job FILE_BLOCK_COUNTS will include the note if it is still open. When the flag is off, the sheet says Off and both the button and the job skip it.",
  },
  {
    q: "Is the number on the sheet the filed count?",
    a: "The large number is live. Filed count is the latest snapshot in the filing list. Edit the paste and the live number moves. File again when you want the snapshot to catch up.",
  },
  {
    q: "Can staff delete a user or change a role?",
    a: "No. Those actions are refused in the server actions, not only hidden in the form. Staff can still read pads, file open notes, edit journal posts, and answer messages.",
  },
  {
    q: "Where do messages and payments go?",
    a: "Messages stay on this desk. Note Split does not send email. Plans that mention a price are arranged outside the app. There is no checkout.",
  },
];

export default function FaqPage() {
  return (
    <section className="section narrow">
      <p className="kicker">FAQ</p>
      <h1>Questions the desk can answer without a model.</h1>
      <div className="faq stack" style={{ marginTop: "1.1rem" }}>
        {QUESTIONS.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
