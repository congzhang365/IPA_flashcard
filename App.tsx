
import React, { useState, useEffect, useRef } from 'react';
import { IPAFeature, LearningStatus } from './types';
import { BackupCallout, ProgressPanel } from './components/ProgressPanel';
import { listName, type StudyList } from './data/studyLists';
import { SampleControls, StarJar } from './components/StarJar';
import { useStudySession } from './services/useStudySession';
import { activities, cards, starText } from './services/studyProgress';
import type { Activity } from './services/studyProgress';
import { Flashcard } from './components/Flashcard';
import { FoldedCard } from './components/FoldedCard';
import { FeatureIcon, featureStyles } from './components/FeatureIcon';
import { KeyboardGroup } from './components/IPAKKeyboard';
import { SettingsOverlay } from './components/SettingsOverlay';
import { IPAChart } from './components/IPAChart';
import { LikesWidget } from './components/LikesWidget';
import { stopIPASound } from './services/audioService';
import { Settings, Trophy, Layers, Microscope, Music, MoveHorizontal, RotateCcw, ChevronLeft, ChevronRight, BookOpen, Sliders, Construction, Smartphone, Share, PlusSquare, Star, Check, HelpCircle, X, ExternalLink, Grid2X2, Heart, ListChecks } from 'lucide-react';
// Audio service is used in components, no direct import needed here

const IPAAppCredits: React.FC = () => (
  <div className="mt-4 mb-1 text-center w-full">
    <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400/85">
      © 2026 <a href="https://congzhang-linguist.github.io/" target="_blank" rel="noopener noreferrer" style={{ color: '#00A5A9' }} className="hover:underline font-bold">Cong Zhang</a> @ Newcastle University
    </span>
  </div>
);

const QueueCelebration: React.FC<{ score: number; preview?: boolean; onReset: () => void; activity?: Activity | null; expired?: boolean }> = ({ score, preview, onReset, activity, expired }) => (
  <div className="queue-party relative w-full overflow-hidden rounded-[3rem] border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-primary/10 p-8 text-center shadow-2xl shadow-amber-200/40">
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 22 }, (_, index) => (
        <span
          key={index}
          className={`confetti absolute top-0 h-2 w-1.5 rounded-full ${index % 3 === 0 ? 'bg-primary' : index % 3 === 1 ? 'bg-amber-400' : 'bg-secondary'} animate-[confetti_2.4s_ease-in-out_2_both]`}
          style={{ left: `${5 + ((index * 17) % 90)}%`, animationDelay: `${(index % 8) * 0.12}s` }}
        />
      ))}
    </div>
    <div className="relative z-10">
      <div className="mb-4 text-5xl">🎉</div>
      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-amber-700 shadow-inner">
        <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
        <span className="font-black">{starText(score*2)} {score === 1 ? 'star' : 'stars'} collected</span>
        <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
      </div>
      <h2 className="text-2xl font-black text-slate-800 mb-2">{expired ? 'Time’s up!' : 'Queue Clear!'}</h2>
      <p className="text-slate-500 text-sm mb-7 leading-relaxed">
        {preview ? 'Celebration preview — this is what appears when you finish a session.' : activity ? 'Your study deck is ready where you left it.' : "You’ve cleared the deck. Great job!"}
      </p>
      <button
        onClick={onReset}
        className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
      >
        {preview ? 'CLOSE PREVIEW' : activity ? 'RETURN TO MY DECK' : 'RESET DECK'}
      </button>
    </div>
  </div>
);

