import { memo, useCallback, useEffect, useState } from 'react';
import { Download, Pencil, Search, Check, Flag, MessageSquare, HardDrive } from 'lucide-react';
import PronunciationEditor, { CardHeading, StatusButtons } from './PronunciationEditor';
import { changed, exportReviews, hasWork, initialReview, loadReviews, problems, reviewPrefix, sourceUrl, statuses, storeReview, type Review, type Status } from '../services/pronunciationReview';
import './PronunciationReview.css';
import { ipaDataset } from '../data/ipaData';
import { chartSource } from '../data/chartData';
import type { IPACardData, LexicalExample } from '../types';
import { PronunciationContent } from './PronunciationContent';
import { wordRecordingFor } from '../services/audioService';

function newcastlePage(card: IPACardData) {
  const number = Number(card.id.slice(1));
  const section = card.category === 'vowel' ? 'vowels' : number <= 59 ? 'consonants-pulmonic'
    : number <= 69 || number >= 80 ? 'consonants-non-pulmonic' : 'other-symbols';
  return 'https://teaching.ncl.ac.uk/ipa/' + section + '.html';
}

const sourceNames: Record<string, string> = {
  'dictionary.cambridge.org': 'Cambridge Dictionary',
  'www.cnrtl.fr': 'CNRTL',
  'www.dwds.de': 'DWDS',
  'dle.rae.es': 'RAE',
  'en.wiktionary.org': 'Wiktionary',
  'www.englishspeechservices.com': 'English Speech Services',
  'teatmik.eki.ee': 'Institute of the Estonian Language',
  'lcontrerasroa.github.io': 'English phonology',
  'www.ajol.info': 'Ghana Journal of Linguistics',
  'jyx.jyu.fi': 'Aspects of quantity in standard Finnish',
  'www.macalester.edu': 'Esposito · White Hmong phonation',
};

function Reference({ href, name }: { href: string; name: string }) {
  return <a className="font-semibold text-[#226669] underline underline-offset-2" href={href} target="_blank" rel="noreferrer">{name}</a>;
}

function wikipediaTitle(url: URL) {
  const title = url.pathname.slice(6).replaceAll('_', ' ');
  // A draft link can contain a partially typed percent escape.
  try { return decodeURIComponent(title); } catch { return title; }
}

function ExampleSource({ example }: { example: LexicalExample }) {
  const recording = wordRecordingFor(example);
  const url = sourceUrl(example.source);
  const topic = url?.hostname === 'en.wikipedia.org';
  const name = !url ? '' : topic ? 'Wikipedia · ' + wikipediaTitle(url)
    : sourceNames[url.hostname] ?? url.hostname;
  const english = /(?:^|\s)English$/i.test(example.language.trim());
  // Look up the headword while keeping the original punctuation in intonation exercises.
  const word = example.word.trim();
  const headword = english ? word.replace(/[!?.]+$/, '').toLowerCase() : word;
  const cambridge = english && headword && 'https://dictionary.cambridge.org/pronunciation/english/' +
    encodeURIComponent(headword.replace(/\s+/g, '-'));
  const chinese = example.language.endsWith('Chinese');
  const wiktionary = headword && (english || chinese || topic) &&
    'https://en.wiktionary.org/wiki/' + encodeURIComponent(headword.replace(/\s+/g, '_')) +
    '#' + encodeURIComponent(english ? 'English' : chinese ? 'Chinese' : example.language);
  return <li className="mt-1"><bdi><em>{word || 'New example'}</em></bdi> · {url
    ? <Reference href={example.source} name={name} /> : 'Source link needed'}
    {cambridge && cambridge !== url?.href && <> · <Reference href={cambridge} name="Cambridge Dictionary" /></>}
    {wiktionary && wiktionary !== url?.href && <> · <Reference href={wiktionary} name="Wiktionary" /></>}
    {recording && <> · <Reference href={'./audio/words/credits.html#' + recording} name="Recording credit" /></>}
    {example.language === 'Cantonese Chinese' && <> · <Reference href="https://www.rthk.hk/oldassets/files/extra_file/20190319083147_576825003.pdf" name="RTHK tone set" /></>}
  </li>;
}

function TipSource({ card }: { card: IPACardData }) {
  const chart = <Reference href={chartSource.url} name="IPA chart" />;
  if (card.tipReference === 'IPA chart') return <p><b>Tip</b> · Editorial wording. Check the notation on the {chart}. No matching Newcastle tip identified.</p>;
  return <p><b>Tip</b> · <Reference href={newcastlePage(card)} name="Newcastle IPA Online" /> · {card.tipReference === 'Newcastle'
    ? 'Based on matching wording, shortened where needed.' : 'Related entry. The wording differs, so check the advice.'}</p>;
}

