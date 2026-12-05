import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a Note Split keeper account.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="section narrow">
      <p className="kicker">Register</p>
      <h1>Start a pad of your own.</h1>
      <p className="lede">New accounts are keepers. An administrator can change a role later. Staff cannot.</p>
      <form className="card form-card" action={register} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} /></label>
        <button className="btn" type="submit">Create the account</button>
        <p className="muted">Already registered? <Link href="/login">Sign in</Link>.</p>
      </form>
    </section>
  );
}
