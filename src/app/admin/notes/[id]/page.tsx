import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NoteSheet } from "@/components/note-sheet";
import { formatWhen } from "@/lib/format";

export default async function AdminNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await prisma.note.findUnique({
    where: { id },
    include: {
      owner: true,
      pad: true,
      filings: { orderBy: { createdAt: "desc" }, include: { actor: true } },
    },
  });
  if (!note) notFound();
  return (
    <section className="wrap stack">
      <NoteSheet
        title={note.title}
        body={note.body}
        margin={note.margin || undefined}
        splitEnabled={note.splitEnabled}
        filedCount={note.filings[0]?.blockCount ?? null}
        heading="h1"
        kicker={`${note.owner.name} · ${note.pad?.name || "No pad"}`}
      />
      <p><Link className="btn" href={`/desk/notes/${note.id}`}>Open on the desk</Link></p>
      <div className="card table-wrap">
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
    </section>
  );
}
