import { useMemo } from 'react';
import { FileDown, FileSpreadsheet, Printer } from 'lucide-react';
import { APP_IDENTITY, BULAN_ID, formatClassLabel } from '../data/sman2Data';
import { ClassAttendanceMap, ClassKey, StudentRecord } from '../types/app';
import { ACADEMIC_MONTH_OPTIONS, getMonthWeekdays } from '../utils/kaldikUtils';
import { exportMonthlyAttendancePdf } from '../utils/pdfExport';
import { PrintKopHeader, PrintSignatureBlock } from './PrintKopHeader';

interface RekapBulananTabProps {
  activeClass: ClassKey;
  selectedMonth: string;
  onChangeMonth: (month: string) => void;
  students: StudentRecord[];
  attendance: ClassAttendanceMap;
  onToast: (msg: string) => void;
}

export function RekapBulananTab({
  activeClass,
  selectedMonth,
  onChangeMonth,
  students,
  attendance,
  onToast,
}: RekapBulananTabProps) {
  const classLabel = formatClassLabel(activeClass);
  const [yearNum, monthNum] = selectedMonth.split('-').map(Number);
  const monthName = `${BULAN_ID[(monthNum || 1) - 1]} ${yearNum}`;

  const weekdays = useMemo(() => getMonthWeekdays(selectedMonth), [selectedMonth]);
  const effectiveDaysCount = useMemo(
    () => weekdays.filter((d) => d.status.isEffective).length,
    [weekdays]
  );

  const classRecords = attendance[activeClass] || {};

  const rows = useMemo(() => {
    return students.map((student, idx) => {
      let h = 0;
      let s = 0;
      let i = 0;
      let a = 0;
      const statuses = weekdays.map((wd) => {
        if (!wd.status.isEffective) return '×';
        const val = classRecords[wd.dateStr]?.[idx]?.status || '';
        if (val === 'H') h++;
        else if (val === 'S') s++;
        else if (val === 'I') i++;
        else if (val === 'A') a++;
        return val || '-';
      });
      const recorded = h + s + i + a;
      const pct = recorded > 0 ? Math.round((h / recorded) * 100) : 0;
      return { student, idx, statuses, h, s, i, a, pct };
    });
  }, [students, weekdays, classRecords]);

  const handleExportCsv = () => {
    const header = [
      'No',
      'NIS',
      'Nama Murid',
      'L/P',
      ...weekdays.map((wd) => String(wd.day)),
      'H',
      'S',
      'I',
      'A',
      '% Hadir',
    ];
    const lines = [
      `"${APP_IDENTITY.schoolPrintName} - REKAPITULASI KEHADIRAN BULANAN"`,
      `"Kelas: ${classLabel} | Bulan: ${monthName} | TA ${APP_IDENTITY.academicYear}"`,
      '',
      header.join(','),
      ...rows.map((r) =>
        [
          r.idx + 1,
          `"${r.student.nis}"`,
          `"${r.student.name}"`,
          r.student.jk,
          ...r.statuses,
          r.h,
          r.s,
          r.i,
          r.a,
          `${r.pct}%`,
        ].join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Absensi_${classLabel.replace('.', '')}_${selectedMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast(`File Excel/CSV Rekap ${monthName} berhasil diunduh.`);
  };

  const handleExportPdf = () => {
    exportMonthlyAttendancePdf({
      classKey: activeClass,
      yearMonth: selectedMonth,
      students,
      attendance,
    });
    onToast(`PDF Rekap Bulanan ${classLabel} (${monthName}) berhasil diunduh.`);
  };

  const lastDayOfMonth = new Date(yearNum, monthNum, 0).getDate();

  return (
    <div className="space-y-4">
      <PrintKopHeader
        subtitle="REKAPITULASI KEHADIRAN BULANAN SISWA"
        metaLine={`Kelas: ${classLabel} | Bulan: ${monthName} | Hari Efektif Kaldik: ${effectiveDaysCount} Hari | TA ${APP_IDENTITY.academicYear}`}
      />

      {/* Controls */}
      <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Pilih Bulan Akademik
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => onChangeMonth(e.target.value)}
              className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {ACADEMIC_MONTH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2">
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
              Hari Efektif Kaldik
            </div>
            <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200 tabular-nums">
              {effectiveDaysCount} Hari (Senin–Jumat)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Unduh Excel / CSV
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 text-xs font-semibold cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Ekspor PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak Rekap
          </button>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="print-container rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="print-table w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2.5 px-2 text-center border-r border-slate-200 dark:border-slate-700">
                  No
                </th>
                <th className="py-2.5 px-3 text-left min-w-[180px] border-r border-slate-200 dark:border-slate-700">
                  Nama Murid ({classLabel})
                </th>
                <th className="py-2.5 px-2 text-center border-r border-slate-200 dark:border-slate-700">
                  L/P
                </th>
                {weekdays.map((wd) => (
                  <th
                    key={wd.dateStr}
                    title={wd.status.reason}
                    className={`py-2 px-1 text-center min-w-[26px] border-r border-slate-200 dark:border-slate-700 tabular-nums ${
                      !wd.status.isEffective
                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                        : wd.status.isSpecialActivity
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : ''
                    }`}
                  >
                    <div>{wd.day}</div>
                    <div className="text-[9px] font-normal opacity-75">{wd.dayNameShort}</div>
                  </th>
                ))}
                <th className="py-2 px-2 text-center bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                  H
                </th>
                <th className="py-2 px-2 text-center bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300">
                  S
                </th>
                <th className="py-2 px-2 text-center bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
                  I
                </th>
                <th className="py-2 px-2 text-center bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300">
                  A
                </th>
                <th className="py-2 px-2 text-center">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr
                  key={`${r.student.nis}-${r.idx}`}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                >
                  <td className="py-2 px-2 text-center font-mono text-slate-500 border-r border-slate-100 dark:border-slate-800 tabular-nums">
                    {r.idx + 1}
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900 dark:text-white border-r border-slate-100 dark:border-slate-800">
                    {r.student.name}
                  </td>
                  <td className="py-2 px-2 text-center text-slate-500 border-r border-slate-100 dark:border-slate-800">
                    {r.student.jk}
                  </td>
                  {r.statuses.map((val, dIdx) => {
                    const wd = weekdays[dIdx];
                    const cls =
                      val === '×'
                        ? 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-500'
                        : val === 'H'
                        ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                        : val === 'S'
                        ? 'text-sky-700 dark:text-sky-400 font-bold'
                        : val === 'I'
                        ? 'text-amber-600 dark:text-amber-400 font-bold'
                        : val === 'A'
                        ? 'text-rose-600 dark:text-rose-400 font-bold'
                        : 'text-slate-300 dark:text-slate-600';
                    return (
                      <td
                        key={wd.dateStr}
                        className={`py-2 px-1 text-center font-mono border-r border-slate-100 dark:border-slate-800 ${cls}`}
                      >
                        {val}
                      </td>
                    );
                  })}
                  <td className="py-2 px-2 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {r.h}
                  </td>
                  <td className="py-2 px-2 text-center font-mono font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                    {r.s}
                  </td>
                  <td className="py-2 px-2 text-center font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {r.i}
                  </td>
                  <td className="py-2 px-2 text-center font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                    {r.a}
                  </td>
                  <td className="py-2 px-2 text-center font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    {r.pct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PrintSignatureBlock dateText={`${lastDayOfMonth} ${monthName}`} />
    </div>
  );
}
