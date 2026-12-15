import { ipaDataset } from '../data/ipaData';
import { toneRows } from '../data/chartData';
import { listIds, type StudyList } from '../data/studyLists';
import { IPAFeature as Feature, LearningStatus } from '../types';
import type { AppSettings, IPACardData } from '../types';
import type { KeyboardGroup } from '../components/IPAKKeyboard';
import { hasBundledAudio } from './audioService';

export type Category = 'all' | IPACardData['category'];
export const activities = {
  daily: 'Sound of the day', dailySymbol: 'Symbol of the day', dailyLabel: 'Label of the day',
  sprint: 'Five-minute quiz', weekly: 'Weekly mystery',
  practice: 'Tricky cards', forgotten: 'Forgotten friends',
};
export type Activity = keyof typeof activities;
export const dailyOptions: Activity[] = ['daily','dailySymbol','dailyLabel'];
export function activitySettings(key: Activity): AppSettings {
  const prompt = key === 'daily' ? Feature.SOUND : key === 'dailySymbol' ? Feature.SYMBOL : Feature.LABEL;
  const answer = key === 'dailySymbol' ? Feature.LABEL : Feature.SYMBOL;
  return {mode:'QUIZ', activeFeatures:[prompt,answer], promptFeature:prompt, maskedFeature:answer};
}
export type Deck = {
  settings: AppSettings;
  category: Category;
  queue: string[];
  index: number;
  start: number;
  units: number; // One unit is half a star, also in backups.
  attempts: number;
  activity: Activity | null;
  ends: number;
};
export type Result = 0 | 0.5 | 1 | LearningStatus;
export type History = {
  self: LearningStatus;
  correctRun: number;
  tried: boolean;
  misses: number;
  recovering: boolean;
  lastReviewed: number | null;
};
export type ListProgress = {
  learned: string[];
  best: number[];
  deck: Deck;
};
export type Progress = ListProgress & {
  list: StudyList;
  customIds: string[];
  savedLists: Partial<Record<StudyList, ListProgress>>;
  keyboard: KeyboardGroup;
  paused: Deck | null;
  history: Record<string, History>;
  units: number;
  streak: number;
  bestStreak: number;
  lastDay: number;
  days: number;
  dayRun: number;
  visitRun: number;
  lastVisit: number;
  bestSessionUnits: number;
  recoveries: number;
  completions: number;
  perfectAudio: boolean;
  badges: string[];
  theme: string;
};

export const cards = new Map(ipaDataset.map(card => [card.id, card]));
export type JarTheme = { name: string; stars: number; glass: string; lid: string; session?: boolean };
export const themes: JarTheme[] = [
  { name: 'Glass', stars: 0, glass: '#c9ebed', lid: '#3a8991' },
  { name: 'Ocean', stars: 5, glass: '#7bd7f6', lid: '#187cae' },
  { name: 'Sakura', stars: 15, glass: '#ffbaca', lid: '#d24072' },
  { name: 'Honey pot', stars: 30, glass: '#ffcf61', lid: '#b96617' },
  { name: 'Snow globe', stars: 50, glass: '#a9bff7', lid: '#416eba' },
  { name: 'Potion', stars: 80, glass: '#c7a3f5', lid: '#894fc6' },
  { name: 'Newcastle', stars: 120, glass: '#9ee0d3', lid: '#08685e' },
  { name: 'Galaxy', stars: 172, glass: '#6863a9', lid: '#453876' },
  { name: 'Aurora', stars: 250, glass: '#75dfc7', lid: '#175273' },
  { name: 'Cong', stars: 365, glass: '#ffb295', lid: '#c54634' },
  { name: 'Crown', stars: 500, glass: '#f7c4f4', lid: '#85338a' },
  { name: 'Supernova', stars: 1000, glass: '#8486da', lid: '#243467' },
  { name: 'Sprout', stars: 10, glass: '#b5e3a0', lid: '#387543', session:true },
  { name: 'Echo', stars: 25, glass: '#97cde7', lid: '#196782', session:true },
  { name: 'Volcano', stars: 50, glass: '#ff987a', lid: '#913e3c', session:true },
  { name: 'Phoenix', stars: 100, glass: '#ffdd9d', lid: '#ac4125', session:true },
];
export function sessionBest(p: ListProgress & Pick<Progress, 'paused'|'savedLists'>) {
  const score = (s: ListProgress) => Math.max(s.deck.units,...s.best.map(n=>2*n));
  return Math.max(score(p),p.paused?.units ?? 0,...Object.values(p.savedLists).map(score));
}
export const jarRemaining = (p: Progress, theme: JarTheme) =>
  Math.max(0, 2 * theme.stars - (theme.session ? p.bestSessionUnits : p.units));