const groups = ['All categories', 'Consonants', 'Vowels', 'Diacritics', 'With word audio', 'Missing word audio', 'Alternative transcriptions', 'Editorial tips', 'Check first'];
function reviewNote(card: IPACardData) {
  if (['V083', 'V085'].includes(card.id)) return 'Compare the two British recordings of bed. RP and SSBE describe the transcription conventions. The sources do not identify the speakers’ precise accents.';
  if (['V089', 'D115'].includes(card.id)) return 'The Danish example is a centralised, near-open realisation for some speakers. It is only an approximation to the cardinal vowel.';
  if (['C073', 'C074', 'C075'].includes(card.id)) return 'Check the variety, articulation and recording together, especially the distinction between frication and trilling.';
  if (['C021', 'C024', 'C059', 'C078'].includes(card.id) || /^C06\d$/.test(card.id)) return 'Check the spelling, variety and phonemic analysis against a description of this language. A sound table alone is insufficient.';
  if (['D129', 'D130'].includes(card.id)) return 'Review the tone and tongue-root notation for this Akan variety.';
  if (['D150', 'D168', 'D156', 'D171'].includes(card.id)) return 'Check the chosen pitch level for this variety and speaker. Other realisations are possible.';
  return '';
}
const featured = ['V083', 'V085', 'C001', 'D109'];
const records = [...ipaDataset].sort((a,b) => (featured.indexOf(a.id) + 1 || 99) - (featured.indexOf(b.id) + 1 || 99));

const styles = { tag:'Outlined label', slate:'Muted text', caption:'Caption line', bold:'Bold text' };
const layouts = { indent:'Indented', left:'Left aligned', centre:'Centred', inline:'Inline' };
const filters = { all:'All statuses', pending:statuses.pending, approved:statuses.approved, revision:statuses.revision, edited:'Edited', notes:'With notes' };
const originals = Object.fromEntries(records.map(c => [c.id,initialReview(c)]));
type Filter = keyof typeof filters;
type Style = keyof typeof styles;

function Sources({ card, entry }: {card:IPACardData; entry:Review}) {
  const { tipSource, examples } = entry.draft;
  const note = reviewNote(card);
  return <div className="review-sources">
    <TipSource card={card}/>
    {['C001','C002','C003','C004','C009','C010','D109'].includes(card.id) && <p>
      <Reference href="https://www.phonetik.uni-muenchen.de/studium/skripten/languagedemos/Demos/american_english.html" name="LMU · English voicing" /> ·{' '}
      <Reference href="https://www.phonetik.uni-muenchen.de/studium/skripten/languagedemos/Demos/french.html" name="LMU · French voicing" /> ·{' '}
      <Reference href="https://phonetics.ucla.edu/course/chapter3/linkchapter3.htm" name="UCLA · English stops" />
    </p>}
    {['D110','D111'].includes(card.id) && <p><Reference href="https://en.wikipedia.org/wiki/Roundedness#Over-rounding_and_under-rounding" name="Degrees of lip rounding"/></p>}
    {card.id === 'D127' && <p><Reference href="https://archive.phonetics.ucla.edu/Language/AFR/afr_word-list_1973_01.html" name="UCLA · Afrikaans word list"/></p>}
    {card.id === 'D142' && <p><Reference href="https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/estonian/629DFE570A2E6606733B29A0145B4512" name="JIPA · Estonian quantity"/></p>}
    {['D150','D168'].includes(card.id) && <p>
      <Reference href="https://www.phonetik.uni-muenchen.de/studium/skripten/languagedemos/Demos/mandarin.html" name="LMU · Tone 1 (55)"/> ·{' '}
      <Reference href="https://pure.mpg.de/rest/items/item_405709_6/component/file_405708/content#page=44" name="Mandarin Chinese · alternative analysis (44)"/>
    </p>}
    {tipSource && sourceUrl(tipSource) && <p><Reference href={tipSource} name="Additional tip source"/></p>}
    <ul>{examples.map((e,i) => <ExampleSource key={i} example={e}/>)}</ul>
    {note && <p className="priority"><b>Check first</b> · {note}</p>}
  </div>;
}

