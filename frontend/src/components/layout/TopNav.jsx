import { motion } from 'framer-motion'

const DESKS = [
  { id: 'core',     label: 'Core',     abbr: 'FA' },
  { id: 'ib',       label: 'IB',       abbr: 'IB' },
  { id: 'pe',       label: 'PE',       abbr: 'PE' },
  { id: 'research', label: 'Research', abbr: 'ER' },
  { id: 'wealth',   label: 'Wealth',   abbr: 'WM' },
  { id: 'quant',    label: 'Quant',    abbr: 'QR' },
  { id: 'agents',   label: 'Agents',   abbr: 'AI' },
]

export default function TopNav({ activeDesk, onDeskChange, onLogout }) {
  return (
    <nav style={{
      height: 52,
      borderBottom: '1px solid var(--border-subtle)',
      display: 'flex',
      alignItems: 'center',
      paddingInline: 24,
      gap: 0,
      position: 'relative',
      zIndex: 20,
      background: 'rgba(2,2,7,0.9)',
      backdropFilter: 'blur(24px)',
    }}>
      {/* Wordmark */}
      <div style={{
        fontFamily: "'Geist', sans-serif",
        fontWeight: 700,
        fontSize: '1rem',
        letterSpacing: '-0.03em',
        color: 'var(--text-bright)',
        marginRight: 36,
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}>
        <span style={{ color: 'var(--accent-blue)' }}>Æ</span>EGIS
      </div>

      {/* Desk tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
        {DESKS.map((desk) => {
          const isActive = activeDesk === desk.id
          return (
            <button
              key={desk.id}
              onClick={() => onDeskChange(desk.id)}
              style={{
                position: 'relative',
                padding: '6px 14px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                borderRadius: 6,
                transition: 'color 150ms',
              }}
            >
              <span style={{
                fontFamily: "'Geist', sans-serif",
                fontSize: '0.78rem',
                fontWeight: isActive ? 500 : 400,
                color: isActive ? 'var(--text-bright)' : 'var(--text-secondary)',
                transition: 'color 150ms',
                position: 'relative',
                zIndex: 1,
              }}>
                {desk.label}
              </span>
              {/* Active indicator — slides under */}
              {isActive && (
                <motion.div
                  layoutId="deskIndicator"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-dim)',
                    borderRadius: 6,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
        {/* Status dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 5, height: 5, borderRadius: '50%',
            background: 'var(--signal-profit)',
            boxShadow: '0 0 6px var(--signal-profit)',
            animation: 'navPulse 3s ease-in-out infinite',
          }} />
          <style>{`@keyframes navPulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
          <span style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.6rem',
            letterSpacing: '0.08em',
            color: 'var(--text-muted)',
          }}>LIVE</span>
        </div>

        {/* Logout */}
        <button
          onClick={onLogout}
          style={{
            background: 'transparent',
            border: '1px solid var(--border-subtle)',
            borderRadius: 5,
            padding: '4px 10px',
            cursor: 'pointer',
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.6rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            transition: 'color 150ms, border-color 150ms',
          }}
          onMouseEnter={e => { e.target.style.color = 'var(--signal-loss)'; e.target.style.borderColor = 'rgba(248,113,113,0.3)' }}
          onMouseLeave={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'var(--border-subtle)' }}
        >
          Exit
        </button>
      </div>
    </nav>
  )
}
