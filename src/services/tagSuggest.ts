const STOP_WORDS = new Set([
  "する", "なる", "ある", "いる", "できる", "ない", "ため", "こと", "もの",
  "これ", "それ", "あれ", "とき", "ので", "のに", "では", "から", "まで",
  "について", "によって", "として", "に対する", "に関する", "the", "a", "an",
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "can", "could", "may", "might",
  "this", "that", "these", "those", "it", "its", "and", "or", "but", "in",
  "on", "at", "to", "for", "of", "with", "by", "from", "into", "about",
]);

function tokenize(text: string): string[] {
  // Match Japanese words (kanji/kana sequences) and English words
  const tokens: string[] = [];
  const regex = /[\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff]+|[a-zA-Z]+/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    tokens.push(m[0].toLowerCase());
  }
  return tokens;
}

export function suggestTags(
  text: string,
  existingTags: string[],
  maxSuggestions = 3
): string[] {
  const tokens = tokenize(text).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  // Count frequency
  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) ?? 0) + 1);
  }

  // Score: prefer longer tokens and higher frequency
  const scored = [...freq.entries()]
    .map(([word, count]) => ({ word, score: count * Math.log(word.length + 1) }))
    .sort((a, b) => b.score - a.score);

  // Combine with matching existing tags
  const matchedExisting = existingTags.filter((tag) =>
    tokens.some((t) => tag.includes(t) || t.includes(tag))
  );

  const suggestions = new Set<string>();
  for (const s of scored) suggestions.add(s.word);
  for (const t of matchedExisting) suggestions.add(t);

  return [...suggestions].slice(0, maxSuggestions);
}
