# ÆEGIS — Advisory Engine for Global Institutional Strategy

> Institutional-grade AI financial terminal covering 6 workflow domains. Built with FastAPI, React, and Gemini API.

![AEGIS Terminal](https://img.shields.io/badge/Status-Active-34d399?style=flat-square)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react)
![Gemini](https://img.shields.io/badge/Gemini-2.0_Flash-4285F4?style=flat-square&logo=google)

---

## Overview

AEGIS is a full-stack AI financial terminal that mirrors the workflow architecture of institutional desks — Investment Banking, Private Equity, Equity Research, Wealth Management, and Quantitative Risk. It uses a **skills-based prompt engineering architecture** inspired by [Anthropic's financial-services-plugins methodology](https://github.com/anthropics/anthropic-quickstarts), engineering domain-specialist reasoning into a foundation model rather than relying on generic chat.

The **multi-agent debate system** (modeled after [virattt/ai-hedge-fund](https://github.com/virattt/ai-hedge-fund)) runs three simultaneous AI agents — a Damodaran valuation agent, a Graham value agent, and a systematic Quant agent — in parallel threads, then synthesizes their diverging views into a final investment verdict.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AEGIS FRONTEND                          │
│  React 18 · Framer Motion · Recharts · Tailwind CSS         │
│  CommandBar → OutputPanel → Desk Components → Charts        │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API (JWT Auth)
┌────────────────────▼────────────────────────────────────────┐
│                     AEGIS BACKEND                           │
│  FastAPI · Python 3.11                                       │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │  Skills  │  │ Engines  │  │  Agents  │  │   Data    │  │
│  │ (Prompts)│  │ (Math)   │  │(Parallel)│  │  Feeds    │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └─────┬─────┘  │
│       │              │              │               │        │
│  ┌────▼──────────────▼──────────────▼───────────────▼─────┐ │
│  │              Gemini 2.0 Flash API                       │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │    yfinance — Live Market Data + Macro Feeds           │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Features

### 6 Institutional Desks
| Desk | Commands | Capabilities |
|------|----------|-------------|
| **Investment Banking** | `/dcf` `/lbo` `/cim` | UFCF bridge, sensitivity matrix, debt waterfall, CIM drafting |
| **Core Analysis** | `/comps` `/one-pager` | Comparable company table, implied EV range, company profiles |
| **Private Equity** | `/ic-memo` `/diligence` `/source` | IC memos, DD checklists with scores, deal sourcing |
| **Equity Research** | `/earnings` `/coverage` `/morning-note` | Earnings analysis, initiating coverage, pre-market notes |
| **Wealth Management** | `/client-review` `/rebalance` | Portfolio reviews, rebalancing, tax optimization |
| **Quant & Risk** | `/montecarlo` `/var` `/stress-test` | Monte Carlo VaR/CVaR, 4 macro stress scenarios |
| **Multi-Agent** | `/debate` | Damodaran + Graham + Quant parallel debate |

### Skills-Based Architecture
Each desk has a dedicated system prompt (skill) engineered to make Gemini reason like that domain specialist:
- `ib_skill.py` — Goldman Sachs IB analyst: DCF standards, LBO mechanics, deal materials
- `pe_skill.py` — Blackstone PE associate: IC memo structure, diligence frameworks
- `research_skill.py` — JPMorgan sell-side: earnings format, tone analysis signals
- `wealth_skill.py` — Morgan Stanley advisor: planning framework, rebalancing rules
- `quant_skill.py` — Two Sigma/Citadel: risk interpretation, factor explanations

### Multi-Agent Debate System
Three agents analyze simultaneously via `ThreadPoolExecutor`:

```python
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
    futures = {
        executor.submit(damodaran.analyze, ticker, financials, question),
        executor.submit(graham.analyze,    ticker, financials, question),
        executor.submit(quant.analyze,     ticker, financials, question),
    }
```

Each agent has a distinct philosophy encoded in its system prompt. Their outputs are then synthesized by a fourth Gemini call.

### Live Macro Dashboard
Bottom strip pulls real-time: S&P 500, 10Y/2Y Treasuries, yield curve spread (with inversion warning), VIX, DXY, Gold, WTI Crude. WACC auto-adjusts to current 10Y yield.

---

## Tech Stack

**Backend**
- FastAPI + Uvicorn
- Gemini 2.0 Flash (`google-genai`)
- yfinance (live market data)
- NumPy + Pandas + numpy-financial
- JWT auth (`python-jose` + `passlib`)
- SlowAPI rate limiting

**Frontend**
- React 18 + Vite 5
- Framer Motion 11 (all animations)
- Recharts (DCF, waterfall, Monte Carlo charts)
- Tailwind CSS + CSS custom properties (design token system)
- Geist + Geist Mono fonts

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

### Backend Setup
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate     # Windows
source .venv/bin/activate  # Mac/Linux

pip install fastapi uvicorn pandas numpy numpy-financial yfinance google-genai
pip install python-dotenv "python-jose[cryptography]" "passlib[bcrypt]"
pip install slowapi httpx duckduckgo-search python-multipart pydantic
```

Create `backend/.env`:
```
GEMINI_API_KEY=your_key_here
SECRET_KEY=aegis_institutional_secret_v1
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=120
```

```bash
uvicorn main:app --reload
```

API docs: `http://localhost:8000/docs`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

**Login:** `analyst` / `aegis2025`

---

## Usage Examples

```
/dcf AAPL          → 5-year DCF with live WACC, sensitivity matrix, analyst commentary
/lbo MSFT          → LBO model with debt waterfall, IRR, MOIC
/debate NVDA       → Damodaran vs Graham vs Quant — simultaneous parallel analysis
/coverage META     → Initiate coverage: BUY/NEUTRAL/SELL, price target, bull/base/bear
/montecarlo TSLA   → Monte Carlo VaR/CVaR with return distribution chart
/ic-memo AMZN      → Full Investment Committee memo
/stress-test AAPL recession  → Recession stress test on DCF
/comps GOOGL       → Peer trading multiples with implied EV range
```

---

## Design System — Obsidian Intelligence

CSS custom property token system:
```css
--bg-void:      #020207   /* Deep space black */
--text-accent:  #63b3ed   /* Ice blue */
--signal-profit: #34d399  /* Emerald green */
--signal-loss:   #f87171  /* Soft red */
```

All numbers rendered in Geist Mono with tabular figures for column alignment. Framer Motion `layoutId` for smooth desk tab transitions. Glass-morphism cards with `backdrop-filter: blur(24px)`.

---

## Acknowledgements

- [Anthropic Financial Services Plugins](https://github.com/anthropics/anthropic-quickstarts) — skills architecture methodology
- [virattt/ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) — multi-agent investor system design
- [Bloomberg ASKB](https://www.bloomberg.com) — source attribution and conversational terminal concepts

---

*Built by Sathvik — NIT Warangal EEE · Targeting Masters in Finance, HEC Paris / ESSEC*
