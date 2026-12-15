import type { IPACardData, LexicalExample, PronunciationPart } from '../types';
import { useCallback, useEffect, useState } from 'react';
import { Lightbulb, Quote, Volume2 } from 'lucide-react';
import { playWord, stopWord, wordRecordingFor } from '../services/audioService';
import { pronunciationContent, splitAnnotatedText } from '../data/pronunciation';
import './PronunciationContent.css';

export function PronunciationText({ parts }: { parts: readonly PronunciationPart[] }) {
  return <>{parts.map((part, index) => part.kind === 'ipa'
    ? <span className="ipa-font pronunciation-ipa" key={index}>{part.text}</span>
    : part.text)}</>;
}

export function PronunciationLabel({ card }: { card: Pick<IPACardData, 'id' | 'label'> }) {
  return <PronunciationText parts={splitAnnotatedText(card.label, card.id === 'C079' ? ['ʃ', 'x'] : [])} />;
}

function WordSpeaker({ example }: { example: LexicalExample }) {
  const [state, setState] = useState<'idle' | 'playing' | 'error'>('idle');
  const finish = useCallback((failed: boolean) => setState(failed ? 'error' : 'idle'), []);
  useEffect(() => () => stopWord(finish), [finish]);
  const label = `Play word ${example.word} in ${example.language}${example.variety ? ' (' + example.variety + ')' : ''}`;
  return <>
    <button className="word-speaker" type="button" aria-label={label} title={label}
      data-playing={state === 'playing'}
      onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()} onTouchEnd={e => e.stopPropagation()}
      onClick={e => {
        e.stopPropagation();
        setState('playing');
        void playWord(example, finish);
      }}>
      <Volume2 size={16} aria-hidden="true" />
    </button>
    {state === 'error' && <span role="status" className="word-error">Audio could not play. Please try again.</span>}
  </>;
}

export function WordExample({ example, wordAudio = true }: { example: LexicalExample; wordAudio?: boolean }) {
  const { language, variety, word, ipa, alternativeIPA, meaning, phonetic, phoneticLabel } = example;
  const recording = wordAudio && wordRecordingFor(example);
  return <li className="pronunciation-example">
    <p className="example-word">
      <span className="example-origin"><strong>{language}</strong>{variety && ` (${variety})`}:</span>{' '}
      <span className="example-lexeme"><bdi><em>{word}</em></bdi>
        {recording && <WordSpeaker key={recording} example={example} />}
      </span>{' '}
      <span className="ipa-font pronunciation-ipa">{ipa}</span>
      {alternativeIPA && <> or <span className="ipa-font pronunciation-ipa">{alternativeIPA}</span></>}{' '}
      <span className="example-meaning">{`'${meaning}'`}</span>
    </p>
    {phonetic && <div className="example-detail">
      {phoneticLabel || 'Phonetically'}{' '}
      <span className="ipa-font pronunciation-ipa">{phonetic}</span>
    </div>}
  </li>;
}

/** Cards and chart callouts share the same explicit language, word and IPA fields. */
export function PronunciationContent({ card, wordAudio = true }: {
  card: Pick<IPACardData, 'pronunciationTip' | 'tipIPA' | 'examples'>;
  wordAudio?: boolean;
}) {
  const { tip, examples } = pronunciationContent(card);
  return <div className="pronunciation-content">
    {tip.length > 0 && <div className="pronunciation-tip">
      <h3 className="note-heading"><Lightbulb size={16} aria-hidden="true" />Tips</h3>
      <p><PronunciationText parts={tip} /></p>
    </div>}
    {examples.length > 0 && <div className="pronunciation-examples">
      <h3 className="note-heading"><Quote size={16} aria-hidden="true" />Examples</h3>
      <ul>
        {examples.map((example, index) => <WordExample key={index} example={example} wordAudio={wordAudio} />)}
      </ul>
    </div>}
  </div>;
}
