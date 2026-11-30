import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Printer,
  RotateCcw,
  Search,
} from 'lucide-react';
import { MATH_CHAPTERS } from '../data/mathModules5Bab';
import { APP_IDENTITY, formatClassLabel } from '../data/sman2Data';
import {
  AttendanceStatus,
  ClassAttendanceMap,
  ClassKey,
  StudentRecord,
} from '../types/app';
import {
  checkDayStatus,
  formatIndoDate,
  formatIndoDateShort,
  shiftDateByDays,
} from '../utils/kaldikUtils';
import { exportDailyAttendancePdf } from '../utils/pdfExport';
import { PrintKopHeader, PrintSignatureBlock } from './PrintKopHeader';

interface AbsensiHarianViewProps {
  activeClass: ClassKey;
  students: StudentRecord[];
  attendance: ClassAttendanceMap;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  topic: string;
  onChangeTopic: (topic: string) => void;
  onSetStatus: (studentIdx: number, status: AttendanceStatus) => void;
  onSetNote: (studentIdx: number, note: string) => void;
  onMarkAllPresent: () => void;
  onResetDay: () => void;
  onToast: (msg: string) => void;
}

const STATUS_BUTTONS: {
  key: Exclude<AttendanceStatus, ''>;
  label: string;
  full: string;
  activeCls: string;
}[] = [
  {
    key: 'H',
    label: 'H',
    full: 'Hadir',
    activeCls: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    key: 'S',
    label: 'S',
    full: 'Sakit',
    activeCls: 'bg-sky-600 text-white border-sky-600',
  },
  {
    key: 'I',
    label: 'I',
    full: 'Izin',
    activeCls: 'bg-amber-500 text-white border-amber-500',
  },
  {
    key: 'A',
    label: 'A',
    full: 'Alpa',
    activeCls: 'bg-rose-600 text-white border-rose-600',
  },
];

