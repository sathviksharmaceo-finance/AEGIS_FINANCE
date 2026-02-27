import AnalysisCard, { Section, AnalysisProse } from '../output/AnalysisCard'
import { ratingBadge } from '../../utils/formatters'

export default function PEDesk({ data, commandType }) {
  if (commandType === 'ic-memo')  return <ICMemo data={data} />
  if (commandType === 'diligence') return <Diligence data={data} />
  if (commandType === 'source')   return <DealSource data={data} />
  return null
}

function ICMemo({ data }) {
  const sections = [
    { key:'executive_summary',  label:'Executive Summary' },
    { key:'company_overview',   label:'Company Overview' },
    { key:'market_analysis',    label:'Market Analysis' },
    { key:'financial_analysis', label:'Financial Analysis' },
    { key:'returns_analysis',   label:'Returns Analysis' },
    { key:'risk_factors',       label:'Risk Factors' },
    { key:'conclusion',         label:'Conclusion' },
  ]

  return (
    <AnalysisCard
      title={`${data.company} — Investment Committee Memo`}
      subtitle={`${data.deal_type?.toUpperCase()} · Confidential`}
      badge={data.recommendation}
      badgeClass={ratingBadge(data.recommendation)}
    >
      {/* Conviction header */}
      <div style={{
        display:'flex', gap:12, marginBottom:20,
        padding:'12px 16px',
        background: data.recommendation === 'BUY' ? 'rgba(52,211,153,0.06)' : 'rgba(248,113,113,0.06)',
        border: `1px solid ${data.recommendation === 'BUY' ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
        borderRadius:'var(--radius-sm)',
      }}>
        <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)' }}>
          Conviction: <strong style={{ color:'var(--text-primary)' }}>{data.conviction}</strong>
        </span>
        <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)' }}>
          Deal Type: <strong style={{ color:'var(--text-primary)' }}>{data.deal_type}</strong>
        </span>
      </div>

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

const SIGNAL = { GREEN:'var(--signal-profit)', AMBER:'var(--signal-warn)', RED:'var(--signal-loss)' }

function Diligence({ data }) {
  const areas = [
    { key:'commercial_dd',  label:'Commercial DD' },
    { key:'financial_dd',   label:'Financial DD' },
    { key:'operational_dd', label:'Operational DD' },
    { key:'management_dd',  label:'Management DD' },
  ]

  return (
    <AnalysisCard
      title={`${data.company} — Due Diligence`}
      subtitle="Structured Diligence Checklist"
      badge={data.overall_assessment}
      badgeClass={data.overall_assessment === 'GREEN' ? 'badge-buy' : data.overall_assessment === 'RED' ? 'badge-sell' : 'badge-warn'}
    >
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
        {areas.map((area, i) => {
          const d = data[area.key] || {}
          const score = d.score || 0
          return (
            <Section key={area.key} title={area.label} index={i}>
              {/* Score bar */}
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                <div style={{ flex:1, height:3, background:'var(--border-subtle)', borderRadius:2, overflow:'hidden' }}>
                  <div style={{
                    height:'100%',
                    width:`${score * 10}%`,
                    background: score >= 7 ? 'var(--signal-profit)' : score >= 5 ? 'var(--signal-warn)' : 'var(--signal-loss)',
                    borderRadius:2,
                    transition:'width 600ms ease',
                  }} />
                </div>
                <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.72rem', color:'var(--text-primary)', minWidth:24 }}>
                  {score}/10
                </span>
              </div>
              <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.77rem', color:'var(--text-secondary)', lineHeight:1.6, marginBottom:6 }}>
                {d.findings}
              </p>
              {(d.flags || []).map((f, fi) => (
                <div key={fi} style={{ display:'flex', gap:6, marginBottom:3 }}>
                  <span style={{ color:'var(--signal-warn)', fontSize:'0.7rem' }}>⚠</span>
                  <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.72rem', color:'var(--signal-warn)' }}>{f}</span>
                </div>
              ))}
            </Section>
          )
        })}
      </div>
      <Section title="Key Questions for Management" index={4}>
        {(data.key_questions || []).map((q, i) => (
          <div key={i} style={{ display:'flex', gap:10, marginBottom:6 }}>
            <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.7rem', color:'var(--accent-blue)' }}>Q{i+1}</span>
            <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-secondary)' }}>{q}</span>
          </div>
        ))}
      </Section>
      <Section title="Recommendation" index={5}>
        <AnalysisProse text={data.recommendation} />
      </Section>
    </AnalysisCard>
  )
}

function DealSource({ data }) {
  return (
    <AnalysisCard
      title="Deal Sourcing"
      subtitle={data.criteria}
      badge="PE Pipeline"
      badgeClass="badge-blue"
    >
      <Section title="Market Context" index={0}>
        <AnalysisProse text={data.market_context} />
      </Section>
      <Section title={`${(data.opportunities||[]).length} Matching Opportunities`} index={1}>
        {(data.opportunities || []).map((opp, i) => (
          <div key={i} style={{
            background:'var(--bg-glass)',
            border:'1px solid var(--border-subtle)',
            borderRadius:'var(--radius-sm)',
            padding:'14px 16px',
            marginBottom:8,
          }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ fontFamily:"'Geist',sans-serif", fontWeight:500, color:'var(--text-primary)' }}>{opp.company_type}</span>
              <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.68rem', color:'var(--accent-blue)' }}>{opp.entry_multiple}</span>
            </div>
            <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.78rem', color:'var(--text-secondary)', lineHeight:1.5, marginBottom:4 }}>{opp.thesis}</p>
            <div style={{ display:'flex', gap:16 }}>
              <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.65rem', color:'var(--signal-profit)' }}>↑ {opp.return_potential}</span>
              <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.65rem', color:'var(--signal-loss)' }}>⚠ {opp.key_risk}</span>
            </div>
          </div>
        ))}
      </Section>
    </AnalysisCard>
  )
}
