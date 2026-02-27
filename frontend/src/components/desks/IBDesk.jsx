import { motion } from 'framer-motion'
import AnalysisCard, { Section, MetricRow, AnalysisProse } from '../output/AnalysisCard'
import { fmtMM, fmtPct, fmtPctAbs, fmtMultiple, fmtNum, pctColor } from '../../utils/formatters'
import { useCounter } from '../../hooks/useCounter'
import DCFChart from '../charts/DCFChart'
import WaterfallChart from '../charts/WaterfallChart'

export default function IBDesk({ data, commandType }) {
  if (commandType === 'dcf') return <DCFOutput data={data} />
  if (commandType === 'lbo') return <LBOOutput data={data} />
  if (commandType === 'cim') return <CIMOutput data={data} />
  return null
}

// ── DCF ───────────────────────────────────────────────────────
function DCFOutput({ data }) {
  const upside = useCounter(data.upside_pct || 0, 800, 1)
  const impliedPrice = useCounter(data.implied_price || 0, 700, 2)
  const isUndervalued = (data.upside_pct || 0) > 0

  return (
    <AnalysisCard
      title={`${data.ticker} — DCF Valuation`}
      subtitle={`WACC ${fmtPctAbs(data.wacc_used * 100)} · Risk-Free ${fmtPctAbs(data.risk_free_rate * 100)} · 5Y Explicit Period`}
      badge={isUndervalued ? 'Undervalued' : 'Overvalued'}
      badgeClass={isUndervalued ? 'badge-buy' : 'badge-sell'}
    >
      {/* Hero metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        <HeroMetric label="Implied Price" value={`$${impliedPrice.toFixed(2)}`} accent />
        <HeroMetric label="Current Price" value={`$${fmtNum(data.current_price, 2)}`} />
        <HeroMetric
          label="Upside / Downside"
          value={`${upside >= 0 ? '+' : ''}${upside.toFixed(1)}%`}
          positive={isUndervalued}
          negative={!isUndervalued}
        />
      </div>

      {/* UFCF Bridge table */}
      <Section title="Unlevered Free Cash Flow Bridge ($M)" index={0}>
        <DCFChart bridge={data.bridge} />
        <div style={{ height: 12 }} />
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Revenue</th>
                <th>EBITDA</th>
                <th>EBIT</th>
                <th>NOPAT</th>
                <th>CapEx</th>
                <th>UFCF</th>
              </tr>
            </thead>
            <tbody>
              {(data.bridge || []).map(row => (
                <tr key={row.year}>
                  <td>Y{row.year}</td>
                  <td>{fmtMM(row.revenue)}</td>
                  <td>{fmtMM(row.ebitda)}</td>
                  <td>{fmtMM(row.ebit)}</td>
                  <td>{fmtMM(row.nopat)}</td>
                  <td style={{ color:'var(--signal-loss)' }}>({fmtMM(row.capex)})</td>
                  <td style={{ color:'var(--signal-profit)', fontWeight:600 }}>{fmtMM(row.ufcf)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Sensitivity matrix */}
      {data.sensitivity?.length > 0 && (
        <Section title="Sensitivity Matrix — Terminal Value ($M) · WACC vs. Terminal Growth" index={1}>
          <SensitivityMatrix matrix={data.sensitivity} baseWacc={data.wacc_used} />
        </Section>
      )}

      <Section title="Analyst Commentary" index={2}>
        <AnalysisProse text={data.analysis} />
      </Section>
    </AnalysisCard>
  )
}

function SensitivityMatrix({ matrix }) {
  if (!matrix?.length) return null
  const headers = Object.keys(matrix[0]).filter(k => k !== 'growth')

  return (
    <div style={{ overflowX:'auto' }}>
      <table style={{ borderCollapse:'collapse', width:'100%' }}>
        <thead>
          <tr>
            <th style={{ padding:'6px 12px', background:'var(--bg-elevated)', fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', border:'1px solid var(--border-subtle)' }}>
              g \ WACC
            </th>
            {headers.map(h => (
              <th key={h} style={{ padding:'6px 12px', background:'var(--bg-elevated)', fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--accent-blue)', border:'1px solid var(--border-subtle)', textAlign:'center' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <td style={{ padding:'6px 12px', fontFamily:"'Geist Mono',monospace", fontSize:'0.7rem', color:'var(--accent-blue)', background:'var(--bg-elevated)', border:'1px solid var(--border-subtle)', fontWeight:600 }}>
                {row.growth}
              </td>
              {headers.map(h => {
                const val = row[h]
                const num = parseFloat(val)
                const isNA = val === 'N/A' || isNaN(num)
                const midIdx = Math.floor(headers.length / 2)
                const isCenter = headers.indexOf(h) === midIdx && i === Math.floor(matrix.length / 2)
                return (
                  <td key={h} style={{
                    padding:'6px 12px',
                    fontFamily:"'Geist Mono',monospace",
                    fontSize:'0.72rem',
                    textAlign:'center',
                    border:'1px solid var(--border-subtle)',
                    background: isCenter ? 'rgba(99,179,237,0.08)' : isNA ? 'rgba(248,113,113,0.04)' : 'transparent',
                    color: isNA ? 'var(--text-muted)' : isCenter ? 'var(--accent-blue)' : 'var(--text-primary)',
                    fontWeight: isCenter ? 600 : 400,
                  }}>
                    {isNA ? 'N/A' : fmtMM(num)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── LBO ───────────────────────────────────────────────────────
function LBOOutput({ data }) {
  const irr  = useCounter(data.irr  || 0, 800, 1)
  const moic = useCounter(data.moic || 0, 700, 2)
  const greenIRR = (data.irr || 0) >= 20

  return (
    <AnalysisCard
      title={`${data.ticker} — LBO Model`}
      subtitle="5-Year Hold · Goldman Standard Waterfall"
      badge={greenIRR ? `${data.irr?.toFixed(1)}% IRR` : `${data.irr?.toFixed(1)}% IRR`}
      badgeClass={greenIRR ? 'badge-buy' : 'badge-warn'}
    >
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12, marginBottom:20 }}>
        <HeroMetric label="IRR" value={`${irr.toFixed(1)}%`} positive={greenIRR} negative={!greenIRR} />
        <HeroMetric label="MOIC" value={`${moic.toFixed(2)}x`} positive={(data.moic||0) >= 2.5} accent={(data.moic||0) < 2.5} />
      </div>

      <Section title="Debt Waterfall Schedule ($M)" index={0}>
        <WaterfallChart schedule={data.schedule} />
        <div style={{ height: 12 }} />
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>EBITDA</th>
                <th>FCF</th>
                <th>Interest</th>
                <th>Paydown</th>
                <th>End Debt</th>
              </tr>
            </thead>
            <tbody>
              {(data.schedule || []).map(row => (
                <tr key={row.year}>
                  <td>Y{row.year}</td>
                  <td style={{ color:'var(--signal-profit)' }}>{fmtMM(row.ebitda)}</td>
                  <td>{fmtMM(row.fcf)}</td>
                  <td style={{ color:'var(--signal-loss)' }}>({fmtMM(row.interest)})</td>
                  <td style={{ color:'var(--accent-blue)' }}>{fmtMM(row.paydown)}</td>
                  <td style={{ color: row.end_debt < (data.schedule?.[0]?.end_debt || 999) * 0.5 ? 'var(--signal-profit)' : 'var(--text-primary)' }}>
                    {fmtMM(row.end_debt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Analyst Commentary" index={1}>
        <AnalysisProse text={data.analysis} />
      </Section>
    </AnalysisCard>
  )
}

// ── CIM ───────────────────────────────────────────────────────
function CIMOutput({ data }) {
  const sections = [
    { key:'executive_summary',    label:'Executive Summary' },
    { key:'business_overview',    label:'Business Overview' },
    { key:'market_opportunity',   label:'Market Opportunity' },
    { key:'financial_highlights', label:'Financial Highlights' },
    { key:'investment_thesis',    label:'Investment Thesis' },
    { key:'key_risks',            label:'Key Risks' },
  ]

  return (
    <AnalysisCard
      title={`${data.company} — Confidential Information Memorandum`}
      subtitle="M&A Process Document · Restricted Distribution"
      badge="CIM"
      badgeClass="badge-blue"
    >
      {sections.map((s, i) => (
        <Section key={s.key} title={s.label} index={i}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>
            {data[s.key]}
          </p>
        </Section>
      ))}
    </AnalysisCard>
  )
}

// ── Shared Hero Metric ────────────────────────────────────────
function HeroMetric({ label, value, positive, negative, accent }) {
  const color = positive ? 'var(--signal-profit)'
    : negative ? 'var(--signal-loss)'
    : accent ? 'var(--accent-blue)'
    : 'var(--text-bright)'

  return (
    <div style={{
      background:'var(--bg-glass)',
      border:'1px solid var(--border-subtle)',
      borderRadius:'var(--radius-md)',
      padding:'16px 18px',
      textAlign:'center',
    }}>
      <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.5rem', fontWeight:600, color, letterSpacing:'-0.02em' }}>
        {value}
      </div>
      <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:4 }}>
        {label}
      </div>
    </div>
  )
}
