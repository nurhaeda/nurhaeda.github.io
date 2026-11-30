import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileBarChart2,
  LogOut,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { AbsensiHarianView } from './components/AbsensiHarianView';
import { AuthGate } from './components/AuthGate';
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
import { auth } from './lib/firebase';
import {
  addStudentToFirestore,
  bulkImportStudentsToFirestore,
  deleteAttendanceDayFromFirestore,
  deleteMaterialFromFirestore,
  deleteStudentFromFirestore,
  ensureUserWorkspace,
  FirestoreStudentDoc,
  restoreDefaultStudentsInFirestore,
  saveAttendanceDayToFirestore,
  saveChapterProgressInFirestore,
  saveMaterialToFirestore,
  saveStudentKkmInFirestore,
  subscribeClassAttendance,
  subscribeClasses,
  subscribeClassKkm,
  subscribeClassStudents,
  subscribeLearningProgress,
  subscribeMaterials,
  updateClassKkmTargetInFirestore,
} from './lib/firebaseSync';
import {
  AppTab,
  AttendanceStatus,
  BabId,
  ClassAttendanceMap,
  ClassKey,
  KkmStoreData,
  LearningProgress,
  StudentKkmRecord,
  StudentRecord,
  UploadedMaterial,
} from './types/app';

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

