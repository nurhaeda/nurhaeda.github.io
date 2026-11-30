import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { APP_IDENTITY, CLASS_KEYS, INITIAL_STUDENTS } from '../data/sman2Data';
import {
  AttendanceStatus,
  BabId,
  ClassAttendanceMap,
  ClassKey,
  DailyStudentAttendance,
  KkmStoreData,
  LearningProgress,
  StudentKkmRecord,
  StudentRecord,
  UploadedMaterial,
} from '../types/app';
import {
  DEFAULT_SEEDS,
  deleteMaterialFromDB,
  initMaterialsDB,
  saveMaterialToDB,
} from '../utils/materialsDb';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreError';

const LEGACY_STORAGE_KEY = 'absensi_sman2_pangkep_2026_2027_v3';
const LEGACY_PROGRESS_KEY = 'guru_cerdas_progress_v1';
const LEGACY_KKM_KEY = 'guru_cerdas_kkm_v1';
const BAB_IDS: BabId[] = ['bab1', 'bab2', 'bab3', 'bab4', 'bab5'];
const MAX_INLINE_FILE_BYTES = 500 * 1024; // 500 KB so Base64 stays safely under 1MB doc limit

export interface FirestoreStudentDoc {
  id: string;
  orderIndex: number;
  record: StudentRecord;
}

function clampScore(val: number | null | undefined): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return -1;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function unclampScore(val: unknown): number | null {
  if (typeof val !== 'number' || Number.isNaN(val) || val < 0) return null;
  return Math.max(0, Math.min(100, val));
}

function clampKkmTarget(val: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return 75;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function sanitizeId(raw: string, prefix = 'id'): string {
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  const clean = raw
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 90);
  return `${prefix}_${clean || 'item'}_${hash.toString(36)}`.slice(0, 128);
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer | null {
  if (!base64) return null;
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  } catch {
    return null;
  }
}

function readLegacyLocalData(): {
  students: Partial<Record<ClassKey, StudentRecord[]>>;
  attendance: Partial<ClassAttendanceMap>;
  kkm: Partial<KkmStoreData>;
  progress: Partial<LearningProgress>;
} {
  let students: Partial<Record<ClassKey, StudentRecord[]>> = {};
  let attendance: Partial<ClassAttendanceMap> = {};
  let kkm: Partial<KkmStoreData> = {};
  let progress: Partial<LearningProgress> = {};

  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      students = parsed.students || {};
      attendance = parsed.attendance || {};
    }
  } catch {
    // ignore
  }
  try {
    const rawKkm = localStorage.getItem(LEGACY_KKM_KEY);
    if (rawKkm) kkm = JSON.parse(rawKkm);
  } catch {
    // ignore
  }
  try {
    const rawProg = localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (rawProg) progress = JSON.parse(rawProg);
  } catch {
    // ignore
  }
  return { students, attendance, kkm, progress };
}

