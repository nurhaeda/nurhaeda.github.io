import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardEdit,
  FileDown,
  FileSpreadsheet,
  MinusCircle,
  Plus,
  RotateCcw,
  Search,
  Target,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { MATH_CHAPTERS } from '../data/mathModules5Bab';
import { APP_IDENTITY, formatClassLabel } from '../data/sman2Data';
import {
  BabId,
  ClassKey,
  KkmCompetencyStatus,
  StudentKkmRecord,
  StudentRecord,
} from '../types/app';

export function getStudentKkmKey(student: StudentRecord): string {
  const cleanNis = student.nis.trim();
  if (cleanNis && cleanNis !== '-') {
    return cleanNis;
  }
  return `name:${student.name.trim().toUpperCase()}`;
}

function evaluateCompetency(
  record: StudentKkmRecord | undefined,
  classDefaultKkm: number
): {
  effectiveTarget: number;
  isCustomTarget: boolean;
  filledCount: number;
  passedCount: number;
  average: number | null;
  status: KkmCompetencyStatus;
} {
  const effectiveTarget =
    typeof record?.targetKkm === 'number' && !Number.isNaN(record.targetKkm)
      ? record.targetKkm
      : classDefaultKkm;
  const isCustomTarget =
    typeof record?.targetKkm === 'number' && !Number.isNaN(record.targetKkm);

  const scores = record?.scores || {};
  const filledValues: number[] = [];
  let passedCount = 0;

  for (const ch of MATH_CHAPTERS) {
    const val = scores[ch.id];
    if (typeof val === 'number' && !Number.isNaN(val)) {
      filledValues.push(val);
      if (val >= effectiveTarget) {
        passedCount++;
      }
    }
  }

  const filledCount = filledValues.length;
  if (filledCount === 0) {
    return {
      effectiveTarget,
      isCustomTarget,
      filledCount: 0,
      passedCount: 0,
      average: null,
      status: 'belum_dinilai',
    };
  }

  const average =
    filledValues.reduce((sum, v) => sum + v, 0) / filledValues.length;

  let status: KkmCompetencyStatus = 'remedial';
  if (average >= effectiveTarget && passedCount === filledCount) {
    status = 'tuntas';
  } else if (average >= effectiveTarget) {
    status = 'perlu_penguatan';
  }

  return {
    effectiveTarget,
    isCustomTarget,
    filledCount,
    passedCount,
    average,
    status,
  };
}

interface DataMuridViewProps {
  activeClass: ClassKey;
  students: StudentRecord[];
  classKkmTarget: number;
  kkmRecords: Record<string, StudentKkmRecord>;
  onUpdateClassKkmTarget: (target: number) => void;
  onUpdateStudentKkm: (studentKey: string, nextRecord: StudentKkmRecord) => void;
  onAddStudent: (student: StudentRecord) => void;
  onDeleteStudent: (index: number) => void;
  onBulkImport: (list: StudentRecord[]) => void;
  onRestoreDefaults: () => void;
  onToast: (msg: string) => void;
}

type StatusFilter = 'semua' | KkmCompetencyStatus;

