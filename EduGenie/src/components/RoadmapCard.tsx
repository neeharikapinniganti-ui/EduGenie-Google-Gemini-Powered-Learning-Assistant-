import React, { useState } from 'react';
import { RoadmapResponse } from '../types';
import { Map, Clock, CheckCircle, FolderGit2, Sparkles, Copy, Check, Bookmark, BookOpen } from 'lucide-react';

interface RoadmapCardProps {
  data: RoadmapResponse;
  onSaveNote: (title: string, content: string, category: 'roadmap', details: any) => void;
  isSaved?: boolean;
}

export const RoadmapCard: React.FC<RoadmapCardProps> = ({
  data,
  onSaveNote,
  isSaved = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullText = `Learning Roadmap: ${data.title}\nDuration: ${data.estimatedDuration}\n\nOverview:\n${data.overview}\n\nStages:\n${data.roadmap.map(s => `[${s.stage} - ${s.estimatedTime}]\nTopics: ${s.topics.join(', ')}\nProjects: ${s.recommendedProjects.join(', ')}`).join('\n\n')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="roadmap-result-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
            <Map className="w-3.5 h-3.5" />
            <span>Personalized Learning Path</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            {data.title}
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span>{data.estimatedDuration}</span>
          </div>

          <button
            id="copy-roadmap-button"
            onClick={handleCopy}
            className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Copy Roadmap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            id="bookmark-roadmap-button"
            onClick={() => onSaveNote(`Roadmap: ${data.topic}`, `${data.overview}\n\nDuration: ${data.estimatedDuration}`, 'roadmap', data)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
              isSaved
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Roadmap'}</span>
          </button>
        </div>
      </div>

      {/* Overview Banner */}
      <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-50/80 to-purple-50/80 border border-indigo-100 space-y-2">
        <div className="flex items-center space-x-2 text-indigo-900 font-bold text-sm">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Curriculum Overview</span>
        </div>
        <p className="text-slate-800 text-sm sm:text-base leading-relaxed">
          {data.overview}
        </p>
      </div>

      {/* Roadmap Timeline Stages */}
      <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 sm:before:left-5 before:w-0.5 before:bg-slate-200">
        {data.roadmap.map((stage, idx) => (
          <div key={idx} className="relative pl-9 sm:pl-12 space-y-3">
            {/* Timeline Marker */}
            <div className="absolute left-0 top-0.5 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-indigo-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center shadow-md shadow-indigo-500/20 ring-4 ring-white">
              {idx + 1}
            </div>

            {/* Stage Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-lg font-bold text-slate-900 font-display">
                  {stage.stage} Stage
                </h4>
                <p className="text-xs text-slate-500 font-medium">{stage.subtitle}</p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                ⏱ {stage.estimatedTime}
              </span>
            </div>

            {/* Stage Details Card */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              {/* Topics to Learn */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Core Topics</div>
                <div className="flex flex-wrap gap-2">
                  {stage.topics.map((topic, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-3 py-1 rounded-lg bg-indigo-50/80 text-indigo-800 text-xs font-semibold border border-indigo-100"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommended Projects */}
              {stage.recommendedProjects && stage.recommendedProjects.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <FolderGit2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Hands-On Project Ideas</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {stage.recommendedProjects.map((proj, pIdx) => (
                      <li key={pIdx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                        <span className="text-indigo-500 font-bold">🛠</span>
                        <span>{proj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Skills Gained */}
              {stage.keySkillsGained && stage.keySkillsGained.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-slate-500">Skills Competency:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {stage.keySkillsGained.map((skill, sIdx) => (
                      <span key={sIdx} className="inline-flex items-center space-x-1 text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Grid: Study Tips & Recommended Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        {/* Study Tips */}
        {data.studyTips && data.studyTips.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Pro Study Strategies</span>
            </h5>
            <ul className="space-y-1.5">
              {data.studyTips.map((tip, idx) => (
                <li key={idx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommended Resources */}
        {data.recommendedResources && data.recommendedResources.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Recommended Learning Resources</span>
            </h5>
            <ul className="space-y-1.5">
              {data.recommendedResources.map((res, idx) => (
                <li key={idx} className="flex items-start space-x-2 text-xs sm:text-sm text-slate-700">
                  <span className="text-indigo-500 font-bold">📚</span>
                  <span>{res}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
