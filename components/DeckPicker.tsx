import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Check, ChevronRight, ChevronDown, Layers, ListChecks, ListPlus, MoonStar, Puzzle, Search, Shuffle, Timer } from 'lucide-react';
import { studyLists, listName, listIds, type StudyList } from '../data/studyLists';
import { ipaDataset } from '../data/ipaData';
import { activities, dailyOptions, forgottenDays, forgottenIds, practiceIds, trickyThreshold, type Activity, type Progress } from '../services/studyProgress';
import { hasBundledAudio } from '../services/audioService';
import { DiacriticExample } from './DiacriticExample';
import './DeckPicker.css';

const presets = (Object.keys(studyLists) as (keyof typeof studyLists)[]).filter(key => key !== 'regular');
const countText = (count: number) => count + (count === 1 ? ' card' : ' cards');

export function DeckPicker({ record, selectList, edit, choice, choose }: {
  record: Progress; selectList: (key: StudyList) => void; edit: () => void;
  choice: Activity | null; choose: (key: Activity) => void;
}) {
  const { list, customIds } = record;
  const scope = listIds(list, customIds);
  const tricky = practiceIds(record).length;
  const forgotten = forgottenIds(record).length;
  const sound = [...scope].some(hasBundledAudio);
  const options = [
    ['practice',Puzzle,tricky ? countText(tricky) : `After ${trickyThreshold} misses`,tricky > 0],
    ['forgotten',MoonStar,forgotten ? countText(forgotten) : `After ${forgottenDays} days away`,forgotten > 0],
    ['sprint',Timer,countText(scope.size),true],
    ['weekly',Shuffle,countText(Math.min(10,scope.size))+' · Mondays',true],
  ] as const;
  const daily = choice && dailyOptions.includes(choice);
  const exam = !choice && list !== 'regular' && list !== 'custom';
  const [open,setOpen] = useState<'daily'|'exam'|null>(daily ? 'daily' : exam ? 'exam' : null);
  const subOptions = useRef<HTMLDivElement>(null);
  const expanded = useRef(false);
  const toggle = (group: 'daily'|'exam') => {
    expanded.current = true;
    setOpen(open === group ? null : group);
  };
  useEffect(() => {
    if (expanded.current && open) subOptions.current?.scrollIntoView({block:'nearest'});
    expanded.current = false;
  },[open,choice,list]);
  const select = (key: StudyList) => {
    setOpen(key === 'regular' || key === 'custom' ? null : 'exam');
    selectList(key);
  };
  return <section className="deck-options" aria-label="Choose a list">
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
      <ListChecks className="w-3.5 h-3.5 text-primary"/> Choose a list
    </h3>
    <div className="setup-choices">
      <button type="button" aria-pressed={!choice && list === 'regular'} onClick={() => select('regular')}>
        <span className="list-title"><Layers size={14} aria-hidden/>All IPA</span>
        <small>{countText(studyLists.regular.ids.size)} · Default</small>
      </button>
      <button type="button" aria-pressed={!choice && list === 'custom'} onClick={() => customIds.length ? select('custom') : edit()}>
        <span className="list-title"><ListPlus size={14} aria-hidden/>My list</span>
        <small>{customIds.length ? countText(customIds.length) : 'Choose symbols'}</small>
      </button>
      {list === 'custom' && !choice && <button type="button" className="deck-edit" onClick={edit}>Edit symbols <ChevronRight size={14}/></button>}
      {options.map(([key,Icon,description,enabled]) => <button type="button" key={key}
        aria-pressed={choice === key} disabled={!enabled && choice !== key}
        onClick={() => { setOpen(null); choose(key); }}>
        <span className="list-title"><Icon size={14} aria-hidden/>{activities[key]}</span>
        <small>{!enabled && choice === key ? 'Current quiz' : description}</small>
      </button>)}
      <button type="button" aria-expanded={open === 'daily'} aria-pressed={!!daily}
        onClick={() => toggle('daily')}>
        <span className="list-title"><span aria-hidden>☀️</span>Daily challenge<ChevronDown size={13} aria-hidden/></span>
        <small>{daily ? activities[choice] : 'Sound, symbol or label'}</small>
      </button>
      <button type="button" aria-expanded={open === 'exam'} aria-pressed={exam}
        onClick={() => toggle('exam')}>
        <span className="list-title"><span aria-hidden>🎓</span>Newcastle SLT<ChevronDown size={13} aria-hidden/></span>
        <small>{exam ? listName(list) : '3 exam lists'}</small>
      </button>
    </div>
    {open === 'exam' && <div ref={subOptions} className="setup-choices sub-choices" role="group" aria-label="Newcastle SLT exams">
      {presets.map(key => <button type="button" key={key} aria-pressed={!choice && list === key} onClick={() => {expanded.current = true; select(key);}}>
        {studyLists[key].name}<small>{countText(studyLists[key].ids.size)}</small>
      </button>)}
    </div>}
    {open === 'daily' && <div ref={subOptions} className="setup-choices sub-choices" role="group" aria-label="Daily challenge">
      {dailyOptions.map(key => <button type="button" key={key} disabled={key === 'daily' && !sound}
        aria-pressed={choice === key} onClick={() => {expanded.current = true; choose(key);}}>
        {activities[key].split(' ')[0]}<small>{key==='daily' && !sound ? 'No audio' : key==='dailySymbol' ? 'Enter label' : 'Enter symbol'}</small>
      </button>)}
    </div>}
    {choice && <p className="deck-scope">Using <b>{listName(list)}</b> · <button type="button" onClick={() => select(list)}>Back to list</button></p>}
  </section>;
}

