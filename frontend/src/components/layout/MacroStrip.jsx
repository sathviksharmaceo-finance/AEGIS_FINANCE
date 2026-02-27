import { useMacro } from '../../hooks/useMacro'

const MacroTile = ({ label, value, changePct, prefix = '' }) => {
  const up = changePct >= 0
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '0 20px',
      borderRight: '1px solid var(--border-subtle)',
    }}>
      <span style={{
        fontFamily: "'Geist Mono', monospace",
        fontSize: '0.58rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: "'Geist Mono', monospace",
        fontSize: '0.78rem',
        fontWeight: 500,
        color: 'var(--text-primary)',
        whiteSpace: 'nowrap',
      }}>
        {prefix}{typeof value === 'number' ? value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
      </span>
      {changePct !== undefined && changePct !== null && (
        <span style={{
          fontFamily: "'Geist Mono', monospace",
          fontSize: '0.68rem',
          color: up ? 'var(--signal-profit)' : 'var(--signal-loss)',
          whiteSpace: 'nowrap',
        }}>
          {up ? '▲' : '▼'} {Math.abs(changePct).toFixed(2)}%
        </span>
      )}
    </div>
  )
}

export default function MacroStrip() {
  const { macro, loading } = useMacro()

  return (
    <div style={{
      height: 36,
      borderTop: '1px solid var(--border-subtle)',
      background: 'rgba(2,2,7,0.95)',
      backdropFilter: 'blur(24px)',
      display: 'flex',
      alignItems: 'center',
      overflow: 'hidden',
      position: 'relative',
      zIndex: 20,
    }}>
      {loading && !macro ? (
        <div style={{
          paddingInline: 20,
          fontFamily: "'Geist Mono', monospace",
          fontSize: '0.6rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}>
          Fetching macro data...
        </div>
      ) : macro ? (
        <div style={{ display: 'flex', alignItems: 'stretch', height: '100%' }}>
          <MacroTile
            label="S&P 500"
            value={macro.sp500?.value}
            changePct={macro.sp500?.change_pct}
          />
          <MacroTile
            label="10Y UST"
            value={macro.ten_year_yield?.value}
            changePct={macro.ten_year_yield?.change_pct}
            prefix=""
          />
          <MacroTile
            label="2Y UST"
            value={macro.two_year_yield?.value}
            changePct={macro.two_year_yield?.change_pct}
          />
          {/* Yield curve signal */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            paddingInline: 20,
            borderRight: '1px solid var(--border-subtle)',
          }}>
            <span style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.58rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}>
              10Y-2Y
            </span>
            <span style={{
              fontFamily: "'Geist Mono', monospace",
              fontSize: '0.7rem',
              color: macro.yield_curve_spread?.inverted ? 'var(--signal-loss)' : 'var(--signal-profit)',
            }}>
              {macro.yield_curve_spread?.value?.toFixed(2)}
            </span>
            {macro.yield_curve_spread?.inverted && (
              <span style={{
                background: 'rgba(248,113,113,0.12)',
                border: '1px solid rgba(248,113,113,0.25)',
                borderRadius: 3,
                padding: '1px 5px',
                fontFamily: "'Geist Mono', monospace",
                fontSize: '0.55rem',
                letterSpacing: '0.08em',
                color: 'var(--signal-loss)',
              }}>
                INVERTED
              </span>
            )}
          </div>
          <MacroTile
            label="VIX"
            value={macro.vix?.value}
            changePct={macro.vix?.change_pct}
          />
          <MacroTile
            label="DXY"
            value={macro.dxy?.value}
            changePct={macro.dxy?.change_pct}
          />
          <MacroTile
            label="Gold"
            value={macro.gold?.value}
            changePct={macro.gold?.change_pct}
            prefix="$"
          />
          <MacroTile
            label="WTI"
            value={macro.oil?.value}
            changePct={macro.oil?.change_pct}
            prefix="$"
          />
        </div>
      ) : (
        <div style={{
          paddingInline: 20,
          fontFamily: "'Geist Mono', monospace",
          fontSize: '0.6rem',
          color: 'var(--text-muted)',
        }}>
          Market data unavailable
        </div>
      )}
    </div>
  )
}
