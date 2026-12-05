import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SPLIT_COUNT } from "@/lib/split";
import { Flash } from "@/components/flash";

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const notes = await prisma.note.findMany({
    include: { owner: true, pad: true, filings: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Notes</p>
        <h1>Every paste.</h1>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Title</th><th>Owner</th><th>Pad</th><th>Flag</th><th>Live</th><th>Filed</th></tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td><Link href={`/admin/notes/${note.id}`}>{note.title}</Link></td>
                <td>{note.owner.name}</td>
                <td>{note.pad?.name || ""}</td>
                <td>{note.splitEnabled ? "on" : "off"}{note.closed ? " · closed" : ""}</td>
                <td>{SPLIT_COUNT(note.body)}</td>
                <td>{note.filings[0]?.blockCount ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
