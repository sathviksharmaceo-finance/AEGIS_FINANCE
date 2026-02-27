import { motion } from 'framer-motion'

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  })
}

export function Section({ title, children, index = 0, accent = false }) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={sectionVariants}
      style={{ marginBottom: 20 }}
    >
      {title && (
        <div style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: '0.6rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: accent ? 'var(--accent-blue)' : 'var(--text-muted)',
          marginBottom: 8,
          paddingBottom: 6,
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          {title}
        </div>
      )}
      {children}
    </motion.div>
  )
}

export function MetricRow({ label, value, unit = '', positive, negative, highlight }) {
  const color = positive
    ? 'var(--signal-profit)'
    : negative
    ? 'var(--signal-loss)'
    : highlight
    ? 'var(--accent-blue)'
    : 'var(--text-primary)'

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '6px 0',
      borderBottom: '1px solid rgba(255,255,255,0.03)',
    }}>
      <span style={{
        fontFamily: "'Geist', sans-serif",
        fontSize: '0.78rem',
        color: 'var(--text-secondary)',
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: "'Geist Mono', monospace",
        fontSize: '0.82rem',
        fontWeight: 500,
        color,
      }}>
        {value}{unit}
      </span>
    </div>
  )
}

export function AnalysisProse({ text }) {
  if (!text) return null
  return (
    <div style={{
      background: 'rgba(99,179,237,0.04)',
      border: '1px solid rgba(99,179,237,0.1)',
      borderRadius: 'var(--radius-sm)',
      borderLeft: '2px solid var(--accent-blue)',
      padding: '12px 14px',
      fontFamily: "'Geist', sans-serif",
      fontSize: '0.82rem',
      lineHeight: 1.65,
      color: 'var(--text-secondary)',
    }}>
      {text}
    </div>
  )
}

export default function AnalysisCard({ title, subtitle, badge, badgeClass, children }) {
  return (
    <motion.div
      className="glass-card"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      style={{ padding: 24, marginBottom: 20 }}
    >
      {/* Card header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingBottom: 16,
        borderBottom: '1px solid var(--border-subtle)',
      }}>
        <div>
          <div style={{
            fontFamily: "'Geist', sans-serif",
            fontWeight: 600,
            fontSize: '1rem',
            letterSpacing: '-0.02em',
            color: 'var(--text-bright)',
          }}>
            {title}
          </div>
          {subtitle && (
            <div style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.65rem',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              marginTop: 3,
            }}>
              {subtitle}
            </div>
          )}
        </div>
        {badge && (
          <span className={`badge ${badgeClass || 'badge-blue'}`}>
            {badge}
          </span>
        )}
      </div>

      {children}
    </motion.div>
  )
}
