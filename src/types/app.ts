export type ClassKey = 'XA' | 'XB' | 'XC' | 'XD' | 'XE' | 'XF';

export type AttendanceStatus = 'H' | 'S' | 'I' | 'A' | '';

export interface StudentRecord {
  nis: string;
  nisn: string;
  name: string;
  jk: 'L' | 'P';
}

export interface DailyStudentAttendance {
  status: AttendanceStatus;
  note?: string;
}

// classKey -> dateKey (YYYY-MM-DD) -> studentIndex -> DailyStudentAttendance
export type ClassAttendanceMap = Record<
  ClassKey,
  Record<string, Record<number, DailyStudentAttendance>>
>;

export type AppTab = 'harian' | 'materi' | 'bulanan' | 'kaldik' | 'murid';

export type BabId = 'bab1' | 'bab2' | 'bab3' | 'bab4' | 'bab5';

export interface FormulaItem {
  label: string;
  expression: string;
  note: string;
}

export interface SubTopic {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: FormulaItem[];
  example: {
    problem: string;
    steps: string[];
    answer: string;
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MathChapter {
  id: BabId;
  number: string;
  label: string;
  title: string;
  semester: 'Gasal' | 'Genap';
  subtitle: string;
  capaianPembelajaran: string;
  estimatedMinutes: number;
  topics: SubTopic[];
  quiz: QuizQuestion[];
}

export interface UploadedMaterial {
  id: string;
  title: string;
  topic: string;
  semester: 'Gasal' | 'Genap';
  targetClass: string;
  description: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileData: ArrayBuffer | null;
  link: string;
  createdAt: string;
}

export interface LearningProgress {
  completedTopicIds: string[];
  quizResults: Record<string, { score: number; total: number; updatedAt: string }>;
  notes: Record<string, string>;
}

export type KkmCompetencyStatus =
  | 'tuntas'
  | 'perlu_penguatan'
  | 'remedial'
  | 'belum_dinilai';

export interface StudentKkmRecord {
  targetKkm?: number;
  scores: Partial<Record<BabId, number | null>>;
  note?: string;
  updatedAt?: string;
}

export interface KkmStoreData {
  classTargets: Record<ClassKey, number>;
  records: Record<ClassKey, Record<string, StudentKkmRecord>>;
}

