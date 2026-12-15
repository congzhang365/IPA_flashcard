import type { IPACardData, LexicalExample } from '../types';

export const reviewPrefix = 'ipa365.author.pronunciation.v1.';
export const statuses = { pending: 'Unreviewed', approved: 'Approved', revision: 'Needs revision' };
export type Status = keyof typeof statuses;
export type Content = Pick<IPACardData, 'pronunciationTip' | 'tipIPA' | 'examples'> & { tipSource?: string };
export interface Review {
  original: Content;
  draft: Content;
  status: Status;
  note: string;
}
export type Reviews = Record<string, Review>;

export function initialReview(card: IPACardData): Review {
  // Recordings are resolved from the current wording, never copied into editable drafts.
  const examples = card.examples.map(({recording, ...example}) => example);
  const original = { pronunciationTip: card.pronunciationTip, tipIPA: card.tipIPA, examples };
  return { original, draft: original, status: 'pending', note: '' };
}

// Re-entering an optional field can change object key order without changing the text.
const exampleFields = (e: LexicalExample) => [e.language,e.variety || '',e.word,e.ipa,e.alternativeIPA || '',e.meaning,e.phonetic || '',e.phoneticLabel || '',e.source];
function contentKey(c: Content) {
  return JSON.stringify([c.pronunciationTip,c.tipSource || '',c.tipIPA || [],c.examples.map(exampleFields)]);
}
export const changed = (r: Review) => r.draft !== r.original && contentKey(r.draft) !== contentKey(r.original);
export const hasWork = (r: Review) => changed(r) || !!r.note || r.status !== 'pending';

export function revise(r: Review, patch: Partial<Content>): Review {
  return { ...r, draft: { ...r.draft, ...patch }, status: r.status === 'approved' ? 'pending' : r.status };
}

export function sourceUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url;
  } catch { /* A partially typed link is still a valid draft. */ }
  return null;
}

export function problems(card: IPACardData, draft: Content): string[] {
  const issues = [];
  if (!draft.pronunciationTip.trim()) issues.push('Enter a tip.');
  if (draft.tipSource && !sourceUrl(draft.tipSource)) issues.push('Use an HTTPS link for the tip source.');
  if (draft.examples.length < 1 || draft.examples.length > 2) issues.push('Include one or two examples.');
  draft.examples.forEach((e, index) => {
    const message = 'Example ' + (index + 1) + ' · ';
    if (!e.word.trim() || !e.language.trim() || !e.meaning.trim()) issues.push(message + 'Enter a language, word and meaning.');
    if (!/^\/[^/\[\]]+\/$/.test(e.ipa) || !e.ipa.slice(1,-1).trim()) issues.push(message + 'Check the broad IPA.');
    if (e.alternativeIPA && (!/^\/[^/\[\]]+\/$/.test(e.alternativeIPA) || !e.alternativeIPA.slice(1,-1).trim()
        || e.alternativeIPA.normalize('NFC') === e.ipa.normalize('NFC')))
      issues.push(message + 'Use a different /transcription/ for the alternative IPA.');
    if ((e.phonetic || e.phoneticLabel) && (!/^\[[^\[\]]+\]$/.test(e.phonetic || '') || !e.phonetic?.slice(1,-1).trim()))
      issues.push(message + 'Check the phonetic detail.');
    if (!sourceUrl(e.source)) issues.push(message + 'Enter an HTTPS source link.');
    const target = card.symbol.replace('˘','\u0306').normalize('NFD');
    if (![e.ipa,e.alternativeIPA || '',e.phonetic || ''].some(value => value.normalize('NFD').includes(target)))
      issues.push(message + 'Include the target in at least one transcription.');
  });
  return issues;
}

function isContent(c: Content) {
  return c && typeof c.pronunciationTip === 'string' && (c.tipSource == null || typeof c.tipSource === 'string')
    && (c.tipIPA == null || (Array.isArray(c.tipIPA) && c.tipIPA.every(t => typeof t === 'string')))
    && Array.isArray(c.examples) && c.examples.length > 0 && c.examples.length <= 2
    && c.examples.every((e: LexicalExample) => e && [e.word,e.ipa,e.meaning,e.language,e.source].every(v => typeof v === 'string')
      && [e.variety,e.phonetic,e.phoneticLabel,e.alternativeIPA].every(v => v == null || typeof v === 'string'));
}

export function decodeReview(raw: string): Review {
  const r = JSON.parse(raw);
  if (!r || !isContent(r.original) || !isContent(r.draft) || typeof r.note !== 'string'
    || !Object.hasOwn(statuses, r.status)) throw Error('Unreadable pronunciation review');
  return r;
}

