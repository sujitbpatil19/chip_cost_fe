export function formatMoney(n) {
  if (n == null || !isFinite(n)) return '—';
  if (Math.abs(n) >= 1e9) return `$${(n/1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n/1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n/1e3).toFixed(0)}K`;
  return `$${n.toFixed(2)}`;
}

export function formatCount(n) {
  if (n == null || !isFinite(n)) return '—';
  return n.toLocaleString();
}

export function formatPct(n) {
  if (n == null || !isFinite(n)) return '—';
  return `${(n * 100).toFixed(1)}%`;
}
