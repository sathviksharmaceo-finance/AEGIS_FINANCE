import { useState } from 'react'
import * as api from '../api/aegis'

// All valid commands and their API calls
const COMMANDS = {
  // Core
  '/one-pager': ({ ticker, region }) => api.getOnePager(ticker, region),
  '/comps':     ({ ticker })         => api.getComps(ticker),
  // IB
  '/dcf':       ({ ticker, region }) => api.getDCF(ticker, region),
  '/lbo':       ({ ticker, region }) => api.getLBO(ticker, region),
  '/cim':       ({ ticker, region }) => api.getCIM(ticker, region),
  // PE
  '/ic-memo':   ({ ticker })         => api.getICMemo(ticker),
  '/diligence': ({ ticker })         => api.getDiligence(ticker),
  '/source':    ({ args })           => api.sourceDeal(args),
  // Research
  '/earnings':  ({ ticker })         => api.getEarnings(ticker),
  '/coverage':  ({ ticker, region }) => api.getCoverage(ticker, region),
  '/morning-note': ({ ticker })      => api.getMorningNote(ticker),
  // Quant
  '/montecarlo': ({ ticker, region }) => api.getMonteCarlo(ticker, region),
  '/stress-test': ({ ticker, args }) => api.getStressTest(ticker, args || 'recession'),
  '/var':         ({ ticker, region }) => api.getVaR(ticker, region),
  // Agents
  '/debate':    ({ ticker, args })   => api.getAgentDebate(ticker, args),
  // Wealth
  '/client-review': ({ args }) => api.getClientReview(args || 'Client', 1000000, 'moderate', ''),
}

function parseInput(raw) {
  const parts = raw.trim().split(/\s+/)
  const command = parts[0].toLowerCase()
  const ticker  = parts[1]?.toUpperCase()
  const region  = parts[2]?.toUpperCase() === 'IN' ? 'IN' : 'US'
  const args    = parts.slice(2).join(' ')
  return { command, ticker, region, args }
}

export function useCommand() {
  const [loading, setLoading]       = useState(false)
  const [result, setResult]         = useState(null)
  const [error, setError]           = useState(null)
  const [lastCommand, setLastCommand] = useState(null)
  const [commandType, setCommandType] = useState(null)

  const execute = async (raw) => {
    const parsed = parseInput(raw)
    const { command, ticker, region, args } = parsed

    const handler = COMMANDS[command]
    if (!handler) {
      setError(`Unknown command: ${command}. Type / to see available commands.`)
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setLastCommand(raw)
    setCommandType(command.replace('/', ''))

    try {
      const { data } = await handler({ ticker, region, args })
      setResult(data)
    } catch (err) {
      const msg = err?.response?.data?.detail || err.message || 'Request failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return { execute, loading, result, error, lastCommand, commandType }
}

export { COMMANDS }