export function AbsensiHarianView({
  activeClass,
  students,
  attendance,
  selectedDate,
  onChangeDate,
  topic,
  onChangeTopic,
  onSetStatus,
  onSetNote,
  onMarkAllPresent,
  onResetDay,
  onToast,
}: AbsensiHarianViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const classLabel = formatClassLabel(activeClass);
  const kaldikStatus = useMemo(() => checkDayStatus(selectedDate), [selectedDate]);
  const dayRecords = attendance[activeClass]?.[selectedDate] || {};

  const stats = useMemo(() => {
    let h = 0;
    let s = 0;
    let i = 0;
    let a = 0;
    students.forEach((_, idx) => {
      const st = dayRecords[idx]?.status;
      if (st === 'H') h++;
      else if (st === 'S') s++;
      else if (st === 'I') i++;
      else if (st === 'A') a++;
    });
    return { total: students.length, h, s, i, a };
  }, [students, dayRecords]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .map((student, index) => ({ student, index }))
      .filter(
        ({ student }) =>
          !q ||
          student.name.toLowerCase().includes(q) ||
          student.nis.toLowerCase().includes(q) ||
          student.nisn.toLowerCase().includes(q)
      );
  }, [students, searchQuery]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    exportDailyAttendancePdf({
      classKey: activeClass,
      dateStr: selectedDate,
      topic,
      students,
      attendance,
    });
    onToast(`PDF Daftar Hadir ${classLabel} berhasil diunduh.`);
  };

  return (
    <div className="space-y-4">
      <PrintKopHeader
        subtitle="DAFTAR HADIR HARIAN SISWA"
        metaLine={`Kelas: ${classLabel} | Tanggal: ${formatIndoDate(selectedDate)} | Materi: ${topic || '-'} | TA ${APP_IDENTITY.academicYear}`}
      />

      {/* Top Controls Card */}
      <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          {/* Date Selector */}
          <div className="lg:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
              Tanggal Pertemuan (Kaldik TA 2026/2027)
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChangeDate(shiftDateByDays(selectedDate, -1))}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                aria-label="Hari sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                min="2026-07-01"
                max="2027-07-31"
                value={selectedDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="button"
                onClick={() => onChangeDate(shiftDateByDays(selectedDate, 1))}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                aria-label="Hari berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Topic Input + Quick Bab Selector */}
          <div className="lg:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
                Materi / Topik Matematika
              </label>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) onChangeTopic(e.target.value);
                }}
                className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-transparent border-none focus:outline-none cursor-pointer"
              >
                <option value="">+ Pilih Bab Kurikulum</option>
                {MATH_CHAPTERS.map((ch) => (
                  <option key={ch.id} value={ch.label}>
                    {ch.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={topic}
              onChange={(e) => onChangeTopic(e.target.value)}
              placeholder="Contoh: Bab 1: Eksponen dan Logaritma (Jam ke 1-2)"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Bulk & Export Actions */}
          <div className="lg:col-span-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onMarkAllPresent}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3 text-xs font-semibold cursor-pointer transition"
            >
              <CheckCheck className="w-4 h-4" />
              Semua Hadir
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
                title="Reset absensi hari ini"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetDay();
                    setConfirmReset(false);
                  }}
                  className="min-h-[44px] rounded-xl bg-rose-600 text-white px-2.5 text-xs font-semibold cursor-pointer"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 px-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Kaldik Status Banner */}
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
            !kaldikStatus.isEffective
              ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300'
              : kaldikStatus.isSpecialActivity
              ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
              : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>
              <strong>{formatIndoDate(selectedDate)}:</strong> {kaldikStatus.reason}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Ekspor PDF
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak
            </button>
          </div>
        </div>
      </div>

      {/* 5 Summary Stat Cards */}
      <div className="no-print grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-[11px] font-medium text-slate-500">Total Murid ({classLabel})</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
            {stats.total}
          </div>
        </div>
        <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3">
          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Hadir (H)</div>
          <div className="text-xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums mt-0.5">
            {stats.h}
          </div>
        </div>
        <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 p-3">
          <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">Sakit (S)</div>
          <div className="text-xl font-bold text-sky-800 dark:text-sky-300 tabular-nums mt-0.5">
            {stats.s}
          </div>
        </div>
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-3">
          <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Izin (I)</div>
          <div className="text-xl font-bold text-amber-800 dark:text-amber-300 tabular-nums mt-0.5">
            {stats.i}
          </div>
        </div>
        <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-3 col-span-2 sm:col-span-1">
          <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">Alpa (A)</div>
          <div className="text-xl font-bold text-rose-800 dark:text-rose-300 tabular-nums mt-0.5">
            {stats.a}
          </div>
        </div>
      </div>

      {/* Search & Table */}
      <div className="print-container rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="no-print p-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIS, atau NISN murid..."
              className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Menampilkan {filteredStudents.length} dari {students.length} siswa
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="print-table w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-3 text-center w-10">No</th>
                <th className="py-3 px-3 w-24 hidden sm:table-cell">NIS</th>
                <th className="py-3 px-3">Nama Lengkap Murid</th>
                <th className="py-3 px-2 text-center w-12">L/P</th>
                <th className="py-3 px-3 text-center">Kehadiran (H / S / I / A)</th>
                <th className="py-3 px-3 min-w-[160px]">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredStudents.map(({ student, index }) => {
                const rec = dayRecords[index] || { status: '', note: '' };
                return (
                  <tr
                    key={`${student.nis}-${index}`}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-2.5 px-3 text-center text-xs font-mono text-slate-500 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-mono text-slate-500 hidden sm:table-cell tabular-nums">
                      {student.nis}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                        {student.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 sm:hidden">
                        NIS: {student.nis}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {student.jk}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="no-print flex items-center justify-center gap-1.5">
                        {STATUS_BUTTONS.map((btn) => {
                          const isActive = rec.status === btn.key;
                          return (
                            <button
                              key={btn.key}
                              type="button"
                              title={btn.full}
                              onClick={() =>
                                onSetStatus(index, isActive ? '' : btn.key)
                              }
                              className={`min-w-[36px] min-h-[36px] rounded-lg border text-xs font-bold transition cursor-pointer ${
                                isActive
                                  ? btn.activeCls
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              {btn.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="print-only text-center font-bold">
                        {rec.status === 'H'
                          ? 'Hadir'
                          : rec.status === 'S'
                          ? 'Sakit'
                          : rec.status === 'I'
                          ? 'Izin'
                          : rec.status === 'A'
                          ? 'Alpa'
                          : '-'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={rec.note || ''}
                        onChange={(e) => onSetNote(index, e.target.value)}
                        placeholder="Catatan..."
                        className="no-print w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <span className="print-only text-xs">{rec.note || '-'}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PrintSignatureBlock dateText={formatIndoDateShort(selectedDate)} />
    </div>
  );
}
