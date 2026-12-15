import { useCallback, useEffect, useRef, useState } from 'react';
import { IPAFeature, LearningStatus } from '../types';
import type { AppSettings, CardState } from '../types';
import { gradeQuizAnswer } from './quizGrading';
import { blankHistory, initialProgress, cards, dayNumber, makeDeck, mark, finishActivity, resetDeck, startActivity, configureStudy, visit, grantBadges, SessionTimer, heartGoals, themes, jarRemaining } from './studyProgress';
import type { StudyList } from '../data/studyLists';
import type { Activity, Category, Deck, Progress } from './studyProgress';
import { readProgress, saveProgress } from './progressStorage';
import { chooseEffect } from '../components/StarJar';
import type { Award, JarEffect } from '../components/StarJar';

function sampleProgress() {
  const p = initialProgress([], [28, 17.5, 8], 'Vowels');
  p.deck = makeDeck([], {...p.deck.settings, mode:'QUIZ', promptFeature: IPAFeature.LABEL, maskedFeature:IPAFeature.SYMBOL}, 'vowel');
  const queue = ['V079','V092','V080','V093'];
  p.learned = p.deck.queue.filter(id => !queue.includes(id));
  p.deck = { ...p.deck, queue, units:49, attempts:25 };
  p.units = 177;
  p.theme = 'Ocean';
  p.bestStreak = 12;
  p.days = 8;
  p.dayRun = 4;
  p.lastDay = dayNumber();
  p.lastVisit = p.lastDay;
  p.visitRun = 4;
  p.streak = 4;
  p.badges = ['On a Roll','Baby Phonetician'];
  p.completions = 3;
  p.learned.forEach((id,i) => {
    p.history[id] = {...blankHistory(), tried:true, correctRun:i%3+1, lastReviewed:p.lastDay - (i < 4 ? 10-i : 1)};
  });
  p.history.V079 = {...blankHistory(), tried:true, misses:3, lastReviewed:p.lastDay};
  return p;
}
const face = { isFlipped:false, userInput:'', feedback:'none' as CardState['feedback'] };