type Active = {card:IPACardData; comment:boolean};
const ReviewCard = memo(function ReviewCard({ card, entry, open, save }: {
  card: IPACardData; entry: Review; open: (active:Active) => void; save: (card: IPACardData, entry: Review) => void;
}) {
  const edit = (comment:boolean) => open({card,comment});
  const modified = changed(entry);
  const errors = modified ? problems(card, entry.draft) : [];
  const select = (status: Status) => {
    save(card,{...entry,status});
    if (status === 'revision') edit(true);
  };
  return <article className={'review-card state-' + entry.status} aria-label={card.id}>
    <CardHeading card={card}/>
    <div className="review-tags">
      {modified && <span>Edited</span>}
      {!!errors.length && <span>Incomplete</span>}
      {entry.status !== 'pending' && <span>{entry.status === 'approved' ? <Check size={13}/> : <Flag size={13}/>}{statuses[entry.status]}</span>}
    </div>
    <PronunciationContent card={entry.draft}/>
    <Sources card={card} entry={entry}/>
    {entry.note && <button className="private-note" onClick={()=>edit(true)}><MessageSquare size={14}/>{entry.note}</button>}
    <div className="review-actions">
      <button className="review-edit" onClick={()=>edit(false)}><Pencil size={14}/>Edit</button>
      <StatusButtons status={entry.status} select={select} approve={!errors.length}/>
    </div>
  </article>;
});

