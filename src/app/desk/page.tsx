import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ownedWhere } from "@/lib/access";
import { SPLIT_COUNT } from "@/lib/split";
import { formatWhen } from "@/lib/format";

export default async function DeskHomePage() {
  const user = await requireUser();
  const where = ownedWhere(user);
  const [notes, pads, filings] = await Promise.all([
    prisma.note.findMany({
      where,
      include: { pad: true, filings: { orderBy: { createdAt: "desc" }, take: 1 } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.pad.count({ where }),
    prisma.filing.findMany({
      where: { note: where },
      include: { note: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);
  const openSplits = notes.filter((note) => note.splitEnabled && !note.closed).length;
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Today</p>
          <h1>{user.name.split(" ")[0]}, the sheet is open.</h1>
          <p className="lede">Paste a note, leave a blank line where the next block starts, and file the count when you want it stored.</p>
        </div>
        <Link className="btn" href="/desk/notes/new">Paste a note</Link>
      </div>
      <div className="stat-row">
        <article className="card stat"><span className="muted">Notes</span><strong>{notes.length}</strong></article>
        <article className="card stat"><span className="muted">Open splits</span><strong>{openSplits}</strong></article>
        <article className="card stat"><span className="muted">Pads</span><strong>{pads}</strong></article>
        <article className="card stat"><span className="muted">Recent filings</span><strong>{filings.length}</strong></article>
      </div>
      <div className="note-list">
        {notes.slice(0, 6).map((note) => {
          const live = note.splitEnabled ? SPLIT_COUNT(note.body) : null;
          const filed = note.filings[0]?.blockCount;
          return (
            <Link key={note.id} className="note-row" href={`/desk/notes/${note.id}`}>
              <span>
                <strong>{note.title}</strong>
                <span className="row-meta">
                  {note.pad?.name || "No pad"} · {note.splitEnabled ? "split on" : "split off"}
                  {typeof filed === "number" ? ` · filed ${filed}` : ""}
                </span>
              </span>
              <span className="count">
                <span>Blocks</span>
                <strong>{live === null ? "Off" : live}</strong>
              </span>
            </Link>
          );
        })}
      </div>
      {filings.length > 0 ? (
        <div className="card">
          <h2>Latest filed counts</h2>
          <ul>
            {filings.map((filing) => (
              <li key={filing.id}>
                <Link href={`/desk/notes/${filing.noteId}`}>{filing.note.title}</Link>
                {` · Filed count: ${filing.blockCount} · ${formatWhen(filing.createdAt)}`}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