// Keep saved wording and notes. Supply the second notation only for a known
// older Chinese example with the same word, accent and transcription.
function updateChineseNotation({ draft, original }: Review, card: IPACardData) {
  draft.examples.forEach((e, i) => {
    const current = card.examples[i];
    const previous = original.examples[i];
    if (!current?.alternativeIPA || !previous || previous.alternativeIPA || e.alternativeIPA
      || e.word !== current.word || e.word !== previous.word || e.phoneticLabel) return;
    const cantonese = (['Cantonese', 'Cantonese Chinese'].includes(e.language) && !e.variety)
      || (e.language === 'Chinese' && e.variety === 'Hong Kong Cantonese');
    const mandarin = (e.language === 'Mandarin Chinese' && !e.variety)
      || (e.language === 'Chinese' && e.variety === 'Standard Mandarin');
    if (!((cantonese && current.language === 'Cantonese Chinese')
      || (mandarin && current.language === 'Mandarin Chinese'))) return;
    // Earlier high-tone examples used 55 in the broad form and 44 in the detail.
    // Leave any independently edited transcriptions untouched.
    if (e.ipa !== previous.ipa || (e.phonetic && e.phonetic !== previous.phonetic)) return;
    e.language = current.language;
    delete e.variety;
    delete e.phonetic;
    e.ipa = current.ipa;
    e.alternativeIPA = current.alternativeIPA;
    if (draft.pronunciationTip === original.pronunciationTip &&
        JSON.stringify(draft.tipIPA) === JSON.stringify(original.tipIPA)) {
      draft.pronunciationTip = card.pronunciationTip;
      draft.tipIPA = card.tipIPA;
    }
  });
}

// Bring an inherited "French (Standard French)" label in line with the card.
// Leave any independently chosen language or variety alone.
function updateVarietyLabels({ original, draft }: Review, card: IPACardData) {
  original.examples.forEach((previous, i) => {
    const current = card.examples[i];
    if (!current || current.variety || current.language !== previous.language
      || current.word !== previous.word || previous.variety !== `Standard ${previous.language}`) return;
    const edited = draft.examples[i];
    if (edited?.language === previous.language && edited.variety === previous.variety)
      delete edited.variety;
    delete previous.variety;
  });
}

export function loadReviews(cards: IPACardData[]) {
  const entries: Reviews = {};
  const errors: string[] = [];
  for (const card of cards) {
    try {
      const raw = localStorage.getItem(reviewPrefix + card.id);
      if (!raw) continue;
      const r = decodeReview(raw);
      updateChineseNotation(r, card);
      updateVarietyLabels(r, card);
      const current = initialReview(card).original;
      // Adopt the formatting of a merged tip when the author did not edit its IPA tags.
      if (r.draft.pronunciationTip === current.pronunciationTip
        && JSON.stringify(r.draft.tipIPA) === JSON.stringify(r.original.tipIPA)) {
        r.draft.tipIPA = current.tipIPA;
      }
      // An earlier one-word review of aspiration predates the added pat example.
      if (card.id === 'D109' && current.examples[1]?.word === 'pat'
        && r.original.examples.length === 1 && r.draft.examples.length === 1
        && JSON.stringify(exampleFields(r.draft.examples[0])) === JSON.stringify(exampleFields(current.examples[0]))) {
        r.draft.examples.push(current.examples[1]);
      }
      const sourceChanged = contentKey(current) !== contentKey(r.original);
      if (sourceChanged && r.status === 'approved') r.status = 'pending';
      // Carry the new bed recording into reviews of the tip or French example.
      // Keep any independently edited English example and the saved browser data intact.
      const previous = r.original.examples[0];
      const draft = r.draft.examples[0];
      if ((card.id === 'V083' || card.id === 'V085') && previous?.word === 'pet'
        && current.examples[0]?.word === 'bed' && draft
        && JSON.stringify(exampleFields(previous)) === JSON.stringify(exampleFields(draft))) {
        r.original.examples[0] = r.draft.examples[0] = current.examples[0];
      }
      // Keep earlier wording for comparison, even if a previous approval was reset.
      if (sourceChanged || hasWork(r)) entries[card.id] = r;
    } catch { errors.push(card.id); }
  }
  return { entries, errors };
}

export function storeReview(id: string, review: Review) {
  if (hasWork(review)) localStorage.setItem(reviewPrefix + id, JSON.stringify(review));
  else localStorage.removeItem(reviewPrefix + id);
}

export function exportReviews(cards: IPACardData[], entries: Reviews) {
  const changes = cards.flatMap(card => {
    const r = entries[card.id];
    if (!r || !hasWork(r)) return [];
    return [{
      id: card.id, symbol: card.symbol, label: card.label, status: statuses[r.status],
      note: r.note, edited: changed(r), original: r.original, draft: r.draft,
      issues: problems(card, r.draft),
    }];
  });
  return JSON.stringify({
    format: 'ipa365-pronunciation-review-v1', version: __APP_VERSION__, exportedAt: new Date().toISOString(), changes,
  }, null, 2);
}