function download(entries: ReturnType<typeof loadReviews>['entries']) {
  const file = new Blob([exportReviews(ipaDataset,entries)], {type:'application/json;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'IPA365-pronunciation-' + new Date().toISOString().slice(0,10) + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export default function PronunciationReview() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(groups[0]);
  const [filter, setFilter] = useState<Filter>('all');
  const [style, setStyle] = useState<Style>('tag');
  const [layout, setLayout] = useState<keyof typeof layouts>('indent');
  const [active, open] = useState<Active | null>(null);
  const [storage, setStorage] = useState(() => loadReviews(records));
  const [conflicts, setConflicts] = useState<string[]>([]);
  const { entries, errors } = storage;

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key && !event.key.startsWith(reviewPrefix)) return;
      const changedCards = event.key ? records.filter(c => reviewPrefix + c.id === event.key) : records;
      const incoming = loadReviews(changedCards);
      setStorage(previous => {
        const next = {...previous.entries};
        for (const {id} of changedCards) {
          if (id === active?.card.id || previous.errors.includes(id)) continue;
          if (incoming.entries[id]) next[id] = incoming.entries[id];
          else delete next[id];
        }
        return {entries: next, errors: [...new Set([...previous.errors,...incoming.errors])]};
      });
      if (active && changedCards.includes(active.card)) setConflicts(list => [...new Set([...list,active.card.id])]);
    };
    window.addEventListener('storage',sync);
    return () => window.removeEventListener('storage',sync);
  },[active]);

  const save = useCallback((card: IPACardData, entry: Review) => {
    const id = card.id;
    let failed = false;
    if (!conflicts.includes(id) && !errors.includes(id)) {
      try { storeReview(id, entry); } catch { failed = true; }
    }
    setStorage(previous => {
      const next = {...previous.entries};
      if (hasWork(entry)) next[id] = entry;
      else delete next[id];
      return {entries:next, errors:failed ? [...previous.errors,id] : previous.errors};
    });
  },[conflicts,errors]);

  const term = query.trim().replace(/^◌/,'').toLowerCase().normalize('NFD');
  const counts = Object.values(entries);
  const approved = counts.filter(e => e.status === 'approved').length;
  const revision = counts.filter(e => e.status === 'revision').length;
  const matches = records.filter(c => {
    const entry = entries[c.id] || originals[c.id];
    if (filter === 'edited' && !changed(entry)) return false;
    if (filter === 'notes' && !entry.note.trim()) return false;
    if (Object.hasOwn(statuses, filter) && entry.status !== filter) return false;
    if (group === 'Alternative transcriptions' && !entry.draft.examples.some(e => e.alternativeIPA)) return false;
    if (group === 'With word audio' && !entry.draft.examples.some(wordRecordingFor)) return false;
    if (group === 'Missing word audio' && !entry.draft.examples.some(e => !wordRecordingFor(e))) return false;
    if (group === 'Editorial tips' && c.tipReference !== 'IPA chart') return false;
    if (group === 'Check first' && !reviewNote(c)) return false;
    if (groups.slice(1,4).includes(group) && group.toLowerCase() !== c.category + 's') return false;
    if (!term) return true;
    if (Array.from(term).length === 1) return c.symbol.normalize('NFD') === term;
    return [c.id, c.symbol, c.label, entry.note, entry.draft.pronunciationTip, ...entry.draft.examples.flatMap(e => [e.language, e.variety, e.word, e.ipa, e.alternativeIPA, e.phonetic, e.meaning])]
      .join(' ').toLowerCase().normalize('NFD').includes(term);
  });

  const failed = errors.length > 0 || conflicts.length > 0;
  return <main className={'review-page style-' + style} data-layout={layout}>
    <div className="review-brand">
      <a href="./">← IPA365 Flashcards</a><span>Author tools · v{__APP_VERSION__}</span>
    </div>
    <div className="review-top">
      <h1>Pronunciation review</h1>
      <button className="review-primary" disabled={!counts.length} onClick={()=>download(entries)}>
        <Download size={16}/>Export changes{counts.length > 0 && ' (' + counts.length + ')'}
      </button>
    </div>
    <div className="review-progress">
      <div className="review-stats">
        <strong>{approved + revision}/{records.length} reviewed</strong>
        <span>{approved} approved</span>
        <span>{revision} need revision</span>
        <span>{counts.filter(changed).length} edited</span>
      </div>
      <div className="review-meter" aria-hidden="true">
        <span style={{width:approved / records.length * 100 + '%'}}/>
        <span style={{width:revision / records.length * 100 + '%'}}/>
      </div>
      <div className="review-local"><HardDrive size={15}/><span>Drafts and notes stay in this browser. Export a backup before clearing site data or changing devices.</span></div>
      {failed && <p role="alert" className="review-alert">{errors.length > 0 ? 'Browser storage is unavailable or a draft could not be read.' : 'Another tab edited the same card.'} Export your changes before leaving. Changes here may only be in memory.</p>}
      <details className="review-help">
        <summary>How to review and share edits</summary>
        <p>Choose Edit to change the two notes. Changed fields are highlighted. Approve a card when both notes are ready, or flag it for revision and add a private comment. Select a status again to clear it. Editing approved content resets its approval.</p>
        <p>Tap a speaker to hear the word. A recording appears only when the word, language, variety and transcription match. A card with two examples can appear in both audio filters.</p>
        <p>Use Cambridge Dictionary and Wiktionary to compare English words. Check the accent and the feature on the card before choosing audio. Recording credit links to the file used by IPA365.</p>
        <p>Export downloads one JSON file containing all edited cards, decisions and comments across all filters. Send that file here when you want the changes applied. The student app and project files stay unchanged until then.</p>
        <p>Use the same browser, address and port to continue. On Newcastle IPA Online, select the matching symbol. The source comparisons refer to the original tips. A dictionary or sound table may only document part of an example. Check broad forms, accents and phonetic details individually.</p>
      </details>
    </div>
    <div className="review-filters">
      <label><Search size={17}/><input type="search" aria-label="Search pronunciation" placeholder="ID, IPA, word or note" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <select aria-label="Filter cards" value={group} onChange={e=>setGroup(e.target.value)}>{groups.map(g=><option key={g}>{g}</option>)}</select>
      <select aria-label="Review status" value={filter} onChange={e=>setFilter(e.target.value as Filter)}>{Object.entries(filters).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
    </div>
    <div className="review-style">
      <div role="group" aria-label="Language style preview">
        {Object.entries(styles).map(([k,v])=><button key={k} aria-pressed={style===k} onClick={()=>setStyle(k as Style)}>{v}</button>)}
      </div>
      <span>{style === 'tag' ? 'Language style · matches cards' : 'Language style · preview only'}</span>
    </div>
    <div className="review-style">
      <div role="group" aria-label="Example layout preview">
        {Object.entries(layouts).map(([k,v])=><button key={k} aria-pressed={layout===k} onClick={()=>setLayout(k as keyof typeof layouts)}>{v}</button>)}
      </div>
      <span>{layout === 'indent' ? 'Example layout · matches cards' : 'Example layout · preview only'}</span>
    </div>
    <p className="review-result" role="status">{matches.length} of {records.length} cards</p>
    {!matches.length && <button className="review-edit" onClick={()=>{setQuery('');setFilter('all');setGroup(groups[0]);}}>Clear filters</button>}
    <div className="review-grid">
      {matches.map(card=><ReviewCard key={card.id} card={card} entry={entries[card.id] || originals[card.id]}
        open={open} save={save}/>)}
    </div>
    {active && <PronunciationEditor card={active.card} review={entries[active.card.id] || originals[active.card.id]}
      openNote={active.comment} close={()=>open(null)} save={entry=>save(active.card,entry)}
      saved={!errors.includes(active.card.id) && !conflicts.includes(active.card.id)}
      sources={<Sources card={active.card} entry={entries[active.card.id] || originals[active.card.id]}/>}/>}
  </main>;
}
