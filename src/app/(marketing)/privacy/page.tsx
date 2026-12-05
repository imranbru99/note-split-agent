import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Note Split stores: account details, pasted notes, filings, and contact messages. No email delivery and no model.",
};

export default function PrivacyPage() {
  return (
    <article className="section narrow prose">
      <p className="kicker">Privacy</p>
      <h1>Notes stay in the SQLite file on this desk.</h1>
      <p>
        An account stores your name, email, a bcrypt password hash, a role, and an optional title. The session is an httpOnly cookie signed with HS256.
        It lasts seven days. Sign out deletes the cookie.
      </p>
      <p>
        A note stores the title, the paste, an optional margin line, the pad it sits on, the splitEnabled flag, and whether it is closed.
        A filing stores the block count, the short line, who filed it when someone was signed in, and whether the source was the desk, the seed, or the job.
      </p>
      <p>
        Contact messages store the name, email, topic, and body you typed, plus a status staff can change. The app does not send those messages by email.
        There is no file upload, no payment card, and no request to a live model. CSV export is a download of notes you are allowed to see.
      </p>
      <p>
        Administrators can delete an empty account. Staff cannot. If you want a note removed, delete it from the desk or ask an administrator through the contact form.
        The publisher is Imran Ahmed, me@imrandev.bd.
      </p>
    </article>
  );
}
