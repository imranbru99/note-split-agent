import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Note Split desk.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; next?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="section narrow">
      <p className="kicker">Sign in</p>
      <h1>Open the notebook.</h1>
      <form className="card form-card" action={login} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <input type="hidden" name="next" value={query.next || "/desk"} />
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn" type="submit">Sign in</button>
        <p className="muted">No account yet? <Link href="/register">Register as a keeper</Link>.</p>
      </form>
    </section>
  );
}
