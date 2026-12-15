import { useEffect, useId, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { starText, themes } from '../services/studyProgress';
import { JarLid } from './JarLid';
import './StarJar.css';

const star = 'M0-5 1.6-1.7 5-1.4 2.5 1 3 4.6 0 3 -3 4.6 -2.5 1 -5-1.4 -1.6-1.7Z';
const effects = ['ripple', 'echo', 'bounce', 'whirl', 'orbit', 'wave'] as const;
export type JarEffect = typeof effects[number] | 'meteor' | 'merge' | 'constellation' | 'fireworks' | 'shoot';
export type Award = { id: number; amount: number; effect: JarEffect; message?: string };
export function SampleControls({ play }: { play?: (effect: JarEffect) => void }) {
  const options: Record<JarEffect, string> = {
    shoot: 'Shooting star', merge:'Two halves', meteor:'Meteor shower', constellation:'IPA constellation',
    ripple:'Water rings', echo:'Sound waves', bounce:'Spring lid', whirl:'Whirlpool',
    orbit:'Star orbit', wave:'Star wave', fireworks:'Fireworks',
  };
  return <div className="flex items-center justify-center gap-2 text-[11px] mb-2 text-[#235c63] font-semibold">
    <span>Sample quiz</span>
    {play && <select aria-label="Try a jar effect" className="px-1 py-1 rounded-lg bg-secondary/10 border border-secondary/40"
      value="" onChange={e => play(e.target.value as JarEffect)}>
      <option value="" disabled>Try an effect</option>
      {Object.entries(options).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
    </select>}
    <button className="underline" onClick={() => window.location.reload()}>Replay</button>
    <a className="underline" href="./">Exit</a>
  </div>;
}
export function chooseEffect(amount: number, units: number, streak: number, left: number, start: number): JarEffect {
  if (!left) return 'fireworks';
  if (amount === 0.5 && units % 2 === 0) return 'merge';
  if (streak && streak % 5 === 0) return 'meteor';
  if (amount === 1 && Math.floor(4 * (start-left) / start) > Math.floor(4 * (start-left-1) / start)) return 'constellation';
  return amount && Math.random() < .28 ? effects[Math.floor(Math.random() * effects.length)] : 'shoot';
}
export function JarArt({ units, fraction, theme, award }: {
  units: number; fraction: number; theme: string; award?: Award;
}) {
  const id = useId().replace(/:/g, '');
  const skin = themes.find(t => t.name === theme) ?? themes[0];
  const { glass, lid } = skin;
  const stage = Math.floor(fraction * 4);
  const effect = award?.effect;
  const count = Math.ceil(units / 2);
  // One star per point for the full deck. Bound rendering work on long, repeated practice runs.
  const visible = Math.min(count, 240);
  const cols = Math.max(5, Math.ceil(Math.sqrt(visible * 1.27)));
  const size = Math.min(10, 54/cols, 41/Math.ceil(visible/cols));
  const night = stage === 4 || theme === 'Galaxy';
  return <div className="jar-art" data-stage={stage} data-effect={effect} aria-hidden="true">
    <svg viewBox="0 0 88 82" fill="none" width="100%" height="100%">
      <defs>
        <linearGradient id={id+'glass'} x1="0" x2=".8" y1="0" y2="1">
          <stop stopColor={night ? '#1e2857' : '#fff'} />
          <stop offset=".62" stopColor={night ? '#484c94' : glass} stopOpacity={night ? 1 : .5}/>
          <stop offset="1" stopColor={night ? '#7166b6' : glass}/>
        </linearGradient>
        <path id={id+'star'} d={star} strokeWidth=".6" strokeLinejoin="round"/>
        <clipPath id={id+'half'}><rect x="-6" y="-6" width="6" height="12"/></clipPath>
      </defs>
      <ellipse cx="44" cy="75" rx="29" ry="4" fill={lid} opacity=".17"/>
      <path d="M23 14V20Q11 23 11 35V61Q11 74 24 74H64Q77 74 77 61V35Q77 23 65 20V14Z"
        fill={'url(#'+id+'glass)'} stroke={lid} strokeWidth="2"/>
      <path d="M19 39V34Q19 29 24 28M19 44V47M70 60Q70 67 63 67" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".82"/>
      {effect === 'ripple' && <g key={'water'+award?.id}>{[0,1,2].map(i =>
        <ellipse key={i} className="jar-ring" cx="44" cy="50" rx="29" ry="11" stroke={lid} strokeWidth="2.5" style={{animationDelay:(.38+i*.19)+'s'}}/>)}</g>}
      <g className="jar-stars" key={award?.id ?? 'rest'}>
        {Array.from({length:visible}, (_, i) => {
          const col = i%cols;
          const rowLength = Math.min(cols, visible-i+col);
          const half = units%2 && i === visible-1;
          return <g key={i} className="jar-grain" style={effect === 'wave' ? {animationDelay:(.3+col*.04)+'s'} : undefined} transform={'translate('+(44+(col-(rowLength-1)/2)*size)+' '+(70-size*(Math.floor(i/cols)+.5))+') scale('+size/11+')'}>
            {!!half && <path d={star} fill="white" stroke="var(--half-star)" strokeWidth=".7"/>}
            <use href={'#'+id+'star'} fill={half ? 'var(--half-star)' : '#ffcf38'}
              stroke={half ? 'var(--half-star)' : '#d8880f'} clipPath={half ? 'url(#'+id+'half)' : undefined}/>
          </g>;
        })}
      </g>
      <g key={'lid'+award?.id} className="jar-lid"><JarLid skin={skin}/></g>
      {stage > 0 && <path d="M10 7L12 14L18 16L12 18L10 25L8 18L2 16L8 14ZM77 17L79 22L84 24L79 26L77 31L75 26L70 24L75 22Z" fill="#ffc33f"/>}
    </svg>
    {award && award.amount > 0 && <div className="jar-fx" key={award.id}>
      <i className={'jar-shoot'+(award.amount === .5 ? ' jar-half' : '')}>★</i>
      {effect === 'merge' && <><i className="jar-shoot jar-other">★</i><i className="jar-flash">★</i></>}
      {effect === 'echo' && <svg className="jar-echo" viewBox="0 0 88 82">
        {[5,10,20,12,34,23,10,19,28,12,6].map((h,i)=><path key={i} stroke={i%3 ? '#217582' : '#fb7555'} strokeWidth="3.5" strokeLinecap="round"
          style={{animationDelay:(.15+i*.07)+'s'}} d={'M'+(14+i*6)+' '+(45-h/2)+'v'+h}/>)}
      </svg>}
      {effect === 'orbit' && <div className="jar-orbit"><b>★</b><b>★</b><b>★</b></div>}
      {effect === 'constellation' && <svg className="jar-sky" viewBox="0 0 100 70">
        <path d="M3 55L20 16L54 5L85 25L95 60" fill="none" stroke="#599baf" strokeDasharray="4 2" />
        {['ʃ','ə','ŋ','ɡ','ʒ'].map((s,i) => <text className="ipa-font" fill="#234960" fontSize="19" x={[3,20,54,85,95][i]} y={[55,16,5,25,60][i]} key={s}>{s}</text>)}
      </svg>}
      {['meteor','fireworks'].includes(award.effect) && Array.from({length:8}, (_,i) =>
        <i key={i} className="jar-spark" style={{left:(7+i*12)+'%', animationDelay:(i%3)*.13+'s', color:['#db7919','#238995','#ed6746'][i%3]}}>
          ✦
        </i>)}
    </div>}
  </div>;
}

export function StarCount({units}: {units: number}) {
  return units % 2 ? <span>{units > 1 && Math.floor(units / 2)}<span className="half-credit">½ <span className="half-icon" aria-hidden>★</span></span></span>
    : <span>{starText(units)} <span className="whole-icon" aria-hidden>★</span></span>;
}

function RisingWater({ fraction }: { fraction: number }) {
  const previous = useRef(fraction);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (previous.current === fraction) return;
    previous.current = fraction;
    setMoving(true);
    const settle = setTimeout(() => setMoving(false), 1300);
    return () => clearTimeout(settle);
  }, [fraction]);

  // Taper the waves at the ends so an empty bar is white and a full one is solid turquoise.
  const amplitude = Math.min(1, fraction / .09, (1 - fraction) / .09);
  return <svg className="jar-water" data-moving={moving} viewBox="0 0 360 80" preserveAspectRatio="none" aria-hidden="true">
    <g className="jar-water-level" style={{transform:`translateY(${(1 - fraction) * 100}%)`}}>
      <rect width="360" height="81" fill="#e9f6f6"/>
      <g className="jar-water-surface" style={{transform:`scaleY(${amplitude})`}}>
        <rect width="360" height="9" fill="white"/>
        <path className="jar-wave-far" d="M0 -1 Q60 5 120 -1 T240 -1 T360 -1 T480 -1 T600 -1 V10 H0Z" fill="#d3eeee"/>
        <g className="jar-wave-near">
          <path d="M0 0 Q45 -9 90 0 T180 0 T270 0 T360 0 T450 0 T540 0 V11 H0Z" fill="#e9f6f6"/>
          <path d="M0 0 Q45 -9 90 0 T180 0 T270 0 T360 0 T450 0 T540 0" fill="none" stroke="#a2d6d8" strokeWidth="1.3"/>
          <path d="M25 -1 Q44 -5 63 -1 M205 -1 Q224 -5 243 -1 M385 -1 Q404 -5 423 -1" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        </g>
      </g>
    </g>
  </svg>;
}

