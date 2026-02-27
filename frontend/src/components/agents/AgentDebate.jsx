import { motion } from 'framer-motion'
import AnalysisCard, { Section, AnalysisProse } from '../output/AnalysisCard'
import { stanceBadge } from '../../utils/formatters'

const AGENT_CONFIG = {
  Damodaran: {
    title: 'Prof. Damodaran',
    subtitle: 'Dean of Valuation · NYU Stern',
    icon: '∂',
    color: 'var(--accent-blue)',
    bg: 'rgba(99,179,237,0.05)',
    border: 'rgba(99,179,237,0.15)',
  },
  Graham: {
    title: 'B. Graham',
    subtitle: 'Intelligent Investor · Margin of Safety',
    icon: 'Σ',
    color: 'var(--signal-profit)',
    bg: 'rgba(52,211,153,0.05)',
    border: 'rgba(52,211,153,0.15)',
  },
  Quant: {
    title: 'Quant Sys',
    subtitle: 'Systematic · Two Sigma / Citadel',
    icon: 'λ',
    color: 'var(--signal-warn)',
    bg: 'rgba(251,191,36,0.05)',
    border: 'rgba(251,191,36,0.15)',
  },
}

export default function AgentDebate({ data }) {
  const agents = data.agents || []
  const overallColor = {
    BUY:  'var(--signal-profit)',
    SELL: 'var(--signal-loss)',
    HOLD: 'var(--signal-neutral)',
  }[data.overall_stance] || 'var(--text-secondary)'

  return (
    <div>
      {/* Overall synthesis card */}
      <AnalysisCard
        title={`${data.ticker} — Multi-Agent Debate`}
        subtitle={data.question}
        badge={data.overall_stance}
        badgeClass={stanceBadge(data.overall_stance)}
      >
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
          <Section title="Consensus" index={0}>
            <AnalysisProse text={data.consensus} />
          </Section>
          <Section title="Point of Disagreement" index={1}>
            <AnalysisProse text={data.disagreement} />
          </Section>
        </div>
        <Section title="Synthesis" index={2} accent>
          <AnalysisProse text={data.final_synthesis} />
        </Section>
      </AnalysisCard>

      {/* Three agent cards side by side */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
        {agents.map((agent, i) => {
          const config = AGENT_CONFIG[agent.agent] || {
            title: agent.agent,
            subtitle: '',
            icon: '?',
            color: 'var(--text-accent)',
            bg: 'var(--bg-glass)',
            border: 'var(--border-subtle)',
          }

          return (
            <motion.div
              key={agent.agent}
              initial={{ opacity:0, y:16 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay: i * 0.12, duration:0.45, ease:[0.16,1,0.3,1] }}
              style={{
                background: config.bg,
                border: `1px solid ${config.border}`,
                borderRadius: 'var(--radius-lg)',
                padding: 20,
                borderTop: `2px solid ${config.color}`,
              }}
            >
              {/* Agent header */}
              <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:16 }}>
                <div style={{
                  width:36, height:36,
                  background:`rgba(${config.color.includes('blue') ? '99,179,237' : config.color.includes('profit') ? '52,211,153' : '251,191,36'},0.12)`,
                  border:`1px solid ${config.border}`,
                  borderRadius:'var(--radius-sm)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:"'Geist Mono',monospace",
                  fontSize:'1rem',
                  color: config.color,
                  flexShrink:0,
                }}>
                  {config.icon}
                </div>
                <div>
                  <div style={{ fontFamily:"'Geist',sans-serif", fontWeight:600, fontSize:'0.88rem', color:'var(--text-bright)' }}>
                    {config.title}
                  </div>
                  <div style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.65rem', color:'var(--text-muted)', marginTop:1 }}>
                    {config.subtitle}
                  </div>
                </div>
              </div>

              {/* Stance + Conviction */}
              <div style={{ display:'flex', gap:8, marginBottom:14 }}>
                <span className={`badge ${stanceBadge(agent.stance)}`}>{agent.stance}</span>
                <span style={{
                  fontFamily:"'Geist Mono',monospace",
                  fontSize:'0.6rem',
                  letterSpacing:'0.08em',
                  color:'var(--text-muted)',
                  display:'flex', alignItems:'center',
                }}>
                  {agent.conviction} Conviction
                </span>
              </div>

              {/* Core argument */}
              <p style={{
                fontFamily:"'Geist',sans-serif",
                fontSize:'0.8rem',
                color:'var(--text-secondary)',
                lineHeight:1.65,
                marginBottom:14,
              }}>
                {agent.core_argument}
              </p>

              {/* Key metrics */}
              {Object.keys(agent.key_metrics || {}).length > 0 && (
                <div style={{
                  background:'rgba(0,0,0,0.2)',
                  borderRadius:'var(--radius-sm)',
                  padding:'10px 12px',
                  marginBottom:12,
                }}>
                  {Object.entries(agent.key_metrics).slice(0,4).map(([k, v]) => (
                    <div key={k} style={{
                      display:'flex', justifyContent:'space-between',
                      padding:'3px 0',
                    }}>
                      <span style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.72rem', color:'var(--text-muted)' }}>{k}</span>
                      <span style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.72rem', color:config.color }}>{String(v)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Risks */}
              <div style={{
                borderTop:'1px solid var(--border-subtle)',
                paddingTop:10,
                fontFamily:"'Geist',sans-serif",
                fontSize:'0.73rem',
                color:'var(--text-muted)',
                lineHeight:1.5,
              }}>
                <span style={{ color:'var(--signal-loss)', marginRight:4 }}>⚠</span>
                {agent.risks}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
