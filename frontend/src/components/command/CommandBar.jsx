import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CommandHints from './CommandHints'

export default function CommandBar({ onExecute, loading, activeDesk }) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const inputRef = useRef(null)

  // Auto-focus on mount
  useEffect(() => { inputRef.current?.focus() }, [])

  // Show hints when "/" is typed
  useEffect(() => {
    setShowHints(value.startsWith('/') && !value.includes(' '))
  }, [value])

  const submit = () => {
    if (!value.trim() || loading) return
    onExecute(value.trim())
    setValue('')
    setShowHints(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') submit()
    if (e.key === 'Escape') { setValue(''); setShowHints(false) }
  }

  const selectHint = (cmd) => {
    setValue(cmd + ' ')
    setShowHints(false)
    inputRef.current?.focus()
  }

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 640 }}>
      <div className="command-bar" style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 18px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Scanning line on loading */}
        {loading && <div className="scan-line" />}

        {/* Prompt symbol */}
        <span style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: '0.85rem',
          color: loading ? 'var(--text-muted)' : 'var(--accent-blue)',
          flexShrink: 0,
          transition: 'color 200ms',
          userSelect: 'none',
        }}>
          {loading ? '◌' : '›'}
        </span>

        {/* Input */}
        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={loading}
          placeholder={loading ? 'Running analysis...' : 'Type /dcf AAPL or /debate NVDA'}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontFamily: "'Geist Mono', monospace",
            fontSize: '0.88rem',
            color: loading ? 'var(--text-muted)' : 'var(--text-primary)',
            caretColor: 'var(--accent-blue)',
            letterSpacing: '-0.01em',
          }}
        />

        {/* Execute button */}
        <AnimatePresence>
          {value.trim() && !loading && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              onClick={submit}
              style={{
                background: 'rgba(99,179,237,0.12)',
                border: '1px solid var(--border-active)',
                borderRadius: 5,
                padding: '3px 8px',
                cursor: 'pointer',
                fontFamily: "'Geist Mono', monospace",
                fontSize: '0.6rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--accent-blue)',
                flexShrink: 0,
              }}
            >
              Run ↵
            </motion.button>
          )}
        </AnimatePresence>

        {/* Loading indicator */}
        {loading && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0,
          }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 3, height: 3, borderRadius: '50%',
                background: 'var(--accent-blue)',
                animation: `dotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        )}

        <style>{`
          @keyframes dotPulse {
            0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
            40% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>

      {/* Hints dropdown */}
      <AnimatePresence>
        {showHints && (
          <CommandHints
            filter={value}
            activeDesk={activeDesk}
            onSelect={selectHint}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
