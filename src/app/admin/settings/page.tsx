import { Flash } from "@/components/flash";
import { readSettings } from "@/lib/settings";
import { updateSettings } from "@/server/content-actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const settings = await readSettings();
  return (
    <section className="wrap narrow">
      <p className="kicker">Settings</p>
      <h1>The line on the home page.</h1>
      <form className="card form-card" action={updateSettings} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Tagline<textarea name="tagline" required minLength={8} maxLength={180} defaultValue={settings.tagline} /></label>
        <label>Support note<textarea name="supportNote" required minLength={8} maxLength={280} defaultValue={settings.supportNote} /></label>
        <button className="btn" type="submit">Save settings</button>
      </form>
    </section>
  );
}
