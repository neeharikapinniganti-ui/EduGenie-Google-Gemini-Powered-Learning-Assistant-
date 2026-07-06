import React from 'react';
import { SavedNote } from '../types';
import { X, Trash2, Bookmark, ExternalLink, Calendar, HelpCircle, Lightbulb, FileText, Award, Map } from 'lucide-react';

interface SavedNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedNotes: SavedNote[];
  onDeleteNote: (id: string) => void;
  onClearAll: () => void;
}

export const SavedNotesModal: React.FC<SavedNotesModalProps> = ({
  isOpen,
  onClose,
  savedNotes,
  onDeleteNote,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const getCategoryIcon = (cat: SavedNote['category']) => {
    switch (cat) {
      case 'qa': return <HelpCircle className="w-4 h-4 text-blue-600" />;
      case 'explain': return <Lightbulb className="w-4 h-4 text-amber-600" />;
      case 'summarize': return <FileText className="w-4 h-4 text-emerald-600" />;
      case 'quiz': return <Award className="w-4 h-4 text-purple-600" />;
      case 'roadmap': return <Map className="w-4 h-4 text-indigo-600" />;
    }
  };

  const getCategoryLabel = (cat: SavedNote['category']) => {
    switch (cat) {
      case 'qa': return 'Q&A';
      case 'explain': return 'Explanation';
      case 'summarize': return 'Summary';
      case 'quiz': return 'Quiz';
      case 'roadmap': return 'Roadmap';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Bookmark className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-slate-900">Saved Study Notes</h3>
              <p className="text-xs text-slate-500">{savedNotes.length} saved study items in local session</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {savedNotes.length > 0 && (
              <button
                onClick={onClearAll}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
              >
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {savedNotes.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <h4 className="text-base font-semibold text-slate-800">No Saved Notes Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Bookmark answers, concept explanations, quizzes, and learning roadmaps while studying to review them anytime here.
              </p>
            </div>
          ) : (
            savedNotes.map((note) => (
              <div
                key={note.id}
                className="p-4 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {getCategoryIcon(note.category)}
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {getCategoryLabel(note.category)}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-400 flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(note.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteNote(note.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="text-base font-bold text-slate-900 leading-snug">
                  {note.title}
                </h4>

                <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 whitespace-pre-line leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {note.content}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors"
          >
            Close Saved Notes
          </button>
        </div>
      </div>
    </div>
  );
};
