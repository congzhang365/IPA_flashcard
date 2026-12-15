import { useEffect, useRef, useState } from 'react';
import { Check, Flag, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { IPACardData, LexicalExample } from '../types';
import { changed, initialReview, problems, revise, statuses, type Review, type Status } from '../services/pronunciationReview';
import { PronunciationContent } from './PronunciationContent';

export function CardHeading({ card }: { card: IPACardData }) {
  return <h2 className="review-card-title">
    <span className="ipa-font">{/^\p{M}/u.test(card.symbol) ? '◌' : ''}{card.symbol}</span>
    <span>{card.label}</span><small>{card.id}</small>
  </h2>;
}

export function StatusButtons({ status, approve, select }: {
  status: Status; approve: boolean; select: (s: Status) => void;
}) {
  return <div className="review-choices">
    <button type="button" className="approve" aria-pressed={status === 'approved'} disabled={!approve}
      onClick={() => select(status === 'approved' ? 'pending' : 'approved')}>
      <Check size={15}/>{status === 'approved' ? 'Approved' : 'Approve'}
    </button>
    <button type="button" className="flag" aria-pressed={status === 'revision'}
      onClick={() => select(status === 'revision' ? 'pending' : 'revision')}>
      <Flag size={14}/>Needs revision
    </button>
  </div>;
}

const emptyExample: LexicalExample = { language:'', word:'', ipa:'', meaning:'', source:'' };
const fields = [
  ['language','Language'], ['variety','Variety (optional)'], ['word','Spelling or transliteration'],
  ['meaning','Meaning'], ['ipa','Broad IPA'], ['alternativeIPA','Alternative IPA (optional)'],
  ['phonetic','Phonetic detail (optional)'], ['phoneticLabel','Detail label (optional)'], ['source','Example source'],
] as const;
const unbracket = (value: string) => value.replace(/^\//, '').replace(/\/$/, '').replace(/^\[/, '').replace(/\]$/, '');

function ExampleEditor({ example, original, position, update, remove }: {
  example: LexicalExample; original?: LexicalExample; position: number;
  update: (value: LexicalExample) => void; remove?: () => void;
}) {
  return <fieldset className="review-fields">
    <legend>Example {position + 1}</legend>
    <div className="example-fields">
      {fields.map(([key,label]) => {
        const isIPA = key === 'ipa' || key === 'alternativeIPA' || key === 'phonetic';
        const value = example[key] || '';
        const decoration = key === 'phonetic' ? '[]' : '//';
        return <label key={key} className={key === 'source' ? 'full-row' : ''}>
          {label}
          <span className={'review-field' + (value !== (original?.[key] || '') ? ' has-edit' : '')}>
            {isIPA && decoration[0]}
            <input type={key === 'source' ? 'url' : 'text'} dir={key === 'word' ? 'auto' : 'ltr'}
              placeholder={key === 'source' ? 'https://…' : undefined}
              aria-label={label + ' ' + (position + 1)} className={isIPA ? 'ipa-font' : ''}
              spellCheck={false} autoComplete="off" value={isIPA ? unbracket(value) : value}
              onChange={e => {
                const next = isIPA ? unbracket(e.target.value) : e.target.value;
                const updated = { ...example };
                if (!next && (key === 'phonetic' || key === 'alternativeIPA' || key === 'phoneticLabel' || key === 'variety')) delete updated[key];
                else updated[key] = isIPA && next ? decoration[0] + next + decoration[1] : next;
                update(updated);
              }} />
            {isIPA && decoration[1]}
          </span>
        </label>;
      })}
    </div>
    {remove && <div className="remove-example">
      <button type="button" onClick={remove} aria-label={'Remove example ' + (position + 1)}><Trash2 size={14}/>Remove</button>
    </div>}
  </fieldset>;
}

interface Props {
  card: IPACardData;
  review: Review;
  save: (entry: Review) => void;
  close: () => void;
  openNote: boolean;
  saved: boolean;
  sources: React.ReactNode;
}

export default function PronunciationEditor({ card, review, save, close, openNote, saved, sources }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const note = useRef<HTMLTextAreaElement>(null);
  const [confirm, setConfirm] = useState(false);
  const [fragments, setFragments] = useState((review.draft.tipIPA ?? []).join(', '));
  const { original, draft, status } = review;
  const issues = problems(card, draft);
  const update = (patch: Partial<typeof draft>) => save(revise(review, patch));
  const modified = changed(review);
  const oldVersion = JSON.stringify(initialReview(card).original) !== JSON.stringify(original);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    if (openNote) {
      note.current?.focus();
      note.current?.scrollIntoView({block:'center'});
    }
    return () => element.close();
  }, [openNote]);

  function select(next: Status) {
    save({ ...review, status: next });
    if (next === 'revision') note.current?.focus();
  }

  return <dialog className="review-dialog" aria-label={'Edit ' + card.id} ref={dialog}
    onCancel={e => { e.preventDefault(); close(); }}>
    <header><CardHeading card={card}/><button type="button" className="review-close" aria-label="Close editor" onClick={close}><X size={20}/></button></header>
    <div className="editor-scroll">
      <div className="editor-columns">
        <section className="review-inputs">
          <label>Pronunciation tip
            <textarea className={draft.pronunciationTip !== original.pronunciationTip ? 'has-edit' : ''} rows={4}
              value={draft.pronunciationTip} onChange={e => update({ pronunciationTip:e.target.value })}/>
          </label>
          <details className="review-advanced">
            <summary>Tip source and IPA formatting</summary>
            <label>Additional tip source (optional)
              <input className={draft.tipSource ? 'has-edit' : ''} type="url" value={draft.tipSource || ''} placeholder="https://…"
                onChange={e => update({ tipSource: e.target.value || undefined })}/>
            </label>
            <label>IPA snippets in the tip
              <input className={'ipa-font ' + (JSON.stringify(draft.tipIPA) !== JSON.stringify(original.tipIPA) ? 'has-edit' : '')}
                value={fragments} placeholder="[p], [pʰ]" spellCheck={false} onChange={e => {
                  setFragments(e.target.value);
                  const values = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                  update({ tipIPA: values.length ? values : undefined });
                }}/>
            </label>
            <p>Separate exact snippets with commas to display them in Doulos SIL.</p>
          </details>
          {draft.examples.map((example, i) =>
            <ExampleEditor key={i} position={i} example={example} original={original.examples[i]}
              update={next => update({ examples: draft.examples.map((x,j) => i === j ? next : x) })}
              remove={draft.examples.length > 1 ? () => update({examples:draft.examples.filter((_,j) => i !== j)}) : undefined}/>)}
          {draft.examples.length < 2 && <button type="button" className="review-add" onClick={() => update({ examples:[...draft.examples,{...emptyExample}] })}><Plus size={16}/>Add example</button>}
          <label>Private review note
            <textarea ref={note} value={review.note} rows={3} onChange={e => save({...review,note:e.target.value})} placeholder="What needs checking?"/>
          </label>
        </section>
        <section className="editor-preview">
          <div className="preview-top"><h3>Live preview</h3><span>{modified ? 'Edited' : 'Original wording'}</span></div>
          <PronunciationContent card={draft}/>
          {issues.length > 0 && <ul className="review-alert">{issues.map(message => <li key={message}>{message}</li>)}</ul>}
          {oldVersion && <p className="review-alert">The project file changed since this review started. Compare the draft with the current file before using it.</p>}
          {modified && <details className="review-advanced">
            <summary>Compare with original</summary>
            <PronunciationContent card={original}/>
            {original.examples.map((e,i) => <p key={i}>{e.word} · {e.source}</p>)}
          </details>}
          {sources}
        </section>
      </div>
    </div>
    <footer>
      <div className="editor-state">
        <span role="status">{saved ? 'Autosaved in this browser' : 'Save unavailable. Export before closing the page.'}</span>
        {modified && !confirm && <button type="button" onClick={() => setConfirm(true)}><RotateCcw size={14}/>Revert</button>}
        {modified && confirm && <div className="revert-check">
          Restore original text and keep your note?
          <button type="button" onClick={() => {
            save({...review,draft:original,status:'pending'});
            setFragments((original.tipIPA ?? []).join(', ')); setConfirm(false);
          }}>Restore</button>
          <button type="button" onClick={() => setConfirm(false)}>Cancel</button>
        </div>}
      </div>
      <div className="editor-actions">
        <StatusButtons status={status} approve={!issues.length} select={select}/>
        <button className="review-primary" type="button" onClick={close}>Done</button>
      </div>
      <span className="sr-only">{statuses[status]}</span>
    </footer>
  </dialog>;
}
