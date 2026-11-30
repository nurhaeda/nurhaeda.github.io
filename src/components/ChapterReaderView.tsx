import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { LearningProgress, MathChapter } from '../types/app';
import { MathSimulator } from './MathSimulator';

interface ChapterReaderViewProps {
  chapter: MathChapter;
  progress: LearningProgress;
  onBack: () => void;
  onToggleTopicComplete: (topicId: string) => void;
  onSaveQuizScore: (babId: string, score: number, total: number) => void;
  onSaveNote: (babId: string, note: string) => void;
}

type ReaderTab = 'materi' | 'simulasi' | 'kuis';

export function ChapterReaderView({
  chapter,
  progress,
  onBack,
  onToggleTopicComplete,
  onSaveQuizScore,
  onSaveNote,
}: ChapterReaderViewProps) {
  const [activeTab, setActiveTab] = useState<ReaderTab>('materi');
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  const currentTopic = chapter.topics[selectedTopicIndex] || chapter.topics[0];
  const isTopicCompleted = progress.completedTopicIds.includes(currentTopic.id);
  const completedCount = chapter.topics.filter((t) =>
    progress.completedTopicIds.includes(t.id)
  ).length;
  const savedQuiz = progress.quizResults[chapter.id];

  const handleSubmitQuiz = () => {
    let score = 0;
    for (const q of chapter.quiz) {
      if (answers[q.id] === q.correctIndex) score++;
    }
    setSubmittedQuiz(true);
    onSaveQuizScore(chapter.id, score, chapter.quiz.length);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setSubmittedQuiz(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Bank Materi
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-400">
              Bab {chapter.number} · Semester {chapter.semester}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {chapter.estimatedMinutes} menit
            </span>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-4">
          {chapter.label}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {chapter.capaianPembelajaran}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            Progres Topik: <strong>{completedCount}/{chapter.topics.length}</strong> selesai
            {savedQuiz && (
              <span className="ml-3 text-emerald-700 dark:text-emerald-400">
                • Skor Kuis Terakhir: <strong>{savedQuiz.score}/{savedQuiz.total}</strong>
              </span>
            )}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {[
              { id: 'materi' as const, label: 'Materi & Rumus', icon: BookOpen },
              { id: 'simulasi' as const, label: 'Simulasi Interaktif', icon: Sliders },
              { id: 'kuis' as const, label: 'Latihan Soal', icon: HelpCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab 1: Materi & Rumus */}
      {activeTab === 'materi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Topic Selector */}
          <div className="lg:col-span-4 space-y-2.5">
            {chapter.topics.map((topic, idx) => {
              const done = progress.completedTopicIds.includes(topic.id);
              const selected = idx === selectedTopicIndex;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicIndex(idx)}
                  className={`w-full text-left rounded-xl border p-3.5 transition cursor-pointer flex items-start gap-3 ${
                    selected
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : selected
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {done ? '✓' : idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold leading-snug">{topic.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {topic.formulas.length} Rumus · 1 Contoh Soal
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                </button>
              );
            })}

            {/* Offline Study Notes */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Catatan Guru / Pembelajaran Bab {chapter.number}
              </label>
              <textarea
                rows={4}
                value={progress.notes[chapter.id] || ''}
                onChange={(e) => onSaveNote(chapter.id, e.target.value)}
                placeholder="Tulis catatan pengajaran, penekanan soal, atau tugas kelas X di sini (tersimpan otomatis offline)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Topic Content */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Sub-Materi {selectedTopicIndex + 1}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {currentTopic.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleTopicComplete(currentTopic.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition min-h-[40px] ${
                    isTopicCompleted
                      ? 'bg-emerald-700 text-white'
                      : 'border border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isTopicCompleted ? 'Materi Selesai' : 'Tandai Selesai'}
                </button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentTopic.summary}
              </p>

              {/* Key Points */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Poin Penting
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {currentTopic.keyPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              {/* Formulas */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Rumus &amp; Konsep Kunci
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentTopic.formulas.map((f, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5"
                    >
                      <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                        {f.label}
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white break-words">
                        {f.expression}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {f.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Worked Example */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 sm:p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Contoh Soal &amp; Pembahasan
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {currentTopic.example.problem}
                </p>
                <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                  {currentTopic.example.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  Jawaban: {currentTopic.example.answer}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Simulasi Interaktif */}
      {activeTab === 'simulasi' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <MathSimulator babId={chapter.id} />
        </div>
      )}

      {/* Tab 3: Latihan Soal */}
      {activeTab === 'kuis' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Latihan Soal — {chapter.label}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih satu jawaban paling tepat pada setiap nomor ({chapter.quiz.length} soal).
              </p>
            </div>
            {submittedQuiz && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi Kuis
              </button>
            )}
          </div>

          <div className="space-y-4">
            {chapter.quiz.map((q, qIdx) => {
              const chosen = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = chosen === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let optionStyle =
                        'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-emerald-400';

                      if (!submittedQuiz && isChosen) {
                        optionStyle =
                          'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (submittedQuiz && isCorrect) {
                        optionStyle =
                          'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (submittedQuiz && isChosen && !isCorrect) {
                        optionStyle =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submittedQuiz}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm transition cursor-pointer disabled:cursor-default ${optionStyle}`}
                        >
                          <span className="font-mono font-bold mr-2">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submittedQuiz && (
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                      <strong>Pembahasan:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submittedQuiz ? (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="w-full sm:w-auto min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2.5 text-sm font-semibold cursor-pointer transition"
            >
              Periksa Jawaban
            </button>
          ) : (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                  Hasil Latihan Soal
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  Skor: {chapter.quiz.filter((q) => answers[q.id] === q.correctIndex).length} /{' '}
                  {chapter.quiz.length}
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