export const levels = {
  new: ['○', 'Unseen'], practice: ['!', 'Practise'], learning: ['◐', 'Learning'],
  mastered: ['✓', 'Mastered'], secure: ['★', 'Secure'],
} as const;
export function level(h?: History): keyof typeof levels {
  if (!h) return 'new';
  if (h.self === LearningStatus.NO || h.self === LearningStatus.MAYBE || (h.tried && !h.correctRun)) return 'practice';
  if (h.correctRun >= 3) return 'secure';
  if (h.correctRun >= 2) return 'mastered';
  return 'learning';
}
export function mastered(p: Progress, id: string) {
  return ['mastered', 'secure'].includes(level(p.history[id]));
}
export const trickyThreshold = 3;
export const forgottenDays = 7;
export function practiceIds(p: Progress) {
  const scope = listIds(p.list, p.customIds);
  return Object.keys(p.history).filter(id => scope.has(id) && p.history[id].misses >= trickyThreshold);
}
export function forgottenIds(p: Progress, day = dayNumber()) {
  const scope = listIds(p.list, p.customIds);
  return Object.entries(p.history)
    .filter(([id,h]) => scope.has(id) && h.lastReviewed !== null && day - h.lastReviewed >= forgottenDays)
    .sort(([,a],[,b]) => a.lastReviewed! - b.lastReviewed!)
    .map(([id]) => id);
}

