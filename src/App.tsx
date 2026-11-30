import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart2,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { AbsensiHarianView } from './components/AbsensiHarianView';
import { DataMuridView } from './components/DataMuridView';
import { KaldikView } from './components/KaldikView';
import { MateriView } from './components/MateriView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { RekapBulananTab } from './components/RekapBulananTab';
import { SchoolCrest } from './components/SchoolCrest';
import {
  APP_IDENTITY,
  CLASS_KEYS,
  formatClassLabel,
  INITIAL_STUDENTS,
} from './data/sman2Data';
import {
  AppTab,
  AttendanceStatus,
  ClassAttendanceMap,
  ClassKey,
  KkmStoreData,
  LearningProgress,
  StudentKkmRecord,
  StudentRecord,
  UploadedMaterial,
} from './types/app';
import {
  deleteMaterialFromDB,
  initMaterialsDB,
  saveMaterialToDB,
} from './utils/materialsDb';

const STORAGE_KEY = 'absensi_sman2_pangkep_2026_2027_v3';
const PROGRESS_KEY = 'guru_cerdas_progress_v1';
const KKM_KEY = 'guru_cerdas_kkm_v1';
const THEME_KEY = 'guru_cerdas_theme_v1';

const DEFAULT_ATTENDANCE: ClassAttendanceMap = {
  XA: {},
  XB: {},
  XC: {},
  XD: {},
  XE: {},
  XF: {},
};

const DEFAULT_PROGRESS: LearningProgress = {
  completedTopicIds: [],
  quizResults: {},
  notes: {},
};

function loadSavedData(): {
  students: Record<ClassKey, StudentRecord[]>;
  attendance: ClassAttendanceMap;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { students: INITIAL_STUDENTS, attendance: DEFAULT_ATTENDANCE };
    }
    const parsed = JSON.parse(raw);
    return {
      students: { ...INITIAL_STUDENTS, ...(parsed.students || {}) },
      attendance: { ...DEFAULT_ATTENDANCE, ...(parsed.attendance || {}) },
    };
  } catch {
    return { students: INITIAL_STUDENTS, attendance: DEFAULT_ATTENDANCE };
  }
}

function loadProgress(): LearningProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const DEFAULT_KKM_STORE: KkmStoreData = {
  classTargets: { XA: 75, XB: 75, XC: 75, XD: 75, XE: 75, XF: 75 },
  records: { XA: {}, XB: {}, XC: {}, XD: {}, XE: {}, XF: {} },
};

