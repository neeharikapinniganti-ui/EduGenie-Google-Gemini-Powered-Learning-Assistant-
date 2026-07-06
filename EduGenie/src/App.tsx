import React, { useState, useEffect } from 'react';
import { TabType, AnswerResponse, ExplainResponse, SummarizeResponse, QuizResponse, RoadmapResponse, SavedNote } from './types';
import { Navbar } from './components/Navbar';
import { AnswerCard } from './components/AnswerCard';
import { ExplainCard } from './components/ExplainCard';
import { SummarizeCard } from './components/SummarizeCard';
import { QuizCard } from './components/QuizCard';
import { RoadmapCard } from './components/RoadmapCard';
import { SavedNotesModal } from './components/SavedNotesModal';
import { 
  Sparkles, 
  HelpCircle, 
  Lightbulb, 
  FileText, 
  Award, 
  Map, 
  ArrowRight, 
  Loader2, 
  RefreshCcw,
  Compass,
  CheckCircle2,
  BookOpen
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('qa');

  // Input States
  const [qaQuestion, setQaQuestion] = useState('');
  const [explainConcept, setExplainConcept] = useState('');
  const [explainLevel, setExplainLevel] = useState('intermediate');
  const [summarizeText, setSummarizeText] = useState('');
  const [quizTopic, setQuizTopic] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState('medium');
  const [quizCount, setQuizCount] = useState(5);
  const [roadmapTopic, setRoadmapTopic] = useState('');
  const [roadmapGoal, setRoadmapGoal] = useState('mastery');

  // Loading States
  const [loadingQA, setLoadingQA] = useState(false);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [loadingSummarize, setLoadingSummarize] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);

  // Result States
  const [qaResult, setQaResult] = useState<{ question: string; data: AnswerResponse } | null>(null);
  const [explainResult, setExplainResult] = useState<{ concept: string; data: ExplainResponse } | null>(null);
  const [summarizeResult, setSummarizeResult] = useState<SummarizeResponse | null>(null);
  const [quizResult, setQuizResult] = useState<QuizResponse | null>(null);
  const [roadmapResult, setRoadmapResult] = useState<RoadmapResponse | null>(null);

  // Error State
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Saved Notes State & Local Storage
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>(() => {
    try {
      const saved = localStorage.getItem('edugenie_saved_notes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('edugenie_saved_notes', JSON.stringify(savedNotes));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [savedNotes]);

  // Handler: Save Note
  const handleSaveNote = (title: string, content: string, category: SavedNote['category'], details: any) => {
    const existingIndex = savedNotes.findIndex(n => n.title === title && n.category === category);
    if (existingIndex >= 0) {
      // Remove if already saved (toggle behavior)
      setSavedNotes(prev => prev.filter((_, idx) => idx !== existingIndex));
    } else {
      const newNote: SavedNote = {
        id: Date.now().toString(),
        title,
        category,
        content,
        timestamp: Date.now(),
        details,
      };
      setSavedNotes(prev => [newNote, ...prev]);
    }
  };

  const isNoteSaved = (title: string, category: SavedNote['category']) => {
    return savedNotes.some(n => n.title === title && n.category === category);
  };

  // API Call Handlers
  const handleAskQuestion = async (q?: string) => {
    const query = q || qaQuestion;
    if (!query.trim()) return;
    setLoadingQA(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch answer.');
      }
      const data: AnswerResponse = await res.json();
      setQaResult({ question: query, data });
      if (q) setQaQuestion(q);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while answering.');
    } finally {
      setLoadingQA(false);
    }
  };

  const handleExplainConcept = async (conceptParam?: string) => {
    const c = conceptParam || explainConcept;
    if (!c.trim()) return;
    setLoadingExplain(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: c, level: explainLevel }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to explain concept.');
      }
      const data: ExplainResponse = await res.json();
      setExplainResult({ concept: c, data });
      if (conceptParam) setExplainConcept(conceptParam);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while explaining concept.');
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleSummarizeText = async (sampleText?: string) => {
    const t = sampleText || summarizeText;
    if (!t.trim()) return;
    setLoadingSummarize(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to summarize text.');
      }
      const data: SummarizeResponse = await res.json();
      setSummarizeResult(data);
      if (sampleText) setSummarizeText(sampleText);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while summarizing text.');
    } finally {
      setLoadingSummarize(false);
    }
  };

  const handleGenerateQuiz = async (sampleTopic?: string) => {
    const top = sampleTopic || quizTopic;
    if (!top.trim()) return;
    setLoadingQuiz(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: top,
          questionCount: quizCount,
          difficulty: quizDifficulty,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate quiz.');
      }
      const data: QuizResponse = await res.json();
      setQuizResult(data);
      if (sampleTopic) setQuizTopic(sampleTopic);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while generating quiz.');
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleGenerateRoadmap = async (sampleTopic?: string) => {
    const top = sampleTopic || roadmapTopic;
    if (!top.trim()) return;
    setLoadingRoadmap(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: top, goal: roadmapGoal }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate roadmap.');
      }
      const data: RoadmapResponse = await res.json();
      setRoadmapResult(data);
      if (sampleTopic) setRoadmapTopic(sampleTopic);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while generating roadmap.');
    } finally {
      setLoadingRoadmap(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col selection:bg-blue-100">
      {/* Sticky Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedNotes.length}
        onOpenSaved={() => setIsSavedModalOpen(true)}
      />

      {/* Hero Banner Section */}
      <div className="bg-white border-b border-slate-200/80 py-8 px-4 sm:px-6 lg:px-8 shadow-2xs">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Generative AI Learning Assistant</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight">
            Welcome to EduGenie 🧠✨
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed font-medium">
            Your personal AI tutor for instant Q&A, simplified concepts, quizzes, summarization, and custom learning paths.
          </p>

          {/* Quick Scenario Preset Shortcuts */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Try Demo Scenarios:</span>
            <button
              onClick={() => {
                setActiveTab('qa');
                handleAskQuestion('Which is the largest ocean?');
              }}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium transition-colors border border-slate-200"
            >
              🌊 Scenario 1: Largest Ocean Q&A
            </button>
            <button
              onClick={() => {
                setActiveTab('quiz');
                handleGenerateQuiz('Pythagoras Theorem');
              }}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium transition-colors border border-slate-200"
            >
              📐 Scenario 2: Pythagoras Theorem Quiz
            </button>
            <button
              onClick={() => {
                setActiveTab('roadmap');
                handleGenerateRoadmap('SQL');
              }}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium transition-colors border border-slate-200"
            >
              🗺️ Scenario 3: SQL Learning Path
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Global Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between animate-fadeIn">
            <div className="flex items-center space-x-2">
              <span className="font-bold">Error:</span>
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-xs underline font-semibold hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: QUESTION ANSWERING */}
        {activeTab === 'qa' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                  Ask EduGenie a Question:
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Ask anything across academic subjects for instant, context-rich answers.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskQuestion();
                }}
                className="max-w-2xl mx-auto space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    id="qa-input"
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    placeholder="Why is the sky blue? / Which is the largest ocean?"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all shadow-2xs"
                  />
                  <button
                    type="submit"
                    id="get-answer-btn"
                    disabled={loadingQA || !qaQuestion.trim()}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                  >
                    {loadingQA ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Thinking...</span>
                      </>
                    ) : (
                      <>
                        <span>Get Answer</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Example Quick Prompts */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="text-xs text-slate-400 font-medium">Examples:</span>
                  {[
                    "Which is the largest ocean?",
                    "Why is the sky blue?",
                    "How do plants perform photosynthesis?",
                    "What caused the French Revolution?",
                  ].map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAskQuestion(q)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Answer Result Display */}
            {qaResult && (
              <AnswerCard
                question={qaResult.question}
                data={qaResult.data}
                onSelectFollowUp={(fq) => {
                  setQaQuestion(fq);
                  handleAskQuestion(fq);
                }}
                onSaveNote={handleSaveNote}
                isSaved={isNoteSaved(qaResult.question, 'qa')}
              />
            )}
          </div>
        )}

        {/* TAB 2: CONCEPT EXPLANATION */}
        {activeTab === 'explain' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                  Need an Explanation?
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Get simplified concept breakdowns with analogies, step-by-step explanations, and real-world examples.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleExplainConcept();
                }}
                className="max-w-2xl mx-auto space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    id="explain-input"
                    value={explainConcept}
                    onChange={(e) => setExplainConcept(e.target.value)}
                    placeholder="Photosynthesis / Pythagoras Theorem / Quantum Computing"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all shadow-2xs"
                  />
                  <select
                    value={explainLevel}
                    onChange={(e) => setExplainLevel(e.target.value)}
                    className="px-3 py-3 rounded-xl border border-slate-300 text-sm bg-white text-slate-700 outline-none focus:border-blue-600"
                  >
                    <option value="beginner">Beginner (Simple)</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced (Academic)</option>
                  </select>
                  <button
                    type="submit"
                    id="explain-btn"
                    disabled={loadingExplain || !explainConcept.trim()}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                  >
                    {loadingExplain ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Explaining...</span>
                      </>
                    ) : (
                      <>
                        <span>Explain</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Example Quick Prompts */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="text-xs text-slate-400 font-medium">Examples:</span>
                  {["Photosynthesis", "Pythagoras Theorem", "Black Holes", "Recursion in Programming"].map((c, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleExplainConcept(c)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Concept Result Display */}
            {explainResult && (
              <ExplainCard
                concept={explainResult.concept}
                data={explainResult.data}
                onSaveNote={handleSaveNote}
                isSaved={isNoteSaved(`Concept: ${explainResult.concept}`, 'explain')}
              />
            )}
          </div>
        )}

        {/* TAB 3: TEXT SUMMARIZER */}
        {activeTab === 'summarize' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                  Summarize a Paragraph:
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Paste long articles, textbook excerpts, or study notes for an instant structured summary and glossary.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSummarizeText();
                }}
                className="max-w-2xl mx-auto space-y-4"
              >
                <textarea
                  id="summarize-input"
                  rows={5}
                  value={summarizeText}
                  onChange={(e) => setSummarizeText(e.target.value)}
                  placeholder="Paste long content to summarize..."
                  className="w-full p-4 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all shadow-2xs resize-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleSummarizeText(`Oceans cover over 70 percent of the Earth's surface and play a critical role in regulating climate, weather patterns, and supporting marine ecosystems. The Pacific Ocean is the largest and deepest ocean on Earth, spanning more than 60 million square miles. Rivers, on the other hand, are flowing freshwater bodies that transport water, nutrients, and sediments from higher elevations to lakes and oceans, serving as vital water sources for human civilization.`)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors"
                    >
                      📄 Sample Text: Oceans & Rivers
                    </button>
                  </div>

                  <button
                    type="submit"
                    id="summarize-btn"
                    disabled={loadingSummarize || !summarizeText.trim()}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                  >
                    {loadingSummarize ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Summarizing...</span>
                      </>
                    ) : (
                      <>
                        <span>Summarize</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Summarize Result Display */}
            {summarizeResult && (
              <SummarizeCard
                data={summarizeResult}
                onSaveNote={handleSaveNote}
                isSaved={isNoteSaved('Educational Summary', 'summarize')}
              />
            )}
          </div>
        )}

        {/* TAB 4: QUIZ GENERATOR */}
        {activeTab === 'quiz' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                  Generate a Quiz:
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Generate interactive, self-evaluating quizzes on any subject with custom difficulty.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleGenerateQuiz();
                }}
                className="max-w-2xl mx-auto space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      id="quiz-input"
                      value={quizTopic}
                      onChange={(e) => setQuizTopic(e.target.value)}
                      placeholder="Solar System / Pythagoras Theorem / World War II"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all shadow-2xs"
                    />
                  </div>
                  <div>
                    <select
                      value={quizDifficulty}
                      onChange={(e) => setQuizDifficulty(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 text-sm bg-white text-slate-700 outline-none focus:border-blue-600"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    <span>Questions:</span>
                    {[3, 5, 8].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setQuizCount(num)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          quizCount === num
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {num} Qs
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    id="generate-quiz-btn"
                    disabled={loadingQuiz || !quizTopic.trim()}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    {loadingQuiz ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <span>Generate Quiz</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Samples */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="text-xs text-slate-400 font-medium">Examples:</span>
                  {["Pythagoras Theorem", "Solar System", "Cell Biology", "Data Structures"].map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleGenerateQuiz(t)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Quiz Result Display */}
            {quizResult && (
              <QuizCard
                data={quizResult}
                onSaveNote={handleSaveNote}
                isSaved={isNoteSaved(`Quiz: ${quizResult.topic}`, 'quiz')}
              />
            )}
          </div>
        )}

        {/* TAB 5: LEARNING PATH RECOMMENDATIONS */}
        {activeTab === 'roadmap' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                  Get Learning Recommendations:
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Receive structured, step-by-step learning roadmaps with beginner, intermediate, and advanced topics.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleGenerateRoadmap();
                }}
                className="max-w-2xl mx-auto space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    id="roadmap-input"
                    value={roadmapTopic}
                    onChange={(e) => setRoadmapTopic(e.target.value)}
                    placeholder="e.g. Linear Regression / SQL / Web Development"
                    className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition-all shadow-2xs"
                  />
                  <button
                    type="submit"
                    id="get-recommendations-btn"
                    disabled={loadingRoadmap || !roadmapTopic.trim()}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                  >
                    {loadingRoadmap ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mapping Path...</span>
                      </>
                    ) : (
                      <>
                        <span>Get Recommendations</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Samples */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="text-xs text-slate-400 font-medium">Examples:</span>
                  {["SQL", "Linear Regression", "Quantum Physics", "Organic Chemistry"].map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleGenerateRoadmap(t)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            {/* Roadmap Result Display */}
            {roadmapResult && (
              <RoadmapCard
                data={roadmapResult}
                onSaveNote={handleSaveNote}
                isSaved={isNoteSaved(`Roadmap: ${roadmapResult.topic}`, 'roadmap')}
              />
            )}
          </div>
        )}
      </main>

      {/* Saved Notes Modal */}
      <SavedNotesModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        savedNotes={savedNotes}
        onDeleteNote={(id) => setSavedNotes(prev => prev.filter(n => n.id !== id))}
        onClearAll={() => setSavedNotes([])}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-bold font-display text-slate-800">EduGenie 🧠✨</span>
            <span>— AI-Powered Learning Assistant</span>
          </div>
          <p className="text-slate-400">
            Powered by Google Gemini AI & Intelligent Educational Tools
          </p>
        </div>
      </footer>
    </div>
  );
}