export function useStudySession(sample: boolean) {
  const [initial] = useState(() => sample && import.meta.env.DEV
    ? {progress:sampleProgress(), source:null, warning:''} : readProgress());
  const [record,setRecord] = useState(initial.progress);
  const latest = useRef(record);
  const clock = useRef(new SessionTimer());
  const mine = useRef(0);
  const [warning,setWarning] = useState(initial.warning);
  const source = useRef(initial.source);
  const blocked = useRef(!!initial.warning);
  const [reveal,setReveal] = useState<Deck | null>(null);
  const [cardState,setCardState] = useState(face);
  const [award,setAward] = useState<Award>();
  const [resumed,setResumed] = useState(!sample && !!initial.progress.deck.attempts
    && initial.progress.deck.settings.mode === 'QUIZ' && !!initial.progress.deck.queue.length);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sequence = useRef(0);
  const deck = record.deck;
  const visible = reveal ?? deck;
  const currentCard = cards.get(visible.queue[visible.index]);
  const [now,setNow] = useState(Date.now);
  const remaining = deck.ends ? Math.max(0,Math.ceil((deck.ends-now)/1000)) : 0;
  const expired = !!deck.ends && !remaining && !!deck.queue.length;
  useEffect(() => {
    if (!deck.ends || !deck.queue.length || expired) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  },[deck.ends, !!deck.queue.length, expired]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!award) return;
    const clear = setTimeout(() => setAward(undefined),2300);
    return () => clearTimeout(clear);
  },[award]);

  const save = useCallback((next: Progress, replacing = false) => {
    if (!sample && (!blocked.current || replacing)) {
      try {
        source.current = saveProgress(next, source.current, replacing);
        blocked.current = false;
        setWarning('');
      } catch (err) {
        if (replacing) return false;
        blocked.current = true;
        setWarning(err instanceof Error && err.message.includes('another tab') ? err.message :
          'Saving is unavailable. Download progress before leaving this page.');
      }
    }
    latest.current = next;
    setRecord(next);
    return true;
  },[sample]);

  const onHearts = useCallback((count: number) => {
    const previous = mine.current;
    mine.current = count;
    if (sample || !heartGoals.some(goal => previous < goal && count >= goal)) return;
    const next = grantBadges(latest.current,{mine:count});
    if (next !== latest.current) save(next);
  },[save,sample]);
  useEffect(() => {
    const opened = () => {
      if (document.visibilityState !== 'visible') {
        clock.current = new SessionTimer();
        return;
      }
      if (sample) return;
      const next = visit(latest.current);
      if (next !== latest.current) save(next);
    };
    opened();
    document.addEventListener('visibilitychange', opened);
    return () => document.removeEventListener('visibilitychange',opened);
  },[save,sample]);

  const clearFace = useCallback(() => {
    clearTimeout(timer.current);
    busy.current = false;
    setReveal(null);
    setCardState(face);
    setResumed(false);
  },[]);
  function replace(next: Progress, restore = false) {
    if (!save(next,restore)) return false;
    clock.current = new SessionTimer();
    clearFace();
    setAward(undefined);
    setNow(Date.now());
    return true;
  }
  function configure(settings: AppSettings, list: StudyList = record.list, category?: Category, customIds?: string[]) {
    const next = configureStudy(finishActivity(record), settings, list, category, customIds);
    if (next !== record) replace(next);
  }
  const move = useCallback((step: number) => {
    if (busy.current || !deck.queue.length || expired) return;
    const index = (deck.index + step + deck.queue.length) % deck.queue.length;
    clearFace();
    save({...record, deck:{...deck, index}});
  },[record, deck, expired, save, clearFace]);

  function submit(input: string) {
    if (!currentCard || busy.current || deck.settings.mode !== 'QUIZ' || (deck.ends && Date.now() >= deck.ends)) return;
    busy.current = true;
    setResumed(false);
    const grade = gradeQuizAnswer(currentCard, input, deck.settings.maskedFeature);
    const next = mark(record, grade.score, dayNumber(),clock.current.answer(grade.score));
    const effect = chooseEffect(grade.score, next.deck.units, next.streak, next.deck.queue.length, deck.start);
    const badge = next.badges[record.badges.length];
    const unlocked = themes.find(t=>jarRemaining(record,t) && !jarRemaining(next,t));
    const message = unlocked ? unlocked.name+' jar unlocked!' : badge ? '🏅 '+badge : effect === 'meteor' ? next.streak+' in a row!' :
      grade.score === .5 ? (effect === 'merge' ? '+½ star · Two halves make a whole!' : '+½ star') : undefined;
    setAward({id:++sequence.current, amount:grade.score, effect, message});
    setReveal(deck);
    setCardState({...cardState, feedback:grade.feedback, isFlipped:true});
    save(next);
    timer.current = setTimeout(clearFace, 1500);
    return grade.score;
  }
  function rate(status: LearningStatus) {
    if (busy.current || deck.settings.mode !== 'FLASHCARD' || !currentCard) return;
    const next = mark(record,status,dayNumber(),clock.current.answer(status));
    save(next);
    clearFace();
  }
  function reset() { replace(resetDeck(record)); }
  function previewEffect(effect: JarEffect) {
    if (!sample || busy.current) return;
    setAward({id:++sequence.current, amount:effect === 'merge' ? .5 : 1, effect, message:'Effect preview · Score unchanged'});
  }
  function start(key: Activity, list = record.list, customIds = record.customIds) {
    const next = startActivity(finishActivity(record),key,list,customIds);
    if (next !== record) replace(next);
  }
  function resume() { replace(finishActivity(record)); }
  function restore(p: Progress) { return replace(grantBadges(visit(p),{mine:mine.current}),true); }
  return { record, visible, currentCard, cardState, setCardState, warning, save, configure, move, submit, rate, onHearts,
    reset, start, restore, resume, award, previewEffect, remaining, expired:expired && !reveal, resumed, setResumed, revealing:!!reveal };
}
