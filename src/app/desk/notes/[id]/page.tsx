import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canTouch } from "@/lib/access";
import { Flash } from "@/components/flash";
import { NoteSheet } from "@/components/note-sheet";
import { formatWhen } from "@/lib/format";
import { deleteNote, fileNote } from "@/server/note-actions";

export default async function NotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const note = await prisma.note.findUnique({
    where: { id },
    include: {
      owner: true,
      pad: true,
      filings: { orderBy: { createdAt: "desc" }, include: { actor: true } },
    },
  });
  if (!note || !canTouch(user, note.ownerId)) notFound();
  const latest = note.filings[0];
  return (
    <section className="wrap stack">
      <Flash notice={query.notice} error={query.error} />
      <NoteSheet
        title={note.title}
        body={note.body}
        margin={note.margin || undefined}
        splitEnabled={note.splitEnabled}
        filedCount={latest ? latest.blockCount : null}
        heading="h1"
        kicker={`${note.owner.name} · ${note.pad?.name || "No pad"}${note.closed ? " · closed" : ""}`}
      />
      <div className="actions">
        {note.splitEnabled && !note.closed ? (
          <form action={fileNote}>
            <input type="hidden" name="id" value={note.id} />
            <button className="btn" type="submit">File the count</button>
          </form>
        ) : null}
        <Link className="btn btn-secondary" href={`/desk/notes/${note.id}/edit`}>Edit</Link>
      </div>
      <div className="card">
        <h2>Filings</h2>
        {note.filings.length === 0 ? <p className="muted">Nothing filed yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Filed count</th><th>Line</th><th>Source</th><th>Who</th><th>When</th></tr>
              </thead>
              <tbody>
                {note.filings.map((filing) => (
                  <tr key={filing.id}>
                    <td>{filing.blockCount}</td>
                    <td>{filing.line}</td>
                    <td>{filing.source}</td>
                    <td>{filing.actor?.name || "Job"}</td>
                    <td>{formatWhen(filing.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <form className="card form-card" action={deleteNote}>
        <h2>Remove this note</h2>
        <p className="muted">Filings go with it. Confirm before the sheet is torn out.</p>
        <input type="hidden" name="id" value={note.id} />
        <label className="check">
          <input type="checkbox" name="confirm" value="yes" />
          <span>Yes, delete this note.</span>
        </label>
        <button className="btn btn-danger" type="submit">Delete note</button>
      </form>
    </section>
  );
}
