import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ownedWhere } from "@/lib/access";
import { Flash } from "@/components/flash";
import { SPLIT_COUNT } from "@/lib/split";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const q = (query.q || "").trim();
  const notes = await prisma.note.findMany({
    where: {
      ...ownedWhere(user),
      ...(q
        ? { OR: [{ title: { contains: q } }, { body: { contains: q } }, { margin: { contains: q } }] }
        : {}),
    },
    include: { pad: true, owner: true, filings: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Notes</p>
          <h1>Every paste on this desk.</h1>
        </div>
        <Link className="btn" href="/desk/notes/new">Paste a note</Link>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <form className="card actions" method="get">
        <label style={{ flex: 1 }}>
          Search
          <input name="q" defaultValue={q} placeholder="Title, margin, or a phrase in the paste" />
        </label>
        <button className="btn" type="submit">Find</button>
      </form>
      <div className="note-list">
        {notes.length === 0 ? <p className="card">No notes match. Paste one and leave a blank line where the next block starts.</p> : null}
        {notes.map((note) => (
          <Link key={note.id} className="note-row" href={`/desk/notes/${note.id}`}>
            <span>
              <strong>{note.title}</strong>
              <span className="row-meta">
                {note.owner.name} · {note.pad?.name || "No pad"} · {note.closed ? "closed" : "open"}
                {note.filings[0] ? ` · filed ${note.filings[0].blockCount}` : " · not filed"}
              </span>
            </span>
            <span className="count">
              <span>Blocks</span>
              <strong>{note.splitEnabled ? SPLIT_COUNT(note.body) : "Off"}</strong>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
