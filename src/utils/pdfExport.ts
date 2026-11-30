import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { APP_IDENTITY, BULAN_ID, formatClassLabel } from '../data/sman2Data';
import { ClassAttendanceMap, ClassKey, StudentRecord } from '../types/app';
import { formatIndoDate, formatIndoDateShort, getMonthWeekdays } from './kaldikUtils';

function addKopHeader(doc: jsPDF, pageWidth: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PEMERINTAH PROVINSI SULAWESI SELATAN', pageWidth / 2, 13, { align: 'center' });
  doc.text('DINAS PENDIDIKAN', pageWidth / 2, 17.5, { align: 'center' });
  doc.setFontSize(13.5);
  doc.text(APP_IDENTITY.schoolPrintName, pageWidth / 2, 23, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(APP_IDENTITY.address, pageWidth / 2, 27.5, { align: 'center' });

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.7);
  doc.line(14, 30, pageWidth - 14, 30);
  doc.setLineWidth(0.25);
  doc.line(14, 31.2, pageWidth - 14, 31.2);
  return 37;
}

function addSignatures(doc: jsPDF, startY: number, pageWidth: number, dateText: string) {
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = startY;
  if (y + 38 > pageHeight - 10) {
    doc.addPage();
    y = 20;
  }

  const leftX = 24;
  const rightX = pageWidth - 88;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Mengetahui,', leftX, y);
  doc.text(`Kepala ${APP_IDENTITY.schoolPrintName}`, leftX, y + 5);

  doc.text(`${APP_IDENTITY.city}, ${dateText}`, rightX, y);
  doc.text('Guru Mata Pelajaran Matematika', rightX, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.text(APP_IDENTITY.principalName, leftX, y + 25);
  doc.text(APP_IDENTITY.teacherName, rightX, y + 25);

  doc.setLineWidth(0.25);
  doc.line(leftX, y + 26, leftX + 54, y + 26);
  doc.line(rightX, y + 26, rightX + 54, y + 26);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('NIP. 19700514 199512 2 003', leftX, y + 30.5);
  doc.text('NIP. 19840712 200902 2 008', rightX, y + 30.5);
}

export function exportDailyAttendancePdf(params: {
  classKey: ClassKey;
  dateStr: string;
  topic: string;
  students: StudentRecord[];
  attendance: ClassAttendanceMap;
}) {
  const { classKey, dateStr, topic, students, attendance } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const classLabel = formatClassLabel(classKey);
  const dayRecords = attendance[classKey]?.[dateStr] || {};

  let y = addKopHeader(doc, pageWidth);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DAFTAR HADIR HARIAN SISWA', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Kelas: ${classLabel}  |  Tanggal: ${formatIndoDate(dateStr)}  |  Tahun Ajaran ${APP_IDENTITY.academicYear}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 4.5;
  doc.text(`Materi / Topik: ${topic || '-'}`, pageWidth / 2, y, { align: 'center' });
  y += 5;

  let cH = 0;
  let cS = 0;
  let cI = 0;
  let cA = 0;

  const rows = students.map((st, idx) => {
    const rec = dayRecords[idx] || { status: '', note: '' };
    if (rec.status === 'H') cH++;
    if (rec.status === 'S') cS++;
    if (rec.status === 'I') cI++;
    if (rec.status === 'A') cA++;

    const statusLabel =
      rec.status === 'H'
        ? 'Hadir (H)'
        : rec.status === 'S'
        ? 'Sakit (S)'
        : rec.status === 'I'
        ? 'Izin (I)'
        : rec.status === 'A'
        ? 'Alpa (A)'
        : 'Belum Diisi';

    return [String(idx + 1), st.nis, st.name, st.jk, statusLabel, rec.note || '-'];
  });

  autoTable(doc, {
    startY: y,
    head: [['No', 'NIS', 'Nama Lengkap Murid', 'L/P', 'Status Kehadiran', 'Keterangan']],
    body: rows,
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2, textColor: [15, 23, 42] },
    headStyles: { fillColor: [6, 95, 70], textColor: 255, fontStyle: 'bold', halign: 'center' },
    columnStyles: {
      0: { halign: 'center', cellWidth: 9 },
      1: { halign: 'center', cellWidth: 20 },
      3: { halign: 'center', cellWidth: 10 },
      4: { halign: 'center', cellWidth: 28 },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text(
    `Ringkasan: Total ${students.length} Siswa  |  Hadir: ${cH}  |  Sakit: ${cS}  |  Izin: ${cI}  |  Alpa: ${cA}`,
    14,
    finalY
  );

  addSignatures(doc, finalY + 8, pageWidth, formatIndoDateShort(dateStr));
  doc.save(`Absensi_Harian_${classLabel.replace('.', '')}_${dateStr}.pdf`);
}

export function exportMonthlyAttendancePdf(params: {
  classKey: ClassKey;
  yearMonth: string;
  students: StudentRecord[];
  attendance: ClassAttendanceMap;
}) {
  const { classKey, yearMonth, students, attendance } = params;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const classLabel = formatClassLabel(classKey);
  const [yNum, mNum] = yearMonth.split('-').map(Number);
  const monthLabel = `${BULAN_ID[(mNum || 1) - 1]} ${yNum}`;
  const weekdays = getMonthWeekdays(yearMonth);
  const effectiveDaysCount = weekdays.filter((d) => d.status.isEffective).length;

  let y = addKopHeader(doc, pageWidth);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('REKAPITULASI KEHADIRAN BULANAN SISWA', pageWidth / 2, y, { align: 'center' });
  y += 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.text(
    `Kelas: ${classLabel}  |  Bulan: ${monthLabel}  |  Hari Efektif: ${effectiveDaysCount} Hari  |  TA ${APP_IDENTITY.academicYear}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  y += 4;

  const headRow = [
    'No',
    'Nama Murid',
    'L/P',
    ...weekdays.map((wd) => String(wd.day)),
    'H',
    'S',
    'I',
    'A',
    '%',
  ];

  const classRecords = attendance[classKey] || {};
  const bodyRows = students.map((st, idx) => {
    let h = 0;
    let s = 0;
    let i = 0;
    let a = 0;
    const dayCells = weekdays.map((wd) => {
      if (!wd.status.isEffective) return '×';
      const val = classRecords[wd.dateStr]?.[idx]?.status || '';
      if (val === 'H') h++;
      if (val === 'S') s++;
      if (val === 'I') i++;
      if (val === 'A') a++;
      return val || '-';
    });
    const recorded = h + s + i + a;
    const pct = recorded > 0 ? `${Math.round((h / recorded) * 100)}%` : '0%';
    return [String(idx + 1), st.name, st.jk, ...dayCells, String(h), String(s), String(i), String(a), pct];
  });

  autoTable(doc, {
    startY: y,
    head: [headRow],
    body: bodyRows,
    theme: 'grid',
    styles: { fontSize: 6.8, cellPadding: 1.2, halign: 'center', textColor: [15, 23, 42] },
    headStyles: { fillColor: [6, 95, 70], textColor: 255, fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 7 },
      1: { halign: 'left', cellWidth: 42 },
      2: { cellWidth: 7 },
    },
    margin: { left: 10, right: 10 },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  const lastDayOfMonth = new Date(yNum, mNum, 0).getDate();
  addSignatures(doc, finalY, pageWidth, `${lastDayOfMonth} ${monthLabel}`);
  doc.save(`Rekap_Bulanan_${classLabel.replace('.', '')}_${yearMonth}.pdf`);
}
