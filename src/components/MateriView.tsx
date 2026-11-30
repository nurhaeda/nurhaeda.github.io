import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MATH_CHAPTERS } from '../data/mathModules5Bab';
import { CLASS_KEYS, formatClassLabel } from '../data/sman2Data';
import { LearningProgress, MathChapter, UploadedMaterial } from '../types/app';
import { formatBytes } from '../utils/materialsDb';
import { ChapterReaderView } from './ChapterReaderView';

interface MateriViewProps {
  materials: UploadedMaterial[];
  progress: LearningProgress;
  onSaveMaterial: (item: UploadedMaterial) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onToggleTopicComplete: (topicId: string) => void;
  onSaveQuizScore: (babId: string, score: number, total: number) => void;
  onSaveNote: (babId: string, note: string) => void;
  onToast: (msg: string) => void;
}

const BAB_FILTERS = ['Semua', ...MATH_CHAPTERS.map((ch) => ch.label)];

export function MateriView({
  materials,
  progress,
  onSaveMaterial,
  onDeleteMaterial,
  onToggleTopicComplete,
  onSaveQuizScore,
  onSaveNote,
  onToast,
}: MateriViewProps) {
  const [selectedBabFilter, setSelectedBabFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChapter, setActiveChapter] = useState<MathChapter | null>(null);

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formTopic, setFormTopic] = useState(MATH_CHAPTERS[0].label);
  const [formSemester, setFormSemester] = useState<'Gasal' | 'Genap'>('Gasal');
  const [formClass, setFormClass] = useState('Semua Kelas X');
  const [formDesc, setFormDesc] = useState('');
  const [formLink, setFormLink] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Preview modal state
  const [previewItem, setPreviewItem] = useState<UploadedMaterial | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewItem || !previewItem.fileData) {
      setPreviewUrl(null);
      return;
    }
    const blob = new Blob([previewItem.fileData], {
      type: previewItem.fileType || 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewItem]);

  const filteredChapters = useMemo(() => {
    return MATH_CHAPTERS.filter((ch) => {
      if (selectedBabFilter !== 'Semua' && ch.label !== selectedBabFilter) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        ch.label.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        ch.topics.some((t) => t.title.toLowerCase().includes(q))
      );
    });
  }, [selectedBabFilter, searchQuery]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return materials.filter((m) => {
      if (selectedBabFilter !== 'Semua' && m.topic !== selectedBabFilter) {
        return false;
      }
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.topic.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.fileName.toLowerCase().includes(q)
      );
    });
  }, [materials, selectedBabFilter, searchQuery]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      onToast('Judul materi wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    try {
      let fileData: ArrayBuffer | null = null;
      let fileName = '';
      let fileType = '';
      let fileSize = 0;

      if (selectedFile) {
        fileData = await selectedFile.arrayBuffer();
        fileName = selectedFile.name;
        fileType = selectedFile.type || 'application/octet-stream';
        fileSize = selectedFile.size;
      }

      const newItem: UploadedMaterial = {
        id: `mat_${Date.now()}`,
        title: formTitle.trim(),
        topic: formTopic,
        semester: formSemester,
        targetClass: formClass,
        description: formDesc.trim(),
        fileName,
        fileType,
        fileSize,
        fileData,
        link: formLink.trim(),
        createdAt: new Date().toISOString(),
      };

      await onSaveMaterial(newItem);
      setIsUploadOpen(false);
      setFormTitle('');
      setFormDesc('');
      setFormLink('');
      setSelectedFile(null);
      onToast('Materi berhasil disimpan ke perpustakaan offline!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadMaterial = (item: UploadedMaterial) => {
    if (!item.fileData) {
      onToast('Materi ini berupa ringkasan atau tautan (tidak memiliki berkas lampiran).');
      return;
    }
    const blob = new Blob([item.fileData], {
      type: item.fileType || 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.fileName || `${item.title}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (activeChapter) {
    return (
      <ChapterReaderView
        chapter={activeChapter}
        progress={progress}
        onBack={() => setActiveChapter(null)}
        onToggleTopicComplete={onToggleTopicComplete}
        onSaveQuizScore={onSaveQuizScore}
        onSaveNote={onSaveNote}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Kurikulum Merdeka · Matematika Kelas X (5 Bab Lengkap)
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Bank Materi &amp; Modul Pembelajaran Interaktif
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
              Susunan materi resmi Bab 1–Bab 5 lengkap dengan rumus, contoh soal, simulasi grafik interaktif, kuis latihan, dan penyimpanan file LKPD/PDF offline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 px-4 py-2.5 text-xs sm:text-sm font-bold shadow-xs cursor-pointer shrink-0 transition"
          >
            <Plus className="w-4 h-4" />
            Tambah / Upload Materi
          </button>
        </div>
      </div>

      {/* Filter Pills + Search */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari bab matematika, sub-materi, atau dokumen yang diunggah..."
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {BAB_FILTERS.map((filter) => {
            const active = selectedBabFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedBabFilter(filter)}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Structured 5-Chapter Interactive Modules */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Modul Pembelajaran Interaktif (Bab 1 – Bab 5)
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredChapters.length} Bab
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChapters.map((ch) => {
            const doneCount = ch.topics.filter((t) =>
              progress.completedTopicIds.includes(t.id)
            ).length;
            const pct = Math.round((doneCount / ch.topics.length) * 100);
            const quizRes = progress.quizResults[ch.id];

            return (
              <div
                key={ch.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-emerald-400 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 font-mono text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      {ch.number}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        ch.semester === 'Gasal'
                          ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      Semester {ch.semester}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {ch.label}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {ch.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-1">
                    {ch.topics.map((t, idx) => {
                      const done = progress.completedTopicIds.includes(t.id);
                      return (
                        <li
                          key={t.id}
                          className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5"
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                              done ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                          <span className="line-clamp-1">
                            {idx + 1}. {t.title}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-medium text-slate-500 tabular-nums">
                      <span>Progres: {doneCount}/{ch.topics.length} topik</span>
                      <span>
                        {quizRes ? `Kuis ${quizRes.score}/${quizRes.total}` : `${pct}%`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveChapter(ch)}
                    className="w-full min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer transition"
                  >
                    Buka Modul, Simulasi &amp; Kuis
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teacher Uploaded Documents & Files (IndexedDB) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Lampiran Bahan Ajar &amp; File Guru (Tersimpan Offline)
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredMaterials.length} dokumen
          </span>
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Belum ada lampiran file pada filter bab ini.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Klik tombol &ldquo;Tambah / Upload Materi&rdquo; untuk melampirkan PDF, Word, PowerPoint, gambar, atau tautan video.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMaterials.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 line-clamp-1">
                      {item.topic}
                    </span>
                    <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {item.targetClass}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h4>

                  {item.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {item.fileName || 'Catatan Modul'} ({formatBytes(item.fileSize)})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Pratinjau
                  </button>
                  {item.fileData && (
                    <button
                      type="button"
                      onClick={() => handleDownloadMaterial(item)}
                      className="min-h-[38px] px-2.5 inline-flex items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                      title="Unduh file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteMaterial(item.id)}
                    className="min-h-[38px] px-2.5 inline-flex items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 hover:bg-rose-100 cursor-pointer"
                    title="Hapus materi"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upload Modal */}
      {isUploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setIsUploadOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-700" />
                Upload / Tambah Materi Matematika
              </h3>
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bab Matematika *
                </label>
                <select
                  value={formTopic}
                  onChange={(e) => setFormTopic(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                >
                  {MATH_CHAPTERS.map((ch) => (
                    <option key={ch.id} value={ch.label}>
                      {ch.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Judul Materi / LKPD *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Contoh: Latihan Soal Grafik Eksponen"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Semester
                  </label>
                  <select
                    value={formSemester}
                    onChange={(e) => setFormSemester(e.target.value as 'Gasal' | 'Genap')}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Gasal">Semester Gasal</option>
                    <option value="Genap">Semester Genap</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Kelas
                  </label>
                  <select
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Semua Kelas X">Semua Kelas X</option>
                    {CLASS_KEYS.map((cls) => (
                      <option key={cls} value={formatClassLabel(cls)}>
                        Kelas {formatClassLabel(cls)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Deskripsi / Ringkasan Singkat
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Catatan isi materi atau petunjuk pengerjaan..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pilih File (PDF, Word, PPT, Gambar)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.txt"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tautan Video / Google Drive (Opsional)
                </label>
                <input
                  type="url"
                  value={formLink}
                  onChange={(e) => setFormLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Materi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl max-h-[90vh] flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {previewItem.topic} · {previewItem.targetClass}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {previewItem.description && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {previewItem.description}
              </p>
            )}

            <div className="flex-1 min-h-[220px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden flex items-center justify-center">
              {previewUrl && previewItem.fileType.startsWith('image/') ? (
                <img
                  src={previewUrl}
                  alt={previewItem.title}
                  className="max-h-[55vh] object-contain"
                />
              ) : previewUrl && previewItem.fileType === 'application/pdf' ? (
                <iframe
                  src={previewUrl}
                  title={previewItem.title}
                  className="w-full h-[55vh]"
                />
              ) : (
                <div className="p-6 text-center space-y-2">
                  <FileText className="w-10 h-10 text-emerald-700 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {previewItem.fileName || 'Ringkasan Modul'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(previewItem.fileSize)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {previewItem.link ? (
                <a
                  href={previewItem.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-3.5 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Tautan Materi
                </a>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                {previewItem.fileData && (
                  <button
                    type="button"
                    onClick={() => handleDownloadMaterial(previewItem)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh Lampiran
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
