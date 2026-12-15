import { IPAFeature, LearningStatus } from '../types';
import type { AppSettings } from '../types';
import { hasBundledAudio } from './audioService';
import { activities, badges, cards, dayNumber, initialProgress, themes, jarRemaining, sessionBest, grantBadges, trickyThreshold } from './studyProgress';
import type { Deck, History, ListProgress, Progress } from './studyProgress';
import { isStudyList, listIds, type StudyList } from '../data/studyLists';

export const STORAGE_KEY = 'ipa365_progress_v1';
const groups = ['Consonants', 'Vowels', 'Diacritics'];
const maxBytes = 256 * 1024;
const whole = (n: number) => Number.isSafeInteger(n) && n >= 0 && n < 1_000_000_000;
const unique = (a: unknown): a is string[] => Array.isArray(a) && a.length <= cards.size &&
  a.every(x => typeof x === 'string') && new Set(a).size === a.length;
const ids = (a: unknown) => unique(a) && a.every(id => cards.has(id));
const validScore = (n: number) => typeof n === 'number' && whole(n * 2);
function exact(value: object, keys: string) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const fields = keys.split(' ');
  return fields.length === Object.keys(value).length && fields.every(k => Object.hasOwn(value, k));
}

export function validSettings(s: AppSettings) {
  return exact(s, 'mode activeFeatures promptFeature maskedFeature') && ['QUIZ', 'FLASHCARD'].includes(s.mode)
    && unique(s.activeFeatures) && s.activeFeatures.every(f => Object.values(IPAFeature).includes(f))
    && s.activeFeatures.includes(s.promptFeature) && s.activeFeatures.includes(s.maskedFeature)
    && [IPAFeature.SYMBOL, IPAFeature.LABEL].includes(s.maskedFeature) && s.maskedFeature !== s.promptFeature;
}

function validDeck(d: Deck, learned: string[]) {
  return exact(d, 'settings category queue index start units attempts activity ends')
    && validSettings(d.settings) && ids(d.queue)
    && ['all', 'consonant', 'vowel', 'diacritic'].includes(d.category)
    && whole(d.start) && d.start >= d.queue.length && d.start <= cards.size
    && whole(d.index) && d.index < Math.max(1, d.queue.length)
    && whole(d.attempts) && d.attempts >= d.start - d.queue.length
    && whole(d.units) && d.units <= d.attempts * 2
    && (d.settings.mode === 'QUIZ' ? d.units >= 2 * (d.start - d.queue.length) : d.units === 0)
    && (d.activity === null || (typeof d.activity === 'string' && Object.hasOwn(activities, d.activity)
      && d.settings.mode === 'QUIZ' && d.category === 'all'))
    && (d.activity === 'sprint' ? Number.isSafeInteger(d.ends) && d.ends > 0 && d.ends <= Date.now() + 600000 : d.ends === 0)
    && d.queue.every(id => (d.activity || !learned.includes(id))
      && (d.category === 'all' || cards.get(id)?.category === d.category)
      && (d.settings.promptFeature !== IPAFeature.SOUND || hasBundledAudio(id)));
}

function validList(list: StudyList, p: ListProgress, customIds: string[]) {
  const scope = listIds(list, customIds);
  return scope.size > 0 && ids(p.learned) && p.learned.every(id => scope.has(id))
    && Array.isArray(p.best) && p.best.length <= 3 && p.best.every(validScore)
    && validDeck(p.deck, p.learned) && p.deck.activity === null && p.deck.start <= scope.size
    && p.deck.queue.every(id => scope.has(id))
    && (p.deck.settings.promptFeature !== IPAFeature.SOUND || [...scope].some(hasBundledAudio));
}

const legacyFields = 'learned best keyboard deck paused history units streak bestStreak lastDay days dayRun recoveries completions perfectAudio badges theme';
function validProgress(p: Progress) {
  if (!exact(p, legacyFields + ' list savedLists customIds visitRun lastVisit bestSessionUnits') || !isStudyList(p.list) || !groups.includes(p.keyboard)
    || !ids(p.customIds)) return false;
  const scope = listIds(p.list, p.customIds);
  return p.savedLists && typeof p.savedLists === 'object' && !Array.isArray(p.savedLists)
    && Object.entries(p.savedLists).every(([key, state]) => isStudyList(key) && key !== p.list
      && exact(state, 'learned best deck') && validList(key, state, p.customIds))
    && validList(p.list, { learned: p.learned, best: p.best, deck: p.paused ?? p.deck }, p.customIds)
    && (p.paused === null || (validDeck(p.deck, p.learned) && p.deck.activity !== null
      && p.deck.start <= scope.size && p.deck.queue.every(id => scope.has(id))))
    && [p.units,p.streak,p.bestStreak,p.lastDay,p.days,p.dayRun,p.recoveries,p.completions].every(whole)
    && p.units >= p.deck.units + (p.paused?.units || 0) + Object.values(p.savedLists).reduce((sum, s) => sum + s.deck.units, 0)
    && p.streak <= p.bestStreak && p.dayRun <= p.days
    && typeof p.perfectAudio === 'boolean'
    && unique(p.badges) && p.badges.every(name => badges.some(b => b.name === name))
    && [p.visitRun,p.lastVisit,p.bestSessionUnits].every(whole) && p.visitRun <= p.lastVisit
    && p.bestSessionUnits >= sessionBest(p)
    && themes.some(t => t.name === p.theme && !jarRemaining(p,t))
    && p.history && !Array.isArray(p.history) && typeof p.history === 'object'
    && Object.entries(p.history).every(([id,h]) => cards.has(id) && exact(h, 'self tried correctRun misses recovering lastReviewed')
      && Object.values(LearningStatus).includes(h.self) && whole(h.correctRun) && typeof h.tried === 'boolean'
      && whole(h.misses) && h.misses <= trickyThreshold && typeof h.recovering === 'boolean'
      && (!h.recovering || h.misses === trickyThreshold)
      && (h.lastReviewed === null || whole(h.lastReviewed)));
}

