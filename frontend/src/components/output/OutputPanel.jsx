import { motion, AnimatePresence } from 'framer-motion'
import IBDesk from '../desks/IBDesk'
import PEDesk from '../desks/PEDesk'
import ResearchDesk from '../desks/ResearchDesk'
import WealthDesk from '../desks/WealthDesk'
import QuantDesk from '../desks/QuantDesk'
import AgentDebate from '../agents/AgentDebate'
import CoreDesk from '../desks/CoreDesk'

const CMD_DESK_MAP = {
  'dcf':           IBDesk,
  'lbo':           IBDesk,
  'cim':           IBDesk,
  'comps':         CoreDesk,
  'one-pager':     CoreDesk,
  'ic-memo':       PEDesk,
  'diligence':     PEDesk,
  'source':        PEDesk,
  'earnings':      ResearchDesk,
  'coverage':      ResearchDesk,
  'morning-note':  ResearchDesk,
  'client-review': WealthDesk,
  'rebalance':     WealthDesk,
  'montecarlo':    QuantDesk,
  'var':           QuantDesk,
  'stress-test':   QuantDesk,
  'debate':        AgentDebate,
}

export default function OutputPanel({ result, commandType, error, loading, lastCommand }) {
  const DeskComponent = CMD_DESK_MAP[commandType]

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px 0 8px' }}>
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            {[80, 100, 60].map((w, i) => (
              <div key={i} className="shimmer" style={{
                height: i === 0 ? 80 : 40,
                borderRadius: 'var(--radius-md)',
                width: `${w}%`,
              }} />
            ))}
          </motion.div>
        )}

        {error && !loading && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              background: 'rgba(248,113,113,0.06)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 20px',
            }}
          >
            <div style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.6rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--signal-loss)',
              marginBottom: 6,
            }}>
              Error
            </div>
            <div style={{
              fontFamily: "'Geist', sans-serif",
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}>
              {error}
            </div>
          </motion.div>
        )}

        {result && !loading && DeskComponent && (
          <motion.div
            key={lastCommand}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <DeskComponent data={result} commandType={commandType} />
          </motion.div>
        )}

        {!result && !loading && !error && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ paddingTop: 40, textAlign: 'center' }}
          >
            <WelcomeState />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function WelcomeState() {
  const examples = [
    { cmd: '/dcf AAPL',      desc: 'Intrinsic value DCF' },
    { cmd: '/debate NVDA',   desc: 'Multi-agent debate' },
    { cmd: '/lbo MSFT',      desc: 'LBO returns model' },
    { cmd: '/coverage META', desc: 'Initiate coverage' },
    { cmd: '/montecarlo TSLA', desc: 'Risk simulation' },
    { cmd: '/ic-memo AMZN',  desc: 'IC memo' },
  ]

  return (
    <div>
      <div style={{
        fontFamily: "'Geist Mono', monospace",
        fontSize: '0.6rem',
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        marginBottom: 20,
      }}>
        Quick Start
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8,
      }}>
        {examples.map((ex, i) => (
          <motion.div
            key={ex.cmd}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.35, ease: [0.16,1,0.3,1] }}
            style={{
              background: 'var(--bg-glass)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              cursor: 'default',
              transition: 'border-color 150ms, background 150ms',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--border-dim)'
              e.currentTarget.style.background = 'var(--bg-glass-hover)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)'
              e.currentTarget.style.background = 'var(--bg-glass)'
            }}
          >
            <div style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.78rem',
              color: 'var(--accent-blue)',
              marginBottom: 4,
            }}>
              {ex.cmd}
            </div>
            <div style={{
              fontFamily: "'Geist', sans-serif",
              fontSize: '0.72rem',
              color: 'var(--text-muted)',
            }}>
              {ex.desc}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
