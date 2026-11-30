import {
  BULAN_ID,
  HARI_ID,
  KALDIK_ACTIVITIES,
  KALDIK_HOLIDAYS,
} from '../data/sman2Data';

export interface DayKaldikStatus {
  isEffective: boolean;
  reason: string;
  isWeekend?: boolean;
  isHoliday?: boolean;
  isSpecialActivity?: boolean;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIndoDate(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  const hari = HARI_ID[dt.getDay()];
  const tgl = dt.getDate();
  const bln = BULAN_ID[dt.getMonth()];
  const thn = dt.getFullYear();
  return `${hari}, ${tgl} ${bln} ${thn}`;
}

export function formatIndoDateShort(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  return `${dt.getDate()} ${BULAN_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function checkDayStatus(dateStr: string): DayKaldikStatus {
  const dt = parseLocalDate(dateStr);
  const dayOfWeek = dt.getDay();

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return {
      isEffective: false,
      reason: `Libur Akhir Pekan (${HARI_ID[dayOfWeek]}) — Sekolah 5 Hari Kerja`,
      isWeekend: true,
    };
  }

  if (KALDIK_HOLIDAYS[dateStr]) {
    return {
      isEffective: false,
      reason: KALDIK_HOLIDAYS[dateStr].label,
      isHoliday: true,
    };
  }

  if (KALDIK_ACTIVITIES[dateStr]) {
    return {
      isEffective: true,
      reason: KALDIK_ACTIVITIES[dateStr],
      isSpecialActivity: true,
    };
  }

  return {
    isEffective: true,
    reason: 'Hari Belajar Efektif (KBM Normal)',
  };
}

export interface MonthWeekdayInfo {
  day: number;
  dateStr: string;
  dayNameShort: string;
  status: DayKaldikStatus;
}

export function getMonthWeekdays(yearMonth: string): MonthWeekdayInfo[] {
  const [y, m] = yearMonth.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const result: MonthWeekdayInfo[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(y, m - 1, d);
    const dow = dt.getDay();
    if (dow === 0 || dow === 6) continue;
    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    result.push({
      day: d,
      dateStr,
      dayNameShort: HARI_ID[dow].slice(0, 3),
      status: checkDayStatus(dateStr),
    });
  }

  return result;
}

export function shiftDateByDays(dateStr: string, offsetDays: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + offsetDays);
  return formatDateStr(dt);
}

export const ACADEMIC_MONTH_OPTIONS = [
  { value: '2026-07', label: 'Juli 2026 (Sem. Gasal)' },
  { value: '2026-08', label: 'Agustus 2026 (Sem. Gasal)' },
  { value: '2026-09', label: 'September 2026 (Sem. Gasal)' },
  { value: '2026-10', label: 'Oktober 2026 (Sem. Gasal)' },
  { value: '2026-11', label: 'November 2026 (Sem. Gasal)' },
  { value: '2026-12', label: 'Desember 2026 (Sem. Gasal)' },
  { value: '2027-01', label: 'Januari 2027 (Sem. Genap)' },
  { value: '2027-02', label: 'Februari 2027 (Sem. Genap)' },
  { value: '2027-03', label: 'Maret 2027 (Sem. Genap)' },
  { value: '2027-04', label: 'April 2027 (Sem. Genap)' },
  { value: '2027-05', label: 'Mei 2027 (Sem. Genap)' },
  { value: '2027-06', label: 'Juni 2027 (Sem. Genap)' },
];
