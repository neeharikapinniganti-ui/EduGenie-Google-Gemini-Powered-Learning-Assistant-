import React, { useState } from 'react';
import { SummarizeResponse } from '../types';
import { FileText, Copy, Check, Bookmark, BookOpen, Quote } from 'lucide-react';

interface SummarizeCardProps {
  data: SummarizeResponse;
  onSaveNote: (title: string, content: string, category: 'summarize', details: any) => void;
  isSaved?: boolean;
}

export const SummarizeCard: React.FC<SummarizeCardProps> = ({
  data,
  onSaveNote,
  isSaved = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullText = `Executive Summary:\n${data.summary}\n\nCore Takeaway:\n${data.oneLineTakeaway}\n\nKey Points:\n${data.bulletPoints.map(b => `• ${b}`).join('\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="summarize-result-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            <span>Educational Summarizer</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            Content Summary
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="copy-summary-button"
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Copy Summary"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            id="bookmark-summary-button"
            onClick={() => onSaveNote('Educational Summary', `${data.oneLineTakeaway}\n\n${data.summary}`, 'summarize', data)}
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

      {/* One-Line Core Insight Callout */}
      {data.oneLineTakeaway && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm flex items-start space-x-3">
          <Quote className="w-5 h-5 text-emerald-200 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs uppercase font-bold text-emerald-100 tracking-wider">Core Insight</div>
            <p className="text-sm sm:text-base font-semibold leading-snug">{data.oneLineTakeaway}</p>
          </div>
        </div>
      )}

      {/* Executive Summary */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Executive Overview</h4>
        <p className="text-slate-700 text-base leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-200/60">
          {data.summary}
        </p>
      </div>

      {/* Bullet Points */}
      {data.bulletPoints && data.bulletPoints.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Points & Highlights</h4>
          <ul className="space-y-2">
            {data.bulletPoints.map((point, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-sm text-slate-700 p-2.5 rounded-lg bg-slate-50/50 border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Key Vocabulary / Glossary */}
      {data.keyVocabulary && data.keyVocabulary.length > 0 && (
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center space-x-2 text-slate-700 font-bold text-xs uppercase tracking-wider">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>Key Terms & Vocabulary</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.keyVocabulary.map((v, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                <div className="font-bold text-xs text-slate-900">{v.term}</div>
                <div className="text-xs text-slate-600 leading-relaxed">{v.definition}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