const tones = new Set<string>(toneRows.flat());
const groups = [
  ['Plosive Pro', 'plosives', '💥', ipaDataset.filter(c => /\bplosive\b/i.test(c.label))],
  ['Fricative Fanatic', 'fricatives', '🍃', ipaDataset.filter(c => /\bfricative\b/i.test(c.label))],
  ['Vowel Virtuoso', 'vowels', '🎵', ipaDataset.filter(c => c.category === 'vowel')],
  ['Diacritic Detective', 'diacritics', '🔎', ipaDataset.filter(c => c.category === 'diacritic')],
  ['Perfect Pitch', 'tone marks', '🎼', ipaDataset.filter(c => tones.has(c.id))],
  ['Phonetician Extraordinaire', 'cards', '🏆', ipaDataset],
] as const;
type Badge = {
  name: string; icon: string; hint: string; hidden?: boolean;
  earned: (p: Progress, event: RewardEvent) => boolean;
};
export type RewardEvent = { mine?: number; fast?: number; minutes?: number };
export const heartGoals = [100,1000,10000];
export const visitGoals = [5,10,30,50,100,365,500];
export const badges: Badge[] = [
  { name: 'Baby Phonetician', icon: '🐣', hint: 'Finish a deck', earned: p => p.completions > 0 },
  { name: 'On a Roll', icon: '🔥', hint: 'Get 10 right in a row', earned: p => p.bestStreak >= 10 },
  { name: 'Comeback Champion', icon: '🪃', hint: 'Correct 10 quiz misses', earned: p => p.recoveries >= 10 },
  { name: 'Eagle Ears', icon: '🎧', hint: 'Ace a listening deck on the first try', earned: p => p.perfectAudio },
  { name: 'IPA365', icon: '🌟', hint: 'Collect 365 lifetime stars', earned: p => p.units >= 730 },
  ...groups.map(([name, group, icon, list]) => ({
    name, icon, hidden: true, hint: 'Master all ' + list.length + ' ' + group,
    earned: (p: Progress) => list.every(c => mastered(p, c.id)),
  })),
  ...heartGoals.map((n,i) => ({
    name: ['Big Heart','Heart of Gold','All Heart'][i], icon:['💓','💛','💝'][i],
    hint:'Give '+n.toLocaleString('en-GB')+' hearts on this device',
    earned: (_:Progress, e:RewardEvent) => (e.mine ?? 0) >= n,
  })),
  ...visitGoals.map((n,i) => ({
    name: ['High Five','Ten Days In','One Month','Fifty Days','Century','A Year of IPA','Five Hundred'][i],
    icon:['🖐️','🌱','🌻','🏅','💯','🎂','🏆'][i],
    hint:'Visit '+n+' days in a row', earned:(p:Progress) => p.visitRun >= n,
  })),
  { name:'Quick Thinker', icon:'⚡', hint:'5 correct in 60 seconds', earned:(_,e) => (e.fast ?? 0) >= 5 },
  { name:'Lightning Round', icon:'⏱️', hint:'10 correct in 60 seconds', earned:(_,e) => (e.fast ?? 0) >= 10 },
  { name:'In the Zone', icon:'⏳', hint:'Study actively for 5 minutes', earned:(_,e) => (e.minutes ?? 0) >= 5 },
  { name:'Deep Focus', icon:'🧠', hint:'Study actively for 15 minutes', earned:(_,e) => (e.minutes ?? 0) >= 15 },
  { name:'Five Finishes', icon:'🎏', hidden:true, hint:'Finish five decks', earned:p=>p.completions>=5 },
  { name:'Across the Chart', icon:'🧭', hidden:true, hint:'Master a consonant, a vowel and a diacritic',
    earned:p=>new Set(Object.keys(p.history).filter(id=>mastered(p,id)).map(id=>cards.get(id)?.category)).size===3 },
  { name:'Triple Digits', icon:'🎯', hidden:true, hint:'Earn 100 stars in one quiz', earned:p=>p.bestSessionUnits>=200 },
];

export function grantBadges(p: Progress, event: RewardEvent = {}): Progress {
  const earned = badges.filter(b => !p.badges.includes(b.name) && b.earned(p,event));
  return earned.length ? {...p,badges:[...p.badges,...earned.map(b=>b.name)]} : p;
}

export function visit(p: Progress, day = dayNumber()) {
  if (day <= p.lastVisit) return p;
  return grantBadges({...p,lastVisit:day,visitRun:day === p.lastVisit + 1 ? p.visitRun + 1 : 1});
}

// These timings live only while studying. Backups contain the badges alone.
export class SessionTimer {
  private last: number | undefined;
  private elapsed = 0;
  private full: number[] = [];
  answer(result: Result, now = performance.now()): RewardEvent {
    if (this.last !== undefined && now >= this.last && now-this.last <= 60000) this.elapsed += now-this.last;
    else { this.elapsed=0; this.full=[]; }
    this.last=now;
    this.full=this.full.filter(t => now-t <= 60000);
    if (result === 1) this.full.push(now);
    return {fast:this.full.length,minutes:this.elapsed/60000};
  }
}
export const starText = (units: number) => units % 2 ? (units > 1 ? String(Math.floor(units / 2)) : '') + '½' : String(units / 2);
export function dayNumber(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}
export const currentDays = (p: Progress) => dayNumber() - p.lastVisit > 1 ? 0 : p.visitRun;

function shuffle(ids: string[], random = Math.random) {
  const queue = [...ids];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return queue;
}

