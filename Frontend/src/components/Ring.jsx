export default function Ring({ value = 0, label }) {
  const r = 42, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28" role="img" aria-label={`${label || 'Score'} ${v} out of 100`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#e2e8f0" strokeWidth="9" />
      <circle cx="50" cy="50" r={r} fill="none" stroke="#2F4BFF" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} transform="rotate(-90 50 50)" />
      <text x="50" y="56" textAnchor="middle" className="fill-slate-900 text-2xl font-bold">{v}</text>
    </svg>
  );
}
