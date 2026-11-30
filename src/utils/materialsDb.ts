import { UploadedMaterial } from '../types/app';

const DB_NAME = 'SMAN2Pangkep_MathDB';
const DB_VERSION = 1;
const STORE_NAME = 'materials';
const SEED_FLAG_KEY = 'guru_cerdas_math_seeded_5bab_v1';

export const DEFAULT_SEEDS: UploadedMaterial[] = [
  {
    id: 'seed_bab1_eksponen',
    title: 'Modul Ajar & LKPD: Eksponen dan Logaritma',
    topic: 'Bab 1: Eksponen dan Logaritma',
    semester: 'Gasal',
    targetClass: 'Semua Kelas X',
    description:
      'Ringkasan sifat bilangan berpangkat, bentuk akar, model pertumbuhan/peluruhan, dan sifat dasar logaritma beserta latihan terbimbing.',
    fileName: 'Catatan_Modul_Bab1_Eksponen_Logaritma.txt',
    fileType: 'text/plain',
    fileSize: 0,
    fileData: null,
    link: '',
    createdAt: '2026-07-20T08:00:00.000Z',
  },
  {
    id: 'seed_bab2_sptldv',
    title: 'LKPD Grafik: Sistem Pertidaksamaan Linear Dua Variabel',
    topic: 'Bab 2: Sistem Pertidaksamaan Linear Dua Variabel',
    semester: 'Gasal',
    targetClass: 'Semua Kelas X',
    description:
      'Panduan menentukan titik potong sumbu, uji titik (0,0), serta menggambar Daerah Himpunan Penyelesaian (DHP) dari soal cerita.',
    fileName: 'Catatan_LKPD_Bab2_SPtLDV.txt',
    fileType: 'text/plain',
    fileSize: 0,
    fileData: null,
    link: '',
    createdAt: '2026-09-07T08:00:00.000Z',
  },
  {
    id: 'seed_bab3_kuadrat',
    title: 'Panduan Analisis Grafik: Persamaan dan Fungsi Kuadrat',
    topic: 'Bab 3: Persamaan dan Fungsi Kuadrat',
    semester: 'Gasal',
    targetClass: 'Semua Kelas X',
    description:
      'Materi pemfaktoran, rumus kuadratik ABC, analisis diskriminan D = b^2 - 4ac, sumbu simetri, serta titik puncak parabola.',
    fileName: 'Catatan_Bab3_Fungsi_Kuadrat.txt',
    fileType: 'text/plain',
    fileSize: 0,
    fileData: null,
    link: '',
    createdAt: '2026-10-12T08:00:00.000Z',
  },
  {
    id: 'seed_bab4_trigo',
    title: 'Modul Praktik: Trigonometri & Sudut Elevasi',
    topic: 'Bab 4: Trigonometri',
    semester: 'Genap',
    targetClass: 'Semua Kelas X',
    description:
      'Konsep perbandingan sinus, kosinus, tangen pada segitiga siku-siku, tabel sudut istimewa, dan pengukuran tinggi objek dengan klinometer.',
    fileName: 'Catatan_Bab4_Trigonometri.txt',
    fileType: 'text/plain',
    fileSize: 0,
    fileData: null,
    link: '',
    createdAt: '2027-01-11T08:00:00.000Z',
  },
  {
    id: 'seed_bab5_statistika',
    title: 'Bahan Ajar Proyek: Statistika Data Kelas X',
    topic: 'Bab 5: Statistika',
    semester: 'Genap',
    targetClass: 'Semua Kelas X',
    description:
      'Pengolahan data nilai siswa untuk menghitung mean, median, modus, kuartil (Q1, Q2, Q3), jangkauan, dan simpangan baku.',
    fileName: 'Catatan_Bab5_Statistika.txt',
    fileType: 'text/plain',
    fileSize: 0,
    fileData: null,
    link: '',
    createdAt: '2027-03-15T08:00:00.000Z',
  },
];

function openMaterialsDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function initMaterialsDB(): Promise<UploadedMaterial[]> {
  const db = await openMaterialsDatabase();

  const existing = await new Promise<UploadedMaterial[]>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as UploadedMaterial[]) || []);
    req.onerror = () => reject(req.error);
  });

  if (existing.length === 0 && !localStorage.getItem(SEED_FLAG_KEY)) {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const item of DEFAULT_SEEDS) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    localStorage.setItem(SEED_FLAG_KEY, '1');
    return [...DEFAULT_SEEDS].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  return existing.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function saveMaterialToDB(item: UploadedMaterial): Promise<void> {
  const db = await openMaterialsDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteMaterialFromDB(id: string): Promise<void> {
  const db = await openMaterialsDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function formatBytes(bytes: number): string {
  if (!bytes) return 'Tautan / Catatan';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
