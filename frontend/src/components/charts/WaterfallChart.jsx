import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(11,11,20,0.98)',
      border: '1px solid var(--border-dim)',
      borderRadius: 'var(--radius-sm)',
      padding: '10px 14px',
      backdropFilter: 'blur(20px)',
    }}>
      <div style={{
        fontFamily: "'Geist Mono', monospace",
        fontSize: '0.65rem',
        letterSpacing: '0.08em',
        color: 'var(--text-muted)',
        marginBottom: 6,
        textTransform: 'uppercase',
      }}>
        Year {label}
      </div>
      {payload.map(p => (
        <div key={p.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 20, marginBottom: 3 }}>
          <span style={{ fontFamily: "'Geist', sans-serif", fontSize: '0.75rem', color: p.color }}>
            {p.name}
          </span>
          <span style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.75rem', color: 'var(--text-primary)' }}>
            ${p.value?.toFixed(0)}M
          </span>
        </div>
      ))}
    </div>
  )
}

export default function WaterfallChart({ schedule }) {
  if (!schedule?.length) return null

  const data = schedule.map(row => ({
    year:     row.year,
    EBITDA:   Math.round(row.ebitda),
    Debt:     Math.round(row.end_debt),
    Paydown:  Math.round(row.paydown),
    Interest: Math.round(row.interest),
  }))

  return (
    <div style={{ width: '100%', height: 220 }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="2 6"
            stroke="rgba(255,255,255,0.04)"
            vertical={false}
          />
          <XAxis
            dataKey="year"
            tickFormatter={v => `Y${v}`}
            tick={{ fontFamily: "'Geist Mono', monospace", fontSize: 10, fill: 'var(--text-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={v => `$${v}M`}
            tick={{ fontFamily: "'Geist Mono', monospace", fontSize: 10, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.62rem',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              paddingTop: 8,
            }}
          />
          {/* Remaining debt — red bars (declining = good) */}
          <Bar
            dataKey="Debt"
            fill="rgba(248,113,113,0.15)"
            stroke="rgba(248,113,113,0.4)"
            strokeWidth={1}
            radius={[3, 3, 0, 0]}
          />
          {/* Annual paydown — blue bars */}
          <Bar
            dataKey="Paydown"
            fill="rgba(99,179,237,0.2)"
            stroke="rgba(99,179,237,0.5)"
            strokeWidth={1}
            radius={[3, 3, 0, 0]}
          />
          {/* EBITDA growth line */}
          <Line
            dataKey="EBITDA"
            type="monotone"
            stroke="var(--signal-profit)"
            strokeWidth={2}
            dot={{ fill: 'var(--signal-profit)', r: 3, strokeWidth: 0 }}
            activeDot={{ fill: 'var(--signal-profit)', r: 5, strokeWidth: 2, stroke: 'var(--bg-void)' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
