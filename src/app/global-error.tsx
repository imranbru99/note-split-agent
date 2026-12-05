"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#141311", color: "#f4eee4", padding: "3rem" }}>
        <p style={{ color: "#c46b5c", letterSpacing: "0.08em", textTransform: "uppercase" }}>Note Split</p>
        <h1>The desk hit an unexpected error.</h1>
        <p>{error.message || "Reload the page to try again."}</p>
        <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.5rem 0.8rem" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