const App: React.FC = () => {
  const celebrationParams = new URLSearchParams(window.location.search);
  const isCelebrationPreview = celebrationParams.get('celebration-test') === '1';
  const celebrationPreviewScore = Number(celebrationParams.get('score')) || 12.5;
  const sample = import.meta.env.DEV && celebrationParams.get('star-preview') === '1';
  const session = useStudySession(sample);
  const { record, visible, currentCard, cardState, setCardState, award } = session;
  const { deck } = record;
  const { settings, category: selectedCategory, activity } = deck;
  const studyQueue = visible.queue;
  const [profile, setProfile] = useState(false);
  const [mastery, setMastery] = useState(false);
  const [toast,setToast] = useState('');
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''),3500);
    return () => clearTimeout(t);
  },[toast]);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installMessage, setInstallMessage] = useState('');
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'study' | 'chart' | 'lab' | 'tutorial'>('study');
  useEffect(() => { stopIPASound(); }, [activeTab, record.list, activity]);
  const [installTab, setInstallTab] = useState<'ios' | 'android'>('ios');
  const keyboardGroup: KeyboardGroup = selectedCategory === 'vowel' ? 'Vowels'
    : selectedCategory === 'diacritic' ? 'Diacritics'
    : selectedCategory === 'consonant' ? 'Consonants' : record.keyboard;
  const handleKeyboardGroupChange = (keyboard: KeyboardGroup) => {
    if (selectedCategory === 'all' && !session.revealing) session.save({...record, keyboard});
  };
  const installTouchStart = useRef<number | null>(null);
  const installTouchEnd = useRef<number | null>(null);


  const onInstallTouchStart = (e: React.TouchEvent) => {
    installTouchEnd.current = null;
    installTouchStart.current = e.targetTouches[0].clientX;
  };

  const onInstallTouchMove = (e: React.TouchEvent) => {
    installTouchEnd.current = e.targetTouches[0].clientX;
  };

  const onInstallTouchEnd = () => {
    if (!installTouchStart.current || !installTouchEnd.current) return;
    const distance = installTouchStart.current - installTouchEnd.current;
    if (distance > 50) {
      triggerHaptic('light');
      setInstallTab('android');
    } else if (distance < -50) {
      triggerHaptic('light');
      setInstallTab('ios');
    }
  };
  
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);

  const triggerHaptic = (style: 'light' | 'medium' | 'success' | 'error' = 'light') => {
    if ('vibrate' in navigator) {
      if (style === 'success') navigator.vibrate([10, 30, 10]);
      else if (style === 'error') navigator.vibrate([50, 50, 50]);
      else navigator.vibrate(10);
    }
  };

  // Handle Android Back Button
  useEffect(() => {
    const handlePopState = (_event: PopStateEvent) => {
      if (isSettingsOpen) {
        setIsSettingsOpen(false);
        window.history.pushState({ noBackExitsApp: true }, '');
      }
    };

    window.addEventListener('popstate', handlePopState);
    if (!window.history.state?.noBackExitsApp) {
      window.history.pushState({ noBackExitsApp: true }, '');
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, [isSettingsOpen]);

  // Handle PWA Installation
useEffect(() => {
  const standaloneQuery = window.matchMedia('(display-mode: standalone)');

  const checkInstalled = () => {
    const isStandalone = standaloneQuery.matches;

    const isIOSStandalone =
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    const installed = isStandalone || isIOSStandalone;

    setIsInstalled(installed);

    if (installed) {
      setDeferredPrompt(null);
      setInstallMessage('');
    }
  };

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();

    if (standaloneQuery.matches) {
      return;
    }

    setDeferredPrompt(e);
    setInstallMessage('');
  };

  const handleAppInstalled = () => {
    setIsInstalled(true);
    setDeferredPrompt(null);
    setInstallMessage('');
  };

  const handleDisplayModeChange = () => {
    checkInstalled();
  };

  checkInstalled();

  window.addEventListener(
    'beforeinstallprompt',
    handleBeforeInstallPrompt
  );

  window.addEventListener(
    'appinstalled',
    handleAppInstalled
  );

  standaloneQuery.addEventListener(
    'change',
    handleDisplayModeChange
  );

  return () => {
    window.removeEventListener(
      'beforeinstallprompt',
      handleBeforeInstallPrompt
    );

    window.removeEventListener(
      'appinstalled',
      handleAppInstalled
    );

    standaloneQuery.removeEventListener(
      'change',
      handleDisplayModeChange
    );
  };
}, []);

const handleInstallClick = async () => {
  if (isInstalled || !deferredPrompt) return;
  deferredPrompt.prompt();

  const { outcome } = await deferredPrompt.userChoice;

  if (outcome === 'accepted') {
    setDeferredPrompt(null);
    setInstallMessage('');
  } else {
    setInstallMessage(
      'Installation was cancelled. You can try again whenever you are ready.'
    );
  }
};

  const { move } = session;
  const handleNext = () => { triggerHaptic(); move(1); };
  const handlePrev = () => { triggerHaptic(); move(-1); };
  useEffect(() => {
    if (isSettingsOpen || profile || activeTab !== 'study') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move, activeTab, isSettingsOpen, profile]);
  useEffect(() => {
    document.getElementById('root')?.scrollTo(0,0);
  }, [activeTab,activity,record.list]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchEnd.current = null;
    touchStart.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEnd.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return;
    const distance = touchStart.current - touchEnd.current;
    if (distance > 50) handleNext();
    if (distance < -50) handlePrev();
  };

  const handleMarkStatus = (status: LearningStatus) => {
    session.rate(status);
    triggerHaptic(status === LearningStatus.REMEMBERED ? 'success' : 'medium');
  };
  const handleQuizSubmit = (input: string) => {
    const result = session.submit(input);
    if (result !== undefined) {
      triggerHaptic(result > 0 ? 'success' : 'error');
      const jar = document.querySelector('.jar-strip');
      if (jar && jar.getBoundingClientRect().top < 20) jar.scrollIntoView({block:'start'});
    }
  };
  const resetAll = () => {
    if (isCelebrationPreview) {
      window.location.search = '';
      return;
    }
    if (activity) session.resume(); else session.reset();
    setIsSettingsOpen(false);
    setActiveTab('study');
  };
  const openProgress = () => {
    setIsSettingsOpen(false);
    setProfile(true);
  };
  const startPractice = (key: Activity, list?: StudyList, customIds?: string[]) => {
    session.start(key, list, customIds);
    setIsSettingsOpen(false);
    setActiveTab('study');
  };
  const showMastery = () => {
    setProfile(false);
    setMastery(true);
    setActiveTab('chart');
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-between pb-28 pt-4 px-4 mx-auto relative select-none bg-[#fcfdfd] ${activeTab === 'chart' ? 'max-w-[1280px]' : 'max-w-md'}`}>
      
      <header className="study-header w-full flex justify-between items-center mb-3 px-2">
        <div className="flex items-center gap-2">
          <img
            src="./favicon.png"
            alt="IPA365 logo"
            className="w-9 h-9 rounded-xl shadow-lg shadow-primary/20 object-contain"
          />
          <h1 className="text-base min-[380px]:text-xl font-black text-slate-800 tracking-tight">IPA365 Flashcards</h1>
        </div>
        <div className="flex items-center gap-1">
        <button type="button" onClick={openProgress} aria-label="My progress" title="My progress"
          className="p-2.5 rounded-2xl text-[#328087] hover:bg-secondary/10">
          <Trophy size={21}/>
        </button>
        <button aria-label="Study Setup"
          onClick={() => { triggerHaptic(); setIsSettingsOpen(true); }}
          className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-400 hover:text-primary transition-all hover:shadow-md active:scale-90"
        >
          <Settings className="w-6 h-6" />
        </button>
        </div>
      </header>
      {sample && <SampleControls play={activeTab === 'study' && settings.mode === 'QUIZ' ? session.previewEffect : undefined}/>}
      {session.warning && <p role="alert" className="text-xs text-red-800 p-2">{session.warning}</p>}
      {toast && <p role="status" className="text-xs text-teal-800 p-2">{toast}</p>}

      {activeTab === 'study' && (
        <div className="study-focus w-full px-2 mb-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {activity ? <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>{activities[activity]} {deck.ends && !session.expired ? '· '+Math.floor(session.remaining/60)+'m '+session.remaining%60+'s' : ''}</span>
            {!!studyQueue.length && !session.expired && <button className="text-[#25696e] py-2" onClick={session.resume}>Return to {listName(record.list)}</button>}
          </div> : <>
          <div role="group" aria-label="Focus category" className="study-categories bg-slate-100 p-1 rounded-full flex gap-1 border border-slate-200/40 relative">
            {(['all', 'consonant', 'vowel', 'diacritic'] as const).map((cat) => {
              const isActive = selectedCategory === cat;
              const unavailable = (settings.promptFeature === IPAFeature.SOUND && cat === 'diacritic')
                || (record.list === 'custom' && cat !== 'all' && !record.customIds.some(id => cards.get(id)?.category === cat));
              let displayName = 'All';
              if (cat === 'consonant') displayName = 'Consonants';
              if (cat === 'vowel') displayName = 'Vowels';
              if (cat === 'diacritic') displayName = 'Diacritics';
              
              return (
                <button
                  key={cat}
                  aria-pressed={isActive}
                  disabled={unavailable}
                  onClick={() => {
                    if (unavailable) return;
                    triggerHaptic('light');
                    if (cat !== selectedCategory) session.configure(settings, record.list, cat);
                  }}
                  className={`flex-1 py-2 rounded-full transition-all duration-300 text-[10px] font-bold uppercase tracking-wider relative ${
                    unavailable
                      ? 'text-slate-300 cursor-not-allowed opacity-60'
                      : isActive
                      ? 'bg-primary text-white shadow-sm font-black scale-[1.02] z-10'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {displayName}
                </button>
              );
            })}
          </div>
          </>}
          <StarJar lifetime={settings.mode === 'FLASHCARD'} units={settings.mode === 'QUIZ' ? deck.units : record.units}
            fraction={deck.start ? 1-deck.queue.length/deck.start : 0} theme={record.theme}
            listName={!activity && record.list !== 'regular' ? listName(record.list) : undefined}
            award={award} best={record.best} onOpen={openProgress}/>
          {session.resumed && !session.expired && <div className="text-center text-xs font-semibold pt-2 text-[#28656a]">
            Quiz resumed · <button className="underline" onClick={() => session.setResumed(false)}>Dismiss</button>
          </div>}
        </div>
      )}

      {activeTab === 'study' ? (
        <main className="w-full flex-grow flex flex-col items-center justify-center gap-4 overflow-visible">
          {studyQueue.length > 0 && currentCard && !session.expired && !isCelebrationPreview ? (
            <div key={record.list} className="w-full relative flex flex-col items-center gap-4">
              <div 
                className={`card-space w-full flex justify-center relative group ${settings.activeFeatures.includes(IPAFeature.EXAMPLES) ? 'has-notes' : ''} ${
                  settings.mode === 'QUIZ' && settings.maskedFeature === IPAFeature.SYMBOL
                    ? 'study-key-card'
                    : 'h-[390px]'
                }`}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
              >
                {settings.activeFeatures.length === 2 ? (
                  <Flashcard 
                    key={currentCard.id+'-'+settings.mode+'-'+visible.attempts}
                    data={currentCard}
                    promptFeature={settings.promptFeature}
                    maskedFeature={settings.maskedFeature}
                    isFlipped={cardState.isFlipped}
                    onFlip={() => { if(session.revealing) return; triggerHaptic(); setCardState(p => ({ ...p, isFlipped: !p.isFlipped })); }}
                    isQuiz={settings.mode === 'QUIZ'}
                    userInput={cardState.userInput}
                    setUserInput={(v) => setCardState(p => ({ ...p, userInput: v }))}
                    feedback={cardState.feedback}
                    onSubmit={handleQuizSubmit}
                    keyboardGroup={keyboardGroup}
                    onKeyboardGroupChange={handleKeyboardGroupChange}
                    onMarkStatus={settings.mode === 'FLASHCARD' ? handleMarkStatus : undefined}
                  />
                ) : (
                  <FoldedCard 
                    key={currentCard.id+'-'+settings.mode+'-'+visible.attempts}
                    data={currentCard}
                    promptFeature={settings.promptFeature}
                    maskedFeature={settings.maskedFeature}
                    features={settings.activeFeatures}
                    isQuiz={settings.mode === 'QUIZ'}
                    userInput={cardState.userInput}
                    setUserInput={(v) => setCardState(p => ({ ...p, userInput: v }))}
                    feedback={cardState.feedback}
                    onSubmit={handleQuizSubmit}
                    keyboardGroup={keyboardGroup}
                    onKeyboardGroupChange={handleKeyboardGroupChange}
                    onMarkStatus={settings.mode === 'FLASHCARD' ? handleMarkStatus : undefined}
                  />
                )}
              </div>

              <div className="flex items-center justify-center gap-4 min-[380px]:gap-8 w-full mt-4">
                <button 
                  aria-label="Previous card" onClick={handlePrev}
                  className="p-4 bg-white rounded-full shadow-lg border border-slate-100 text-slate-400 hover:text-primary transition-all active:scale-90"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <div className="text-slate-400 font-black text-lg tracking-tighter bg-white px-6 py-2 rounded-full shadow-sm border border-slate-50 min-w-[100px] text-center">
                  {visible.index + 1} <span className="opacity-20 mx-1">/</span> {studyQueue.length}
                </div>
                <button 
                  aria-label="Next card" onClick={handleNext}
                  className="p-4 bg-white rounded-full shadow-lg border border-slate-100 text-slate-400 hover:text-primary transition-all active:scale-90"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              </div>

              <div className="text-[10px] font-black uppercase tracking-widest text-slate-300 flex items-center gap-2 opacity-50">
                <MoveHorizontal className="w-3 h-3" />
                Swipe or use arrows
              </div>
            </div>
          ) : (
            <QueueCelebration score={isCelebrationPreview ? celebrationPreviewScore : deck.units/2} activity={activity} expired={session.expired} preview={isCelebrationPreview} onReset={resetAll} />
          )}
        </main>
       ) : activeTab === 'chart' ? (
        <main className="w-full flex-grow py-4">
          <IPAChart progress={record} mastery={mastery} toggleMastery={() => setMastery(!mastery)}
            practise={() => startPractice('practice')} />
        </main>
       ) : activeTab === 'lab' ? (
        <main className="w-full flex-grow flex flex-col items-center justify-center py-8 gap-8 animate-in fade-in duration-300 px-4">
          <div className="bg-white p-10 rounded-[3rem] w-full border border-slate-100 shadow-2xl shadow-slate-200 flex flex-col items-center text-center relative overflow-hidden">
            {/* Maintenance/Coming Soon Banner */}
            <div className="absolute top-6 -right-12 bg-secondary text-white font-black text-[10px] py-2 px-12 rotate-45 shadow-lg tracking-widest">
              COMING SOON
            </div>
            
            <div className="bg-slate-50 p-6 rounded-full mb-8 border border-slate-100 shadow-inner">
              <Construction className="w-16 h-16 text-slate-300 animate-pulse" />
            </div>

            <h2 className="text-2xl font-black text-slate-800 mb-3 tracking-tight">IPA LAB</h2>
            <p className="text-slate-400 text-sm mb-10 leading-relaxed max-w-[240px]">
              Advanced phonetic synthesis is currently under development. Soon you'll be able to hear any IPA combination.
            </p>

            <div className="w-full bg-slate-50 p-6 rounded-3xl shadow-inner border border-slate-100 mb-8 opacity-40 select-none pointer-events-none">
              <div className="w-full h-12 flex items-center justify-center text-2xl font-bold text-slate-200 ipa-font italic">
                ðɪs ɪz ðə fjuːtʃə
              </div>
            </div>

            <button 
              disabled
              className="w-full py-5 bg-slate-100 text-slate-300 rounded-2xl font-black flex items-center justify-center gap-3 cursor-not-allowed border border-slate-200"
            >
              <Music className="w-5 h-5 opacity-50" />
              NOT AVAILABLE YET
            </button>
            
            <p className="mt-8 text-[10px] font-black text-slate-300 uppercase tracking-widest">
              Check back for version 2.0
            </p>
          </div>
        </main>
      ) : (
        <main className="w-full flex-grow flex flex-col items-center justify-start pt-6 gap-5 animate-in fade-in slide-in-from-right duration-300 overflow-y-auto scrollbar-hide">
          <div className="w-full flex items-center justify-between gap-3 mb-1 px-2">
            <div className="flex items-center gap-3">
            <div className="bg-secondary/10 p-2.5 rounded-2xl animate-pulse">
              <BookOpen className="w-5 h-5 text-secondary" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">How to Study</h2>
            </div>
            <a
              href="https://congzhang-linguist.github.io/resources/ipa365-tutorial/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the full IPA365 tutorial"
              className="inline-flex items-center gap-1.5 rounded-xl border border-secondary/20 bg-secondary/10 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-secondary transition-all hover:bg-secondary/20 active:scale-95"
            >
              Full tutorial <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* How a study session works */}
          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="bg-primary/5 p-1.5 rounded-lg">
                <Sliders className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Study mode</h3>
            </div>
            <div className="text-xs text-slate-500 leading-relaxed space-y-2">
              <p>
                Open <span className="inline-flex items-center gap-1.5 font-bold text-slate-700"><Settings className="w-3.5 h-3.5" /> Study Setup</span> and choose <b>Flashcard</b> or <b>Quiz</b>.
              </p>
              <ul className="space-y-2 pl-1.5 border-l-2 border-primary/20">
                <li>
                  In <b>Flashcard</b> mode with two features, tap the card to flip between the prompt and answer.
                </li>
                <li>
                  <span className="font-bold text-slate-800">Tabbed cards</span> appear when you choose three or more flashcard features. Tap a tab or swipe left or right to browse.
                </li>
                <li>
                  <span className="font-bold text-slate-800">Quiz mode</span> lets you enter symbols on the IPA keyboard or type labels on your usual keyboard. Tap <b>Check answer</b> to earn stars.
                </li>
              </ul>
            </div>
          </section>

          {/* Available Features Section */}
          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="bg-primary/5 p-1.5 rounded-lg">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Features in card</h3>
            </div>
            <div className="text-xs text-slate-500 leading-relaxed space-y-2">
              <p>Choose at least two features to include on your cards.</p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {Object.values(IPAFeature).map((feature) => (
                  <div key={feature} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${featureStyles[feature].background} ${featureStyles[feature].border} ${featureStyles[feature].text}`}>
                    <FeatureIcon feature={feature} className="text-base" />
                    <span className="text-[10px] font-black uppercase tracking-wider">{feature === IPAFeature.EXAMPLES ? 'E.G.' : feature}</span>
                  </div>
                ))}
              </div>
              <ul className="space-y-2 pl-1.5 border-l-2 border-primary/20">
                <li>
                  <span className="font-bold text-slate-800">SYMBOL:</span> IPA symbols (e.g., <span className="ipa-font">[ð]</span>, <span className="ipa-font">[b]</span>).
                </li>
                <li>
                  <span className="font-bold text-slate-800">LABEL:</span> Three-term labels (e.g., <span className="italic">Voiced dental fricative</span>).
                </li>
                <li>
                  <span className="font-bold text-slate-800">SOUND:</span> Play available consonant and vowel recordings. Diacritic audio is not currently available.
                </li>
                <li>
                  <span className="font-bold text-slate-800">EXAMPLES (E.G.):</span> The yellow note gives a pronunciation tip. The turquoise note shows real word examples.
                </li>
              </ul>
              <h4 className="font-bold text-slate-800 text-sm pt-1">Prompt and answer</h4>
              <p>The <b>prompt</b> is what you see or hear first. Choose <b>Symbol</b> or <b>Label</b> as your answer. Sound prompts skip diacritics.</p>
            </div>
          </section>

          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <ListChecks size={16} className="text-primary" aria-hidden="true" />
              Choose a list
            </h3>
            <div className="text-xs text-slate-600 leading-relaxed space-y-3">
              <p><b>All IPA</b> includes all 172 cards. Each list saves your place.</p>
              <p><b>My list</b> lets you build a personal deck. Browse consonants, vowels and diacritics or search within a group by symbol or label. Tap a symbol to add it, then tap again to remove it. Tap <b>View selected</b> to check your choices, then <b>Use</b> to confirm. You can <b>Edit symbols</b> later.</p>
              <ul className="space-y-2 pl-2 border-l-2 border-primary/20">
                <li><b>Tricky cards</b> collects cards after three misses. Wrong answers, half stars, Maybe and No count. Two correct answers or Yes ratings in a row clear a card.</li>
                <li><b>Forgotten friends</b> brings back cards you last answered or rated at least seven days ago, oldest first.</li>
                <li>In the <b>Five-minute quiz</b>, answer as many cards as you can before time runs out.</li>
                <li><b>Weekly mystery</b> gives you up to ten cards. The selection changes every Monday.</li>
              </ul>
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <h4 className="font-bold text-slate-800 text-sm">☀️ Daily challenge</h4>
                <p>Try one question from your chosen list each day. Tap <b>Daily challenge</b> and choose a prompt.</p>
                <ul className="space-y-1">
                  <li><b>Sound</b> — Listen and enter the IPA symbol.</li>
                  <li><b>Symbol</b> — Look at the symbol and type its label.</li>
                  <li><b>Label</b> — Read the label and enter the symbol.</li>
                </ul>
              </div>
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <h4 className="font-bold text-slate-800 text-sm">🎓 Newcastle SLT</h4>
                <p>These lists help students on Newcastle University’s Speech and Language Therapy course prepare for their exams. Everyone is welcome to try these shorter lists, which leave out many less common diacritics.</p>
                <p>Tap to choose <b>Year 1 dictation</b>, <b>Year 2 oral</b> or <b>Year 2 dictation</b>.</p>
              </div>
              <p className="border-t border-slate-100 pt-3">Coral highlights your selection. Tap the button at the bottom to start. Short quizzes use your chosen list. Tap <b>Return</b> to resume it.</p>
            </div>
          </section>

          {/* Quiz and review grading */}
          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="bg-primary/5 p-1.5 rounded-lg">
                <Star className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Grading and stars</h3>
            </div>
            <div className="text-xs text-slate-500 leading-relaxed space-y-2">
              <p>Quiz answers are marked automatically. A fully correct answer earns <span className="font-bold text-slate-800">1 star</span>; a partial answer earns <span className="font-bold text-slate-800">half a star</span>.</p>
              <ul className="space-y-1.5 pl-1.5 border-l-2 border-primary/20">
                <li><span className="font-bold text-slate-800">IPA symbols</span> earn 1 star for an exact match or <span className="half-credit">½ star</span> for two matching terms.</li>
                <li><span className="font-bold text-slate-800">Three-term labels</span> earn 1 star for three matching terms or <span className="half-credit">½ star</span> for two. A compound such as close-mid counts as one term.</li>
              </ul>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] uppercase font-bold mt-1">
                <div className="bg-green-50 border border-green-100 text-green-500 rounded-xl py-2 px-1 flex flex-col items-center gap-1">
                  <Check className="w-4 h-4" /><span>Yes</span><span className="text-[8px] font-normal lowercase text-green-500">archived from deck</span>
                </div>
                <div className="bg-secondary/10 border border-secondary/20 text-secondary rounded-xl py-2 px-1 flex flex-col items-center gap-1">
                  <HelpCircle className="w-4 h-4" /><span>Maybe</span><span className="text-[8px] font-normal lowercase text-secondary">kept in deck</span>
                </div>
                <div className="bg-red-50 border border-red-100 text-red-500 rounded-xl py-2 px-1 flex flex-col items-center gap-1">
                  <X className="w-4 h-4" /><span>No</span><span className="text-[8px] font-normal lowercase text-red-500">shuffled back</span>
                </div>
              </div>
              <p>Correct answers leave the deck. Other cards return for practice. Two half-stars join in your jar. The water rises as you clear the deck.</p>
            </div>
          </section>

          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md flex flex-col gap-2.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2"><Trophy size={16} className="text-primary"/>My progress</h3>
            <div className="text-xs text-slate-600 leading-relaxed space-y-2">
              <p>The jar shows lifetime stars in Flashcard mode and your current score in Quiz mode. Tap the jar or trophy to see your badges, best scores and mastery on the IPA chart.</p>
              <p>Unlock jars with stars earned in one quiz or over your lifetime. Once unlocked, they stay yours. Earn badges for daily visits, hearts, speed and sustained practice. Mystery badges reveal themselves as you go.</p>
            </div>
          </section>

          {/* Chart instructions immediately before Reset Progress */}
          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md flex flex-col gap-2.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2"><Grid2X2 className="h-4 w-4 text-primary" />IPA Chart</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Turn on <b>Show mastery</b> to colour the chart. Get the same symbol right twice in a row in quizzes for ✓ Mastered and three times for ★ Secure. Flashcard ratings help choose what to practise.</p>
            <p className="text-xs text-slate-600 leading-relaxed">Explore consonants, vowels, other symbols and diacritics in the Chart tab. Hover or focus for a tip. Tap a symbol to open its callout and play available audio. Tap again to close. Use Replay to hear the sound again or tap a speaker to hear an example word. Diacritics open silently. Scrolling or switching tabs dismisses the callout.</p>
          </section>

          {/* Reset Progress Card */}
          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="bg-rose-50 p-1.5 rounded-lg">
                <RotateCcw className="w-4 h-4 text-rose-400" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Saving and resetting</h3>
            </div>
            <div className="text-xs text-slate-500 leading-relaxed pr-1">
              <p>
                Your quiz resumes in this browser. In <b>Study Setup</b>, choose <b>Download progress</b> to keep a backup and <b>Restore progress</b> to load it on another device. Only changes up to the download are included.
              </p>
              <p className="mt-2">Changing category, mode or prompt starts a new session. <b>Reset deck</b> brings back remembered cards in the selected deck only. Lifetime stars, badges, mastery and personal bests stay saved.</p>
            </div>
          </section>

          {/* Device Specific Swipeable Installation Guides */}
          <div className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b border-slate-50 pb-2">
              <div className="bg-primary/5 p-1.5 rounded-lg">
                <Smartphone className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Offline Web App Setup</h3>
            </div>
            <div className="flex p-0.5 bg-slate-50 border border-slate-100 rounded-xl gap-1">
              <button 
                onClick={() => { triggerHaptic(); setInstallTab('ios'); }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${installTab === 'ios' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}
              >
                 iOS (iPhone)
              </button>
              <button 
                onClick={() => { triggerHaptic(); setInstallTab('android'); }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${installTab === 'android' ? 'bg-white shadow-sm text-slate-800 font-bold' : 'text-slate-400'}`}
              >
                🤖 Android
              </button>
            </div>

            <div 
              onTouchStart={onInstallTouchStart}
              onTouchMove={onInstallTouchMove}
              onTouchEnd={onInstallTouchEnd}
              className="relative overflow-hidden min-h-[145px] flex flex-col justify-center transition-all duration-300 px-1"
            >
              {installTab === 'ios' ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300 w-full">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="bg-slate-900 p-1.5 rounded-lg">
                      <Smartphone className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-bold text-sm text-slate-800 tracking-tight">Add to Safari Homescreen</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">1</div>
                      <p className="text-xs text-slate-500 leading-relaxed">Launch the app in your iPhone's <span className="text-slate-800 font-semibold">Safari</span> browser.</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">2</div>
                      <p className="text-xs text-slate-500 leading-relaxed flex items-center gap-1 flex-wrap">Tap the blue <Share className="w-3.5 h-3.5 text-blue-500 inline" /> <span className="text-slate-800 font-semibold">Share</span> icon in the navigation bar.</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">3</div>
                      <p className="text-xs text-slate-500 leading-relaxed flex items-center gap-1 flex-wrap">Choose <PlusSquare className="w-3.5 h-3.5 text-slate-700 inline" /> <span className="text-slate-800 font-semibold">Add to Home Screen</span> to run offline.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-left-4 duration-300 w-full">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="bg-primary/25 p-1.5 rounded-lg">
                      <Smartphone className="w-4 h-4 text-primary" />
                    </div>
                    <h3 className="font-bold text-sm text-slate-800 tracking-tight">Add to Android Chrome Homescreen</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">1</div>
                      <p className="text-xs text-slate-500 leading-relaxed">Launch the app using your Android's <span className="text-slate-800 font-semibold">Chrome</span> browser.</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">2</div>
                      <p className="text-xs text-slate-500 leading-relaxed">Tap the <span className="text-slate-800 font-semibold">menu button (three stacked dots ⋮)</span>.</p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[9px] font-bold flex-shrink-0 mt-0.5">3</div>
                      <p className="text-xs text-slate-500 leading-relaxed">Select <span className="text-primary font-bold">Install app</span> or <span className="text-primary font-bold">Add to Home screen</span>.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Slider Dots */}
            <div className="flex justify-center gap-1.5">
              <button 
                onClick={() => { triggerHaptic(); setInstallTab('ios'); }} 
                className={`w-1.5 h-1.5 rounded-full transition-all ${installTab === 'ios' ? 'w-4 bg-primary' : 'bg-slate-200'}`} 
              />
              <button 
                onClick={() => { triggerHaptic(); setInstallTab('android'); }} 
                className={`w-1.5 h-1.5 rounded-full transition-all ${installTab === 'android' ? 'w-4 bg-primary' : 'bg-slate-200'}`} 
              />
            </div>
          </div>

          <section className="w-full bg-white p-5 rounded-[1.75rem] border border-slate-100/80 shadow-md shadow-slate-100/30 flex flex-col gap-2.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Heart size={16} className="text-primary" aria-hidden="true" />
              A little love for IPA
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {sample && <>Exit the sample quiz to give IPA365 a heart. </>}
              Each tap adds one heart and shows your count with an IPA symbol and an emoji. Look out for little surprises and milestone thank-yous! The tiny heart below the credits shows the community total.
            </p>
          </section>
        </main>
      )}

      {sample ? <IPAAppCredits/> : <LikesWidget onHearts={session.onHearts}><IPAAppCredits /></LikesWidget>}

      <nav className="fixed bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom,20px)] pt-4 bg-slate-900/95 backdrop-blur-xl flex justify-center items-center shadow-2xl z-40 border-t border-white/10">
        <div className="flex justify-around w-full max-w-md px-3">
          <button 
            onClick={() => { triggerHaptic(); setActiveTab('study'); }}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'study' ? 'text-primary scale-110' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Layers className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-widest">Study</span>
          </button>
          
          <button type="button"
            onClick={() => { triggerHaptic(); setActiveTab('chart'); }}
            aria-current={activeTab === 'chart' ? 'page' : undefined}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'chart' ? 'text-primary scale-110' : 'text-slate-400 hover:text-slate-300'}`}>
            <Grid2X2 className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-widest">Chart</span>
          </button>

          <button 
            onClick={() => { triggerHaptic(); setActiveTab('tutorial'); }}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'tutorial' ? 'text-secondary scale-110' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-widest">Tutorial</span>
          </button>

          <button 
            onClick={() => { triggerHaptic(); setActiveTab('lab'); }}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'lab' ? 'text-slate-200 scale-110' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Microscope className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-widest">Lab</span>
          </button>
        </div>
      </nav>

      {profile && <ProgressPanel p={record} close={() => setProfile(false)}
        choose={theme => session.save({...record,theme})}
        chart={showMastery}/>}
      {isSettingsOpen && (
        <SettingsOverlay
          record={record}
          onUpdate={(next, list, customIds) => session.configure(next, list, undefined, customIds)}
          onPractice={startPractice}
          onClose={() => setIsSettingsOpen(false)}
          onStudy={() => {setIsSettingsOpen(false); setActiveTab('study');}}
          onReset={resetAll}
          onInstall={!isInstalled && deferredPrompt ? handleInstallClick : undefined}
          installMessage={isInstalled ? '' : installMessage}
        >
          <BackupCallout record={record} sample={sample} warning={session.warning} restore={next => {
            if (!session.restore(next)) return false;
            setIsSettingsOpen(false);
            setActiveTab('study');
            setToast('Progress restored.');
            return true;
          }}/>
        </SettingsOverlay>
      )}
    </div>
  );
};

export default App;
