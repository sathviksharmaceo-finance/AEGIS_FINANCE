import AnalysisCard, { Section, AnalysisProse } from '../output/AnalysisCard'
import { ratingBadge, fmtPct } from '../../utils/formatters'

export default function ResearchDesk({ data, commandType }) {
  if (commandType === 'earnings')     return <Earnings data={data} />
  if (commandType === 'coverage')     return <Coverage data={data} />
  if (commandType === 'morning-note') return <MorningNote data={data} />
  return null
}

function Earnings({ data }) {
  return (
    <AnalysisCard
      title={`${data.ticker} — Earnings Analysis`}
      subtitle={data.quarter}
      badge={data.rating}
      badgeClass={ratingBadge(data.rating)}
    >
      <Section title="Headline" index={0}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.95rem', fontWeight:500, color:'var(--text-primary)', lineHeight:1.5 }}>
          {data.headline}
        </p>
      </Section>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Section title="Revenue" index={1}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>{data.revenue_analysis}</p>
        </Section>
        <Section title="Earnings & Margins" index={2}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>{data.earnings_analysis}</p>
        </Section>
      </div>
      <Section title="Guidance Changes" index={3} accent>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>{data.guidance_changes}</p>
      </Section>
      <Section title="Management Tone" index={4}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>{data.management_tone}</p>
      </Section>
      <Section title="Catalyst Watch" index={5}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>{data.catalyst_watch}</p>
      </Section>
      <Section title="Price Target & Rationale" index={6}>
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:10 }}>
          <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.4rem', fontWeight:600, color:'var(--accent-blue)' }}>
            ${data.price_target?.toFixed(2)}
          </span>
          <span className={`badge ${ratingBadge(data.rating)}`}>{data.rating}</span>
        </div>
        <AnalysisProse text={data.rationale} />
      </Section>
    </AnalysisCard>
  )
}

function Coverage({ data }) {
  const upside = data.upside_pct || 0
  const cases = [
    { key:'bull_case', label:'Bull Case', color:'var(--signal-profit)' },
    { key:'base_case', label:'Base Case', color:'var(--accent-blue)' },
    { key:'bear_case', label:'Bear Case', color:'var(--signal-loss)' },
  ]

  return (
    <AnalysisCard
      title={`${data.ticker} — Initiating Coverage`}
      subtitle={data.company_name}
      badge={data.rating}
      badgeClass={ratingBadge(data.rating)}
    >
      {/* Hero */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        <div style={{ textAlign:'center', padding:'16px', background:'var(--bg-glass)', border:'1px solid var(--border-active)', borderRadius:'var(--radius-md)' }}>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.4rem', fontWeight:600, color:'var(--accent-blue)' }}>${data.price_target?.toFixed(0)}</div>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:3 }}>Price Target</div>
        </div>
        <div style={{ textAlign:'center', padding:'16px', background:'var(--bg-glass)', border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-md)' }}>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.4rem', fontWeight:600, color:'var(--text-primary)' }}>${data.current_price?.toFixed(0)}</div>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:3 }}>Current Price</div>
        </div>
        <div style={{ textAlign:'center', padding:'16px', background:'var(--bg-glass)', border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-md)' }}>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.4rem', fontWeight:600, color: upside >= 0 ? 'var(--signal-profit)' : 'var(--signal-loss)' }}>
            {upside >= 0 ? '+' : ''}{upside?.toFixed(1)}%
          </div>
          <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:3 }}>Upside</div>
        </div>
      </div>

      <Section title="Investment Thesis" index={0}>
        <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>{data.investment_thesis}</p>
      </Section>

      {/* Bull / Base / Bear */}
      <Section title="Scenario Analysis" index={1}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
          {cases.map(c => {
            const sc = data[c.key] || {}
            return (
              <div key={c.key} style={{
                padding:'14px', background:'var(--bg-glass)',
                border:`1px solid var(--border-subtle)`,
                borderTop:`2px solid ${c.color}`,
                borderRadius:'var(--radius-sm)',
              }}>
                <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:c.color, marginBottom:6 }}>{c.label}</div>
                <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.1rem', fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}>${sc.target?.toFixed(0)}</div>
                <div style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.7rem', color:'var(--text-muted)', marginBottom:4 }}>P: {sc.probability}</div>
                <div style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.73rem', color:'var(--text-secondary)', lineHeight:1.5 }}>{sc.scenario}</div>
              </div>
            )
          })}
        </div>
      </Section>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <Section title="Key Catalysts" index={2}>
          {(data.key_catalysts || []).map((c, i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:5 }}>
              <span style={{ color:'var(--signal-profit)', fontSize:'0.7rem' }}>→</span>
              <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.78rem', color:'var(--text-secondary)' }}>{c}</span>
            </div>
          ))}
        </Section>
        <Section title="Key Risks" index={3}>
          {(data.key_risks || []).map((r, i) => (
            <div key={i} style={{ display:'flex', gap:8, marginBottom:5 }}>
              <span style={{ color:'var(--signal-loss)', fontSize:'0.7rem' }}>⚠</span>
              <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.78rem', color:'var(--text-secondary)' }}>{r}</span>
            </div>
          ))}
        </Section>
      </div>
    </AnalysisCard>
  )
}

function MorningNote({ data }) {
  const fields = [
    { key:'headline',       label:'Headline' },
    { key:'overnight',      label:'Overnight Developments' },
    { key:'key_levels',     label:'Key Price Levels' },
    { key:'catalyst_today', label:'Today\'s Catalysts' },
    { key:'trade_idea',     label:'Trade Idea' },
    { key:'risk',           label:'Risk to Watch' },
  ]
  return (
    <AnalysisCard
      title={`${data.ticker} — Morning Note`}
      subtitle={data.date}
      badge="Pre-Market"
      badgeClass="badge-warn"
    >
      {fields.map((f, i) => (
        <Section key={f.key} title={f.label} index={i} accent={f.key === 'trade_idea'}>
          <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>
            {data[f.key]}
          </p>
        </Section>
      ))}
    </AnalysisCard>
  )
}
