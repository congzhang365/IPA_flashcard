import type { JarTheme } from '../services/studyProgress';

// Small vector decorations share the jar's coordinate system. Keep the
// illustrated part above the stored stars, including in the miniature picker.
export function JarLid({skin}: {skin: JarTheme}) {
  const ink = skin.lid;
  const cap = <g>
    <rect x="18" y="10" width="52" height="10" rx="5" fill={ink}/>
    <path d="M24 13h40" stroke="white" strokeOpacity=".43" strokeWidth="2" strokeLinecap="round"/>
  </g>;
  const petal = (angle:number,color:string) => <ellipse key={angle} rx="4" ry="6" cy="-6" transform={'rotate('+angle+')'} fill={color}/>;
  const art = () => {
    switch (skin.name) {
      case 'Newcastle': return <g strokeLinejoin="round">
        <path d="M9 21H79" stroke="#123f42" strokeWidth="3"/>
        {[12,68].map(x=><g key={x} fill="#947856">
          <rect x={x} y="8" width="8" height="16" rx=".8" />
          <rect x={x-1} y="7" width="10" height="3" rx=".7" fill="#645543"/>
          <path d={'M'+(x+2.5)+' 12v5m3-5v5'} stroke="#ffe3a2" strokeWidth="1.4"/>
        </g>)}
        <path d="M18 24Q44 -17 70 24M18 24Q44 -8 70 24" fill="none" stroke="#116d60" strokeWidth="2.3"/>
        <path d="M25 16V21M31 11V21M37 8V21M44 7V21M51 8V21M57 11V21M63 16V21" stroke="#218579" strokeWidth="1.4"/>
        <path d="M19 20H69" stroke="#0d594e" strokeWidth="3"/>
        <path d="M24 25q5 -2 10 0t10 0t10 0t10 0" stroke="#4fb9c2" strokeWidth="1.7" fill="none"/>
      </g>;
      case 'Cong': return <g>
        <path d="M9 9h70l-5 7 5 8-18-3H27L9 24l5-8Z" fill="#ac3a30"/>
        <rect x="18" y="2" width="52" height="24" rx="10" fill="#fc795a" stroke="#be4935" strokeWidth="1.5"/>
        <path d="M19 8Q40 1 69 7" fill="none" stroke="#ffbd98" strokeWidth="2"/>
        <text x="44" y="19" fill="white" textAnchor="middle" fontSize="16" fontWeight="bold" fontStyle="italic" fontFamily="Georgia,serif">Cong</text>
        <path d="M14 0l2 4 4 2-4 1-2 5-1-5-5-1 5-2Z" fill="#ffd769"/>
      </g>;
      case 'Ocean': return <path d="M13 15Q22 1 35 11Q46 20 52 8Q61 -2 73 7Q54 7 68 19Q56 26 43 20Q22 14 13 21Z" fill="#49c9ef" stroke="#1465a0" strokeWidth="2"/>;
      case 'Sakura': return <g transform="translate(44,13)">
        {[0,72,144,216,288].map((a,i)=>petal(a,i%2?'#ffd2e5':'#ff91b2'))}
        <circle r="4.2" fill="#b7285a"/><circle r="2" fill="#ffdf7a"/>
      </g>;
      case 'Honey pot': return <path d="M21 9Q23 4 32 6T57 6Q68 5 68 13V22Q64 28 61 22V16H50V20Q46 25 43 19V15H32V24Q28 30 25 23V16L20 15Z" fill="#ffca29" stroke="#b96617" strokeWidth="1.5"/>;
      case 'Snow globe': return <g transform="translate(44,13)">
        <circle r="12" fill="#6099dd" stroke={ink} strokeWidth="1.6"/>
        {[0,60,120,180,240,300].map(a=><path key={a} transform={'rotate('+a+')'} d="M0 0V-10M-3-7L0-4L3-7" stroke="white" strokeWidth="1.65" fill="none"/>)}
      </g>;
      case 'Potion': return <g>
        <path d="M30 14L40 4H50L59 14L44 26Z" fill="#dbb6ff" stroke="#723eab" strokeWidth="1.8"/>
        <path d="M37 14L44 5L51 14L44 24Z" fill="#9550cc"/><path d="M32 14H57" stroke="white" strokeWidth="1.6"/>
        <circle cx="23" cy="5" r="3" fill="#bf79df"/><circle cx="65" cy="4" r="2" fill="#e384f0"/>
      </g>;
      case 'Galaxy': return <g transform="translate(44 13) rotate(-22)">
        <circle r="11" fill="#9076e5" stroke={ink} strokeWidth="1.7"/>
        <circle cx="-4" cy="-5" r="3" fill="#c9bbff"/>
        <ellipse rx="20" ry="4.8" fill="none" stroke="#ffd775" strokeWidth="2"/>
      </g>;
      case 'Aurora': return <g fill="none" strokeLinecap="round">
        {['#134e69','#34bfaf','#88eeb6'].map((c,i)=><path key={c} transform={'translate(0 '+i*4+')'} stroke={c} strokeWidth="4" d="M15 12C33 -8 49 25 74 3"/>)}
      </g>;
      case 'Crown': return <g>
        <path d="M22 5L34 12L44 2L54 12L66 5L61 21H27Z" fill="#ffc447" stroke="#a25719" strokeWidth="1.7"/>
        <path d="M28 18H60" stroke="#ffec92" strokeWidth="2.5"/>
        <path d="M44 8L48 13L44 18L40 13Z" fill="#a13780"/>
      </g>;
      case 'Supernova': return <path d="M44 0L48 8L62 3L55 12L68 15L53 18L55 26L44 21L33 26L35 18L20 15L33 12L26 3L40 8Z" fill="#ffe789" stroke="#95602b" strokeWidth="1.4"/>;
      case 'Sprout': return <g>
        <path d="M44 16Q25 17 25 2Q42 0 44 16Z" fill="#64ba61" stroke="#396d42" strokeWidth="1.5"/>
        <path d="M44 16Q46 0 65 2Q62 18 44 16Z" fill="#9ada65" stroke="#396d42" strokeWidth="1.5"/>
        <path d="M33 8L44 16L56 7M44 16V23" stroke="#356042" fill="none" strokeWidth="2.2"/>
      </g>;
      case 'Echo': return <g stroke="#80eeed" strokeWidth="3" strokeLinecap="round">
        {[4,9,15,22,12,18,10,6,3].map((h,i)=><path key={i} d={'M'+(24+i*5)+' '+(14-h/2)+'v'+h}/>)}
      </g>;
      case 'Volcano': return <g>
        <path d="M23 21L37 7H51L65 21Z" fill="#6d4252"/><path d="M31 13L37 6H51L57 14L49 11L44 22L40 11Z" fill="#ff7840"/>
        <path d="M39 5L35 1M45 4L46 0M51 5L55 1" stroke="#fa9c22" strokeWidth="3"/>
      </g>;
      case 'Phoenix': return <g transform="translate(44 14)">
        {[-1,1].map(side=><path key={side} transform={'scale('+side+' 1)'} d="M0 8Q21 11 29 -12L17 -6L19 -12L0 2Z" fill="#ff9135" stroke="#ac4125" strokeWidth="1.5"/>)}
        <path d="M0 13L-5 1L1 -10L6 -6L3 -3L5 1Z" fill="#ffda67"/>
      </g>;
    }
  };
  return <g data-design={skin.name}>{skin.name !== 'Newcastle' && cap}{art()}</g>;
}
