/**
 * Split a pasted note on blank lines and return the non-empty blocks.
 * A line that contains only spaces or tabs counts as blank.
 * A note with no blank line is one block. Whitespace-only text is zero blocks.
 */
export function splitBlocks(raw: string): string[] {
  const text = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!text.trim()) return [];
  return text
    .split(/\n(?:[ \t]*\n)+/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
}

/** How many non-empty blocks remain after a blank-line split. */
export function SPLIT_COUNT(raw: string): number {
  return splitBlocks(raw).length;
}

export function filedLine(count: number): string {
  return count === 1 ? "1 block" : `${count} blocks`;
}
