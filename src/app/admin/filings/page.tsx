import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export default async function AdminFilingsPage() {
  const filings = await prisma.filing.findMany({
    include: { note: true, actor: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Filings</p>
        <h1>The last hundred counts.</h1>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Note</th><th>Filed count</th><th>Line</th><th>Source</th><th>Who</th><th>When</th></tr>
          </thead>
          <tbody>
            {filings.map((filing) => (
              <tr key={filing.id}>
                <td><Link href={`/admin/notes/${filing.noteId}`}>{filing.note.title}</Link></td>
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
