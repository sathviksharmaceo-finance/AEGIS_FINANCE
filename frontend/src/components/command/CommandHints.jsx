import { motion } from 'framer-motion'

const ALL_COMMANDS = [
  { cmd: '/dcf',          desc: 'Discounted Cash Flow valuation',      desk: 'ib',       example: '/dcf AAPL' },
  { cmd: '/lbo',          desc: 'Leveraged Buyout model',              desk: 'ib',       example: '/lbo MSFT' },
  { cmd: '/cim',          desc: 'Confidential Information Memo',       desk: 'ib',       example: '/cim NVDA' },
  { cmd: '/comps',        desc: 'Comparable company analysis',         desk: 'core',     example: '/comps GOOGL' },
  { cmd: '/one-pager',    desc: 'Company one-pager brief',             desk: 'core',     example: '/one-pager TSLA' },
  { cmd: '/earnings',     desc: 'Earnings call analysis',              desk: 'research', example: '/earnings AAPL' },
  { cmd: '/coverage',     desc: 'Initiate equity research coverage',   desk: 'research', example: '/coverage META' },
  { cmd: '/morning-note', desc: 'Pre-market morning note',             desk: 'research', example: '/morning-note JPM' },
  { cmd: '/ic-memo',      desc: 'Investment Committee memo',           desk: 'pe',       example: '/ic-memo MSFT' },
  { cmd: '/diligence',    desc: 'Due diligence checklist',             desk: 'pe',       example: '/diligence AMZN' },
  { cmd: '/source',       desc: 'Deal sourcing by criteria',           desk: 'pe',       example: '/source SaaS EBITDA 20M+' },
  { cmd: '/montecarlo',   desc: 'Monte Carlo risk simulation',         desk: 'quant',    example: '/montecarlo NVDA' },
  { cmd: '/var',          desc: 'Value at Risk analysis',              desk: 'quant',    example: '/var TSLA' },
  { cmd: '/stress-test',  desc: 'Macro stress test',                   desk: 'quant',    example: '/stress-test AAPL recession' },
  { cmd: '/client-review',desc: 'Client portfolio review',             desk: 'wealth',   example: '/client-review John Smith' },
  { cmd: '/debate',       desc: 'Multi-agent investor debate',         desk: 'agents',   example: '/debate AAPL' },
]

const DESK_COLORS = {
  ib:       'var(--accent-blue)',
  core:     'var(--accent-cyan)',
  research: 'var(--accent-indigo)',
  pe:       'var(--signal-profit)',
  quant:    'var(--signal-warn)',
  wealth:   '#c084fc',
  agents:   'var(--accent-blue)',
}

export default function CommandHints({ filter, activeDesk, onSelect }) {
  const filtered = ALL_COMMANDS.filter(c =>
    c.cmd.startsWith(filter.toLowerCase())
  ).slice(0, 8)

  if (!filtered.length) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.15, ease: [0.16,1,0.3,1] }}
      style={{
        position: 'absolute',
        bottom: 'calc(100% + 8px)',
        left: 0, right: 0,
        background: 'rgba(11, 11, 20, 0.98)',
        border: '1px solid var(--border-dim)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        boxShadow: '0 -8px 32px rgba(0,0,0,0.6)',
        backdropFilter: 'blur(40px)',
        zIndex: 100,
      }}
    >
      {filtered.map((item, i) => (
        <div
          key={item.cmd}
          onClick={() => onSelect(item.cmd)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '9px 16px',
            cursor: 'pointer',
            borderBottom: i < filtered.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            transition: 'background 100ms',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-glass-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          {/* Command */}
          <span style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.78rem',
            color: DESK_COLORS[item.desk] || 'var(--accent-blue)',
            minWidth: 130,
            flexShrink: 0,
          }}>
            {item.cmd}
          </span>

          {/* Description */}
          <span style={{
            fontFamily: "'Geist', sans-serif",
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            flex: 1,
          }}>
            {item.desc}
          </span>

          {/* Example */}
          <span style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.62rem',
            color: 'var(--text-muted)',
            letterSpacing: '0.02em',
          }}>
            {item.example}
          </span>
        </div>
      ))}
    </motion.div>
  )
}
