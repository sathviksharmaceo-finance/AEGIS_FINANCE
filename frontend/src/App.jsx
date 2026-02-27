import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Login from './components/auth/Login'
import TopNav from './components/layout/TopNav'
import MacroStrip from './components/layout/MacroStrip'
import CommandBar from './components/command/CommandBar'
import OutputPanel from './components/output/OutputPanel'
import { useCommand } from './hooks/useCommand'

export default function App() {
  const [authed, setAuthed] = useState(false)
  const [activeDesk, setActiveDesk] = useState('ib')
  const { execute, loading, result, error, lastCommand, commandType } = useCommand()

  // Check existing token on load
  useEffect(() => {
    const t = localStorage.getItem('aegis_token')
    if (t) setAuthed(true)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('aegis_token')
    setAuthed(false)
  }

  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-void)',
      overflow: 'hidden',
    }}>
      {/* Ambient background */}
      <div className="mesh-bg" />
      <div className="scanlines" />

      {/* Top navigation */}
      <TopNav
        activeDesk={activeDesk}
        onDeskChange={setActiveDesk}
        onLogout={handleLogout}
      />

      {/* Main workspace */}
      <main style={{
        flex: 1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 2,
      }}>
        <div style={{
          maxWidth: 900,
          width: '100%',
          margin: '0 auto',
          padding: '0 24px',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}>

          {/* Output area — scrollable */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{ flex: 1, overflowY: 'auto', paddingTop: 24 }}
          >
            <OutputPanel
              result={result}
              commandType={commandType}
              error={error}
              loading={loading}
              lastCommand={lastCommand}
            />
          </motion.div>

          {/* Command bar — always pinned above macro strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              paddingBottom: 16,
              paddingTop: 12,
              position: 'relative',
            }}
          >
            <CommandBar
              onExecute={execute}
              loading={loading}
              activeDesk={activeDesk}
            />
          </motion.div>
        </div>
      </main>

      {/* Macro pulse strip — always visible */}
      <MacroStrip />
    </div>
  )
}
