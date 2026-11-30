import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { LogIn, ShieldCheck } from 'lucide-react';
import { APP_IDENTITY } from '../data/sman2Data';
import { auth, googleProvider } from '../lib/firebase';
import { SchoolCrest } from './SchoolCrest';

export function AuthGate() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Jendela login ditutup sebelum selesai. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg(
          'Pop-up login diblokir oleh browser. Izinkan pop-up untuk situs ini lalu klik tombol Masuk lagi.'
        );
      } else {
        setErrorMsg('Gagal masuk dengan akun Google. Silakan periksa koneksi internet Anda.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <SchoolCrest className="w-16 h-16" />
          <div className="space-y-1">
            <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              TA {APP_IDENTITY.academicYear} · {APP_IDENTITY.schoolName}
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white pt-1">
              {APP_IDENTITY.appName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Masuk dengan akun Google Anda untuk mengakses dan menyimpan data murid, absensi harian, rekap bulanan, nilai KKM, progres modul, serta bank materi secara permanen.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-bold px-5 py-3 shadow-xs cursor-pointer transition"
        >
          <LogIn className="w-4 h-4" />
          <span>{isLoading ? 'Menghubungkan akun...' : 'Masuk dengan Akun Google'}</span>
        </button>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Data kelas &amp; absensi tersinkronisasi aman per akun guru</span>
        </div>
      </div>
    </div>
  );
}
