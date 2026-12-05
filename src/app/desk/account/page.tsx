import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ROLE_BLURB, ROLE_LABEL } from "@/lib/constants";
import { Flash } from "@/components/flash";
import { changePassword, updateAccount } from "@/server/account-actions";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const session = await requireUser();
  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return null;
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Account</p>
        <h1>{user.name}</h1>
        <p className="lede">{user.email} · {ROLE_LABEL[user.role]}. {ROLE_BLURB[user.role]}</p>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <form className="card form-card" action={updateAccount}>
        <h2>Name and title</h2>
        <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user.name} /></label>
        <label>Title<input name="title" maxLength={80} defaultValue={user.title} /></label>
        <button className="btn" type="submit">Save account</button>
      </form>
      <form className="card form-card" action={changePassword}>
        <h2>Password</h2>
        <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
        <label>New password<input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} /></label>
        <button className="btn" type="submit">Change password</button>
      </form>
    </section>
  );
}
