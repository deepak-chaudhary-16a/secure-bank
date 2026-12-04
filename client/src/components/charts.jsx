import { useState } from 'react';
import { inr, cap, CATEGORY_META } from '../utils';

export function CashflowChart({ months = [] }) {
  const [hover, setHover] = useState(null);
  const W = 560, H = 230, pad = 28;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const bw = (W - pad * 2) / months.length;
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Income versus expenses for the last six months">
        <defs>
          <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2de2c0" /><stop offset="1" stopColor="#2de2c0" stopOpacity=".25" /></linearGradient>
          <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7b61ff" /><stop offset="1" stopColor="#7b61ff" stopOpacity=".25" /></linearGradient>
        </defs>
        {[0, 0.5, 1].map((p) => <line key={p} x1={pad} x2={W - pad} y1={y(max * p)} y2={y(max * p)} className="gridline" />)}
        {months.map((m, i) => {
          const x = pad + i * bw + bw * 0.16, w = bw * 0.3;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} opacity={hover === null || hover === i ? 1 : 0.45}>
              <rect x={pad + i * bw} y={0} width={bw} height={H} fill="transparent" />
              <rect x={x} y={y(m.income)} width={w} height={H - pad - y(m.income)} rx="5" fill="url(#gi)" />
              <rect x={x + w + 4} y={y(m.expense)} width={w} height={H - pad - y(m.expense)} rx="5" fill="url(#ge)" />
              <text x={pad + i * bw + bw / 2} y={H - 8} textAnchor="middle" className="axis">{m.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="legend"><span><i style={{ background: '#2de2c0' }} />Income</span><span><i style={{ background: '#7b61ff' }} />Expense</span>
        {hover !== null && <em>{months[hover].label}: +{inr(months[hover].income)} / −{inr(months[hover].expense)}</em>}</div>
    </div>
  );
}

export function Donut({ data = [] }) {
  const total = data.reduce((s, d) => s + d.total, 0);
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  if (!total) return <p className="muted center pad">No spending this month yet.</p>;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" width="160" height="160">
        <circle cx="70" cy="70" r={R} className="donut-bg" />
        {data.map((d) => {
          const len = (d.total / total) * C;
          const el = <circle key={d.name} cx="70" cy="70" r={R} fill="none" stroke={(CATEGORY_META[d.name] || {}).color || '#888'} strokeWidth="14"
            strokeDasharray={`${Math.max(len - 3, 0)} ${C}`} strokeDashoffset={-acc} transform="rotate(-90 70 70)" strokeLinecap="round" />;
          acc += len; return el;
        })}
        <text x="70" y="66" textAnchor="middle" className="donut-t1">{inr(total)}</text>
        <text x="70" y="82" textAnchor="middle" className="donut-t2">this month</text>
      </svg>
      <ul>{data.slice(0, 5).map((d) => <li key={d.name}><i style={{ background: (CATEGORY_META[d.name] || {}).color }} />{cap(d.name)}<b>{Math.round((d.total / total) * 100)}%</b></li>)}</ul>
    </div>
  );
}
