
import React from 'react';
import { IPAFeature, AppSettings, StudyMode } from '../types';
import { X, Check, EyeOff, Eye, RotateCcw, Download } from 'lucide-react';
import { listName, type StudyList } from '../data/studyLists';
import { activities, activitySettings, type Activity, type Progress } from '../services/studyProgress';
import { hasBundledAudio } from '../services/audioService';
import { DeckPicker, CustomPicker } from './DeckPicker';

interface SettingsOverlayProps {
  record: Progress;
  onUpdate: (settings: AppSettings, list: StudyList, customIds: string[]) => void;
  onPractice: (activity: Activity, list: StudyList, customIds: string[]) => void;
  onClose: () => void;
  onReset: () => void;
  onStudy: () => void;
  children: React.ReactNode;
  onInstall?: () => void;
  installMessage?: string;
}

export const SettingsOverlay: React.FC<SettingsOverlayProps> = ({ 
  record, onUpdate: apply, onPractice, onClose, children, onStudy, onReset, onInstall, installMessage
}) => {
  const { activity } = record.deck;
  const [list, setList] = React.useState(record.list);
  const [customIds, setCustomIds] = React.useState(record.customIds);
  const [editing, setEditing] = React.useState(false);
  const [choice, setChoice] = React.useState<Activity | null>(activity);
  const continuing = choice !== null && choice === activity && list === record.list &&
    customIds.length === record.customIds.length && customIds.every(id => record.customIds.includes(id));
  const noAudio = list === 'custom' && !customIds.some(hasBundledAudio);
  const currentSettings = (record.paused ?? record.deck).settings;
  const initial = record.savedLists[list]?.deck.settings ?? currentSettings;
  const [draft, setDraft] = React.useState(initial);
  const settings = choice ? activitySettings(choice) : draft;
  const [confirmReset, setConfirmReset] = React.useState(false);
  const selectList = (key: StudyList, ids = customIds) => {
    const next = key === list || draft !== initial ? draft : key === record.list ? currentSettings : record.savedLists[key]?.deck.settings ?? draft;
    setChoice(null);
    setList(key);
    if (key === 'custom' && !ids.some(hasBundledAudio) && next.promptFeature === IPAFeature.SOUND) {
      const promptFeature = next.maskedFeature === IPAFeature.LABEL ? IPAFeature.SYMBOL : IPAFeature.LABEL;
      const activeFeatures = [...new Set([...next.activeFeatures, promptFeature])];
      setDraft({...next, promptFeature, activeFeatures});
    } else setDraft(next);
    setConfirmReset(false);
  };
  const dialog = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  React.useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [editing]);
  const onUpdate = (s: AppSettings) => {
    const answers = s.activeFeatures.filter(f => f === IPAFeature.SYMBOL || f === IPAFeature.LABEL);
    if (!answers.length) return;
    const maskedFeature = answers.find(f => f === s.maskedFeature) ?? answers[0];
    const promptFeature = maskedFeature === s.promptFeature || (noAudio && s.promptFeature === IPAFeature.SOUND)
      ? s.activeFeatures.find(f => f !== maskedFeature && (!noAudio || f !== IPAFeature.SOUND)) : s.promptFeature;
    if (!promptFeature) return;
    setDraft({...s, maskedFeature, promptFeature});
    setConfirmReset(false);
  };

  const toggleFeature = (feature: IPAFeature) => {
    let newFeatures = [...settings.activeFeatures];
    if (newFeatures.includes(feature)) {
      if (newFeatures.length > 2) {
        newFeatures = newFeatures.filter(f => f !== feature);
      }
    } else {
      newFeatures.push(feature);
    }
    
    let nextPrompt = settings.promptFeature;
    let nextMasked = settings.maskedFeature;

    if (!newFeatures.includes(nextPrompt)) {
      nextPrompt = newFeatures[0];
    }
    
    if (!newFeatures.includes(nextMasked) || nextMasked === IPAFeature.SOUND || nextMasked === IPAFeature.EXAMPLES) {
      nextMasked = newFeatures.find(f => f !== IPAFeature.SOUND && f !== IPAFeature.EXAMPLES && f !== nextPrompt)
        || newFeatures.find(f => f !== IPAFeature.SOUND && f !== IPAFeature.EXAMPLES)
        || newFeatures[0];
    }

    onUpdate({ ...settings, activeFeatures: newFeatures, promptFeature: nextPrompt, maskedFeature: nextMasked });
  };

  const setMode = (mode: StudyMode) => {
    onUpdate({ ...settings, mode });
  };

  const setPrompt = (f: IPAFeature) => {
    let nextMasked = settings.maskedFeature;
    if (f === nextMasked) {
      nextMasked = settings.activeFeatures.find(feat => feat !== f && feat !== IPAFeature.SOUND && feat !== IPAFeature.EXAMPLES)
        || settings.activeFeatures.find(feat => feat !== f && feat !== IPAFeature.SOUND)
        || settings.activeFeatures[0];
    }
    onUpdate({ ...settings, promptFeature: f, maskedFeature: nextMasked });
  };

  const setMasked = (f: IPAFeature) => {
    if (f === IPAFeature.SOUND || f === IPAFeature.EXAMPLES) return;
    let nextPrompt = settings.promptFeature;
    if (f === nextPrompt) {
      nextPrompt = settings.activeFeatures.find(feat => feat !== f) || settings.activeFeatures[0];
    }
    onUpdate({ ...settings, maskedFeature: f, promptFeature: nextPrompt });
  };

  return (
    <dialog ref={dialog} aria-label="Study Setup" onCancel={e => {
      if (editing) { e.preventDefault(); setEditing(false); } else onClose();
    }}
      className="m-auto w-[94vw] max-w-sm max-h-[90dvh] rounded-[2rem] p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-md overscroll-contain">
      <div className="setup-body bg-white w-full p-4 sm:p-6">
        <div className="setup-header flex justify-between items-center mb-4">
          <h2 className="text-lg font-black text-slate-800 tracking-wider uppercase">Study Setup</h2>
          <button aria-label="Close setup" onClick={onClose} className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors border border-slate-100">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {editing ? <CustomPicker initial={customIds} back={() => setEditing(false)} done={ids => {
          setCustomIds(ids);
          selectList('custom', ids);
          setEditing(false);
        }}/> : <>
        <div className="space-y-4">
          <fieldset disabled={!!choice} className="space-y-4 min-w-0 disabled:opacity-80">
          <section>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Study Mode</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['FLASHCARD', 'QUIZ'] as StudyMode[]).map((m) => ( m === 'FLASHCARD' ? (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border ${
                    settings.mode === m 
                      ? 'bg-primary border-primary text-white shadow-md shadow-primary/15' 
                      : 'bg-slate-50/60 border-slate-100 text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  Flashcard
                </button>
              ) : (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border ${
                    settings.mode === m 
                      ? 'bg-primary border-primary text-white shadow-md shadow-primary/15' 
                      : 'bg-slate-50/60 border-slate-100 text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  Quiz
                </button>
              )))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Features in Card</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(IPAFeature).map((feature) => {
                const isActive = settings.activeFeatures.includes(feature);
                return (
                  <button
                    key={feature}
                    onClick={() => toggleFeature(feature)}
                    className={`flex items-center justify-between py-2 px-3 rounded-xl border transition-all ${
                      isActive 
                        ? 'bg-primary/5 border-primary/20 text-primary font-bold' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    <span className="text-xs">{feature === IPAFeature.EXAMPLES ? 'EXAMPLES' : feature}</span>
                    {isActive && <Check className="w-3.5 h-3.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <section>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-primary" /> Prompt
              </h3>
              <div className="flex flex-col gap-1.5">
                {settings.activeFeatures.map((f) => (
                  <button
                    key={f}
                    disabled={f === IPAFeature.SOUND && noAudio}
                    onClick={() => setPrompt(f)}
                    className={`py-2 px-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      settings.promptFeature === f 
                        ? 'bg-primary/5 border-primary/25 text-primary' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    {f === IPAFeature.EXAMPLES ? 'E.G.' : f}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                <EyeOff className="w-3.5 h-3.5 text-secondary" /> Answer
              </h3>
              <div className="flex flex-col gap-1.5">
                {settings.activeFeatures
                  .filter(f => f !== IPAFeature.SOUND && f !== IPAFeature.EXAMPLES)
                  .map((f) => (
                  <button
                    key={f}
                    onClick={() => setMasked(f)}
                    className={`py-2 px-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                      settings.maskedFeature === f 
                        ? 'bg-secondary/5 border-secondary/25 text-secondary' 
                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </section>
          </div>

          </fieldset>
          {noAudio && !choice && <p className="text-xs text-slate-600">Sound prompts need a consonant or vowel. This list contains only diacritics.</p>}
          <DeckPicker record={{...record, list, customIds}} selectList={selectList} choice={choice}
            choose={key => {setChoice(key);setConfirmReset(false);}} edit={() => setEditing(true)}/>
          {choice && <p className="text-xs text-slate-600">
            {choice === 'practice' ? 'Three misses put a card here. Two correct answers or Yes ratings in a row clear it.' :
             choice === 'forgotten' ? 'Revisit cards you last answered or rated at least a week ago, oldest first.' :
             activities[choice] + ' sets the prompt and answer for you.'}
          </p>}
          <div className="flex flex-col gap-2">
            {!choice && (list === record.list || record.savedLists[list]) &&
              (settings.mode !== initial.mode || settings.promptFeature !== initial.promptFeature) &&
              <p className="text-xs text-slate-600">Changing mode or prompt starts a new session. You keep lifetime stars and remembered cards.</p>}
            {onInstall && (
              <button onClick={onInstall}
                className="w-full py-3 bg-secondary/15 text-[#24686b] rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-secondary/25 active:scale-95 transition-all">
                <Download className="w-4 h-4" /> Install to Home Screen
              </button>
            )}
            {installMessage && <p className="text-xs leading-relaxed text-slate-600 text-center">{installMessage}</p>}
            {children}
            {list === record.list && (continuing || (!activity && !choice)) && <>
            {confirmReset && <p className="text-xs text-slate-600" role="status">Bring back all cards in this deck and reset its session? Other decks, lifetime stars, badges, mastery and best scores stay saved.</p>}
            <button 
              onClick={() => activity || confirmReset ? onReset() : setConfirmReset(true)}
              className="w-full py-2 bg-rose-50/30 border border-rose-100 text-rose-500/80 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {activity ? 'Return to my deck' : confirmReset ? 'Yes, reset deck' : 'Reset deck'}
            </button>
            {confirmReset && <button onClick={() => setConfirmReset(false)} className="py-2 text-xs text-slate-600">Cancel</button>}
            </>}
          </div>
        </div>
        <div className="setup-footer">
          <button type="button" className="deck-done" onClick={() => {
            if (continuing) return onStudy();
            if (choice) return onPractice(choice, list, customIds);
            apply(settings, list, customIds);
            onStudy();
          }}>
            {choice ? (continuing ? 'Continue ' : 'Start ')+activities[choice] : 'Start studying'}
            <small>{listName(list)}{!choice && (settings.mode === 'QUIZ' ? ' · Quiz' : ' · Flashcard')}</small>
          </button>
          <small className="setup-version">v{__APP_VERSION__}</small>
        </div>
        </>}
      </div>
    </dialog>
  );
};
