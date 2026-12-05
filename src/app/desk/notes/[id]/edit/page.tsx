import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canTouch } from "@/lib/access";
import { Flash } from "@/components/flash";
import { updateNote } from "@/server/note-actions";

export default async function EditNotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || !canTouch(user, note.ownerId)) notFound();
  const pads = await prisma.pad.findMany({ where: { ownerId: note.ownerId }, orderBy: { name: "asc" } });
  return (
    <section className="wrap narrow">
      <p className="kicker">Edit</p>
      <h1>{note.title}</h1>
      <form className="card form-card" action={updateNote} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <input type="hidden" name="id" value={note.id} />
        <input type="hidden" name="returnTo" value={`/desk/notes/${note.id}/edit`} />
        <label>Title<input name="title" required minLength={2} maxLength={120} defaultValue={note.title} /></label>
        <label>Margin note<input name="margin" maxLength={240} defaultValue={note.margin} /></label>
        <label>
          Pad
          <select name="padId" defaultValue={note.padId || ""}>
            <option value="">No pad</option>
            {pads.map((pad) => (
              <option key={pad.id} value={pad.id}>{pad.name}</option>
            ))}
          </select>
        </label>
        <label>
          Note
          <textarea name="body" required minLength={1} maxLength={8000} defaultValue={note.body} />
        </label>
        <label className="check">
          <input type="checkbox" name="splitEnabled" defaultChecked={note.splitEnabled} />
          <span>splitEnabled — file the block count.</span>
        </label>
        <label className="check">
          <input type="checkbox" name="closed" defaultChecked={note.closed} />
          <span>Closed — the filing job skips this note.</span>
        </label>
        <button className="btn" type="submit">Save changes</button>
      </form>
    </section>
  );
}
