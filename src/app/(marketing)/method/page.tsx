import type { Metadata } from "next";
import { BINDERY_NOTE, LECTURE_NOTE } from "@/lib/samples";
import { SPLIT_COUNT, splitBlocks } from "@/lib/split";

export const metadata: Metadata = {
  title: "Method",
  description: "How Note Split counts non-empty blocks separated by blank lines, and when splitEnabled stays off.",
};

export default function MethodPage() {
  const lecture = SPLIT_COUNT(LECTURE_NOTE);
  const blocks = splitBlocks(LECTURE_NOTE);
  const bindery = SPLIT_COUNT(BINDERY_NOTE);
  const sameBlock = SPLIT_COUNT("First sentence of the block.\nSecond sentence of the same block.");

  return (
    <article className="section narrow">
      <p className="kicker">Method</p>
      <h1>SPLIT_COUNT is a blank-line count.</h1>
      <div className="prose" style={{ marginTop: "1rem" }}>
        <p>
          Paste the note. Note Split splits the text wherever a blank line appears, then counts the pieces that still contain words.
          A line of spaces counts as blank. A single return does not. A note with no blank line is 1 block. A paste that is only whitespace is 0.
        </p>
        <p>
          The lecture note on the home page is {lecture} blocks: {blocks.map((block, index) => `${index + 1}. ${block.split(".")[0]}`).join(" ")}.
          The bindery reminder is one line and files as {bindery}. Two sentences separated only by a single return stay one block, and that sample counts as {sameBlock}.
        </p>
        <p>
          The number on the sheet is live. It changes when you edit the paste. The filed count is the snapshot written by File the count, or by the job FILE_BLOCK_COUNTS.
          The job walks every open note with splitEnabled on and at least one block. It skips closed notes and notes with the flag off. It does not call a model.
        </p>
        <p>
          There is no summary. The original sentences stay on the ruled sheet. The filing stores an integer and a short line such as “{lecture} blocks” or “{bindery} block”.
          Earlier filings remain so you can see the count from the last time you pressed the button.
        </p>
      </div>
    </article>
  );
}
