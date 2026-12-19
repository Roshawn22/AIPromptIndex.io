// Keep the exact original whitespace. A single changed span per side keeps work linear
// even for long pasted documents, including repeated words and reordered passages.
export function changedPassage(original: string, revised: string) {
  const tokenize = (text: string) => text.match(/\s+|[\p{L}\p{M}\p{N}_]+|[^\s]/gu) ?? [];
  const a = tokenize(original);
  const b = tokenize(revised);
  let start = 0;
  const length = Math.min(a.length, b.length);
  while (start < length && a[start] === b[start]) start++;
  let end = 0;
  while (end < length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return {
    removed: a.slice(start, a.length - end).join(''),
    added: b.slice(start, b.length - end).join(''),
  };
}