export function StarJar({units, fraction, theme, award, best, lifetime, listName, onOpen}: {
  units: number; fraction: number; theme: string; award?: Award; best: number[]; onOpen: () => void;
  lifetime?: boolean; listName?: string;
}) {
  const message = award?.message || (award?.effect === 'merge' ? 'Two halves make a whole!' :
    award?.effect === 'meteor' ? 'Five in a row!' : '');
  const label = 'Star jar, ' + (listName ? listName + ', ' : '') + starText(units)
    + (lifetime ? ' lifetime' : '') + (units === 1 || units === 2 ? ' star.' : ' stars.')
    + ' ' + Math.round(100 * fraction) + '% cleared. View my progress';
  return <button type="button" className="jar-strip" onClick={onOpen} aria-label={label}>
    <RisingWater fraction={fraction}/>
    <JarArt {...{units, fraction, theme, award}}/>
    <span className="jar-meta" aria-live="polite">
      <span className="jar-head">Star jar <strong><StarCount units={units}/></strong></span>
      <span className="jar-track"><span style={{width:(100*fraction)+'%'}}/></span>
      <span className="jar-sub">
        <span className={award?.amount === .5 ? 'half-credit' : ''}>{message || (award ? award.amount ? '+'+starText(award.amount*2)+' star' : 'Try again later' :
          (listName ? listName+' · ' : '')+Math.round(100*fraction)+'% cleared')}</span>
        {!message && <span>{lifetime ? 'Lifetime stars' : best.length ? 'Best '+best.map(s => starText(s*2)).join(' · ') : 'My progress'}</span>}
      </span>
    </span>
    <ChevronRight size={16} aria-hidden/>
  </button>;
}
