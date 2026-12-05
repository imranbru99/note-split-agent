import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { Flash } from "@/components/flash";
import { createNote } from "@/server/note-actions";

export default async function NewNotePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const pads = await prisma.pad.findMany({ where: { ownerId: user.id }, orderBy: { name: "asc" } });
  return (
    <section className="wrap narrow">
      <p className="kicker">New note</p>
      <h1>Paste the note.</h1>
      <p className="lede">Leave a blank line between blocks. A note with no blank line is one block.</p>
      <form className="card form-card" action={createNote} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Title<input name="title" required minLength={2} maxLength={120} /></label>
        <label>Margin note<input name="margin" maxLength={240} placeholder="Optional pencil line" /></label>
        <label>
          Pad
          <select name="padId" defaultValue="">
            <option value="">No pad</option>
            {pads.map((pad) => (
              <option key={pad.id} value={pad.id}>{pad.name}</option>
            ))}
          </select>
        </label>
        <label>
          Note
          <textarea name="body" required minLength={1} maxLength={8000} placeholder={"First block.\n\nSecond block."} />
        </label>
        <label className="check">
          <input type="checkbox" name="splitEnabled" defaultChecked />
          <span>splitEnabled — file the block count. Off keeps the note and skips filing.</span>
        </label>
        <button className="btn" type="submit">Save the note</button>
      </form>
    </section>
  );
}
