import { useMemo, useState } from 'react';
import { BabId } from '../types/app';

export function MathSimulator({ babId }: { babId: BabId }) {
  switch (babId) {
    case 'bab1':
      return <ExponentSimulator />;
    case 'bab2':
      return <SPtLDVSimulator />;
    case 'bab3':
      return <QuadraticSimulator />;
    case 'bab4':
      return <TrigonometrySimulator />;
    case 'bab5':
      return <StatisticsSimulator />;
  }
}

function ExponentSimulator() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);

  const width = 360;
  const height = 220;
  const xMin = -3;
  const xMax = 3;
  const yMin = -2;
  const yMax = 10;

  const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
  const toPxY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;

  const pathD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = xMin + (i / 120) * (xMax - xMin);
      const y = a * Math.pow(b, x);
      const clampedY = Math.max(yMin - 2, Math.min(yMax + 2, y));
      pts.push(`${i === 0 ? 'M' : 'L'} ${toPxX(x).toFixed(1)} ${toPxY(clampedY).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [a, b]);

  const behavior =
    b > 1 ? 'Pertumbuhan Eksponensial (Kurva Naik)' : b < 1 ? 'Peluruhan Eksponensial (Kurva Turun)' : 'Konstan (b = 1)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simulasi Grafik Fungsi Eksponen
          </p>
          <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
            f(x) = {a.toFixed(1)} · ({b.toFixed(2)})^x
          </p>
        </div>
        <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          {behavior}
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
          {[-2, -1, 0, 1, 2].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={toPxX(gx)}
              y1={0}
              x2={toPxX(gx)}
              y2={height}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1"
            />
          ))}
          {[0, 2, 4, 6, 8].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={toPxY(gy)}
              x2={width}
              y2={toPxY(gy)}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1"
            />
          ))}
          <line x1={0} y1={toPxY(0)} x2={width} y2={toPxY(0)} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1={toPxX(0)} y1={0} x2={toPxX(0)} y2={height} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <path d={pathD} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
          <circle cx={toPxX(0)} cy={toPxY(a)} r="4.5" fill="#059669" />
          <text x={toPxX(0) + 8} y={toPxY(a) - 6} className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
            (0, {a.toFixed(1)})
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Nilai Awal (a)</span>
            <span className="font-mono tabular-nums">{a.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.5"
            value={a}
            onChange={(e) => setA(parseFloat(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Basis Pertumbuhan / Peluruhan (b)</span>
            <span className="font-mono tabular-nums">{b.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={b}
            onChange={(e) => setB(parseFloat(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[-1, 0, 2].map((xVal) => (
          <div
            key={xVal}
            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2"
          >
            <div className="text-[11px] text-slate-500">f({xVal})</div>
            <div className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              {(a * Math.pow(b, xVal)).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface Pt2D {
  x: number;
  y: number;
}

function clipHalfPlane(poly: Pt2D[], a: number, b: number, c: number): Pt2D[] {
  if (poly.length === 0) return [];
  const res: Pt2D[] = [];
  const eps = 1e-9;
  const inside = (p: Pt2D) => a * p.x + b * p.y <= c + eps;
  const intersect = (p1: Pt2D, p2: Pt2D): Pt2D => {
    const val1 = a * p1.x + b * p1.y - c;
    const val2 = a * p2.x + b * p2.y - c;
    const denom = val1 - val2;
    const t = Math.abs(denom) < eps ? 0 : val1 / denom;
    return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
  };

  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const currIn = inside(curr);
    const prevIn = inside(prev);
    if (currIn) {
      if (!prevIn) res.push(intersect(prev, curr));
      res.push(curr);
    } else if (prevIn) {
      res.push(intersect(prev, curr));
    }
  }
  return res;
}

function SPtLDVSimulator() {
  // Garis 1: x + y <= c1
  // Garis 2: 2x + y <= c2
  const [c1, setC1] = useState(6);
  const [c2, setC2] = useState(8);

  const width = 360;
  const height = 240;
  const maxCoord = 12;
  const pad = 28;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;

  const toPxX = (x: number) => pad + (x / maxCoord) * plotW;
  const toPxY = (y: number) => height - pad - (y / maxCoord) * plotH;

  const dhpVertices = useMemo(() => {
    let poly: Pt2D[] = [
      { x: 0, y: 0 },
      { x: maxCoord, y: 0 },
      { x: maxCoord, y: maxCoord },
      { x: 0, y: maxCoord },
    ];
    poly = clipHalfPlane(poly, 1, 1, c1);
    poly = clipHalfPlane(poly, 2, 1, c2);
    return poly;
  }, [c1, c2]);

  const intersection = useMemo(() => {
    const x = c2 - c1;
    const y = c1 - x;
    return { x, y };
  }, [c1, c2]);

  const polygonPoints = dhpVertices
    .map((p) => `${toPxX(p.x).toFixed(1)},${toPxY(p.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simulasi Daerah Himpunan Penyelesaian (DHP)
          </p>
          <p className="text-xs sm:text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
            x + y ≤ {c1} &nbsp;|&nbsp; 2x + y ≤ {c2} &nbsp;|&nbsp; x ≥ 0, y ≥ 0
          </p>
        </div>
        <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 text-xs font-mono text-emerald-700 dark:text-emerald-300">
          Titik Potong: ({intersection.x}, {intersection.y})
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60">
          {[0, 2, 4, 6, 8, 10, 12].map((g) => (
            <g key={g}>
              <line
                x1={toPxX(g)}
                y1={pad}
                x2={toPxX(g)}
                y2={height - pad}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
              />
              <line
                x1={pad}
                y1={toPxY(g)}
                x2={width - pad}
                y2={toPxY(g)}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
              />
              <text x={toPxX(g)} y={height - pad + 12} textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                {g}
              </text>
              {g > 0 && (
                <text x={pad - 6} y={toPxY(g) + 3} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">
                  {g}
                </text>
              )}
            </g>
          ))}

          {/* Axes */}
          <line x1={pad} y1={toPxY(0)} x2={width - pad} y2={toPxY(0)} className="stroke-slate-500" strokeWidth="1.5" />
          <line x1={toPxX(0)} y1={pad} x2={toPxX(0)} y2={height - pad} className="stroke-slate-500" strokeWidth="1.5" />

          {/* Shaded Feasible Polygon (DHP) */}
          {dhpVertices.length >= 3 && (
            <polygon points={polygonPoints} fill="#10b981" fillOpacity="0.28" stroke="#059669" strokeWidth="1.5" />
          )}

          {/* Line 1: x + y = c1 */}
          <line
            x1={toPxX(0)}
            y1={toPxY(c1)}
            x2={toPxX(c1)}
            y2={toPxY(0)}
            stroke="#0284c7"
            strokeWidth="2.5"
          />

          {/* Line 2: 2x + y = c2 */}
          <line
            x1={toPxX(0)}
            y1={toPxY(c2)}
            x2={toPxX(c2 / 2)}
            y2={toPxY(0)}
            stroke="#d97706"
            strokeWidth="2.5"
          />

          {/* Vertices dots */}
          {dhpVertices.map((pt, i) => (
            <circle key={i} cx={toPxX(pt.x)} cy={toPxY(pt.y)} r="4" fill="#059669" stroke="#ffffff" strokeWidth="1.2" />
          ))}

          <text x={toPxX(1.2)} y={toPxY(1.2)} className="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">
            DHP
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-sky-700 dark:text-sky-400">
            <span>Batas Garis 1 (x + y ≤ c₁)</span>
            <span className="font-mono tabular-nums">c₁ = {c1}</span>
          </div>
          <input
            type="range"
            min="3"
            max="10"
            step="1"
            value={c1}
            onChange={(e) => setC1(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-amber-700 dark:text-amber-400">
            <span>Batas Garis 2 (2x + y ≤ c₂)</span>
            <span className="font-mono tabular-nums">c₂ = {c2}</span>
          </div>
          <input
            type="range"
            min="4"
            max="12"
            step="1"
            value={c2}
            onChange={(e) => setC2(Number(e.target.value))}
            className="w-full accent-amber-600 cursor-pointer"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {dhpVertices.map((v, idx) => (
          <span
            key={idx}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums"
          >
            Titik Pojok {idx + 1}: ({Number(v.x.toFixed(2))}, {Number(v.y.toFixed(2))})
          </span>
        ))}
      </div>
    </div>
  );
}

function QuadraticSimulator() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);

  const width = 360;
  const height = 220;
  const xMin = -5;
  const xMax = 5;
  const yMin = -6;
  const yMax = 8;

  const toPxX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
  const toPxY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;

  const discriminant = b * b - 4 * a * c;
  const xp = -b / (2 * a);
  const yp = a * xp * xp + b * xp + c;

  const roots = useMemo(() => {
    if (discriminant < 0) return [];
    if (Math.abs(discriminant) < 1e-9) return [xp];
    const sq = Math.sqrt(discriminant);
    return [(-b - sq) / (2 * a), (-b + sq) / (2 * a)];
  }, [a, b, c, discriminant, xp]);

  const pathD = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = xMin + (i / 120) * (xMax - xMin);
      const y = a * x * x + b * x + c;
      const cy = Math.max(yMin - 3, Math.min(yMax + 3, y));
      pts.push(`${i === 0 ? 'M' : 'L'} ${toPxX(x).toFixed(1)} ${toPxY(cy).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [a, b, c]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simulasi Parabola & Diskriminan
          </p>
          <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
            f(x) = {a}x² {b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}x {c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}
          </p>
        </div>
        <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
          D = {discriminant.toFixed(1)} ({discriminant > 0 ? '2 Akar Real' : discriminant === 0 ? '1 Akar Kembar' : 'Akar Imajiner'})
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-hidden">
          {[-4, -2, 0, 2, 4].map((gx) => (
            <line key={gx} x1={toPxX(gx)} y1={0} x2={toPxX(gx)} y2={height} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
          ))}
          {[-4, -2, 0, 2, 4, 6].map((gy) => (
            <line key={gy} x1={0} y1={toPxY(gy)} x2={width} y2={toPxY(gy)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
          ))}
          <line x1={0} y1={toPxY(0)} x2={width} y2={toPxY(0)} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1={toPxX(0)} y1={0} x2={toPxX(0)} y2={height} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />

          <line
            x1={toPxX(xp)}
            y1={0}
            x2={toPxX(xp)}
            y2={height}
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          <path d={pathD} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" />

          <circle cx={toPxX(xp)} cy={toPxY(yp)} r="4.5" fill="#f59e0b" />
          {roots.map((rx, idx) => (
            <circle key={idx} cx={toPxX(rx)} cy={toPxY(0)} r="4.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Koefisien a</span>
            <span className="font-mono">{a}</span>
          </div>
          <input
            type="range"
            min="-2"
            max="2"
            step="0.5"
            value={a}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setA(v === 0 ? 0.5 : v);
            }}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Koefisien b</span>
            <span className="font-mono">{b}</span>
          </div>
          <input
            type="range"
            min="-6"
            max="6"
            step="1"
            value={b}
            onChange={(e) => setB(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Konstanta c</span>
            <span className="font-mono">{c}</span>
          </div>
          <input
            type="range"
            min="-5"
            max="5"
            step="1"
            value={c}
            onChange={(e) => setC(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
          <div className="text-[11px] text-slate-500">Titik Puncak (x_p, y_p)</div>
          <div className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            ({xp.toFixed(2)}, {yp.toFixed(2)})
          </div>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
          <div className="text-[11px] text-slate-500">Sumbu Simetri</div>
          <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            x = {xp.toFixed(2)}
          </div>
        </div>
        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 col-span-2 sm:col-span-1">
          <div className="text-[11px] text-slate-500">Akar Real</div>
          <div className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums">
            {roots.length === 0 ? 'Tidak ada' : roots.map((r) => r.toFixed(2)).join(' & ')}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrigonometrySimulator() {
  const [angle, setAngle] = useState(45);
  const rad = (angle * Math.PI) / 180;
  const sinV = Math.sin(rad);
  const cosV = Math.cos(rad);
  const tanV = Math.abs(cosV) < 1e-6 ? null : sinV / cosV;

  const cx = 120;
  const cy = 110;
  const r = 82;
  const px = cx + r * cosV;
  const py = cy - r * sinV;

  const quadrant =
    angle === 0 || angle === 90 || angle === 180 || angle === 270 || angle === 360
      ? 'Sumbu Pembatas'
      : angle < 90
      ? 'Kuadran I (Semua +)'
      : angle < 180
      ? 'Kuadran II (Sin +)'
      : angle < 270
      ? 'Kuadran III (Tan +)'
      : 'Kuadran IV (Cos +)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simulasi Lingkaran Satuan Trigonometri
          </p>
          <p className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
            Sudut θ = {angle}°
          </p>
        </div>
        <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          {quadrant}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex justify-center">
          <svg viewBox="0 0 240 220" className="w-full max-w-[240px] h-52">
            <line x1={15} y1={cy} x2={225} y2={cy} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <line x1={cx} y1={15} x2={cx} y2={205} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r={r} fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#0284c7" strokeWidth="3" />
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#d97706" strokeWidth="3" />
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#059669" strokeWidth="3" />
            <circle cx={px} cy={py} r="5" fill="#059669" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-2.5">
              <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">sin θ</div>
              <div className="text-sm font-mono font-bold text-amber-900 dark:text-amber-200 tabular-nums">
                {sinV.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 p-2.5">
              <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">cos θ</div>
              <div className="text-sm font-mono font-bold text-sky-900 dark:text-sky-200 tabular-nums">
                {cosV.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-2.5">
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">tan θ</div>
              <div className="text-sm font-mono font-bold text-emerald-900 dark:text-emerald-200 tabular-nums">
                {tanV === null ? '∞' : tanV.toFixed(3)}
              </div>
            </div>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Geser Sudut θ</span>
              <span className="font-mono">{angle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              step="5"
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {[0, 30, 45, 60, 90, 120, 180, 270].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAngle(preset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition ${
                  angle === preset
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {preset}°
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function medianOf(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function StatisticsSimulator() {
  const [rawInput, setRawInput] = useState('70, 75, 80, 80, 85, 90, 95');

  const stats = useMemo(() => {
    const nums = rawInput
      .split(/[\s,;]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && Number.isFinite(n));
    if (nums.length === 0) return null;

    const sorted = [...nums].sort((a, b) => a - b);
    const n = sorted.length;
    const sum = sorted.reduce((acc, v) => acc + v, 0);
    const mean = sum / n;
    const q2 = medianOf(sorted);
    const lowerHalf = sorted.slice(0, Math.floor(n / 2));
    const upperHalf = sorted.slice(n % 2 === 0 ? n / 2 : Math.floor(n / 2) + 1);
    const q1 = medianOf(lowerHalf);
    const q3 = medianOf(upperHalf);

    const freq: Record<number, number> = {};
    let maxFreq = 0;
    for (const v of sorted) {
      freq[v] = (freq[v] || 0) + 1;
      if (freq[v] > maxFreq) maxFreq = freq[v];
    }
    const modes = Object.entries(freq)
      .filter(([, count]) => count === maxFreq)
      .map(([val]) => Number(val));

    const range = sorted[n - 1] - sorted[0];
    const variance = sorted.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / n;

    return {
      raw: nums,
      sorted,
      n,
      mean,
      q1,
      q2,
      q3,
      modes: maxFreq === 1 && n > 1 ? [] : modes,
      range,
      variance,
      stdDev: Math.sqrt(variance),
      maxVal: Math.max(...sorted, 1),
    };
  }, [rawInput]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Kalkulator & Grafik Statistika Interaktif
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Masukkan angka dipisahkan koma atau spasi untuk menghitung ukuran pemusatan & penyebaran otomatis.
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setRawInput('70, 75, 80, 80, 85, 90, 95')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            Nilai UH
          </button>
          <button
            type="button"
            onClick={() => setRawInput('155, 160, 162, 165, 165, 170, 173')}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            Tinggi Badan
          </button>
        </div>
      </div>

      <input
        type="text"
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
        placeholder="Contoh: 70, 75, 80, 85, 90"
        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
      />

      {stats ? (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
            <svg viewBox="0 0 360 150" className="w-full h-36">
              {stats.sorted.slice(0, 14).map((val, idx, arr) => {
                const barW = Math.max(12, Math.floor(300 / arr.length) - 6);
                const gap = (340 - arr.length * barW) / (arr.length + 1);
                const x = 10 + gap + idx * (barW + gap);
                const h = Math.max(6, (Math.abs(val) / stats.maxVal) * 100);
                const y = 122 - h;
                return (
                  <g key={idx}>
                    <rect x={x} y={y} width={barW} height={h} rx="4" fill="#059669" fillOpacity="0.85" />
                    <text x={x + barW / 2} y={y - 4} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">
                      {val}
                    </text>
                    <text x={x + barW / 2} y={138} textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Mean (x̄)</div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.mean.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Median (Q₂)</div>
              <div className="text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {stats.q2.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Modus</div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.modes.length > 0 ? stats.modes.join(', ') : 'Tidak ada'}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Range (R)</div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.range.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Kuartil Q₁ / Q₃</div>
              <div className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.q1.toFixed(1)} / {stats.q3.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-[11px] text-slate-500">Varians (s²)</div>
              <div className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {stats.variance.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 col-span-2">
              <div className="text-[11px] text-slate-500">Simpangan Baku (s) &amp; Banyak Data (n)</div>
              <div className="text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                s = {stats.stdDev.toFixed(2)} &nbsp;|&nbsp; n = {stats.n}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-4 text-xs text-amber-800 dark:text-amber-300">
          Masukkan minimal satu angka yang valid untuk melihat perhitungan statistika.
        </div>
      )}
    </div>
  );
}
