import { ipaDataset } from '../data/ipaData';
import type { LexicalExample } from '../types';

/** Symbol credits are in audio/ATTRIBUTION.md and word credits in audio/words/credits.html. */
const LOCAL_AUDIO_BASE_URL = `${import.meta.env.BASE_URL}audio/`;
const audioFiles = new Map(__BUNDLED_AUDIO_FILES__.map(filename => [
  filename.slice(0, -4).toUpperCase(), filename,
]));
let activeAudio: HTMLAudioElement | null = null;
let playbackRequest = 0;
type Finish = (failed: boolean) => void;
let finishPlayback: Finish | undefined;

// These shorter labels in author drafts name the same recorded examples.
// Keep other varieties distinct, even when they share the same spelling.
const shortLabels = new Map([
  ['Chinese (Standard Mandarin)', 'Mandarin Chinese'],
  ['Chinese (Hong Kong Cantonese)', 'Cantonese Chinese'],
  ['Cantonese', 'Cantonese Chinese'],
  ['Persian (Iranian Persian)', 'Persian'],
  ['French (Standard French)', 'French'],
]);

// Use the approved example, never a filename supplied by an editable review draft.
function recordingKey(e: LexicalExample) {
  const language = e.language.trim();
  const variety = e.variety?.trim() || '';
  const short = shortLabels.get(variety ? `${language} (${variety})` : language);
  return JSON.stringify([short || language, short ? '' : variety, e.word.trim(),
    e.ipa.trim(), e.alternativeIPA?.trim() || '', e.phonetic?.trim() || '', e.phoneticLabel?.trim() || '']).normalize('NFC');
}
const wordFiles = new Set(__BUNDLED_WORD_FILES__);
const recordings = new Map<string, string>();
for (const card of ipaDataset) {
  for (const example of card.examples) {
    if (example.recording && wordFiles.has(example.recording)) {
      recordings.set(recordingKey(example), example.recording);
    }
  }
}
export const wordRecordingFor = (example: LexicalExample) => recordings.get(recordingKey(example));

export const hasBundledAudio = (id: string): boolean => audioFiles.has(id.trim().toUpperCase());

function finish(failed: boolean) {
  activeAudio = null;
  const notify = finishPlayback;
  finishPlayback = undefined;
  notify?.(failed);
}

export const stopIPASound = (): void => {
  playbackRequest++;
  if (!activeAudio) return;
  activeAudio.pause();
  try { activeAudio.currentTime = 0; } catch { /* Audio may not have loaded. */ }
  finish(false);
};

/** A new selection cancels the previous recording, including a pending play(). */
async function playRecording(path: string | undefined, label: string, onFinish?: Finish): Promise<boolean> {
  stopIPASound();
  if (!path) { onFinish?.(true); return false; }
  const request = playbackRequest;
  finishPlayback = onFinish;
  try {
    const audio = new Audio(LOCAL_AUDIO_BASE_URL + path);
    activeAudio = audio;
    audio.onended = () => { if (activeAudio === audio) finish(false); };
    audio.onerror = () => { if (activeAudio === audio) finish(true); };
    await audio.play();
    if (request !== playbackRequest) { audio.pause(); return false; }
    return true;
  } catch (error) {
    if (request === playbackRequest) {
      finish(true);
      console.warn(`Audio playback failed for ${label}.`, error);
    }
    return false;
  }
}

export const playIPASound = (id: string, symbol: string): Promise<boolean> => {
  const filename = audioFiles.get(id.trim().toUpperCase());
  return playRecording(filename && encodeURIComponent(filename), `${symbol} (${id})`);
};

export function playWord(example: LexicalExample, onFinish?: Finish) {
  const filename = wordRecordingFor(example);
  return playRecording(filename && 'words/' + encodeURIComponent(filename), example.word, onFinish);
}

export function stopWord(onFinish: Finish) {
  if (finishPlayback === onFinish) stopIPASound();
}