const groups = [
  ['consonant','Consonants'], ['vowel','Vowels'], ['diacritic','Diacritics'],
] as const;

export function CustomPicker({ initial, back, done }: {
  initial: string[]; back: () => void; done: (ids: string[]) => void;
}) {
  const [selected,setSelected] = useState(() => new Set(initial));
  const [group,setGroup] = useState<typeof groups[number][0]>('consonant');
  const [review,setReview] = useState(false);
  const category = review ? 'selected' : group;
  const [search,setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const visible = ipaDataset.filter(c => (category === 'selected' ? selected.has(c.id) : c.category === category)
    && (!query || c.symbol.includes(query.replaceAll('g','ɡ')) || c.label.toLowerCase().includes(query)));
  const all = visible.length > 0 && visible.every(c => selected.has(c.id));
  const change = (ids: string[], add: boolean) => {
    const next = new Set(selected);
    ids.forEach(id => add ? next.add(id) : next.delete(id));
    setSelected(next);
  };
  return <div className="deck-editor">
    <div className="deck-editor-top">
      <button type="button" className="deck-back" onClick={back}><ArrowLeft size={15}/> Back to lists</button>
      <h3>Choose symbols</h3>
      <p>Tap a symbol to add it. Tap again to remove it.</p>
      <div className="deck-groups">
        {groups.map(([key,label]) => <button type="button" key={key} aria-pressed={category === key}
          onClick={() => {setSearch('');setGroup(key);setReview(false);}}>{label}</button>)}
      </div>
      <label className="deck-find"><Search size={16} aria-hidden/>
        <input type="search" placeholder="Search by symbol or label" aria-label="Search by symbol or label"
          autoCapitalize="off" autoComplete="off" spellCheck={false} value={search} onChange={e => setSearch(e.target.value)}/>
      </label>
      <div className="deck-actions">
        <button type="button" aria-pressed={category === 'selected'} onClick={() => {
          setSearch(''); setReview(!review);
        }}>{review ? 'Back to symbols' : 'View selected'} ({selected.size})</button>
        <button type="button" disabled={!visible.length} onClick={() => change(visible.map(c => c.id), !all)}>
          {all ? 'Deselect' : 'Select'} {search.trim() ? 'matches' : 'all'} ({visible.length})
        </button>
      </div>
    </div>
    <div className="deck-symbol-scroll" key={category+search}>
      {!visible.length && <p>{category === 'selected' && !selected.size ? 'Choose a group above to start adding symbols.' : 'No matches in this group.'}</p>}
      <div className="deck-symbols">
        {visible.map(c => <button type="button" title={c.label} key={c.id} aria-label={c.symbol+' · '+c.label}
          aria-pressed={selected.has(c.id)} onClick={() => change([c.id],!selected.has(c.id))}>
          {c.category === 'diacritic' ? <DiacriticExample symbol={c.symbol}/> : <span className="ipa-font">{c.symbol}</span>}
          {selected.has(c.id) && <Check size={11} strokeWidth={3.2} aria-hidden/>}
        </button>)}
      </div>
    </div>
    <button type="button" className="deck-done" disabled={!selected.size}
      onClick={() => done([...selected])}>Use {countText(selected.size)}</button>
  </div>;
}
