import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { ROLE_LABEL } from "@/lib/constants";
import { Flash } from "@/components/flash";
import { deleteUser, updateUser } from "@/server/people-actions";

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const actor = await requireStaff();
  const user = await prisma.user.findUnique({
    where: { id },
    include: { _count: { select: { notes: true, pads: true } } },
  });
  if (!user) notFound();
  return (
    <section className="wrap narrow stack">
      <div>
        <p className="kicker">{ROLE_LABEL[user.role]}</p>
        <h1>{user.name}</h1>
        <p className="lede">{user._count.notes} notes · {user._count.pads} pads</p>
      </div>
      <form className="card form-card" action={updateUser}>
        <Flash notice={query.notice} error={query.error} />
        <input type="hidden" name="id" value={user.id} />
        <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user.name} /></label>
        <label>Email<input name="email" type="email" required defaultValue={user.email} /></label>
        <label>Title<input name="title" maxLength={80} defaultValue={user.title} /></label>
        <label>New password<input name="password" type="password" minLength={8} maxLength={72} placeholder="Leave blank to keep the current password" /></label>
        {actor.role === "ADMIN" ? (
          <label>
            Role
            <select name="role" defaultValue={user.role}>
              <option value="USER">Keeper</option>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </label>
        ) : (
          <p className="muted">Role stays {ROLE_LABEL[user.role]}. Staff cannot edit roles.</p>
        )}
        <button className="btn" type="submit">Save user</button>
      </form>
      {actor.role === "ADMIN" ? (
        <form className="card form-card" action={deleteUser}>
          <h2>Delete this account</h2>
          <p className="muted">Only an empty account can be deleted. Notes and pads must be moved first.</p>
          <input type="hidden" name="id" value={user.id} />
          <label className="check">
            <input type="checkbox" name="confirm" value="yes" />
            <span>Yes, delete this user.</span>
          </label>
          <button className="btn btn-danger" type="submit">Delete user</button>
        </form>
      ) : (
        <p className="card">Staff cannot delete users.</p>
      )}
    </section>
  );
}
