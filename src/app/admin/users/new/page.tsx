import { requireStaff } from "@/lib/session";
import { Flash } from "@/components/flash";
import { createUser } from "@/server/people-actions";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireStaff();
  return (
    <section className="wrap narrow">
      <p className="kicker">New user</p>
      <h1>Add a person.</h1>
      <form className="card form-card" action={createUser} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Title<input name="title" maxLength={80} /></label>
        <label>Password<input name="password" type="password" required minLength={8} maxLength={72} /></label>
        {actor.role === "ADMIN" ? (
          <label>
            Role
            <select name="role" defaultValue="USER">
              <option value="USER">Keeper</option>
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </label>
        ) : (
          <p className="muted">Staff can create keepers only. The role field is not yours to set.</p>
        )}
        <button className="btn" type="submit">Create user</button>
      </form>
    </section>
  );
}
