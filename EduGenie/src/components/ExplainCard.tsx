import React, { useState } from 'react';
import { ExplainResponse } from '../types';
import { Lightbulb, Copy, Check, Bookmark, Layers, Sparkles } from 'lucide-react';

interface ExplainCardProps {
  concept: string;
  data: ExplainResponse;
  onSaveNote: (title: string, content: string, category: 'explain', details: any) => void;
  isSaved?: boolean;
}

export const ExplainCard: React.FC<ExplainCardProps> = ({
  concept,
  data,
  onSaveNote,
  isSaved = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullText = `Concept: ${concept}\n\nSummary:\n${data.summary}\n\nAnalogy:\n${data.analogy}\n\nKey Takeaways:\n${data.keyTakeaways.map(t => `• ${t}`).join('\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="explain-result-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Concept Explanation</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            {concept}
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="copy-explain-button"
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Copy Explanation"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            id="bookmark-explain-button"
            onClick={() => onSaveNote(`Concept: ${concept}`, `${data.summary}\n\n${data.analogy}`, 'explain', data)}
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

      {/* Summary Box */}
      <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Overview Summary</h4>
        <p className="text-slate-800 text-base leading-relaxed font-medium">
          {data.summary}
        </p>
      </div>

      {/* Grid: Analogy & Real World Example */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Relatable Analogy */}
        <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200/60 space-y-2">
          <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Relatable Analogy</span>
          </div>
          <p className="text-slate-800 text-sm leading-relaxed">
            {data.analogy}
          </p>
        </div>

        {/* Real World Example */}
        <div className="p-5 rounded-xl bg-blue-50/70 border border-blue-200/60 space-y-2">
          <div className="flex items-center space-x-2 text-blue-800 font-bold text-sm">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Real-World Application</span>
          </div>
          <p className="text-slate-800 text-sm leading-relaxed">
            {data.realWorldExample}
          </p>
        </div>
      </div>

      {/* Step-by-Step Breakdown */}
      {data.stepByStepBreakdown && data.stepByStepBreakdown.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Step-by-Step Breakdown</h4>
          <div className="space-y-3">
            {data.stepByStepBreakdown.map((item, idx) => (
              <div key={idx} className="flex items-start space-x-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <span className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="space-y-1">
                  <h5 className="text-sm font-semibold text-slate-900">{item.step}</h5>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Takeaways */}
      {data.keyTakeaways && data.keyTakeaways.length > 0 && (
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Takeaways</h4>
          <ul className="space-y-1.5">
            {data.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-sm text-slate-700">
                <span className="text-amber-500 font-bold">•</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