export const defaults: AppSettings = {
  activeFeatures: [Feature.SYMBOL, Feature.LABEL], promptFeature: Feature.SYMBOL,
  maskedFeature: Feature.LABEL, mode: 'FLASHCARD',
};
export function makeDeck(learned: string[], settings = defaults, category: Category = 'all', list: StudyList = 'regular', customIds: string[] = []): Deck {
  const scope = listIds(list, customIds);
  const sound = settings.promptFeature === Feature.SOUND;
  const eligible = ipaDataset.filter(c => scope.has(c.id) && (!sound || hasBundledAudio(c.id)));
  if (!eligible.some(c => c.category === category)) category = 'all';
  const queue = shuffle(eligible.filter(c =>
    (category === 'all' || c.category === category) && !learned.includes(c.id)).map(c => c.id));
  return { settings, category, queue, index: 0, start: queue.length, units: 0, attempts: 0, activity: null, ends: 0 };
}
export const blankHistory = (): History => ({
  self: LearningStatus.UNSEEN, correctRun: 0, tried: false, misses: 0, recovering: false, lastReviewed: null,
});
export function initialProgress(learned: string[] = [], best: number[] = [], keyboard: KeyboardGroup = 'Consonants'): Progress {
  const history = Object.fromEntries(learned.map(id => [id, { ...blankHistory(), self: LearningStatus.REMEMBERED, lastReviewed: dayNumber() }]));
  return {
    list: 'regular', customIds: [], savedLists: {}, learned, history, best, keyboard, deck: makeDeck(learned), paused: null,
    units: 0, streak: 0, bestStreak: 0, lastDay: 0, days: 0, dayRun: 0,
    lastVisit:0, visitRun:0, bestSessionUnits:Math.max(0,...best.map(score => score*2)),
    recoveries: 0, completions: 0, perfectAudio: false, badges: [], theme: themes[0].name,
  };
}
export function resetDeck(p: Progress): Progress {
  const {settings, category} = p.paused ?? p.deck;
  return { ...p, learned: [], paused: null, deck: makeDeck([], settings, category, p.list, p.customIds), streak: 0 };
}
export function finishActivity(p: Progress): Progress {
  return p.paused ? { ...p, deck: p.paused, paused: null } : p;
}

// Each list keeps the exact queue, preferences, current jar and best scores.
// Mastery and lifetime rewards still describe the learner across all lists.
export function switchList(p: Progress, list: StudyList): Progress {
  if (list === 'custom' && !p.customIds.length) return p;
  const current = finishActivity(p);
  if (current.list === list) return current;
  const { learned, best, deck } = current;
  const savedLists = { ...current.savedLists, [current.list]: { learned, best, deck } };
  const target = savedLists[list] ?? { learned: [], best: [], deck: makeDeck([], deck.settings, 'all', list, p.customIds) };
  delete savedLists[list];
  return { ...current, list, savedLists, ...target };
}

// Apply the list and its settings together. Opening or cancelling setup never
// changes the active queue, and returning to a saved list preserves its jar.
export function configureStudy(p: Progress, settings: AppSettings, list = p.list, category?: Category, customIds = p.customIds): Progress {
  if (p.deck.activity) return p;
  if (list === 'custom') {
    const ids = new Set(customIds);
    if (!ids.size || ids.size !== customIds.length || customIds.some(id => !cards.has(id))) return p;
    if (settings.promptFeature === Feature.SOUND && !customIds.some(hasBundledAudio)) return p;
    if (ids.size !== p.customIds.length || !p.customIds.every(id => ids.has(id))) {
      const active = switchList({ ...p, customIds: [...ids] }, 'custom');
      const learned = active.learned.filter(id => ids.has(id));
      return { ...active, learned, deck: makeDeck(learned, settings, 'all', list, active.customIds) };
    }
  }
  const next = switchList(p, list);
  const { deck } = next;
  const focus = category ?? deck.category;
  if (settings.mode !== deck.settings.mode || settings.promptFeature !== deck.settings.promptFeature ||
      focus !== deck.category) {
    return { ...next, deck: makeDeck(next.learned, settings, focus, list, next.customIds) };
  }
  if (JSON.stringify(settings) === JSON.stringify(deck.settings)) return next;
  return { ...next, deck: { ...deck, settings } };
}

