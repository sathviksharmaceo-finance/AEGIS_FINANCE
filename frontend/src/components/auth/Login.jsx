import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { login } from '../../api/aegis'

export default function Login({ onLogin }) {
  const [creds, setCreds]   = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handleSubmit = async () => {
    if (!creds.username || !creds.password) return
    setLoading(true)
    setError('')
    try {
      const { data } = await login(creds.username, creds.password)
      localStorage.setItem('aegis_token', data.access_token)
      onLogin()
    } catch {
      setError('Invalid credentials. Use analyst / aegis2025')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--bg-void)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      {/* Animated mesh */}
      <div className="mesh-bg" />
      <div className="scanlines" />

      {/* Corner accents */}
      <div style={{
        position: 'absolute', top: 32, left: 32,
        width: 48, height: 48,
        borderTop: '1px solid var(--border-dim)',
        borderLeft: '1px solid var(--border-dim)',
        opacity: 0.6,
      }} />
      <div style={{
        position: 'absolute', bottom: 32, right: 32,
        width: 48, height: 48,
        borderBottom: '1px solid var(--border-dim)',
        borderRight: '1px solid var(--border-dim)',
        opacity: 0.6,
      }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: 400, position: 'relative', zIndex: 10 }}
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', marginBottom: 48 }}
        >
          {/* AEGIS wordmark */}
          <div style={{
            fontFamily: "'Geist', sans-serif",
            fontWeight: 700,
            fontSize: '3rem',
            letterSpacing: '-0.04em',
            color: 'var(--text-bright)',
            lineHeight: 1,
            position: 'relative',
            display: 'inline-block',
          }}>
            <span style={{ color: 'var(--accent-blue)' }}>Æ</span>EGIS
            {/* Glow behind */}
            <div style={{
              position: 'absolute',
              inset: -20,
              background: 'radial-gradient(circle, rgba(99,179,237,0.12) 0%, transparent 70%)',
              pointerEvents: 'none',
              zIndex: -1,
            }} />
          </div>
          <div style={{
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.6rem',
            letterSpacing: '0.25em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginTop: 8,
          }}>
            Advisory Engine for Global Institutional Strategy
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          className="glass-card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          style={{ padding: 32 }}
        >
          {/* System status */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--signal-profit)',
              boxShadow: '0 0 8px var(--signal-profit)',
              animation: 'pulse 2s ease-in-out infinite',
            }} />
            <span style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.65rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}>Systems Operational</span>
          </div>

          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>

          {/* Inputs */}
          {[
            { key: 'username', label: 'Operator ID', type: 'text', placeholder: 'analyst' },
            { key: 'password', label: 'Access Code', type: 'password', placeholder: '••••••••' },
          ].map((field, i) => (
            <motion.div
              key={field.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5, ease: [0.16,1,0.3,1] }}
              style={{ marginBottom: 16 }}
            >
              <label style={{
                display: 'block',
                fontFamily: "'Geist Mono', monospace",
                fontSize: '0.6rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: 6,
              }}>
                {field.label}
              </label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={creds[field.key]}
                onChange={e => setCreds(p => ({ ...p, [field.key]: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid var(--border-dim)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 14px',
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: '0.85rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'border-color 150ms',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--border-active)'}
                onBlur={e => e.target.style.borderColor = 'var(--border-dim)'}
              />
            </motion.div>
          ))}

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{
                  background: 'rgba(248,113,113,0.08)',
                  border: '1px solid rgba(248,113,113,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 12px',
                  marginBottom: 16,
                  fontFamily: "'Geist Mono', monospace",
                  fontSize: '0.72rem',
                  color: 'var(--signal-loss)',
                }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            onClick={handleSubmit}
            disabled={loading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            style={{
              width: '100%',
              padding: '11px',
              background: loading
                ? 'rgba(99,179,237,0.1)'
                : 'linear-gradient(135deg, rgba(99,179,237,0.18), rgba(129,140,248,0.14))',
              border: '1px solid var(--border-active)',
              borderRadius: 'var(--radius-sm)',
              color: loading ? 'var(--text-muted)' : 'var(--accent-blue)',
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.72rem',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 150ms',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Spinner /> Authenticating...
              </span>
            ) : (
              'Authorize Access'
            )}
          </motion.button>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          style={{
            textAlign: 'center',
            marginTop: 20,
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.6rem',
            letterSpacing: '0.08em',
            color: 'var(--text-muted)',
          }}
        >
          AEGIS v1.0 · Institutional Analytics Platform · Restricted Access
        </motion.div>
      </motion.div>
    </div>
  )
}

function Spinner() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
      style={{ animation: 'spin 0.8s linear infinite' }}
    >
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeDasharray="40" strokeDashoffset="10" strokeLinecap="round"/>
    </svg>
  )
}
