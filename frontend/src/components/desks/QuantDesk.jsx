import { motion } from 'framer-motion'
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts'
import AnalysisCard, { Section, MetricRow, AnalysisProse } from '../output/AnalysisCard'
import { useCounter } from '../../hooks/useCounter'
import { fmtPctAbs, fmtNum } from '../../utils/formatters'
import MonteCarloChart from '../charts/MonteCarloChart'

export default function QuantDesk({ data, commandType }) {
  if (commandType === 'montecarlo' || commandType === 'var') return <RiskOutput data={data} />
  if (commandType === 'stress-test') return <StressTest data={data} />
  return null
}

function RiskOutput({ data }) {
  const var95  = useCounter(data.var_95  || 0, 700, 2)
  const cvar95 = useCounter(data.cvar_95 || 0, 750, 2)
  const vol    = useCounter(data.vol_ann || 0, 650, 1)

  const riskLevel = data.var_95 > 4 ? 'High Risk' : data.var_95 > 2 ? 'Moderate Risk' : 'Low Risk'
  const riskColor = data.var_95 > 4 ? 'var(--signal-loss)' : data.var_95 > 2 ? 'var(--signal-warn)' : 'var(--signal-profit)'

  return (
    <AnalysisCard
      title={`${data.ticker} — Risk Analysis`}
      subtitle={`Monte Carlo · ${(data.simulations || 10000).toLocaleString()} Simulations · 95% Confidence`}
      badge={riskLevel}
      badgeClass={data.var_95 > 4 ? 'badge-sell' : data.var_95 > 2 ? 'badge-warn' : 'badge-buy'}
    >
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        <RiskGauge label="VaR 95%" value={var95} color={riskColor} suffix="%" desc="Max daily loss" />
        <RiskGauge label="CVaR 95%" value={cvar95} color="var(--signal-loss)" suffix="%" desc="Expected shortfall" />
        <RiskGauge label="Ann. Volatility" value={vol} color="var(--signal-warn)" suffix="%" desc="1Y annualized" />
      </div>

      <Section title="Return Distribution · 95% VaR Threshold" index={0}>
        <MonteCarloChart varData={data} />
      </Section>

      <Section title="Risk Benchmarks" index={1}>
        {[
          { label:'VaR (95%)',    val: `${fmtNum(data.var_95, 2)}%`,  ok: (data.var_95||0) < 2.5 },
          { label:'CVaR (95%)',   val: `${fmtNum(data.cvar_95, 2)}%`, ok: (data.cvar_95||0) < 3.5 },
          { label:'Ann. Vol',     val: `${fmtNum(data.vol_ann, 1)}%`, ok: (data.vol_ann||0) < 25 },
          { label:'Daily μ',      val: `${fmtNum(data.mu_daily, 3)}%`, ok: (data.mu_daily||0) > 0 },
          { label:'Daily σ',      val: `${fmtNum(data.sigma_daily, 3)}%`, ok: (data.sigma_daily||0) < 2 },
          { label:'Simulations',  val: (data.simulations||10000).toLocaleString(), ok: true },
        ].map(row => (
          <MetricRow
            key={row.label}
            label={row.label}
            value={row.val}
            positive={row.ok}
            negative={!row.ok}
          />
        ))}
      </Section>

      <Section title="Risk Interpretation" index={2}>
        <AnalysisProse text={data.interpretation} />
      </Section>
    </AnalysisCard>
  )
}

function RiskGauge({ label, value, color, suffix, desc }) {
  return (
    <div style={{
      textAlign:'center',
      padding:'20px 14px',
      background:'var(--bg-glass)',
      border:'1px solid var(--border-subtle)',
      borderRadius:'var(--radius-md)',
    }}>
      <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.8rem', fontWeight:600, color, letterSpacing:'-0.03em' }}>
        {value.toFixed(suffix === '%' && label.includes('Vol') ? 1 : 2)}{suffix}
      </div>
      <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:4 }}>
        {label}
      </div>
      <div style={{ fontFamily:"'Geist',sans-serif", fontSize:'0.68rem', color:'var(--text-muted)', marginTop:2 }}>
        {desc}
      </div>
    </div>
  )
}

function StressTest({ data }) {
  const impact = data.impact_pct || 0
  const isNeg = impact < 0
  const assumptions = data.assumptions || {}

  return (
    <AnalysisCard
      title={`${data.ticker} — Stress Test`}
      subtitle={data.description || data.scenario}
      badge={data.scenario}
      badgeClass={isNeg ? 'badge-sell' : 'badge-buy'}
    >
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        {[
          { label:'Base TV', val:`$${fmtNum(data.base_tv_mm, 0)}M`, color:'var(--text-primary)' },
          { label:'Stressed TV', val:`$${fmtNum(data.stressed_tv_mm, 0)}M`, color: isNeg ? 'var(--signal-loss)' : 'var(--signal-profit)' },
          { label:'Impact', val:`${impact >= 0 ? '+' : ''}${fmtNum(impact, 1)}%`, color: isNeg ? 'var(--signal-loss)' : 'var(--signal-profit)' },
        ].map(m => (
          <div key={m.label} style={{ textAlign:'center', padding:'16px', background:'var(--bg-glass)', border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-md)' }}>
            <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'1.3rem', fontWeight:600, color:m.color }}>{m.val}</div>
            <div style={{ fontFamily:"'Geist Mono',monospace", fontSize:'0.6rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--text-muted)', marginTop:4 }}>{m.label}</div>
          </div>
        ))}
      </div>

      <Section title="Scenario Assumptions" index={0}>
        {[
          { label:'Revenue Shock',   val:`${fmtNum(assumptions.revenue_shock_pct, 1)}%` },
          { label:'Margin Shock',    val:`${fmtNum(assumptions.margin_shock_pp, 1)}pp` },
          { label:'WACC Shock',      val:`+${fmtNum(assumptions.wacc_shock_bps, 0)}bps` },
          { label:'Stressed WACC',   val:`${fmtNum(assumptions.stressed_wacc, 2)}%` },
          { label:'Stressed Growth', val:`${fmtNum(assumptions.stressed_growth, 2)}%` },
        ].map(row => (
          <MetricRow key={row.label} label={row.label} value={row.val} negative={row.val?.includes('-') || row.val?.includes('+')} />
        ))}
      </Section>
    </AnalysisCard>
  )
}
