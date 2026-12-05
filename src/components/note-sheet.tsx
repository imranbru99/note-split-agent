import { SPLIT_COUNT, splitBlocks } from "@/lib/split";

export function NoteSheet({
  title,
  body,
  margin,
  splitEnabled,
  filedCount,
  kicker,
  heading = "h2",
}: {
  title: string;
  body: string;
  margin?: string;
  splitEnabled: boolean;
  filedCount?: number | null;
  kicker?: string;
  heading?: "h1" | "h2";
}) {
  const blocks = splitBlocks(body);
  const count = SPLIT_COUNT(body);
  const Heading = heading === "h1" ? "h1" : "h2";
  return (
    <article className="leaf">
      <header className="leaf-top">
        <div>
          <p className="kicker">{kicker || (splitEnabled ? "splitEnabled on" : "splitEnabled off")}</p>
          <Heading>{title}</Heading>
          {margin ? <p className="muted leaf-margin">{margin}</p> : null}
        </div>
        <p className="count" aria-label={splitEnabled ? `${count} blocks` : "Split off"}>
          <span>Blocks</span>
          <strong>{splitEnabled ? count : "Off"}</strong>
          <em>{splitEnabled ? "live count" : "not filed"}</em>
        </p>
      </header>
      <div className="sheet">
        <pre className="raw-note">{body}</pre>
      </div>
      {blocks.length > 0 ? (
        <ol className="blocks">
          {blocks.map((block, index) => (
            <li key={`${index}-${block.slice(0, 24)}`}>
              <span>{index + 1}</span>
              <p>{block}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="muted">This paste has no non-empty block.</p>
      )}
      {typeof filedCount === "number" ? (
        <p className="filed">Filed count: {filedCount}</p>
      ) : (
        <p className="filed muted">No count filed yet.</p>
      )}
    </article>
  );
}
