import { IPAFeature, IPACardData } from '../types';
import { ipaDataset } from '../data/ipaData';

export type QuizFeedback = 'none' | 'correct' | 'partial' | 'incorrect';

export interface QuizGrade {
  score: 0 | 0.5 | 1;
  feedback: Exclude<QuizFeedback, 'none'>;
  matchedLabels: string[];
  expectedLabels: string[];
}

const normalize = (value: string) => value
  .normalize('NFKC')
  .toLocaleLowerCase()
  .replace(/[‐‑‒–—−]/g, '-')
  .trim();

// Treat a multi-word place, height or manner as one feature. Accept spaces in
// place of hyphens without letting e.g. "mid" match "open-mid".
const labelTerms = (value: string) => normalize(value)
  .replace(/[.,;:!?]/g, ' ')
  .replace(/\s*-\s*/g, ' ')
  .replace(/\s+/g, ' ')
  .replace(/\b(near) (close|open|front|back)\b/g, '$1-$2')
  .replace(/\b(close|open) mid\b/g, '$1-mid')
  .replace(/\b(labial|alveolo) (velar|palatal)\b/g, '$1-$2')
  .replace(/\b(lateral|ejective) (fricative|approximant|click|flap)\b/g, '$1-$2')
  .split(' ')
  .filter(term => term && term !== 'vowel' && term !== 'consonant');

const gradeLabelComparison = (card: IPACardData, answerLabel: string, other?: IPACardData): QuizGrade => {
  const expectedTerms = labelTerms(card.label);
  const answerTerms = labelTerms(answerLabel);
  const matchedTerms = expectedTerms.filter(term => answerTerms.includes(term));
  const exact = (!other || other.id === card.id) && matchedTerms.length === expectedTerms.length
    && answerTerms.length === expectedTerms.length;
  const partial = (!other || other.category === card.category) && expectedTerms.length === 3
    && answerTerms.length <= 3 && matchedTerms.length === 2;
  const score = exact ? 1 : partial ? 0.5 : 0;

  return {
    score,
    feedback: score === 1 ? 'correct' : score === 0.5 ? 'partial' : 'incorrect',
    matchedLabels: matchedTerms,
    expectedLabels: expectedTerms,
  };
};

const stripLengthMarks = (value: string) => value.replace(/[ːˑ]/g, '');
// IPA modifiers are meaningful: compatibility normalisation turns e.g. ʰ into h.
const normalizeIPA = (value: string) => value.normalize('NFD').trim().replace(/g/g, 'ɡ').replace(/˘/g, '̆');

export const gradeQuizAnswer = (
  card: IPACardData,
  input: string,
  targetFeature: IPAFeature,
): QuizGrade => {
  const answer = normalize(input);

  if (!answer) {
    return { score: 0, feedback: 'incorrect', matchedLabels: [], expectedLabels: [] };
  }

  if (targetFeature === IPAFeature.SYMBOL) {
    const expected = normalizeIPA(card.symbol);
    const ipaAnswer = normalizeIPA(input);
    const isExact = ipaAnswer === expected || (card.category !== 'diacritic' && stripLengthMarks(ipaAnswer) === stripLengthMarks(expected));
    if (isExact) {
      return { score: 1, feedback: 'correct', matchedLabels: [expected], expectedLabels: [expected] };
    }

    // A wrong tone letter or modifier must not earn full marks merely because
    // its short label shares words with another diacritic (e.g. high/extra high).
    if (card.category === 'diacritic') {
      return { score: 0, feedback: 'incorrect', matchedLabels: [], expectedLabels: [expected] };
    }
    const symbolCard = ipaDataset.find(candidate => normalizeIPA(candidate.symbol) === ipaAnswer);
    return symbolCard
      ? gradeLabelComparison(card, symbolCard.label, symbolCard)
      : { score: 0, feedback: 'incorrect', matchedLabels: [], expectedLabels: [expected] };
  }

  if (targetFeature === IPAFeature.LABEL) {
    // A symbol answer can identify another card whose label is the user's answer.
    // For example, "o" resolves to "Close-mid back rounded vowel".
    const symbolCard = ipaDataset.find(candidate => normalizeIPA(candidate.symbol) === normalizeIPA(input));
    const answerLabel = symbolCard?.label ?? answer;
    if (card.category === 'diacritic') {
      const cleanLabel = (value: string) => normalize(value).replace(/-/g, ' ').replace(/\s+/g, ' ');
      const exact = cleanLabel(answerLabel) === cleanLabel(card.label);
      return { score: exact ? 1 : 0, feedback: exact ? 'correct' : 'incorrect', matchedLabels: exact ? [card.label] : [], expectedLabels: [card.label] };
    }
    return gradeLabelComparison(card, answerLabel, symbolCard);
  }

  // Examples are supporting reference material, not quiz targets.
  return { score: 0, feedback: 'incorrect', matchedLabels: [], expectedLabels: [] };
};