export function activityIds(p: Progress, activity: Activity, day = dayNumber()) {
  if (activity === 'practice') return practiceIds(p);
  if (activity === 'forgotten') return forgottenIds(p, day);
  const scope = listIds(p.list, p.customIds);
  const pool = [...cards.keys()].filter(id => scope.has(id));
  if (activity === 'daily') {
    const sounds = pool.filter(hasBundledAudio);
    return sounds.length ? [sounds[day % sounds.length]] : [];
  }
  if (activity === 'dailyLabel' || activity === 'dailySymbol') return [pool[day % pool.length]];
  if (activity === 'sprint') return shuffle(pool);
  // Stable across the week for everyone studying the same set of cards.
  let seed = Math.floor((day + 3) / 7) + 1;
  return shuffle(pool, () => (seed = (seed * 16807) % 2147483647) / 2147483647).slice(0, 10);
}

export function startActivity(p: Progress, activity: Activity, list = p.list, customIds = p.customIds): Progress {
  if (p.paused) return p;
  const saved = p.savedLists[list]?.deck.settings ?? p.deck.settings;
  const base = list === 'custom' && saved.promptFeature === Feature.SOUND && !customIds.some(hasBundledAudio)
    ? defaults : saved;
  const current = configureStudy(p, base, list, undefined, customIds);
  if (current.list !== list) return p;
  const queue = activityIds(current, activity);
  if (!queue.length) return p;
  const settings = activitySettings(activity);
  const deck: Deck = { settings, category: 'all', queue, start: queue.length, index: 0,
    units: 0, attempts: 0, activity, ends: activity === 'sprint' ? Date.now() + 300000 : 0 };
  return { ...current, paused: current.deck, deck };
}

// Commit the next question and the award together. A reload during the reveal
// must never offer a second submission for an already marked correct answer.
export function mark(p: Progress, result: Result, day = dayNumber(), event: RewardEvent = {}): Progress {
  const d = p.deck;
  const id = d.queue[d.index];
  const quiz = typeof result === 'number';
  if (!id || quiz !== (d.settings.mode === 'QUIZ')) return p;
  const correct = quiz ? result === 1 : result === LearningStatus.REMEMBERED;
  const h = { ...(p.history[id] || blankHistory()) };
  h.lastReviewed = day;
  // A Yes counts towards recovery, but only quiz answers can earn mastery.
  if (!correct) {
    h.misses = Math.min(trickyThreshold, h.misses + 1);
    h.recovering = false;
  } else if (h.misses >= trickyThreshold) {
    if (h.recovering) h.misses = 0;
    h.recovering = !h.recovering;
  }
  const next = { ...p, history: { ...p.history, [id]: h } };
  const deck = next.deck = { ...d, queue: [...d.queue] };
  if (day > p.lastDay) {
    next.days++;
    next.dayRun = day === p.lastDay + 1 ? p.dayRun + 1 : 1;
    next.lastDay = day;
  }
  if (quiz) {
    if (correct && h.tried && !h.correctRun) next.recoveries++;
    h.tried = true;
    h.correctRun = correct ? h.correctRun + 1 : 0;
    h.self = LearningStatus.UNSEEN;
    deck.units += result * 2;
    next.units += result * 2;
    next.bestSessionUnits = Math.max(p.bestSessionUnits,deck.units);
    next.streak = correct ? p.streak + 1 : 0;
    next.bestStreak = Math.max(next.streak, p.bestStreak);
  } else h.self = result;
  deck.attempts++;
  if (correct || result === 0 || result === LearningStatus.NO) {
    deck.queue.splice(d.index, 1);
    if (!correct) deck.queue.push(id);
    if (correct && !d.activity) next.learned = [...p.learned, id];
    if (d.index >= deck.queue.length || (!correct && d.index === deck.queue.length - 1)) deck.index = 0;
  } else deck.index = (d.index + 1) % d.queue.length;
  if (!deck.queue.length) {
    next.completions++;
    if (quiz && !d.activity) next.best = [...p.best, deck.units / 2].sort((a,b) => b-a).slice(0,3);
    if (quiz && d.settings.promptFeature === Feature.SOUND && deck.attempts === d.start) next.perfectAudio = true;
  }
  return grantBadges(next,event);
}
