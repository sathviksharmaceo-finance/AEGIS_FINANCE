import AnalysisCard, { Section, MetricRow, AnalysisProse } from '../output/AnalysisCard'
import { fmtMM, fmtPctAbs, fmtMultiple, fmtNum } from '../../utils/formatters'

export default function CoreDesk({ data, commandType }) {
  if (commandType === 'one-pager') return <OnePager data={data} />
  if (commandType === 'comps') return <Comps data={data} />
  return null
}

function OnePager({ data }) {
  return (
    <AnalysisCard
      title={data.company_name || data.ticker}
      subtitle={`${data.ticker} · ${data.sector}`}
      badge="One-Pager"
      badgeClass="badge-blue"
    >
      <Section title="Headline" index={0}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.9rem', fontWeight:500, color:'var(--text-primary)', lineHeight:1.5 }}>
          {data.headline}
        </p>
      </Section>
      <Section title="Business Overview" index={1}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>
          {data.business_overview}
        </p>
      </Section>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Section title="Financial Snapshot" index={2}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
            {data.financial_snapshot}
          </p>
        </Section>
        <Section title="Competitive Position" index={3}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
            {data.competitive_position}
          </p>
        </Section>
      </div>
      <Section title="Investment Highlights" index={4}>
        {(data.investment_highlights || []).map((h, i) => (
          <div key={i} style={{ display:'flex', gap:10, marginBottom:6 }}>
            <span style={{ color:'var(--signal-profit)', fontFamily:"'Geist Mono',monospace", fontSize:'0.7rem' }}>✓</span>
            <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)' }}>{h}</span>
          </div>
        ))}
      </Section>
      <Section title="Analyst Take" index={5}>
        <AnalysisProse text={data.analyst_take} />
      </Section>
    </AnalysisCard>
  )
}

function Comps({ data }) {
  const table = data.comps_table || []
  const range = data.implied_range || {}
  return (
    <AnalysisCard
      title="Comparable Company Analysis"
      subtitle={`${data.ticker} vs. Peers · Trading Multiples`}
      badge="Comps"
      badgeClass="badge-blue"
    >
      <Section title="Trading Multiples" index={0}>
        <div style={{ overflowX:'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Mkt Cap</th>
                <th>EV/EBITDA</th>
                <th>P/E</th>
                <th>EV/Rev</th>
                <th>EBITDA Mgn</th>
                <th>Rev Growth</th>
              </tr>
            </thead>
            <tbody>
              {table.map(row => (
                <tr key={row.ticker} className={row.is_target ? 'row-target' : ''}>
                  <td>
                    <div style={{ fontFamily:"'Geist Mono',monospace", fontWeight: row.is_target?600:400 }}>{row.ticker}</div>
                    <div style={{ fontSize:'0.68rem', color:'var(--text-muted)' }}>{row.name}</div>
                  </td>
                  <td>{fmtMM(row.market_cap_mm)}</td>
                  <td>{fmtMultiple(row.ev_ebitda)}</td>
                  <td>{fmtMultiple(row.pe_ratio)}</td>
                  <td>{fmtMultiple(row.ev_revenue)}</td>
                  <td>{fmtPctAbs(row.ebitda_margin_pct)}</td>
                  <td style={{ color: row.revenue_growth_pct > 0 ? 'var(--signal-profit)' : 'var(--signal-loss)' }}>
                    {fmtPctAbs(row.revenue_growth_pct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      {range.multiple_mid && (
        <Section title="Implied EV Range (25th–75th Pctile)" index={1}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
            {[
              { label:'Floor (25th %ile)', val: fmtMM(range.implied_ev_low_mm), sub: `${fmtMultiple(range.multiple_low)} EV/EBITDA` },
              { label:'Median', val: fmtMM(range.implied_ev_mid_mm), sub: `${fmtMultiple(range.multiple_mid)} EV/EBITDA`, highlight: true },
              { label:'Ceiling (75th %ile)', val: fmtMM(range.implied_ev_high_mm), sub: `${fmtMultiple(range.multiple_high)} EV/EBITDA` },
            ].map(item => (
              <div key={item.label} style={{
                background: item.highlight ? 'rgba(99,179,237,0.06)' : 'var(--bg-glass)',
                border: `1px solid ${item.highlight ? 'var(--border-active)' : 'var(--border-subtle)'}`,
                borderRadius:'var(--radius-sm)', padding:'12px 14px', textAlign:'center',
              }}>
                <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.1rem', fontWeight:600, color: item.highlight ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
                  {item.val}
                </div>
                <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.62rem', color:'var(--text-muted)', marginTop:4 }}>{item.sub}</div>
                <div style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.65rem', color:'var(--text-muted)', marginTop:2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section title="Analysis" index={2}>
        <AnalysisProse text={data.analysis} />
      </Section>
    </AnalysisCard>
  )
}