export async function ensureUserWorkspace(user: User): Promise<void> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  const safeEmail = (user.email || 'guru@sman2pangkep.sch.id').slice(0, 254);
  const safeDisplayName = (
    user.displayName ||
    user.email?.split('@')[0] ||
    APP_IDENTITY.teacherName
  ).slice(0, 120);

  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid,
        email: safeEmail,
        displayName: safeDisplayName,
        schoolName: APP_IDENTITY.schoolName.slice(0, 120),
        academicYear: APP_IDENTITY.academicYear.slice(0, 20),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        email: safeEmail,
        displayName: safeDisplayName,
        schoolName: APP_IDENTITY.schoolName.slice(0, 120),
        academicYear: APP_IDENTITY.academicYear.slice(0, 20),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  // Check existing classes
  const classesPath = `users/${uid}/classes`;
  let existingClassKeys = new Set<string>();
  try {
    const classesSnap = await getDocs(
      query(collection(db, 'users', uid, 'classes'), where('ownerId', '==', uid))
    );
    existingClassKeys = new Set(classesSnap.docs.map((d) => d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, classesPath);
  }

  const legacy = readLegacyLocalData();

  for (const cls of CLASS_KEYS) {
    if (existingClassKeys.has(cls)) continue;

    const batch = writeBatch(db);
    const classTarget = clampKkmTarget(legacy.kkm.classTargets?.[cls] ?? 75);
    const classRef = doc(db, 'users', uid, 'classes', cls);

    batch.set(classRef, {
      ownerId: uid,
      classKey: cls,
      kkmTarget: classTarget,
      seeded: true,
      updatedAt: serverTimestamp(),
    });

    const seedStudents = legacy.students[cls]?.length
      ? legacy.students[cls]!
      : INITIAL_STUDENTS[cls];

    seedStudents.slice(0, 80).forEach((stu, idx) => {
      const stuId = `seed_${cls}_${idx}_${Date.now().toString(36)}`;
      const stuRef = doc(db, 'users', uid, 'classes', cls, 'students', stuId);
      batch.set(stuRef, {
        ownerId: uid,
        classKey: cls,
        nis: (stu.nis || '').trim().slice(0, 30),
        nisn: (stu.nisn || '').trim().slice(0, 30),
        name: (stu.name.trim() || 'Siswa').slice(0, 120),
        jk: stu.jk === 'P' ? 'P' : 'L',
        orderIndex: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    // Migrate legacy attendance days for this class
    const clsAttendance = legacy.attendance[cls] || {};
    for (const [dateKey, dayMap] of Object.entries(clsAttendance)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
      const maxIdx = Math.min(
        79,
        Math.max(
          seedStudents.length - 1,
          ...Object.keys(dayMap).map((k) => Number(k) || 0)
        )
      );
      const statuses: string[] = [];
      const notes: string[] = [];
      for (let i = 0; i <= maxIdx; i++) {
        const entry = dayMap[i];
        const st = entry?.status || '';
        statuses.push(['H', 'S', 'I', 'A', ''].includes(st) ? st : '');
        notes.push((entry?.note || '').slice(0, 200));
      }
      if (statuses.some((s) => s !== '') || notes.some((n) => n !== '')) {
        const dayRef = doc(db, 'users', uid, 'classes', cls, 'attendanceDays', dateKey);
        batch.set(dayRef, {
          ownerId: uid,
          classKey: cls,
          dateKey,
          topic: 'Bab 1: Eksponen dan Logaritma',
          statuses,
          notes,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Migrate legacy KKM records for this class
    const clsKkm = legacy.kkm.records?.[cls] || {};
    for (const [studentKey, rec] of Object.entries(clsKkm)) {
      if (!studentKey.trim()) continue;
      const kkmId = sanitizeId(studentKey, 'kkm');
      const kkmRef = doc(db, 'users', uid, 'classes', cls, 'kkmRecords', kkmId);
      batch.set(kkmRef, {
        ownerId: uid,
        classKey: cls,
        studentKey: studentKey.slice(0, 150),
        targetKkm: clampScore(rec.targetKkm),
        bab1: clampScore(rec.scores?.bab1),
        bab2: clampScore(rec.scores?.bab2),
        bab3: clampScore(rec.scores?.bab3),
        bab4: clampScore(rec.scores?.bab4),
        bab5: clampScore(rec.scores?.bab5),
        note: (rec.note || '').slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/classes/${cls}`);
    }
  }

  // Seed or migrate learningProgress if empty
  const progPath = `users/${uid}/learningProgress`;
  try {
    const progSnap = await getDocs(
      query(collection(db, 'users', uid, 'learningProgress'), where('ownerId', '==', uid))
    );
    if (progSnap.empty && legacy.progress) {
      const batch = writeBatch(db);
      let hasAny = false;
      for (const babId of BAB_IDS) {
        const completed = (legacy.progress.completedTopicIds || [])
          .filter((id) => id.startsWith(babId))
          .slice(0, 30);
        const quiz = legacy.progress.quizResults?.[babId];
        const note = (legacy.progress.notes?.[babId] || '').slice(0, 4000);
        if (completed.length > 0 || quiz || note) {
          hasAny = true;
          batch.set(doc(db, 'users', uid, 'learningProgress', babId), {
            ownerId: uid,
            babId,
            completedTopicIds: completed,
            quizScore: typeof quiz?.score === 'number' ? Math.max(0, Math.min(100, quiz.score)) : -1,
            quizTotal: typeof quiz?.total === 'number' ? Math.max(0, Math.min(100, quiz.total)) : 0,
            note,
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (hasAny) {
        await batch.commit();
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, progPath);
  }

  // Seed or migrate materials if empty
  const matPath = `users/${uid}/materials`;
  try {
    const matSnap = await getDocs(
      query(collection(db, 'users', uid, 'materials'), where('ownerId', '==', uid))
    );
    if (matSnap.empty) {
      let localMats: UploadedMaterial[] = [];
      try {
        localMats = await initMaterialsDB();
      } catch {
        localMats = DEFAULT_SEEDS;
      }
      const toSeed = localMats.length > 0 ? localMats : DEFAULT_SEEDS;
      const batch = writeBatch(db);
      for (const item of toSeed.slice(0, 50)) {
        const safeId = sanitizeId(item.id, 'mat');
        const inlineBase64 =
          item.fileData && item.fileData.byteLength <= MAX_INLINE_FILE_BYTES
            ? arrayBufferToBase64(item.fileData)
            : '';
        batch.set(doc(db, 'users', uid, 'materials', safeId), {
          ownerId: uid,
          title: (item.title || 'Materi').slice(0, 200),
          topic: (item.topic || 'Bab 1: Eksponen dan Logaritma').slice(0, 120),
          semester: item.semester === 'Genap' ? 'Genap' : 'Gasal',
          targetClass: (item.targetClass || 'Semua Kelas X').slice(0, 60),
          description: (item.description || '').slice(0, 2000),
          fileName: (item.fileName || '').slice(0, 255),
          fileType: (item.fileType || '').slice(0, 120),
          fileSize: Math.max(0, Math.min(52428800, item.fileSize || 0)),
          fileBase64: inlineBase64.slice(0, 700000),
          link: (item.link || '').slice(0, 1000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, matPath);
  }
}

// Subscriptions
export function subscribeClasses(
  uid: string,
  onData: (targets: Record<ClassKey, number>) => void
): Unsubscribe {
  const path = `users/${uid}/classes`;
  const q = query(collection(db, 'users', uid, 'classes'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const next: Record<ClassKey, number> = { XA: 75, XB: 75, XC: 75, XD: 75, XE: 75, XF: 75 };
      snapshot.forEach((d) => {
        const data = d.data();
        const key = d.id as ClassKey;
        if (CLASS_KEYS.includes(key) && typeof data.kkmTarget === 'number') {
          next[key] = data.kkmTarget;
        }
      });
      onData(next);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeClassStudents(
  uid: string,
  classKey: ClassKey,
  onData: (docs: FirestoreStudentDoc[]) => void
): Unsubscribe {
  const path = `users/${uid}/classes/${classKey}/students`;
  const q = query(
    collection(db, 'users', uid, 'classes', classKey, 'students'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: FirestoreStudentDoc[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
          record: {
            nis: String(data.nis || ''),
            nisn: String(data.nisn || ''),
            name: String(data.name || ''),
            jk: data.jk === 'P' ? 'P' : 'L',
          },
        };
      });
      list.sort((a, b) => a.orderIndex - b.orderIndex || a.record.name.localeCompare(b.record.name));
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeClassAttendance(
  uid: string,
  classKey: ClassKey,
  onData: (
    days: Record<string, Record<number, DailyStudentAttendance>>,
    topics: Record<string, string>
  ) => void
): Unsubscribe {
  const path = `users/${uid}/classes/${classKey}/attendanceDays`;
  const q = query(
    collection(db, 'users', uid, 'classes', classKey, 'attendanceDays'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const days: Record<string, Record<number, DailyStudentAttendance>> = {};
      const topics: Record<string, string> = {};
      snapshot.forEach((d) => {
        const data = d.data();
        const dateKey = d.id;
        const statuses: unknown[] = Array.isArray(data.statuses) ? data.statuses : [];
        const notes: unknown[] = Array.isArray(data.notes) ? data.notes : [];
        const dayMap: Record<number, DailyStudentAttendance> = {};
        const len = Math.max(statuses.length, notes.length);
        for (let idx = 0; idx < len; idx++) {
          const st = String(statuses[idx] || '') as AttendanceStatus;
          const nt = String(notes[idx] || '');
          if (st || nt) {
            dayMap[idx] = {
              status: ['H', 'S', 'I', 'A'].includes(st) ? st : '',
              note: nt,
            };
          }
        }
        days[dateKey] = dayMap;
        if (typeof data.topic === 'string' && data.topic.trim()) {
          topics[dateKey] = data.topic;
        }
      });
      onData(days, topics);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeClassKkm(
  uid: string,
  classKey: ClassKey,
  onData: (records: Record<string, StudentKkmRecord>) => void
): Unsubscribe {
  const path = `users/${uid}/classes/${classKey}/kkmRecords`;
  const q = query(
    collection(db, 'users', uid, 'classes', classKey, 'kkmRecords'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const result: Record<string, StudentKkmRecord> = {};
      snapshot.forEach((d) => {
        const data = d.data();
        const studentKey = String(data.studentKey || '');
        if (!studentKey) return;
        const targetKkm = unclampScore(data.targetKkm);
        const updatedAt =
          data.updatedAt instanceof Timestamp
            ? data.updatedAt.toDate().toISOString()
            : undefined;
        result[studentKey] = {
          targetKkm: targetKkm ?? undefined,
          scores: {
            bab1: unclampScore(data.bab1),
            bab2: unclampScore(data.bab2),
            bab3: unclampScore(data.bab3),
            bab4: unclampScore(data.bab4),
            bab5: unclampScore(data.bab5),
          },
          note: String(data.note || ''),
          updatedAt,
        };
      });
      onData(result);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeLearningProgress(
  uid: string,
  onData: (progress: LearningProgress) => void
): Unsubscribe {
  const path = `users/${uid}/learningProgress`;
  const q = query(
    collection(db, 'users', uid, 'learningProgress'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const completedSet = new Set<string>();
      const quizResults: LearningProgress['quizResults'] = {};
      const notes: Record<string, string> = {};

      snapshot.forEach((d) => {
        const data = d.data();
        const babId = d.id;
        if (Array.isArray(data.completedTopicIds)) {
          data.completedTopicIds.forEach((tid: unknown) => {
            if (typeof tid === 'string' && tid) completedSet.add(tid);
          });
        }
        if (typeof data.quizScore === 'number' && data.quizScore >= 0) {
          quizResults[babId] = {
            score: data.quizScore,
            total: typeof data.quizTotal === 'number' ? data.quizTotal : 0,
            updatedAt:
              data.updatedAt instanceof Timestamp
                ? data.updatedAt.toDate().toISOString()
                : new Date().toISOString(),
          };
        }
        if (typeof data.note === 'string' && data.note) {
          notes[babId] = data.note;
        }
      });

      onData({
        completedTopicIds: Array.from(completedSet),
        quizResults,
        notes,
      });
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeMaterials(
  uid: string,
  onData: (items: UploadedMaterial[]) => void
): Unsubscribe {
  const path = `users/${uid}/materials`;
  const q = query(
    collection(db, 'users', uid, 'materials'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    async (snapshot) => {
      let localCacheMap = new Map<string, ArrayBuffer | null>();
      try {
        const localItems = await initMaterialsDB();
        localCacheMap = new Map(localItems.map((m) => [m.id, m.fileData]));
      } catch {
        // ignore IndexedDB error
      }

      const list: UploadedMaterial[] = snapshot.docs.map((d) => {
        const data = d.data();
        const base64 = typeof data.fileBase64 === 'string' ? data.fileBase64 : '';
        const decoded = base64 ? base64ToArrayBuffer(base64) : localCacheMap.get(d.id) || null;
        const createdAt =
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString();
        return {
          id: d.id,
          title: String(data.title || ''),
          topic: String(data.topic || ''),
          semester: data.semester === 'Genap' ? 'Genap' : 'Gasal',
          targetClass: String(data.targetClass || 'Semua Kelas X'),
          description: String(data.description || ''),
          fileName: String(data.fileName || ''),
          fileType: String(data.fileType || ''),
          fileSize: typeof data.fileSize === 'number' ? data.fileSize : 0,
          fileData: decoded,
          link: String(data.link || ''),
          createdAt,
        };
      });

      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

// Mutations
export async function saveAttendanceDayToFirestore(
  uid: string,
  classKey: ClassKey,
  dateKey: string,
  topic: string,
  dayMap: Record<number, DailyStudentAttendance>,
  studentCount: number
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}/attendanceDays/${dateKey}`;
  const maxIdx = Math.min(
    79,
    Math.max(
      studentCount - 1,
      ...Object.keys(dayMap).map((k) => Number(k) || 0)
    )
  );
  const statuses: string[] = [];
  const notes: string[] = [];
  for (let i = 0; i <= maxIdx; i++) {
    const entry = dayMap[i];
    const st = entry?.status || '';
    statuses.push(['H', 'S', 'I', 'A', ''].includes(st) ? st : '');
    notes.push((entry?.note || '').slice(0, 200));
  }

  try {
    await setDoc(doc(db, 'users', uid, 'classes', classKey, 'attendanceDays', dateKey), {
      ownerId: uid,
      classKey,
      dateKey,
      topic: (topic || '').slice(0, 200),
      statuses,
      notes,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAttendanceDayFromFirestore(
  uid: string,
  classKey: ClassKey,
  dateKey: string
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}/attendanceDays/${dateKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'classes', classKey, 'attendanceDays', dateKey));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function addStudentToFirestore(
  uid: string,
  classKey: ClassKey,
  student: StudentRecord,
  orderIndex: number
): Promise<void> {
  const studentId = `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/classes/${classKey}/students/${studentId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'classes', classKey, 'students', studentId), {
      ownerId: uid,
      classKey,
      nis: (student.nis || '').trim().slice(0, 30),
      nisn: (student.nisn || '').trim().slice(0, 30),
      name: (student.name.trim() || 'Siswa').slice(0, 120),
      jk: student.jk === 'P' ? 'P' : 'L',
      orderIndex: Math.max(0, Math.min(500, orderIndex)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function bulkImportStudentsToFirestore(
  uid: string,
  classKey: ClassKey,
  students: StudentRecord[],
  startOrderIndex: number
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}/students`;
  try {
    const batch = writeBatch(db);
    students.slice(0, 100).forEach((stu, idx) => {
      const studentId = `imp_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
      batch.set(doc(db, 'users', uid, 'classes', classKey, 'students', studentId), {
        ownerId: uid,
        classKey,
        nis: (stu.nis || '').trim().slice(0, 30),
        nisn: (stu.nisn || '').trim().slice(0, 30),
        name: (stu.name.trim() || 'Siswa').slice(0, 120),
        jk: stu.jk === 'P' ? 'P' : 'L',
        orderIndex: Math.max(0, Math.min(500, startOrderIndex + idx)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteStudentFromFirestore(
  uid: string,
  classKey: ClassKey,
  studentId: string
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}/students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'classes', classKey, 'students', studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function restoreDefaultStudentsInFirestore(
  uid: string,
  classKey: ClassKey,
  existingStudentIds: string[]
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}/students`;
  try {
    const batch = writeBatch(db);
    existingStudentIds.forEach((id) => {
      batch.delete(doc(db, 'users', uid, 'classes', classKey, 'students', id));
    });
    INITIAL_STUDENTS[classKey].forEach((stu, idx) => {
      const stuId = `seed_${classKey}_${idx}_${Date.now().toString(36)}`;
      batch.set(doc(db, 'users', uid, 'classes', classKey, 'students', stuId), {
        ownerId: uid,
        classKey,
        nis: (stu.nis || '').trim().slice(0, 30),
        nisn: (stu.nisn || '').trim().slice(0, 30),
        name: (stu.name.trim() || 'Siswa').slice(0, 120),
        jk: stu.jk === 'P' ? 'P' : 'L',
        orderIndex: idx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateClassKkmTargetInFirestore(
  uid: string,
  classKey: ClassKey,
  target: number
): Promise<void> {
  const path = `users/${uid}/classes/${classKey}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'classes', classKey), {
      kkmTarget: clampKkmTarget(target),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveStudentKkmInFirestore(
  uid: string,
  classKey: ClassKey,
  studentKey: string,
  record: StudentKkmRecord
): Promise<void> {
  const kkmId = sanitizeId(studentKey, 'kkm');
  const path = `users/${uid}/classes/${classKey}/kkmRecords/${kkmId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'classes', classKey, 'kkmRecords', kkmId), {
      ownerId: uid,
      classKey,
      studentKey: studentKey.slice(0, 150),
      targetKkm: clampScore(record.targetKkm),
      bab1: clampScore(record.scores?.bab1),
      bab2: clampScore(record.scores?.bab2),
      bab3: clampScore(record.scores?.bab3),
      bab4: clampScore(record.scores?.bab4),
      bab5: clampScore(record.scores?.bab5),
      note: (record.note || '').slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveChapterProgressInFirestore(
  uid: string,
  babId: BabId,
  data: {
    completedTopicIds: string[];
    quizScore: number | null;
    quizTotal: number;
    note: string;
  }
): Promise<void> {
  const path = `users/${uid}/learningProgress/${babId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'learningProgress', babId), {
      ownerId: uid,
      babId,
      completedTopicIds: data.completedTopicIds.slice(0, 30).map((t) => t.slice(0, 80)),
      quizScore:
        typeof data.quizScore === 'number' && data.quizScore >= 0
          ? Math.max(0, Math.min(100, data.quizScore))
          : -1,
      quizTotal: Math.max(0, Math.min(100, data.quizTotal || 0)),
      note: (data.note || '').slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveMaterialToFirestore(
  uid: string,
  item: UploadedMaterial
): Promise<{ syncedInline: boolean }> {
  const safeId = sanitizeId(item.id, 'mat');
  const path = `users/${uid}/materials/${safeId}`;
  const canInline = !item.fileData || item.fileData.byteLength <= MAX_INLINE_FILE_BYTES;
  const fileBase64 =
    item.fileData && canInline ? arrayBufferToBase64(item.fileData).slice(0, 700000) : '';

  // Also cache locally in IndexedDB with matching safeId so large attachments still open offline
  try {
    await saveMaterialToDB({ ...item, id: safeId });
  } catch {
    // ignore IndexedDB cache error
  }

  try {
    await setDoc(doc(db, 'users', uid, 'materials', safeId), {
      ownerId: uid,
      title: (item.title || 'Materi').slice(0, 200),
      topic: (item.topic || 'Bab 1: Eksponen dan Logaritma').slice(0, 120),
      semester: item.semester === 'Genap' ? 'Genap' : 'Gasal',
      targetClass: (item.targetClass || 'Semua Kelas X').slice(0, 60),
      description: (item.description || '').slice(0, 2000),
      fileName: (item.fileName || '').slice(0, 255),
      fileType: (item.fileType || '').slice(0, 120),
      fileSize: Math.max(0, Math.min(52428800, item.fileSize || 0)),
      fileBase64,
      link: (item.link || '').slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return { syncedInline: canInline };
}

export async function deleteMaterialFromFirestore(
  uid: string,
  materialId: string
): Promise<void> {
  const path = `users/${uid}/materials/${materialId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'materials', materialId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
  try {
    await deleteMaterialFromDB(materialId);
  } catch {
    // ignore
  }
}