const DEFAULT_KKM_STORE: KkmStoreData = {
  classTargets: { XA: 75, XB: 75, XC: 75, XD: 75, XE: 75, XF: 75 },
  records: { XA: {}, XB: {}, XC: {}, XD: {}, XE: {}, XF: {} },
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('materi');
  const [activeClass, setActiveClass] = useState<ClassKey>('XA');
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-27');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-11');
  const [dailyTopic, setDailyTopic] = useState<string>(
    'Bab 1: Eksponen dan Logaritma'
  );
  const [savedTopicsByDate, setSavedTopicsByDate] = useState<Record<string, string>>({});

  const [studentDocs, setStudentDocs] = useState<FirestoreStudentDoc[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<ClassAttendanceMap>(DEFAULT_ATTENDANCE);
  const [progress, setProgress] = useState<LearningProgress>(DEFAULT_PROGRESS);
  const [kkmStore, setKkmStore] = useState<KkmStoreData>(DEFAULT_KKM_STORE);
  const [materials, setMaterials] = useState<UploadedMaterial[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const noteDebounceRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const attendanceNoteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setWorkspaceReady(false);
        setWorkspaceError(null);
        setStudentDocs([]);
        setAttendanceMap(DEFAULT_ATTENDANCE);
        setProgress(DEFAULT_PROGRESS);
        setKkmStore(DEFAULT_KKM_STORE);
        setMaterials([]);
      }
    });
    return () => unsub();
  }, []);

  // Initialize user workspace in Firestore once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    setWorkspaceReady(false);
    setWorkspaceError(null);

    ensureUserWorkspace(user)
      .then(() => {
        if (!cancelled) setWorkspaceReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setWorkspaceError(err instanceof Error ? err.message : String(err));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Global subscriptions (classes, learning progress, materials) when workspace is ready
  useEffect(() => {
    if (!authReady || !user || !workspaceReady) return;
    const uid = user.uid;

    const unsubClasses = subscribeClasses(uid, (targets) => {
      setKkmStore((prev) => ({ ...prev, classTargets: targets }));
    });
    const unsubProgress = subscribeLearningProgress(uid, (nextProg) => {
      setProgress(nextProg);
    });
    const unsubMaterials = subscribeMaterials(uid, (nextMats) => {
      setMaterials(nextMats);
    });

    return () => {
      unsubClasses();
      unsubProgress();
      unsubMaterials();
    };
  }, [authReady, user, workspaceReady]);

  // Active class subscriptions (students, attendanceDays, kkmRecords)
  useEffect(() => {
    if (!authReady || !user || !workspaceReady) return;
    const uid = user.uid;

    const unsubStudents = subscribeClassStudents(uid, activeClass, (docs) => {
      setStudentDocs(docs);
    });
    const unsubAttendance = subscribeClassAttendance(uid, activeClass, (days, topics) => {
      setAttendanceMap((prev) => ({ ...prev, [activeClass]: days }));
      setSavedTopicsByDate(topics);
    });
    const unsubKkm = subscribeClassKkm(uid, activeClass, (records) => {
      setKkmStore((prev) => ({
        ...prev,
        records: { ...prev.records, [activeClass]: records },
      }));
    });

    return () => {
      unsubStudents();
      unsubAttendance();
      unsubKkm();
    };
  }, [authReady, user, workspaceReady, activeClass]);

  // Sync displayed dailyTopic when switching date or receiving saved topic
  useEffect(() => {
    const saved = savedTopicsByDate[selectedDate];
    if (saved) {
      setDailyTopic(saved);
    }
  }, [selectedDate, savedTopicsByDate]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <SchoolCrest className="w-12 h-12 mx-auto animate-pulse" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Memuat aplikasi...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  if (workspaceError) {
    throw new Error(workspaceError);
  }

  if (!workspaceReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <SchoolCrest className="w-12 h-12 mx-auto animate-pulse" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Menyiapkan ruang kerja {APP_IDENTITY.appName}...
          </p>
        </div>
      </div>
    );
  }

  const uid = user.uid;
  const currentStudents: StudentRecord[] = studentDocs.map((d) => d.record);

  const handleSetStatus = async (studentIdx: number, status: AttendanceStatus) => {
    const clsData = { ...(attendanceMap[activeClass] || {}) };
    const dayData = { ...(clsData[selectedDate] || {}) };
    const existing = dayData[studentIdx] || { status: '', note: '' };
    dayData[studentIdx] = { ...existing, status };
    clsData[selectedDate] = dayData;
    setAttendanceMap((prev) => ({ ...prev, [activeClass]: clsData }));

    await saveAttendanceDayToFirestore(
      uid,
      activeClass,
      selectedDate,
      dailyTopic,
      dayData,
      currentStudents.length
    );
  };

  const handleSetNote = (studentIdx: number, note: string) => {
    const clsData = { ...(attendanceMap[activeClass] || {}) };
    const dayData = { ...(clsData[selectedDate] || {}) };
    const existing = dayData[studentIdx] || { status: '', note: '' };
    dayData[studentIdx] = { ...existing, note };
    clsData[selectedDate] = dayData;
    setAttendanceMap((prev) => ({ ...prev, [activeClass]: clsData }));

    if (attendanceNoteTimerRef.current) clearTimeout(attendanceNoteTimerRef.current);
    attendanceNoteTimerRef.current = setTimeout(() => {
      void saveAttendanceDayToFirestore(
        uid,
        activeClass,
        selectedDate,
        dailyTopic,
        dayData,
        currentStudents.length
      );
    }, 450);
  };

  const handleChangeDailyTopic = (nextTopic: string) => {
    setDailyTopic(nextTopic);
    const dayData = attendanceMap[activeClass]?.[selectedDate];
    if (dayData && Object.keys(dayData).length > 0) {
      if (attendanceNoteTimerRef.current) clearTimeout(attendanceNoteTimerRef.current);
      attendanceNoteTimerRef.current = setTimeout(() => {
        void saveAttendanceDayToFirestore(
          uid,
          activeClass,
          selectedDate,
          nextTopic,
          dayData,
          currentStudents.length
        );
      }, 450);
    }
  };

  const handleMarkAllPresent = async () => {
    const dayData: Record<number, { status: AttendanceStatus; note?: string }> = {};
    const existingDay = attendanceMap[activeClass]?.[selectedDate] || {};
    currentStudents.forEach((_, idx) => {
      dayData[idx] = { status: 'H', note: existingDay[idx]?.note || '' };
    });
    setAttendanceMap((prev) => ({
      ...prev,
      [activeClass]: { ...(prev[activeClass] || {}), [selectedDate]: dayData },
    }));

    await saveAttendanceDayToFirestore(
      uid,
      activeClass,
      selectedDate,
      dailyTopic,
      dayData,
      currentStudents.length
    );
    showToast(`Semua ${currentStudents.length} murid ${formatClassLabel(activeClass)} ditandai Hadir.`);
  };

  const handleResetDay = async () => {
    setAttendanceMap((prev) => {
      const clsData = { ...(prev[activeClass] || {}) };
      delete clsData[selectedDate];
      return { ...prev, [activeClass]: clsData };
    });
    await deleteAttendanceDayFromFirestore(uid, activeClass, selectedDate);
    showToast(`Absensi tanggal ${selectedDate} berhasil direset.`);
  };

  const handleAddStudent = async (student: StudentRecord) => {
    const nextOrder =
      studentDocs.length > 0
        ? Math.max(...studentDocs.map((d) => d.orderIndex)) + 1
        : 0;
    await addStudentToFirestore(uid, activeClass, student, nextOrder);
    showToast(`${student.name} ditambahkan ke ${formatClassLabel(activeClass)}.`);
  };

  const handleDeleteStudent = async (index: number) => {
    const targetDoc = studentDocs[index];
    if (!targetDoc) return;
    await deleteStudentFromFirestore(uid, activeClass, targetDoc.id);
    showToast(`${targetDoc.record.name} dihapus dari daftar kelas.`);
  };

  const handleBulkImport = async (list: StudentRecord[]) => {
    const startOrder =
      studentDocs.length > 0
        ? Math.max(...studentDocs.map((d) => d.orderIndex)) + 1
        : 0;
    await bulkImportStudentsToFirestore(uid, activeClass, list, startOrder);
    showToast(`${list.length} murid berhasil diimpor ke ${formatClassLabel(activeClass)}.`);
  };

  const handleRestoreDefaults = async () => {
    await restoreDefaultStudentsInFirestore(
      uid,
      activeClass,
      studentDocs.map((d) => d.id)
    );
    showToast(
      `Data murid ${formatClassLabel(activeClass)} dipulihkan (${INITIAL_STUDENTS[activeClass].length} murid).`
    );
  };

  const handleSaveMaterial = async (item: UploadedMaterial) => {
    const { syncedInline } = await saveMaterialToFirestore(uid, item);
    if (!syncedInline) {
      showToast(
        'Info materi tersinkron ke cloud; lampiran >500 KB disimpan di penyimpanan perangkat lokal.'
      );
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    await deleteMaterialFromFirestore(uid, id);
    showToast('Dokumen materi dihapus dari penyimpanan.');
  };

  const getBabIdFromTopicId = (topicId: string): BabId => {
    const match = topicId.match(/^(bab[1-5])/);
    return (match ? match[1] : 'bab1') as BabId;
  };

  const handleToggleTopicComplete = async (topicId: string) => {
    const exists = progress.completedTopicIds.includes(topicId);
    const nextCompleted = exists
      ? progress.completedTopicIds.filter((id) => id !== topicId)
      : [...progress.completedTopicIds, topicId];

    setProgress((prev) => ({ ...prev, completedTopicIds: nextCompleted }));

    const babId = getBabIdFromTopicId(topicId);
    const babCompleted = nextCompleted.filter((id) => id.startsWith(babId));
    const quiz = progress.quizResults[babId];
    await saveChapterProgressInFirestore(uid, babId, {
      completedTopicIds: babCompleted,
      quizScore: quiz ? quiz.score : null,
      quizTotal: quiz ? quiz.total : 0,
      note: progress.notes[babId] || '',
    });
  };

  const handleSaveQuizScore = async (babId: string, score: number, total: number) => {
    const typedBabId = (['bab1', 'bab2', 'bab3', 'bab4', 'bab5'].includes(babId)
      ? babId
      : 'bab1') as BabId;

    setProgress((prev) => ({
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [typedBabId]: { score, total, updatedAt: new Date().toISOString() },
      },
    }));

    const babCompleted = progress.completedTopicIds.filter((id) =>
      id.startsWith(typedBabId)
    );
    await saveChapterProgressInFirestore(uid, typedBabId, {
      completedTopicIds: babCompleted,
      quizScore: score,
      quizTotal: total,
      note: progress.notes[typedBabId] || '',
    });
    showToast(`Skor latihan disimpan: ${score}/${total}`);
  };

  const handleSaveNote = (babId: string, note: string) => {
    const typedBabId = (['bab1', 'bab2', 'bab3', 'bab4', 'bab5'].includes(babId)
      ? babId
      : 'bab1') as BabId;

    setProgress((prev) => ({
      ...prev,
      notes: { ...prev.notes, [typedBabId]: note },
    }));

    if (noteDebounceRef.current[typedBabId]) {
      clearTimeout(noteDebounceRef.current[typedBabId]);
    }
    noteDebounceRef.current[typedBabId] = setTimeout(() => {
      const babCompleted = progress.completedTopicIds.filter((id) =>
        id.startsWith(typedBabId)
      );
      const quiz = progress.quizResults[typedBabId];
      void saveChapterProgressInFirestore(uid, typedBabId, {
        completedTopicIds: babCompleted,
        quizScore: quiz ? quiz.score : null,
        quizTotal: quiz ? quiz.total : 0,
        note,
      });
    }, 500);
  };

  const handleUpdateClassKkmTarget = async (target: number) => {
    setKkmStore((prev) => ({
      ...prev,
      classTargets: { ...prev.classTargets, [activeClass]: target },
    }));
    await updateClassKkmTargetInFirestore(uid, activeClass, target);
  };

  const handleUpdateStudentKkm = async (
    studentKey: string,
    nextRecord: StudentKkmRecord
  ) => {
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
    await saveStudentKkmInFirestore(uid, activeClass, studentKey, nextRecord);
  };

  const handleSignOut = async () => {
    await signOut(auth);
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
                {APP_IDENTITY.schoolName} · Guru: {user.displayName || APP_IDENTITY.teacherName}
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
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              title={`Keluar (${user.email || ''})`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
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
            onChangeTopic={handleChangeDailyTopic}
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
