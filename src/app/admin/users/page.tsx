import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { ROLE_LABEL } from "@/lib/constants";
import { Flash } from "@/components/flash";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireStaff();
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { notes: true, pads: true } } },
  });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Users</p>
          <h1>People on the desk.</h1>
          {actor.role === "STAFF" ? <p className="lede">Staff cannot edit roles or delete users.</p> : null}
        </div>
        <Link className="btn" href="/admin/users/new">New user</Link>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Notes</th><th>Pads</th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                <td>{user.email}</td>
                <td>{ROLE_LABEL[user.role]}</td>
                <td>{user._count.notes}</td>
                <td>{user._count.pads}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
