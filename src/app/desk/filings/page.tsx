import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ownedWhere } from "@/lib/access";
import { formatWhen } from "@/lib/format";

export default async function FilingsPage() {
  const user = await requireUser();
  const filings = await prisma.filing.findMany({
    where: { note: ownedWhere(user) },
    include: { note: true, actor: true },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Filings</p>
        <h1>Stored block counts.</h1>
        <p className="lede">Each row is a snapshot. The newest row for a note is the filed count quoted on the sheet.</p>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Note</th><th>Filed count</th><th>Line</th><th>Source</th><th>Who</th><th>When</th></tr>
          </thead>
          <tbody>
            {filings.map((filing) => (
              <tr key={filing.id}>
                <td><Link href={`/desk/notes/${filing.noteId}`}>{filing.note.title}</Link></td>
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