function loadKkmStore(): KkmStoreData {
  try {
    const raw = localStorage.getItem(KKM_KEY);
    if (!raw) return DEFAULT_KKM_STORE;
    const parsed = JSON.parse(raw);
    return {
      classTargets: { ...DEFAULT_KKM_STORE.classTargets, ...(parsed.classTargets || {}) },
      records: { ...DEFAULT_KKM_STORE.records, ...(parsed.records || {}) },
    };
  } catch {
    return DEFAULT_KKM_STORE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('materi');
  const [activeClass, setActiveClass] = useState<ClassKey>('XA');
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-27');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-11');
  const [dailyTopic, setDailyTopic] = useState<string>(
    'Bab 1: Eksponen dan Logaritma'
  );

  const [studentsMap, setStudentsMap] = useState<Record<ClassKey, StudentRecord[]>>(
    () => loadSavedData().students
  );
  const [attendanceMap, setAttendanceMap] = useState<ClassAttendanceMap>(
    () => loadSavedData().attendance
  );
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());
  const [kkmStore, setKkmStore] = useState<KkmStoreData>(() => loadKkmStore());
  const [materials, setMaterials] = useState<UploadedMaterial[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ students: studentsMap, attendance: attendanceMap })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [studentsMap, attendanceMap]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(KKM_KEY, JSON.stringify(kkmStore));
    } catch {
      // ignore
    }
  }, [kkmStore]);

  useEffect(() => {
    initMaterialsDB()
      .then((list) => setMaterials(list))
      .catch(() => setMaterials([]));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const currentStudents = studentsMap[activeClass] || [];

  const handleSetStatus = (studentIdx: number, status: AttendanceStatus) => {
    setAttendanceMap((prev) => {
      const clsData = { ...(prev[activeClass] || {}) };
      const dayData = { ...(clsData[selectedDate] || {}) };
      const existing = dayData[studentIdx] || { status: '', note: '' };
      dayData[studentIdx] = { ...existing, status };
      clsData[selectedDate] = dayData;
      return { ...prev, [activeClass]: clsData };
    });
  };

  const handleSetNote = (studentIdx: number, note: string) => {
    setAttendanceMap((prev) => {
      const clsData = { ...(prev[activeClass] || {}) };
      const dayData = { ...(clsData[selectedDate] || {}) };
      const existing = dayData[studentIdx] || { status: '', note: '' };
      dayData[studentIdx] = { ...existing, note };
      clsData[selectedDate] = dayData;
      return { ...prev, [activeClass]: clsData };
    });
  };

  const handleMarkAllPresent = () => {
    setAttendanceMap((prev) => {
      const clsData = { ...(prev[activeClass] || {}) };
      const dayData: Record<number, { status: AttendanceStatus; note?: string }> = {};
      currentStudents.forEach((_, idx) => {
        const existingNote = clsData[selectedDate]?.[idx]?.note || '';
        dayData[idx] = { status: 'H', note: existingNote };
      });
      clsData[selectedDate] = dayData;
      return { ...prev, [activeClass]: clsData };
    });
    showToast(`Semua ${currentStudents.length} murid ${formatClassLabel(activeClass)} ditandai Hadir.`);
  };

  const handleResetDay = () => {
    setAttendanceMap((prev) => {
      const clsData = { ...(prev[activeClass] || {}) };
      delete clsData[selectedDate];
      return { ...prev, [activeClass]: clsData };
    });
    showToast(`Absensi tanggal ${selectedDate} berhasil direset.`);
  };

  const handleAddStudent = (student: StudentRecord) => {
    setStudentsMap((prev) => ({
      ...prev,
      [activeClass]: [...(prev[activeClass] || []), student],
    }));
    showToast(`${student.name} ditambahkan ke ${formatClassLabel(activeClass)}.`);
  };

  const handleDeleteStudent = (index: number) => {
    const removed = currentStudents[index];
    setStudentsMap((prev) => ({
      ...prev,
      [activeClass]: (prev[activeClass] || []).filter((_, i) => i !== index),
    }));
    if (removed) showToast(`${removed.name} dihapus dari daftar kelas.`);
  };

  const handleBulkImport = (list: StudentRecord[]) => {
    setStudentsMap((prev) => ({
      ...prev,
      [activeClass]: [...(prev[activeClass] || []), ...list],
    }));
    showToast(`${list.length} murid berhasil diimpor ke ${formatClassLabel(activeClass)}.`);
  };

  const handleRestoreDefaults = () => {
    setStudentsMap((prev) => ({
      ...prev,
      [activeClass]: INITIAL_STUDENTS[activeClass],
    }));
    showToast(`Data murid ${formatClassLabel(activeClass)} dipulihkan ke daftar awal.`);
  };

  const handleSaveMaterial = async (item: UploadedMaterial) => {
    await saveMaterialToDB(item);
    setMaterials((prev) => [item, ...prev.filter((m) => m.id !== item.id)]);
  };

  const handleDeleteMaterial = async (id: string) => {
    await deleteMaterialFromDB(id);
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    showToast('Dokumen materi dihapus dari penyimpanan.');
  };

  const handleToggleTopicComplete = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      const completedTopicIds = exists
        ? prev.completedTopicIds.filter((id) => id !== topicId)
        : [...prev.completedTopicIds, topicId];
      return { ...prev, completedTopicIds };
    });
  };

  const handleSaveQuizScore = (babId: string, score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [babId]: { score, total, updatedAt: new Date().toISOString() },
      },
    }));
    showToast(`Skor latihan disimpan: ${score}/${total}`);
  };

  const handleSaveNote = (babId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: { ...prev.notes, [babId]: note },
    }));
  };

  const handleUpdateClassKkmTarget = (target: number) => {
    setKkmStore((prev) => ({
      ...prev,
      classTargets: { ...prev.classTargets, [activeClass]: target },
    }));
  };

  const handleUpdateStudentKkm = (studentKey: string, nextRecord: StudentKkmRecord) => {
    setKkmStore((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [activeClass]: {
          ...(prev.records[activeClass] || {}),
          [studentKey]: nextRecord,
        },
      },
    }));
  };

  const navItems: {
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: typeof BookOpen;
  }[] = [
    { id: 'materi', label: 'Materi Matematika (5 Bab)', mobileLabel: 'Materi', icon: BookOpen },
    { id: 'harian', label: 'Absensi Harian', mobileLabel: 'Absensi', icon: ClipboardCheck },
    { id: 'bulanan', label: 'Rekap Bulanan', mobileLabel: 'Rekap', icon: FileBarChart2 },
    { id: 'kaldik', label: 'Kalender Pendidikan', mobileLabel: 'Kaldik', icon: CalendarDays },
    { id: 'murid', label: 'Data Murid', mobileLabel: 'Murid', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 lg:pb-10">
      {/* Top School Header */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SchoolCrest className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-emerald-900 dark:text-emerald-400 truncate">
                  {APP_IDENTITY.appName}
                </h1>
                <span className="hidden sm:inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  TA {APP_IDENTITY.academicYear}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {APP_IDENTITY.schoolName} · Guru: {APP_IDENTITY.teacherName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer"
              aria-label="Ubah tema warna"
              title="Ubah mode gelap / terang"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Desktop Nav + Class Switcher Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Class Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full lg:w-auto">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 shrink-0">
              Kelas:
            </span>
            {CLASS_KEYS.map((cls) => {
              const active = activeClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setActiveClass(cls)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold border transition cursor-pointer shrink-0 tabular-nums ${
                    active
                      ? 'bg-slate-900 dark:bg-emerald-700 text-white border-slate-900 dark:border-emerald-700'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                  }`}
                >
                  {formatClassLabel(cls)}
                </button>
              );
            })}
            <span className="ml-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
              ({currentStudents.length} murid)
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {activeTab === 'materi' && (
          <MateriView
            materials={materials}
            progress={progress}
            onSaveMaterial={handleSaveMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onToggleTopicComplete={handleToggleTopicComplete}
            onSaveQuizScore={handleSaveQuizScore}
            onSaveNote={handleSaveNote}
            onToast={showToast}
          />
        )}

        {activeTab === 'harian' && (
          <AbsensiHarianView
            activeClass={activeClass}
            students={currentStudents}
            attendance={attendanceMap}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            topic={dailyTopic}
            onChangeTopic={setDailyTopic}
            onSetStatus={handleSetStatus}
            onSetNote={handleSetNote}
            onMarkAllPresent={handleMarkAllPresent}
            onResetDay={handleResetDay}
            onToast={showToast}
          />
        )}

        {activeTab === 'bulanan' && (
          <RekapBulananTab
            activeClass={activeClass}
            selectedMonth={selectedMonth}
            onChangeMonth={setSelectedMonth}
            students={currentStudents}
            attendance={attendanceMap}
            onToast={showToast}
          />
        )}

        {activeTab === 'kaldik' && <KaldikView />}

        {activeTab === 'murid' && (
          <DataMuridView
            activeClass={activeClass}
            students={currentStudents}
            classKkmTarget={kkmStore.classTargets[activeClass] ?? 75}
            kkmRecords={kkmStore.records[activeClass] || {}}
            onUpdateClassKkmTarget={handleUpdateClassKkmTarget}
            onUpdateStudentKkm={handleUpdateStudentKkm}
            onAddStudent={handleAddStudent}
            onDeleteStudent={handleDeleteStudent}
            onBulkImport={handleBulkImport}
            onRestoreDefaults={handleRestoreDefaults}
            onToast={showToast}
          />
        )}
      </main>

      {/* Mobile Android Bottom Navigation Bar */}
      <nav
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
        aria-label="Navigasi Android"
      >
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer ${
                  active
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="no-print fixed bottom-20 lg:bottom-6 right-4 z-50 inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-emerald-800 text-white px-4 py-3 text-xs font-semibold shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
