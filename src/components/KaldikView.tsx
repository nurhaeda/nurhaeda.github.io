import { CalendarDays, CheckCircle2, Flag } from 'lucide-react';
import { KALDIK_EVENTS, KALDIK_MONTHLY_SUMMARY } from '../data/sman2Data';

export function KaldikView() {
  const totalEfektif = KALDIK_MONTHLY_SUMMARY.reduce((acc, m) => acc + m.efektif, 0);
  const totalKhusus = KALDIK_MONTHLY_SUMMARY.reduce((acc, m) => acc + m.khusus, 0);
  const totalHariSekolah = KALDIK_MONTHLY_SUMMARY.reduce((acc, m) => acc + m.total, 0);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CalendarDays className="w-3.5 h-3.5" />
              SK Dinas Pendidikan Prov. SulSel No. 188.4/5465/DISDIK
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
              Kalender Pendidikan Tahun Ajaran 2026/2027
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Pola 5 Hari Sekolah (Senin–Jumat) · UPT SMAN 2 Pangkep
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 text-center">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400">Hari Efektif</div>
              <div className="text-base font-bold text-emerald-900 dark:text-emerald-200 tabular-nums">
                {totalEfektif} Hari
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3.5 py-2 text-center">
              <div className="text-[11px] text-amber-700 dark:text-amber-400">Kegiatan Khusus</div>
              <div className="text-base font-bold text-amber-900 dark:text-amber-200 tabular-nums">
                {totalKhusus} Hari
              </div>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-center">
              <div className="text-[11px] text-slate-600 dark:text-slate-400">Total Masuk</div>
              <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                {totalHariSekolah} Hari
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Summary Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Rekapitulasi Hari Belajar Efektif per Bulan
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Bulan</th>
                <th className="py-3 px-3 text-center">KBM Efektif</th>
                <th className="py-3 px-3 text-center">Kegiatan Khusus</th>
                <th className="py-3 px-3 text-center">Total</th>
                <th className="py-3 px-4">Keterangan Agenda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {KALDIK_MONTHLY_SUMMARY.map((row) => (
                <tr key={row.bulan} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-4">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        row.sem === 'Gasal'
                          ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {row.sem}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                    {row.bulan}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {row.efektif}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                    {row.khusus}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                    {row.total}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                    {row.ket}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key Holidays & Agendas Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Daftar Hari Libur Resmi &amp; Agenda Penting TA 2026/2027
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {KALDIK_EVENTS.map((ev, idx) => (
            <div
              key={idx}
              className={`rounded-xl border p-4 flex items-start gap-3 ${
                ev.type === 'libur'
                  ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              {ev.type === 'libur' ? (
                <Flag className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div
                  className={`text-xs font-mono font-bold ${
                    ev.type === 'libur'
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {ev.date}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                  {ev.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