export function DataMuridView({
  activeClass,
  students,
  classKkmTarget,
  kkmRecords,
  onUpdateClassKkmTarget,
  onUpdateStudentKkm,
  onAddStudent,
  onDeleteStudent,
  onBulkImport,
  onRestoreDefaults,
  onToast,
}: DataMuridViewProps) {
  const classLabel = formatClassLabel(activeClass);
  const [nis, setNis] = useState('');
  const [nisn, setNisn] = useState('');
  const [name, setName] = useState('');
  const [jk, setJk] = useState<'L' | 'P'>('L');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [confirmRestore, setConfirmRestore] = useState(false);

  // Student KKM detail modal
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [draftTarget, setDraftTarget] = useState<string>('');
  const [draftScores, setDraftScores] = useState<Partial<Record<BabId, string>>>({});
  const [draftNote, setDraftNote] = useState('');

  const maleCount = students.filter((s) => s.jk === 'L').length;
  const femaleCount = students.filter((s) => s.jk === 'P').length;

  const evaluatedRows = useMemo(() => {
    return students.map((student, index) => {
      const key = getStudentKkmKey(student);
      const record = kkmRecords[key];
      const evaluation = evaluateCompetency(record, classKkmTarget);
      return {
        student,
        index,
        key,
        record,
        evaluation,
      };
    });
  }, [students, kkmRecords, classKkmTarget]);

  const classStats = useMemo(() => {
    let tuntas = 0;
    let penguatan = 0;
    let remedial = 0;
    let belumDinilai = 0;
    let avgSum = 0;
    let assessed = 0;

    for (const row of evaluatedRows) {
      if (row.evaluation.status === 'tuntas') tuntas++;
      else if (row.evaluation.status === 'perlu_penguatan') penguatan++;
      else if (row.evaluation.status === 'remedial') remedial++;
      else belumDinilai++;

      if (row.evaluation.average !== null) {
        avgSum += row.evaluation.average;
        assessed++;
      }
    }

    return {
      total: evaluatedRows.length,
      tuntas,
      penguatan,
      remedial,
      belumDinilai,
      assessed,
      classAverage: assessed > 0 ? avgSum / assessed : null,
      tuntasPct: assessed > 0 ? Math.round((tuntas / assessed) * 100) : 0,
    };
  }, [evaluatedRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedRows.filter(({ student, evaluation }) => {
      if (statusFilter !== 'semua' && evaluation.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        student.name.toLowerCase().includes(q) ||
        student.nis.toLowerCase().includes(q) ||
        student.nisn.toLowerCase().includes(q)
      );
    });
  }, [evaluatedRows, searchQuery, statusFilter]);

  const handleInlineScoreChange = (
    studentKey: string,
    existingRecord: StudentKkmRecord | undefined,
    babId: BabId,
    rawVal: string
  ) => {
    const trimmed = rawVal.trim();
    let parsed: number | null = null;
    if (trimmed !== '') {
      const num = Number(trimmed);
      if (Number.isNaN(num)) return;
      parsed = Math.max(0, Math.min(100, Math.round(num)));
    }

    const nextScores: Partial<Record<BabId, number | null>> = {
      ...(existingRecord?.scores || {}),
      [babId]: parsed,
    };

    onUpdateStudentKkm(studentKey, {
      ...existingRecord,
      scores: nextScores,
      updatedAt: new Date().toISOString(),
    });
  };

  const openStudentModal = (student: StudentRecord) => {
    const key = getStudentKkmKey(student);
    const existing = kkmRecords[key];
    setEditingStudent(student);
    setDraftTarget(
      typeof existing?.targetKkm === 'number' ? String(existing.targetKkm) : ''
    );
    const nextDraftScores: Partial<Record<BabId, string>> = {};
    for (const ch of MATH_CHAPTERS) {
      const val = existing?.scores?.[ch.id];
      nextDraftScores[ch.id] =
        typeof val === 'number' && !Number.isNaN(val) ? String(val) : '';
    }
    setDraftScores(nextDraftScores);
    setDraftNote(existing?.note || '');
  };

  const handleSaveStudentModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const key = getStudentKkmKey(editingStudent);

    let customTarget: number | undefined;
    if (draftTarget.trim() !== '') {
      const parsedTarget = Number(draftTarget.trim());
      if (!Number.isNaN(parsedTarget)) {
        customTarget = Math.max(0, Math.min(100, Math.round(parsedTarget)));
      }
    }

    const nextScores: Partial<Record<BabId, number | null>> = {};
    for (const ch of MATH_CHAPTERS) {
      const raw = (draftScores[ch.id] || '').trim();
      if (raw === '') {
        nextScores[ch.id] = null;
      } else {
        const num = Number(raw);
        if (!Number.isNaN(num)) {
          nextScores[ch.id] = Math.max(0, Math.min(100, Math.round(num)));
        }
      }
    }

    onUpdateStudentKkm(key, {
      targetKkm: customTarget,
      scores: nextScores,
      note: draftNote.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditingStudent(null);
    onToast(`Target KKM & nilai kompetensi ${editingStudent.name} disimpan.`);
  };

  const handleExportKkmCsv = () => {
    const headers = [
      'No',
      'NIS',
      'NISN',
      'Nama Murid',
      'L/P',
      'Target KKM',
      'Bab 1 (Eksponen)',
      'Bab 2 (SPtLDV)',
      'Bab 3 (Kuadrat)',
      'Bab 4 (Trigonometri)',
      'Bab 5 (Statistika)',
      'Rata-rata',
      'Bab Tuntas',
      'Status Kompetensi',
      'Catatan',
    ];

    const lines = [
      `"${APP_IDENTITY.schoolPrintName} - PELACAKAN TARGET NILAI KKM & KOMPETENSI"`,
      `"Kelas: ${classLabel} | KKM Standar: ${classKkmTarget} | Guru: ${APP_IDENTITY.teacherName} | TA ${APP_IDENTITY.academicYear}"`,
      '',
      headers.join(','),
      ...evaluatedRows.map(({ student, index, record, evaluation }) => {
        const statusText =
          evaluation.status === 'tuntas'
            ? 'Tuntas'
            : evaluation.status === 'perlu_penguatan'
            ? 'Perlu Penguatan'
            : evaluation.status === 'remedial'
            ? 'Remedial'
            : 'Belum Dinilai';

        const babValues = MATH_CHAPTERS.map((ch) => {
          const val = record?.scores?.[ch.id];
          return typeof val === 'number' ? val : '-';
        });

        return [
          index + 1,
          `"${student.nis}"`,
          `"${student.nisn}"`,
          `"${student.name}"`,
          student.jk,
          evaluation.effectiveTarget,
          ...babValues,
          evaluation.average !== null ? evaluation.average.toFixed(1) : '-',
          `${evaluation.passedCount}/${evaluation.filledCount}`,
          `"${statusText}"`,
          `"${(record?.note || '').replace(/"/g, '""')}"`,
        ].join(',');
      }),
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_KKM_Kompetensi_${classLabel.replace('.', '')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast(`Rekap KKM & Kompetensi ${classLabel} berhasil diunduh.`);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast('Nama murid wajib diisi.');
      return;
    }
    onAddStudent({
      nis: nis.trim() || '-',
      nisn: nisn.trim() || '-',
      name: name.trim().toUpperCase(),
      jk,
    });
    setNis('');
    setNisn('');
    setName('');
    setJk('L');
    setShowAddForm(false);
  };

  const handleBulkSubmit = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: StudentRecord[] = [];
    for (const line of lines) {
      const parts = line.split(/[;\t,]/).map((p) => p.trim());
      if (parts.length >= 3) {
        const [rawNis, rawNisn, rawName, rawJk] = parts;
        parsed.push({
          nis: rawNis || '-',
          nisn: rawNisn || '-',
          name: (rawName || 'TANPA NAMA').toUpperCase(),
          jk: rawJk?.toUpperCase() === 'P' ? 'P' : 'L',
        });
      } else if (parts.length >= 1) {
        parsed.push({
          nis: '-',
          nisn: '-',
          name: parts[0].toUpperCase(),
          jk: parts[1]?.toUpperCase() === 'P' ? 'P' : 'L',
        });
      }
    }

    if (parsed.length === 0) {
      onToast('Format data impor tidak dikenali.');
      return;
    }

    onBulkImport(parsed);
    setBulkText('');
    setShowBulkModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header & Class KKM Control */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>Data Murid &amp; Target KKM — Kelas {classLabel}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>{students.length} Murid</span>
            <span aria-hidden="true">·</span>
            <span>Laki-laki {maleCount}</span>
            <span aria-hidden="true">·</span>
            <span>Perempuan {femaleCount}</span>
            <span aria-hidden="true">·</span>
            <span>Matematika Kelas X (Bab 1–5)</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5">
            <Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <label
              htmlFor="class-kkm-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
            >
              KKM Kelas:
            </label>
            <input
              id="class-kkm-input"
              type="number"
              min={0}
              max={100}
              value={classKkmTarget}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n)) {
                  onUpdateClassKkmTarget(Math.max(0, Math.min(100, Math.round(n))));
                }
              }}
              className="w-14 min-h-[32px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 text-center font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <button
            type="button"
            onClick={handleExportKkmCsv}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            Ekspor Rekap KKM
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            {showAddForm ? 'Tutup Form' : 'Tambah Murid'}
          </button>

          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Impor Massal
          </button>

          {!confirmRestore ? (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Pulihkan
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onRestoreDefaults();
                  setConfirmRestore(false);
                }}
                className="min-h-[42px] rounded-xl bg-rose-600 text-white px-3 text-xs font-semibold cursor-pointer"
              >
                Ya, Pulihkan
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestore(false)}
                className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 px-3 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4-Card KKM Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ketuntasan Kelas ({classLabel})
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
              {classStats.tuntas}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              / {classStats.assessed} dinilai ({classStats.tuntasPct}%)
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Perlu Penguatan (Ada Bab &lt; KKM)
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 tabular-nums">
              {classStats.penguatan}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">murid</span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Remedial (Rata-rata &lt; {classKkmTarget})
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 tabular-nums">
              {classStats.remedial}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">murid</span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Rata-Rata Kelas &amp; Belum Dinilai
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {classStats.classAverage !== null
                ? classStats.classAverage.toFixed(1)
                : '-'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              · {classStats.belumDinilai} belum diisi
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Add Student Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5"
        >
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
            Tambah Murid Baru ke {classLabel}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="NIS (mis. 26.10299)"
              className="sm:col-span-2 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={nisn}
              onChange={(e) => setNisn(e.target.value)}
              placeholder="NISN"
              className="sm:col-span-3 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Lengkap Murid *"
              className="sm:col-span-4 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <select
              value={jk}
              onChange={(e) => setJk(e.target.value as 'L' | 'P')}
              className="sm:col-span-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 text-xs sm:text-sm text-slate-900 dark:text-white"
            >
              <option value="L">L</option>
              <option value="P">P</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* Search & Competency Status Filter */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIS, atau NISN murid..."
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'tuntas', label: 'Tuntas' },
                { id: 'perlu_penguatan', label: 'Penguatan' },
                { id: 'remedial', label: 'Remedial' },
                { id: 'belum_dinilai', label: 'Belum Dinilai' },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* High-Density KKM & Competency Roster Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-bold text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-3 text-center w-10">No</th>
                <th className="py-3 px-3 min-w-[180px]">Murid</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Target KKM</th>
                {MATH_CHAPTERS.map((ch) => (
                  <th
                    key={ch.id}
                    title={ch.label}
                    className="py-3 px-1.5 text-center whitespace-nowrap hidden md:table-cell"
                  >
                    Bab {Number(ch.number)}
                  </th>
                ))}
                <th className="py-3 px-2 text-center whitespace-nowrap">Rata-rata</th>
                <th className="py-3 px-3 whitespace-nowrap">Ketercapaian</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 px-4 text-center text-xs text-slate-500">
                    Tidak ada murid yang cocok dengan pencarian atau filter status kompetensi.
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ student, index, key, record, evaluation }) => {
                  const statusMeta =
                    evaluation.status === 'tuntas'
                      ? {
                          label: 'Tuntas',
                          icon: CheckCircle2,
                          cls: 'text-emerald-700 dark:text-emerald-400',
                        }
                      : evaluation.status === 'perlu_penguatan'
                      ? {
                          label: 'Perlu Penguatan',
                          icon: AlertTriangle,
                          cls: 'text-amber-700 dark:text-amber-400',
                        }
                      : evaluation.status === 'remedial'
                      ? {
                          label: 'Remedial',
                          icon: AlertTriangle,
                          cls: 'text-rose-700 dark:text-rose-400',
                        }
                      : {
                          label: 'Belum Dinilai',
                          icon: MinusCircle,
                          cls: 'text-slate-500 dark:text-slate-400',
                        };

                  const StatusIcon = statusMeta.icon;

                  return (
                    <tr
                      key={`${key}-${index}`}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug">
                          {student.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {student.nis} · {student.jk}
                          {record?.note ? ` · ${record.note}` : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-xs tabular-nums">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {evaluation.effectiveTarget}
                        </span>
                        {evaluation.isCustomTarget && (
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                            Khusus
                          </div>
                        )}
                      </td>

                      {MATH_CHAPTERS.map((ch) => {
                        const score = record?.scores?.[ch.id];
                        const hasScore =
                          typeof score === 'number' && !Number.isNaN(score);
                        const belowKkm =
                          hasScore && score < evaluation.effectiveTarget;

                        return (
                          <td
                            key={ch.id}
                            className="py-2 px-1 text-center hidden md:table-cell"
                          >
                            <input
                              type="number"
                              min={0}
                              max={100}
                              placeholder="-"
                              aria-label={`Nilai ${ch.label} untuk ${student.name}`}
                              value={hasScore ? String(score) : ''}
                              onChange={(e) =>
                                handleInlineScoreChange(
                                  key,
                                  record,
                                  ch.id,
                                  e.target.value
                                )
                              }
                              className={`w-12 h-8 rounded-lg border text-center font-mono text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                                !hasScore
                                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  : belowKkm
                                  ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                                  : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                              }`}
                            />
                          </td>
                        );
                      })}

                      <td className="py-2.5 px-2 text-center font-mono font-bold tabular-nums">
                        <span
                          className={
                            evaluation.average === null
                              ? 'text-slate-400'
                              : evaluation.average >= evaluation.effectiveTarget
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {evaluation.average !== null
                            ? evaluation.average.toFixed(1)
                            : '-'}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.cls}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{statusMeta.label}</span>
                        </div>
                        {evaluation.filledCount > 0 && (
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {evaluation.passedCount}/{evaluation.filledCount} bab ≥{' '}
                            {evaluation.effectiveTarget}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openStudentModal(student)}
                            className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
                            title={`Kelola Target KKM & Kompetensi ${student.name}`}
                          >
                            <ClipboardEdit className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span className="hidden sm:inline">Detail KKM</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(index)}
                            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title={`Hapus ${student.name}`}
                            aria-label={`Hapus ${student.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student KKM & Competency Detail Modal */}
      {editingStudent && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setEditingStudent(null)}
        >
          <div
            className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Target KKM &amp; Kompetensi Murid
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                  {editingStudent.name} · NIS {editingStudent.nis} · Kelas {classLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentModal} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target KKM Individu (Opsional — kosongkan untuk ikut KKM Kelas: {classKkmTarget})
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={draftTarget}
                  onChange={(e) => setDraftTarget(e.target.value)}
                  placeholder={`Default KKM kelas: ${classKkmTarget}`}
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-mono text-slate-900 dark:text-white tabular-nums"
                />
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nilai Ketercapaian Kompetensi per Bab (0–100)
                </div>
                {MATH_CHAPTERS.map((ch) => {
                  const valStr = draftScores[ch.id] || '';
                  const numVal = valStr.trim() === '' ? null : Number(valStr);
                  const activeTarget =
                    draftTarget.trim() !== '' && !Number.isNaN(Number(draftTarget))
                      ? Number(draftTarget)
                      : classKkmTarget;
                  const isPass = numVal !== null && numVal >= activeTarget;

                  return (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {ch.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {numVal === null
                            ? 'Belum ada nilai'
                            : isPass
                            ? `Tuntas (≥ ${activeTarget})`
                            : `Di bawah KKM (< ${activeTarget})`}
                        </div>
                      </div>

                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={valStr}
                        onChange={(e) =>
                          setDraftScores((prev) => ({
                            ...prev,
                            [ch.id]: e.target.value,
                          }))
                        }
                        placeholder="0–100"
                        className={`w-24 min-h-[40px] rounded-xl border px-3 text-center font-mono text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                          numVal === null
                            ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white'
                            : isPass
                            ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                            : 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Catatan Kompetensi / Rencana Tindak Lanjut
                </label>
                <textarea
                  rows={2}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Misal: Perlu pendampingan soal cerita SPtLDV atau siap pengayaan..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 text-xs font-semibold cursor-pointer"
                >
                  Simpan Kompetensi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowBulkModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Impor Massal Data Murid ({classLabel})
              </h3>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tempel daftar murid satu baris per siswa dengan format{' '}
              <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                NIS;NISN;Nama Lengkap;L/P
              </code>
            </p>
            <textarea
              rows={7}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'26.10301;0119000111;ANDI MUHAMMAD;L\n26.10302;0119000112;SITI RAHMAWATI;P'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-xs font-mono text-slate-900 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleBulkSubmit}
                className="min-h-[40px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 text-xs font-semibold cursor-pointer"
              >
                Impor Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
