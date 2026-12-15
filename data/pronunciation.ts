import type { IPACardData, PronunciationPart } from '../types';

// Only tag explicit IPA fragments. Punctuation in ordinary prose stays untouched.
export function splitAnnotatedText(text: string, fragments: readonly string[]): PronunciationPart[] {
  const parts: PronunciationPart[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    let next = -1;
    let fragment = '';
    for (const candidate of fragments) {
      let index = candidate ? text.indexOf(candidate, cursor) : -1;
      // A literal single-letter annotation must not match inside English prose.
      if (candidate.length === 1) {
        while (index !== -1 && ((index > 0 && /[\p{L}\p{M}]/u.test(text[index - 1]))
          || (index + 1 < text.length && /[\p{L}\p{M}]/u.test(text[index + 1])))) index = text.indexOf(candidate, index + 1);
      }
      if (index !== -1 && (next === -1 || index < next || (index === next && candidate.length > fragment.length))) {
        next = index; fragment = candidate;
      }
    }
    if (next === -1) { parts.push({ kind: 'text', text: text.slice(cursor) }); break; }
    if (next > cursor) parts.push({ kind: 'text', text: text.slice(cursor, next) });
    parts.push({ kind: 'ipa', text: fragment });
    cursor = next + fragment.length;
  }
  return parts;
}

export function pronunciationContent(card: Pick<IPACardData, 'pronunciationTip' | 'tipIPA' | 'examples'>) {
  return {
    tip: splitAnnotatedText(card.pronunciationTip, card.tipIPA ?? []),
    examples: card.examples,
  };
}
