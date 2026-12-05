import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canTouch } from "@/lib/access";
import { Flash } from "@/components/flash";
import { SPLIT_COUNT } from "@/lib/split";
import { deletePad, updatePad } from "@/server/pad-actions";

export default async function PadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const pad = await prisma.pad.findUnique({
    where: { id },
    include: {
      owner: true,
      notes: { include: { filings: { orderBy: { createdAt: "desc" }, take: 1 } }, orderBy: { title: "asc" } },
    },
  });
  if (!pad || !canTouch(user, pad.ownerId)) notFound();
  return (
    <section className="wrap stack">
      <Flash notice={query.notice} error={query.error} />
      <div>
        <p className="kicker">{pad.owner.name}</p>
        <h1>{pad.name}</h1>
        <p className="lede">{pad.detail || "No detail yet."}</p>
      </div>
      <div className="note-list">
        {pad.notes.length === 0 ? <p className="card">No notes on this pad yet.</p> : null}
        {pad.notes.map((note) => (
          <Link key={note.id} className="note-row" href={`/desk/notes/${note.id}`}>
            <span>
              <strong>{note.title}</strong>
              <span className="row-meta">{note.splitEnabled ? "split on" : "split off"}{note.filings[0] ? ` · filed ${note.filings[0].blockCount}` : ""}</span>
            </span>
            <span className="count"><span>Blocks</span><strong>{note.splitEnabled ? SPLIT_COUNT(note.body) : "Off"}</strong></span>
          </Link>
        ))}
      </div>
      <form className="card form-card" action={updatePad}>
        <h2>Edit the pad</h2>
        <input type="hidden" name="id" value={pad.id} />
        <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={pad.name} /></label>
        <label>Detail<textarea name="detail" maxLength={240} defaultValue={pad.detail} /></label>
        <button className="btn" type="submit">Save pad</button>
      </form>
      <form className="card form-card" action={deletePad}>
        <h2>Remove the pad</h2>
        <p className="muted">Notes stay on the desk, unassigned.</p>
        <input type="hidden" name="id" value={pad.id} />
        <label className="check">
          <input type="checkbox" name="confirm" value="yes" />
          <span>Yes, delete this pad.</span>
        </label>
        <button className="btn btn-danger" type="submit">Delete pad</button>
      </form>
    </section>
  );
}
