import React, { useState } from 'react';
import { QuizResponse } from '../types';
import { Award, CheckCircle2, XCircle, HelpCircle, RefreshCw, Bookmark, Sparkles, Trophy } from 'lucide-react';

interface QuizCardProps {
  data: QuizResponse;
  onSaveNote: (title: string, content: string, category: 'quiz', details: any) => void;
  isSaved?: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  data,
  onSaveNote,
  isSaved = false,
}) => {
  // Store selected option index for each question index: { [qIndex]: optionIndex }
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  // Show hint for specific question index: { [qIndex]: boolean }
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (isFinished) return;
    setUserAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const toggleHint = (qIdx: number) => {
    setShowHints((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  const calculateScore = () => {
    let score = 0;
    data.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        score++;
      }
    });
    return score;
  };

  const score = calculateScore();
  const total = data.questions.length;
  const percentage = Math.round((score / total) * 100);
  const answeredCount = Object.keys(userAnswers).length;

  const handleReset = () => {
    setUserAnswers({});
    setShowHints({});
    setIsFinished(false);
  };

  return (
    <div id="quiz-result-card" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Self-Evaluation Quiz • {data.difficulty.toUpperCase()}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
            {data.title}
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="reset-quiz-button"
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-medium border border-slate-200 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Retake Quiz</span>
          </button>

          <button
            id="bookmark-quiz-button"
            onClick={() => onSaveNote(`Quiz: ${data.topic}`, `Score: ${score}/${total} (${percentage}%)\n\nTopic: ${data.topic}`, 'quiz', data)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
              isSaved
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Quiz'}</span>
          </button>
        </div>
      </div>

      {/* Progress & Summary Bar */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Progress: {answeredCount} / {total} Answered
          </div>
          <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(answeredCount / total) * 100}%` }}
            />
          </div>
        </div>

        {answeredCount === total && !isFinished && (
          <button
            id="submit-quiz-button"
            onClick={() => setIsFinished(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
          >
            Finish & View Results
          </button>
        )}

        {isFinished && (
          <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-xs">
            <Trophy className="w-5 h-5 text-amber-500" />
            <div>
              <span className="text-xs text-slate-500 font-medium">Final Score: </span>
              <span className="text-sm font-bold text-slate-900">{score} / {total} ({percentage}%)</span>
            </div>
          </div>
        )}
      </div>

      {/* Score Summary Box (when finished) */}
      {isFinished && (
        <div className={`p-5 rounded-xl border ${percentage >= 70 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'} space-y-2`}>
          <div className="flex items-center space-x-2 font-bold text-base">
            <Sparkles className="w-5 h-5" />
            <span>
              {percentage >= 80 ? 'Excellent Mastery! 🎉' : percentage >= 60 ? 'Good Effort! Keep practicing.' : 'Needs Review! Check the explanations below.'}
            </span>
          </div>
          <p className="text-xs sm:text-sm opacity-90">
            You scored {score} out of {total} questions correctly ({percentage}%). Review the step-by-step explanations below for any missed questions.
          </p>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {data.questions.map((q, qIdx) => {
          const selectedOpt = userAnswers[qIdx];
          const isAnswered = selectedOpt !== undefined;
          const isCorrect = selectedOpt === q.correctIndex;

          return (
            <div
              key={q.id || qIdx}
              className={`p-5 rounded-2xl border transition-all ${
                isFinished
                  ? isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                  : 'bg-white border-slate-200/90'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-start space-x-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                    Q{qIdx + 1}
                  </span>
                  <h4 className="text-base font-semibold text-slate-900 leading-snug">
                    {q.question}
                  </h4>
                </div>

                {/* Hint Toggle */}
                {q.hint && (
                  <button
                    onClick={() => toggleHint(qIdx)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/70 shrink-0"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHints[qIdx] ? 'Hide Hint' : 'Hint'}</span>
                  </button>
                )}
              </div>

              {/* Hint Display */}
              {showHints[qIdx] && q.hint && (
                <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-800 text-xs leading-relaxed">
                  💡 <strong>Hint:</strong> {q.hint}
                </div>
              )}

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedOpt === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let optionStyle = "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100";
                  if (isThisSelected) {
                    optionStyle = "bg-blue-50 border-blue-500 text-blue-900 font-semibold shadow-2xs";
                  }

                  if (isFinished) {
                    if (isThisCorrect) {
                      optionStyle = "bg-emerald-100 border-emerald-500 text-emerald-900 font-semibold";
                    } else if (isThisSelected && !isThisCorrect) {
                      optionStyle = "bg-rose-100 border-rose-500 text-rose-900 font-semibold";
                    } else {
                      optionStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      disabled={isFinished}
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-sm text-left transition-all ${optionStyle}`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 rounded-md bg-white/80 border border-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {isFinished && isThisCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {isFinished && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Answer Explanation */}
              {(isFinished || isAnswered) && (
                <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 leading-relaxed space-y-1">
                  <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Explanation:</span>
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
