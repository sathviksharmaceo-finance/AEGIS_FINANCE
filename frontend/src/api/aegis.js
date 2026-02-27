import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE })

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('aegis_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth ──────────────────────────────────────────────────────
export const login = (username, password) =>
  api.post('/auth/login', { username, password })

// ── Macro ─────────────────────────────────────────────────────
export const getMacroPulse = () =>
  api.get('/api/macro/pulse')

// ── Core Analysis ─────────────────────────────────────────────
export const getOnePager = (ticker, region = 'US') =>
  api.post('/api/core/one-pager', { ticker, region })

export const getComps = (ticker, num_peers = 5) =>
  api.post('/api/core/comps', { ticker, num_peers })

// ── Investment Banking ─────────────────────────────────────────
export const getDCF = (ticker, region = 'US') =>
  api.post('/api/ib/dcf', { ticker, region })

export const getLBO = (ticker, region = 'US') =>
  api.post('/api/ib/lbo', { ticker, region })

export const getCIM = (ticker, region = 'US') =>
  api.post('/api/ib/cim', { ticker, region })

// ── Private Equity ─────────────────────────────────────────────
export const getICMemo = (company, deal_type = 'buyout', entry_multiple = 10, notes = '') =>
  api.post('/api/pe/ic-memo', { company, deal_type, entry_multiple, notes })

export const sourceDeal = (criteria, sector = '') =>
  api.post('/api/pe/source', { criteria, sector })

export const getDiligence = (ticker) =>
  api.post('/api/pe/diligence', { ticker })

// ── Equity Research ────────────────────────────────────────────
export const getEarnings = (ticker, quarter = 'latest', transcript = '') =>
  api.post('/api/research/earnings', { ticker, quarter, transcript })

export const getCoverage = (ticker, region = 'US') =>
  api.post('/api/research/coverage', { ticker, region })

export const getMorningNote = (ticker) =>
  api.post('/api/research/morning-note', { ticker })

// ── Wealth Management ──────────────────────────────────────────
export const getClientReview = (client_name, portfolio_value, risk_profile, goals) =>
  api.post('/api/wealth/client-review', { client_name, portfolio_value, risk_profile, goals })

export const getRebalance = (holdings, target_allocation) =>
  api.post('/api/wealth/rebalance', { holdings, target_allocation })

// ── Quant & Risk ───────────────────────────────────────────────
export const getMonteCarlo = (ticker, region = 'US') =>
  api.post('/api/quant/montecarlo', { ticker, region })

export const getStressTest = (ticker, scenario = 'recession') =>
  api.post('/api/quant/stress-test', { ticker, scenario })

export const getVaR = (ticker, region = 'US') =>
  api.post('/api/quant/var', { ticker, region })

// ── Multi-Agent Debate ─────────────────────────────────────────
export const getAgentDebate = (ticker, question = 'Should we invest?') =>
  api.post('/api/agents/debate', { ticker, question })

export default api
