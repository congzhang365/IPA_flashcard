
export enum IPAFeature {
  SYMBOL = 'SYMBOL',
  LABEL = 'LABEL',
  SOUND = 'SOUND',
  EXAMPLES = 'EXAMPLES'
}

export enum LearningStatus {
  REMEMBERED = 'REMEMBERED',
  MAYBE = 'MAYBE',
  NO = 'NO',
  UNSEEN = 'UNSEEN'
}

export interface IPACardData {
  id: string;
  symbol: string;
  label: string;
  pronunciationTip: string;
  tipIPA?: readonly string[];
  tipReference: 'Newcastle' | 'Adapted' | 'IPA chart';
  examples: LexicalExample[];
  category: 'consonant' | 'vowel' | 'diacritic';
}

/** Explicit text roles; the renderer never guesses IPA from punctuation. */
export interface PronunciationPart {
  kind: 'text' | 'ipa';
  text: string;
}

export interface LexicalExample {
  word: string;
  recording?: string;
  variety?: string;
  ipa: string;
  alternativeIPA?: string;
  meaning: string;
  language: string;
  phonetic?: string;
  phoneticLabel?: string;
  source: string;
}

export type StudyMode = 'FLASHCARD' | 'QUIZ';

export interface AppSettings {
  activeFeatures: IPAFeature[]; // For Folded mode (3+ features)
  promptFeature: IPAFeature;   // The one the user sees first
  maskedFeature: IPAFeature;   // The one the user needs to guess
  mode: StudyMode;
}

export interface CardState {
  isFlipped: boolean;
  userInput: string;
  feedback: 'none' | 'correct' | 'partial' | 'incorrect';
}
