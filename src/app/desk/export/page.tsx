import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ownedWhere, canManage } from "@/lib/access";
import { SPLIT_COUNT } from "@/lib/split";

export default async function ExportPage() {
  const user = await requireUser();
  const notes = await prisma.note.findMany({
    where: ownedWhere(user),
    include: { owner: true, pad: true, filings: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { title: "asc" },
    take: 20,
  });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">CSV</p>
          <h1>{canManage(user.role) ? "Every note on the desk." : "Your notes."}</h1>
          <p className="lede">The file includes the live block count, the latest filed count, the splitEnabled flag, and the paste.</p>
        </div>
        <a className="btn" href="/api/notes/export">Download notes.csv</a>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Title</th><th>Owner</th><th>Pad</th><th>Split</th><th>Live</th><th>Filed</th></tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td><Link href={`/desk/notes/${note.id}`}>{note.title}</Link></td>
                <td>{note.owner.name}</td>
                <td>{note.pad?.name || ""}</td>
                <td>{note.splitEnabled ? "on" : "off"}</td>
                <td>{note.splitEnabled ? SPLIT_COUNT(note.body) : ""}</td>
                <td>{note.filings[0]?.blockCount ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
