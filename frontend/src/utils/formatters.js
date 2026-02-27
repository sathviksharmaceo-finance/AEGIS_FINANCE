// ── Currency ─────────────────────────────────────────────────
export const fmtMM = (val) => {
  if (!val && val !== 0) return '—'
  const abs = Math.abs(val)
  if (abs >= 1000) return `$${(val / 1000).toFixed(1)}B`
  return `$${val.toFixed(0)}M`
}

export const fmtCurrency = (val) => {
  if (!val && val !== 0) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: 0, maximumFractionDigits: 0
  }).format(val)
}

// ── Percentages ───────────────────────────────────────────────
export const fmtPct = (val, decimals = 1) => {
  if (!val && val !== 0) return '—'
  return `${val >= 0 ? '+' : ''}${val.toFixed(decimals)}%`
}

export const fmtPctAbs = (val, decimals = 1) => {
  if (!val && val !== 0) return '—'
  return `${val.toFixed(decimals)}%`
}

// ── Multiples ─────────────────────────────────────────────────
export const fmtMultiple = (val) => {
  if (!val && val !== 0) return '—'
  return `${val.toFixed(1)}x`
}

// ── Numbers ────────────────────────────────────────────────────
export const fmtNum = (val, decimals = 2) => {
  if (!val && val !== 0) return '—'
  return val.toFixed(decimals)
}

// ── Signal color ─────────────────────────────────────────────
export const signalColor = (val) => {
  if (!val && val !== 0) return 'var(--text-secondary)'
  return val >= 0 ? 'var(--signal-profit)' : 'var(--signal-loss)'
}

export const pctColor = (val) => {
  if (!val && val !== 0) return 'var(--text-secondary)'
  return val >= 0 ? 'var(--signal-profit)' : 'var(--signal-loss)'
}

// ── Rating badge class ────────────────────────────────────────
export const ratingBadge = (rating) => {
  if (!rating) return 'badge-hold'
  const r = rating.toUpperCase()
  if (r === 'BUY' || r === 'OVERWEIGHT') return 'badge-buy'
  if (r === 'SELL' || r === 'UNDERWEIGHT') return 'badge-sell'
  return 'badge-hold'
}

// ── Stance badge class ────────────────────────────────────────
export const stanceBadge = (stance) => {
  if (!stance) return 'badge-hold'
  const s = stance.toUpperCase()
  if (s === 'BUY') return 'badge-buy'
  if (s === 'SELL') return 'badge-sell'
  return 'badge-hold'
}
