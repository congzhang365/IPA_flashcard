import React from 'react';
import { IPAFeature, IPACardData, LearningStatus } from '../types';
import { CheckCircle, XCircle, HelpCircle, Check, X } from 'lucide-react';
import { AudioButton } from './AudioButton';
import { IPAKeyboard, KeyboardGroup, symbolInputProps } from './IPAKKeyboard';
import { DiacriticExample } from './DiacriticExample';
import { PronunciationContent, PronunciationLabel } from './PronunciationContent';

interface FlashcardProps {
  data: IPACardData;
  promptFeature: IPAFeature;
  maskedFeature: IPAFeature;
  isFlipped: boolean;
  onFlip: () => void;
  isQuiz: boolean;
  userInput: string;
  setUserInput: (val: string) => void;
  feedback: 'none' | 'correct' | 'partial' | 'incorrect';
  onSubmit: (val: string) => void;
  keyboardGroup: KeyboardGroup;
  onKeyboardGroupChange: (group: KeyboardGroup) => void;
  onMarkStatus?: (status: LearningStatus) => void;
}

const FeatureContent: React.FC<{ feature: IPAFeature; data: IPACardData }> = ({ feature, data }) => {
  switch (feature) {
    case IPAFeature.SYMBOL:
      return data.category === 'diacritic'
        ? <DiacriticExample symbol={data.symbol} className="text-8xl font-bold" />
        : <div className="ipa-font text-8xl font-bold text-slate-800">{data.symbol}</div>;
    case IPAFeature.LABEL:
      return <div className="text-2xl font-semibold text-slate-700 text-center px-4 leading-snug"><PronunciationLabel card={data} /></div>;
    case IPAFeature.EXAMPLES:
      return <PronunciationContent card={data} />;
    case IPAFeature.SOUND:
      return <AudioButton data={data} />;
    default:
      return null;
  }
};

export const Flashcard: React.FC<FlashcardProps> = ({ 
  data, promptFeature, maskedFeature, isFlipped, onFlip, isQuiz, userInput, setUserInput, feedback, onSubmit, keyboardGroup, onKeyboardGroupChange, onMarkStatus 
}) => {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const showingNotes = promptFeature === IPAFeature.EXAMPLES;
  const hasNotes = showingNotes || maskedFeature === IPAFeature.EXAMPLES;
  const hasKeyboard = isQuiz && maskedFeature === IPAFeature.SYMBOL;
  React.useEffect(() => {
    if (isQuiz && !isFlipped && window.matchMedia('(pointer:fine)').matches && !document.querySelector('dialog[open]')) {
      inputRef.current?.focus({preventScroll:true});
    }
  }, [isQuiz, isFlipped]);
  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSubmit(userInput);
  };

  return (
    <div className={`w-full max-w-sm ${hasNotes ? 'notes-flip' : hasKeyboard ? 'h-full' : 'h-[390px]'} perspective-1000 cursor-pointer`} onClick={onFlip}>
      <div className={`relative w-full h-full transition-transform duration-300 preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front */}
        <div inert={isFlipped} aria-hidden={isFlipped} className="study-face absolute inset-0 bg-white rounded-3xl shadow-xl flex flex-col items-center justify-center border border-slate-100 backface-hidden p-6">
          <div className={`flex-grow flex items-center justify-center w-full ${showingNotes ? 'notes-prompt' : ''}`}>
            <FeatureContent feature={promptFeature} data={data} />
          </div>
          
          {isQuiz && !isFlipped && (
            <div className="study-answer w-full mt-4 flex flex-col items-center gap-4 animate-in fade-in slide-in-from-bottom-2" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Identify {maskedFeature}</h3>
              <form onSubmit={handleQuizSubmit} className="w-full flex flex-col gap-2">
                <input
                  aria-label="Quiz answer"
                  {...symbolInputProps(hasKeyboard)}
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-primary outline-none text-center text-xl font-bold bg-slate-50 shadow-inner${maskedFeature === IPAFeature.SYMBOL ? ' ipa-font' : ''}`}
                  placeholder="???"
                />
                {maskedFeature === IPAFeature.SYMBOL && data.category === 'diacritic' && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enter the diacritic only</p>
                )}
                {maskedFeature === IPAFeature.SYMBOL && <IPAKeyboard value={userInput} onChange={setUserInput} inputRef={inputRef} group={keyboardGroup} onGroupChange={onKeyboardGroupChange} />}
                <button 
                  type="submit"
                  className="w-full bg-primary text-white py-3 rounded-xl font-black text-sm tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95"
                >
                  CHECK ANSWER
                </button>
              </form>
            </div>
          )}

          {promptFeature !== IPAFeature.EXAMPLES && <div className="absolute top-4 right-6 text-slate-300/80 text-[10px] font-black uppercase tracking-wider">{promptFeature}</div>}
        </div>

        {/* Back */}
        <div inert={!isFlipped} aria-hidden={!isFlipped} className="absolute inset-0 bg-white rounded-3xl shadow-xl flex flex-col items-center justify-center border border-slate-100 backface-hidden rotate-y-180 p-6">
          <div className="mb-4">
            {feedback === 'correct' && (
              <div className="text-green-500 flex items-center gap-2 font-black text-xs tracking-widest animate-bounce">
                <CheckCircle className="w-5 h-5" /> CORRECT
              </div>
            )}
            {feedback === 'incorrect' && (
              <div className="text-red-500 flex items-center gap-2 font-black text-xs tracking-widest">
                <XCircle className="w-5 h-5" /> INCORRECT
              </div>
            )}
            {feedback === 'partial' && (
              <div className="half-credit flex items-center gap-2 text-xs tracking-widest">
                <span className="half-icon text-xl" aria-hidden>★</span> HALF STAR
              </div>
            )}
          </div>
          
          <div className="flex-grow flex items-center justify-center w-full">
            <FeatureContent feature={maskedFeature} data={data} />
          </div>

          {onMarkStatus && isFlipped && (
            <div className="card-ratings flex gap-2 sm:gap-4 mt-8 w-full justify-center" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={() => onMarkStatus(LearningStatus.NO)}
                className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all active:scale-90 flex flex-col items-center gap-1 min-w-[70px]"
              >
                <X className="w-6 h-6" />
                <span className="text-[10px] font-black">NO</span>
              </button>
              <button 
                onClick={() => onMarkStatus(LearningStatus.MAYBE)}
                className="p-4 bg-secondary/10 text-secondary rounded-2xl hover:bg-secondary/20 transition-all active:scale-90 flex flex-col items-center gap-1 min-w-[70px]"
              >
                <HelpCircle className="w-6 h-6" />
                <span className="text-[10px] font-black">MAYBE</span>
              </button>
              <button 
                onClick={() => onMarkStatus(LearningStatus.REMEMBERED)}
                className="p-4 bg-green-50 text-green-500 rounded-2xl hover:bg-green-100 transition-all active:scale-90 flex flex-col items-center gap-1 min-w-[70px]"
              >
                <Check className="w-6 h-6" />
                <span className="text-[10px] font-black">YES</span>
              </button>
            </div>
          )}
          
          {maskedFeature !== IPAFeature.EXAMPLES && <div className="absolute top-4 right-6 text-slate-300/80 text-[10px] font-black uppercase tracking-wider">{maskedFeature}</div>}
        </div>

      </div>
    </div>
  );
};
