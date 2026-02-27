import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts'

// Generate a bell-curve distribution from VaR params
function generateDistribution(mu, sigma, points = 60) {
  const min = mu - 4 * sigma
  const max = mu + 4 * sigma
  const step = (max - min) / points

  return Array.from({ length: points + 1 }, (_, i) => {
    const x = min + i * step
    // Normal PDF
    const y = (1 / (sigma * Math.sqrt(2 * Math.PI))) *
              Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2))
    return {
      return: parseFloat((x * 100).toFixed(3)),
      density: parseFloat(y.toFixed(6)),
      isTail: x * 100 < -(Math.abs(mu) * 100 + sigma * 100 * 1.645), // 95% VaR threshold
    }
  })
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  return (
    <div style={{
      background: 'rgba(11,11,20,0.98)',
      border: '1px solid var(--border-dim)',
      borderRadius: 'var(--radius-sm)',
      padding: '8px 12px',
    }}>
      <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.72rem', color: 'var(--text-primary)' }}>
        Return: {d?.return?.toFixed(2)}%
      </div>
      <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)' }}>
        Density: {d?.density?.toFixed(4)}
      </div>
    </div>
  )
}

export default function MonteCarloChart({ varData }) {
  if (!varData) return null

  const mu    = (varData.mu_daily    || 0) / 100
  const sigma = (varData.sigma_daily || 1.5) / 100
  const var95 = (varData.var_95      || 2) / 100

  const dist = generateDistribution(mu, sigma)

  // Split into tail (loss) and normal regions
  const varThreshold = -(var95)

  return (
    <div style={{ width: '100%', height: 200 }}>
      <ResponsiveContainer>
        <AreaChart data={dist} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="normalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="rgba(99,179,237,0.3)" />
              <stop offset="95%" stopColor="rgba(99,179,237,0.02)" />
            </linearGradient>
            <linearGradient id="tailGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="rgba(248,113,113,0.4)" />
              <stop offset="95%" stopColor="rgba(248,113,113,0.02)" />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="2 6"
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />
          <XAxis
            dataKey="return"
            tickFormatter={v => `${v.toFixed(1)}%`}
            tick={{ fontFamily: "'Geist Mono', monospace", fontSize: 9, fill: 'var(--text-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
            tickCount={7}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />

          {/* VaR reference line */}
          <ReferenceLine
            x={parseFloat((varThreshold * 100).toFixed(3))}
            stroke="rgba(248,113,113,0.7)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            label={{
              value: `VaR 95%`,
              position: 'top',
              fill: 'var(--signal-loss)',
              fontFamily: "'Geist Mono', monospace",
              fontSize: 9,
            }}
          />

          {/* Normal distribution area */}
          <Area
            type="monotone"
            dataKey="density"
            stroke="rgba(99,179,237,0.7)"
            strokeWidth={1.5}
            fill="url(#normalGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