export function encodeProgress(progress: Progress) {
  if (!validProgress(progress)) throw new Error('Could not validate this study record.');
  return JSON.stringify({ format: 'IPA365', version: 5, saved: new Date().toISOString(), progress });
}
type PreviousHistory = Pick<History, 'self'|'tried'|'correctRun'> & { confusedWith: string | null };
function upgradeHistory(history: Record<string,PreviousHistory>, lastDay: number) {
  if (!history || Array.isArray(history) || typeof history !== 'object') throw new Error('Invalid history');
  // Older backups have one last study day and at most one known miss per card.
  const lastReviewed = lastDay || dayNumber();
  return Object.fromEntries(Object.entries(history).map(([id,h]) => {
    if (!exact(h, 'self tried correctRun confusedWith') ||
        (h.confusedWith !== null && (!cards.has(h.confusedWith) || h.confusedWith === id))) {
      throw new Error('Invalid card history');
    }
    const { self, tried, correctRun } = h;
    const missed = self === LearningStatus.NO || self === LearningStatus.MAYBE || (tried && correctRun === 0);
    return [id, {self, tried, correctRun, misses:missed ? 1 : 0, recovering:false, lastReviewed}];
  }));
}
function upgradeRewards(previous: Progress): Progress {
  const next = {...previous, visitRun:previous.dayRun, lastVisit:previous.lastDay, bestSessionUnits:sessionBest(previous)};
  return validProgress(next) ? grantBadges(next) : next;
}
export function decodeProgress(raw: string): { saved: string; progress: Progress } {
  if (raw.length <= maxBytes) {
    try {
      const data = JSON.parse(raw);
      if (exact(data, 'format version saved progress') && data.format === 'IPA365'
        && typeof data.saved === 'string' && new Date(data.saved).toISOString() === data.saved) {
        if ([1,2,3,4].includes(data.version)) {
          const p = data.progress;
          p.history = upgradeHistory(p.history, p.lastDay);
          // Retired challenges cannot be reconstructed. Resume the exact paused list.
          if (p.paused && (p.deck.activity === 'contrast' || p.deck.activity === 'practice')) {
            if (!validDeck({...p.deck, activity:'practice'}, p.learned)) throw new Error('Invalid challenge');
            p.deck = p.paused;
            p.paused = null;
          }
        }
        if (data.version === 1 && exact(data.progress, legacyFields)) {
          const progress = upgradeRewards({ ...data.progress, list: 'regular', savedLists: {}, customIds: [] });
          if (validProgress(progress)) return { saved: data.saved, progress };
        }
        if (data.version === 2 && exact(data.progress, legacyFields + ' list savedLists')) {
          const progress = upgradeRewards({ ...data.progress, customIds: [] });
          // Old practice sessions could draw from the full collection, even on an
          // exam list. Resume the saved deck if that activity would leave its scope.
          if (progress.paused && isStudyList(progress.list) && validDeck(progress.deck, progress.learned)
            && progress.deck.activity && (progress.deck.start > listIds(progress.list, []).size ||
              progress.deck.queue.some(id => !listIds(progress.list, []).has(id)))) {
            progress.deck = progress.paused;
            progress.paused = null;
          }
          if (validProgress(progress)) return { saved: data.saved, progress };
        }
        if (data.version === 3 && exact(data.progress,legacyFields + ' list savedLists customIds')) {
          const progress = upgradeRewards(data.progress);
          if (validProgress(progress)) return {saved:data.saved,progress};
        }
        if ((data.version === 4 || data.version === 5) && validProgress(data.progress)) return data;
      }
    } catch { /* Report one friendly message without displaying file contents. */ }
  }
  throw new Error('Choose a valid IPA365 progress backup. Your current progress is unchanged.');
}
export async function readBackup(file: File) {
  if (file.size > maxBytes) throw new Error('This file is too large for an IPA365 backup.');
  return decodeProgress(await file.text());
}

export function readProgress() {
  let source: string | null = null;
  try {
    source = localStorage.getItem(STORAGE_KEY);
    if (source !== null) return { progress: decodeProgress(source).progress, source, warning: '' };
    const old = (key: string) => {
      try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
    };
    const map = old('learned_map');
    const learned = Object.keys(map ?? {}).filter(id => cards.has(id) && map[id] === LearningStatus.REMEMBERED);
    const best = old('quiz_top_scores');
    const group = localStorage.getItem('ipa_keyboard_group');
    const progress = initialProgress(learned, Array.isArray(best) ? best.filter(validScore).slice(0, 3) : [],
      group === 'Vowels' || group === 'Diacritics' ? group : 'Consonants');
    return { progress, source, warning: '' };
  } catch {
    return { progress: initialProgress(), source, warning: source === null
      ? 'Browser storage is unavailable. Download progress before leaving.'
      : 'We couldn’t read the saved record. Automatic saving is paused. Restore a backup to replace it.' };
  }
}

export function saveProgress(p: Progress, previous: string | null, replace = false) {
  const next = encodeProgress(p);
  if (!replace && localStorage.getItem(STORAGE_KEY) !== previous) {
    throw new Error('Progress changed in another tab. Download this copy or reload for the latest one.');
  }
  localStorage.setItem(STORAGE_KEY, next);
  return next;
}
