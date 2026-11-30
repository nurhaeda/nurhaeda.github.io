import { APP_IDENTITY } from '../data/sman2Data';
import { SchoolCrest } from './SchoolCrest';

export function PrintKopHeader({ subtitle, metaLine }: { subtitle: string; metaLine: string }) {
  return (
    <div className="print-only mb-4">
      <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-3 mb-3">
        <SchoolCrest className="w-16 h-16 shrink-0" />
        <div className="flex-1 text-center px-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
            PEMERINTAH PROVINSI SULAWESI SELATAN · DINAS PENDIDIKAN
          </div>
          <div className="text-lg font-extrabold uppercase text-slate-950 leading-tight mt-0.5">
            {APP_IDENTITY.schoolPrintName}
          </div>
          <div className="text-[11px] text-slate-700 mt-0.5">{APP_IDENTITY.address}</div>
        </div>
        <div className="w-16 shrink-0" aria-hidden="true" />
      </div>
      <div className="text-center mb-2">
        <div className="text-sm font-bold uppercase text-slate-950">{subtitle}</div>
        <div className="text-xs text-slate-700 mt-0.5">{metaLine}</div>
      </div>
    </div>
  );
}

export function PrintSignatureBlock({ dateText }: { dateText: string }) {
  return (
    <div className="print-only signature-block mt-8 grid grid-cols-2 gap-8 px-4 text-xs text-slate-900">
      <div>
        <p>Mengetahui,</p>
        <p>Kepala {APP_IDENTITY.schoolPrintName}</p>
        <div className="h-16" aria-hidden="true" />
        <p className="font-bold underline underline-offset-4">{APP_IDENTITY.principalName}</p>
        <p className="font-mono text-[11px] mt-0.5">NIP. 19700514 199512 2 003</p>
      </div>
      <div className="ml-auto min-w-[230px]">
        <p>
          {APP_IDENTITY.city}, {dateText}
        </p>
        <p>Guru Mata Pelajaran Matematika</p>
        <div className="h-16" aria-hidden="true" />
        <p className="font-bold underline underline-offset-4">{APP_IDENTITY.teacherName}</p>
        <p className="font-mono text-[11px] mt-0.5">NIP. 19840712 200902 2 008</p>
      </div>
    </div>
  );
}
