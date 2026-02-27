import AnalysisCard, { Section, AnalysisProse } from '../output/AnalysisCard'

export default function WealthDesk({ data, commandType }) {
  if (commandType === 'client-review') return <ClientReview data={data} />
  if (commandType === 'rebalance') return <Rebalance data={data} />
  return null
}

function ClientReview({ data }) {
  const sections = [
    { key:'portfolio_summary',       label:'Portfolio Summary' },
    { key:'performance_review',      label:'Performance Review' },
    { key:'asset_allocation_review', label:'Asset Allocation Review' },
    { key:'rebalancing_suggestions', label:'Rebalancing Suggestions' },
    { key:'tax_opportunities',       label:'Tax Opportunities' },
    { key:'planning_notes',          label:'Planning Notes' },
  ]

  return (
    <AnalysisCard
      title={`${data.client_name} — Portfolio Review`}
      subtitle="Wealth Management · Advisory Session"
      badge="WM"
      badgeClass="badge-blue"
    >
      {sections.map((s, i) => (
        data[s.key] && (
          <Section key={s.key} title={s.label} index={i}>
            <p style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.65 }}>{data[s.key]}</p>
          </Section>
        )
      ))}
      {data.action_items?.length > 0 && (
        <Section title="Action Items" index={6} accent>
          {data.action_items.map((item, i) => (
            <div key={i} style={{ display:'flex', gap:10, padding:'7px 0', borderBottom:'1px solid rgba(255,255,255,0.03)' }}>
              <span style={{
                fontFamily:"'Geist Mono',monospace", fontSize:'0.62rem',
                background:'rgba(99,179,237,0.12)', color:'var(--accent-blue)',
                border:'1px solid var(--border-active)', borderRadius:3,
                padding:'1px 6px', flexShrink:0, height:'fit-content',
              }}>{i+1}</span>
              <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.8rem', color:'var(--text-primary)' }}>{item}</span>
            </div>
          ))}
        </Section>
      )}
    </AnalysisCard>
  )
}

function Rebalance({ data }) {
  return (
    <AnalysisCard
      title="Portfolio Rebalancing"
      subtitle="Tax-Efficient Optimization"
      badge="Rebalance"
      badgeClass="badge-blue"
    >
      <Section title="Drift Analysis" index={0}>
        <AnalysisProse text={data.drift_analysis} />
      </Section>
      <Section title="Required Trades" index={1}>
        {(data.trades_required || []).map((t, i) => (
          <div key={i} style={{
            display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'9px 0', borderBottom:'1px solid rgba(255,255,255,0.04)',
          }}>
            <div style={{ display:'flex', gap:12, alignItems:'center' }}>
              <span className={`badge ${t.action === 'BUY' ? 'badge-buy' : 'badge-sell'}`}>{t.action}</span>
              <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.82rem', color:'var(--text-primary)' }}>{t.ticker}</span>
              <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.78rem', color:'var(--accent-blue)' }}>{t.amount}</span>
            </div>
            <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.75rem', color:'var(--text-muted)' }}>{t.rationale}</span>
          </div>
        ))}
      </Section>
      <Section title="Tax Impact" index={2}>
        <AnalysisProse text={data.tax_impact} />
      </Section>
    </AnalysisCard>
  )
}
