import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Download, Info, Upload, X, ChartNoAxesColumn } from 'lucide-react';
import { badges, cards, currentDays, mastered, starText, themes, jarRemaining } from '../services/studyProgress';
import type { Progress } from '../services/studyProgress';
import { encodeProgress, readBackup } from '../services/progressStorage';
import { JarArt, StarCount } from './StarJar';
import './ProgressPanel.css';

export function BackupCallout({record, warning, restore, sample}:{
  record: Progress; warning: string; restore: (p: Progress) => boolean; sample: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending,setPending] = useState<Awaited<ReturnType<typeof readBackup>>>();
  const [error,setError] = useState('');
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([encodeProgress(record)], {type:'application/json'}));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'IPA365-progress-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setError('');
    } catch { setError('Download failed. Please try again before leaving.'); }
  }
  return <aside className="study-note">
    <div className="flex items-start gap-2">
      <Info size={16} className="shrink-0 mt-0.5" aria-hidden/>
      <div>
        <p><strong>Saved on this device.</strong> This browser keeps your lists, scores, visit streak and badges. Clearing site data or ending a private session removes them. Back up before switching browsers or devices. Your heart count stays on this device.</p>
        {sample && <p className="pt-1 font-semibold">This sample is temporary. Reload to start it again.</p>}
      </div>
    </div>
    {warning && <p role="alert">{warning}</p>}
    {sample ? <a className="block pt-2 underline font-bold" href="./">Open the regular preview for backups</a> :
    <div className="backup-buttons">
      <button onClick={download}><Download size={14}/>Download progress</button>
      <button onClick={() => fileInput.current?.click()}><Upload size={14}/>Restore progress</button>
      <input hidden type="file" aria-label="Choose progress backup" accept=".json,application/json" ref={fileInput}
        onChange={async e => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setError('');
          setPending(undefined);
          try { setPending(await readBackup(file)); }
          catch (err) { setError(err instanceof Error ? err.message : 'This backup could not be read.'); }
        }}/>
    </div>}
    {pending && <div className="pt-2" role="status">
      <strong>Replace your current progress?</strong>
      <p>Backup from {new Date(pending.saved).toLocaleString()} · {starText(pending.progress.units)} lifetime stars · {pending.progress.badges.length} badges · {pending.progress.deck.queue.length} cards left.</p>
      <p>This replaces all decks and achievements. Your hearts stay separate.</p>
      <div className="backup-buttons">
        <button onClick={() => setPending(undefined)}>Cancel</button>
        <button onClick={() => {
          if (!restore(pending.progress)) setError('Couldn’t save this backup. Your current progress is unchanged.');
        }}>Replace progress</button>
      </div>
    </div>}
    {error && <p role="alert">{error}</p>}
  </aside>;
}

export function ProgressPanel({p, close, choose, chart}:{
  p: Progress; close: () => void; choose: (name:string) => void;
  chart: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState<'Jars'|'Badges'>('Jars');
  const [preview,setPreview] = useState(p.theme);
  const totalMastered = [...cards.keys()].filter(id => mastered(p,id)).length;
  const skin = themes.find(t => t.name === preview) ?? themes[0];
  const left = jarRemaining(p,skin);
  const design = (t: typeof skin) => <button key={t.name} aria-pressed={t.name === preview} onClick={() => setPreview(t.name)}>
    <JarArt theme={t.name} units={8} fraction={0}/>
    <b>{t.name}</b>
    <span>{p.theme === t.name ? '✓ In use' : jarRemaining(p,t) ? t.stars+' ★' : 'Unlocked'}</span>
  </button>;
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog className="study-profile" ref={dialog} aria-labelledby="profile-heading" onCancel={close}
    onClick={e => { if (e.target === dialog.current) close(); }}>
    <div>
      <header>
        <h2 id="profile-heading">My progress</h2>
        <button onClick={close} aria-label="Close progress"><X size={19}/></button>
      </header>
      <div className="profile-content">
        <div className="profile-hero">
          <JarArt units={p.units} theme={page === 'Jars' ? preview : p.theme} fraction={totalMastered/cards.size}/>
          <div>
            <small>Lifetime stars</small>
            <strong><StarCount units={p.units}/></strong>
            <p>{p.badges.length} of {badges.length} badges · {p.days} {p.days === 1 ? 'day' : 'days'} studied</p>
          </div>
        </div>
        <div className="profile-stats">
          <span><b>{totalMastered}/{cards.size}</b> Mastered</span>
          <span><b>{currentDays(p)}</b> Visit streak</span>
          <span><b>{p.bestStreak}</b> Best run</span>
        </div>
        <div className="profile-tabs">
          {(['Jars','Badges'] as const).map(tab => <button key={tab}
            aria-pressed={page === tab} onClick={() => setPage(tab)}>{tab}</button>)}
        </div>
        {page === 'Badges' && <>
          <p className="profile-tip">Open IPA365 each day to build your visit streak. Mystery badges reveal themselves as you study.</p>
          <div className="profile-badges">{badges.map(b => {
            const earned = p.badges.includes(b.name);
            const secret = b.hidden && !earned;
            return <div key={b.name} data-earned={earned} data-secret={!!secret}>
              <i aria-hidden>{secret ? '?' : b.icon}</i><span><b>{secret ? 'Mystery badge' : b.name}</b>{secret ? 'Keep exploring IPA' : b.hint}</span>
              <small>{earned ? '✓ Earned' : 'Locked'}</small>
            </div>;
          })}</div>
        </>}
        {page === 'Jars' && <>
          <p className="profile-tip">Tap a jar to preview it. Every jar you unlock stays yours.</p>
          <h3 className="jar-group">In one quiz <span>Best {starText(p.bestSessionUnits)} ★</span></h3>
          <div className="profile-jars">{themes.filter(t=>t.session).map(design)}</div>
          <h3 className="jar-group">Lifetime stars <span>{starText(p.units)} ★ collected</span></h3>
          <div className="profile-jars">{themes.filter(t=>!t.session).map(design)}</div>
          <button className="profile-apply" disabled={!!left || p.theme === preview} onClick={() => choose(preview)}>
            {p.theme === preview ? 'Current jar' : !left ? 'Use '+preview :
              (skin.session ? 'Earn '+skin.stars+' stars in one quiz' : starText(left)+' more lifetime stars')+' to unlock'}
          </button>
        </>}
        {p.best.length > 0 && <p className="profile-tip">Best scores for this deck · {p.best.map(n => starText(n*2)).join('  /  ')} ★</p>}
        <button className="profile-entry chart-link mt-3" onClick={chart}>
          <ChartNoAxesColumn size={24} aria-hidden/><span><b>See my mastery on the IPA chart</b>Check your progress for each symbol</span><ChevronRight size={16}/>
        </button>
      </div>
    </div>
  </dialog>;
}
