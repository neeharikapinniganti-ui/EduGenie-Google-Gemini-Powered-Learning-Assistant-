import React, { useState } from 'react';
import { AnswerResponse } from '../types';
import { Volume2, VolumeX, Copy, Check, Bookmark, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';

interface AnswerCardProps {
  question: string;
  data: AnswerResponse;
  onSelectFollowUp: (q: string) => void;
  onSaveNote: (title: string, content: string, category: 'qa', details: any) => void;
  isSaved?: boolean;
}

export const AnswerCard: React.FC<AnswerCardProps> = ({
  question,
  data,
  onSelectFollowUp,
  onSaveNote,
  isSaved = false,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        window.speechSynthesis.cancel();
        const textToSpeak = `${question}. ${data.answer}. ${data.explanation}`;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 1.0;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    }
  };

  const handleCopy = () => {
    const fullText = `Q: ${question}\n\nAnswer:\n${data.answer}\n\nExplanation:\n${data.explanation}\n\nKey Facts:\n${data.keyFacts.map(f => `• ${f}`).join('\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="answer-result-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Question Answered</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            {question}
          </h3>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {'speechSynthesis' in window && (
            <button
              id="tts-button"
              onClick={handleSpeak}
              className={`p-2 rounded-xl border transition-colors ${
                isSpeaking
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
              }`}
              title={isSpeaking ? "Stop Voice" : "Listen to Answer"}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}

          <button
            id="copy-answer-button"
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Copy Text"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            id="bookmark-answer-button"
            onClick={() => onSaveNote(question, `${data.answer}\n\n${data.explanation}`, 'qa', data)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
              isSaved
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Note'}</span>
          </button>
        </div>
      </div>

      {/* Primary Answer Box */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-blue-50/70 to-indigo-50/70 border border-blue-100 space-y-2">
        <div className="flex items-center space-x-2 text-blue-800 font-bold text-sm">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Direct Answer</span>
        </div>
        <p className="text-slate-900 font-medium text-base sm:text-lg leading-relaxed">
          {data.answer}
        </p>
      </div>

      {/* Detailed Educational Context */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Educational Context</h4>
        <p className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-line">
          {data.explanation}
        </p>
      </div>

      {/* Key Facts */}
      {data.keyFacts && data.keyFacts.length > 0 && (
        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Educational Facts</h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.keyFacts.map((fact, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggested Follow-up Questions */}
      {data.followUpQuestions && data.followUpQuestions.length > 0 && (
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="text-xs font-semibold text-slate-500">Explore Further Questions:</div>
          <div className="flex flex-wrap gap-2">
            {data.followUpQuestions.map((fq, idx) => (
              <button
                key={idx}
                id={`follow-up-btn-${idx}`}
                onClick={() => onSelectFollowUp(fq)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-medium transition-colors border border-slate-200/80 group text-left"
              >
                <span>{fq}</span>
                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
