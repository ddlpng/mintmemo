# MintMemo — Superteam Earn submission draft (Long Tail: AI Agents with Coingecko Data)

Paste-ready English text for the submission form. Fill the three links before submitting.
Deadlines: CoinGecko API-key claim form 12 Dec 2026 23:59 UTC (13 Dec 06:59 WIB);
submission 15 Dec 2026 23:59 UTC (16 Dec 06:59 WIB). Cash prizes: 1st $3,000 / 2nd $2,000 / 3rd $1,250 USDC.

## Title
MintMemo — Solana Token Due-Diligence Agent

## One-liner
Paste a Solana mint, get a cited risk memo in under a minute: nine transparent
checks built on CoinGecko data, GeckoTerminal liquidity, and direct Solana RPC reads.

## Description
Someone drops a mint address in a group chat. Before anyone buys, someone has to
answer: Is the mint authority revoked? Can the issuer freeze my wallet? How deep
is the liquidity, really? Who holds the supply? How violent has the price been,
and how does this token stack up against its category? Answering by hand takes
twenty tabs — and nobody cites anything.

MintMemo is an autonomous agent that answers those questions from data, not
vibes. It resolves the mint through CoinGecko, pulls DEX liquidity from
GeckoTerminal (CoinGecko's onchain API), reads the mint account directly from
Solana RPC, runs nine transparent risk checks, and writes a short memo where
every figure carries the id of the source it came from.

What the memo contains:
- Verdict + safety score (0–100), with the score's data coverage stated. A live
  freeze/mint authority or near-zero liquidity caps the verdict at HIGH RISK;
  regulated stablecoins warn instead of fail, because issuer control is the design.
- Snapshot — price, market cap, FDV, volume, DEX reserve, pool count, 30-day
  change, distance from ATH, authorities. Each row cites its source.
- Nine risk checks, each PASS / WARN / FAIL / UNKNOWN with the evidence in one
  sentence: CoinGecko listing, mint authority, freeze authority, DEX liquidity,
  top-10 holder concentration, trading activity, supply overhang (market cap /
  FDV), pool age, 30-day volatility & drawdown.
- Top pools and same-category comparables (median market cap and 30-day change,
  plus this token's rank in the sample).
- Data gaps stated plainly when an endpoint fails or is plan-gated, and a source
  ledger: every endpoint called, its HTTP status, and fetch time.

If a data source fails, the memo says so and marks the check UNKNOWN — it never
guesses. Scoring is deterministic rules, no LLM in the loop, so the same inputs
always produce the same memo and a judge can audit every threshold. Zero
dependencies; Node.js 22+; works keyless on public endpoints, and an Analyst
CoinGecko key unlocks the onchain top-holders endpoints.

Verified live on real data: BONK scores 95/100 (LOWER RISK), USDC 84/100.
Example memos are in the repo under examples/.

## How CoinGecko API is used
CoinGecko data is the product's core: identity, market data, price history,
categories, and comparables all come from it, and the memo is structured around
what those endpoints return.
- CG-1 GET /coins/solana/contract/{mint} — resolve mint to coin; price, market
  cap, FDV, volume, ATH distance, categories, rank.
- CG-2 GET /coins/{id}/market_chart?days=30 — 30-day price path to daily
  volatility and max drawdown.
- CG-3 GET /coins/markets?category=… — same-category comparables.
- CG-4/5/6 onchain token info, top holders, holders chart (Analyst plan).
- GT-1/2/3 GeckoTerminal token, info, and pools — DEX reserve, pool age.
Market data by CoinGecko — attribution is printed in every memo and on the demo
page wherever data is shown.

## How Solana is used
Solana is read directly, not through an indexer, so the authority checks are
ground truth: getAccountInfo (jsonParsed) on the mint for mint/freeze authority,
decimals, and SPL Token vs Token-2022 program; getTokenSupply for the onchain
supply denominator; largest-accounts for holder concentration when available.

## Links (fill before submitting)
- Superteam Earn profile: https://superteam.fun/earn/t/nikayrezza
- GitHub repo: <TODO public repo URL — route: owner's GitHub account ddlpng
  (connector connected and Muse GitHub App installed 2026-12-11; the
  integration cannot create repos, HTTP 403, so the empty public repo
  "mintmemo" still has to be created via the owner's secure login card or
  one tap at github.com/new, then Anaxa pushes the snapshot>
- Live demo: <TODO GitHub Pages URL from the same repo, demo/ folder;
  fallback allowed by the listing: link the repo instead>
- Demo video (76s): <TODO YouTube unlisted URL — owner uploads
  video/mintmemo-demo.mp4 (1.8 MB) and sends the link>

## Try it
git clone <repo> && cd mintmemo
node src/cli.mjs DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263   # BONK
node src/cli.mjs <mint> --json        # machine-readable memo
npm test                              # scoring-rule unit tests (4/4 passing)

## Owner checklist
- [x] Superteam Earn profile created (2026-12-11): https://superteam.fun/earn/t/nikayrezza
- [x] CoinGecko API-key claim form filled (2026-12-11, before 12 Dec 23:59 UTC)
- [x] API key received by email (2026-12-11 19:49 WIB, Analyst access until
      31 Dec 2026) — enter via secure path, never paste in chat, never commit it
- [x] GitHub connected as owner account ddlpng; Muse GitHub App installed
      (2026-12-11). Integration cannot create repos (403 verified twice).
- [ ] Create empty public repo "mintmemo" under ddlpng (owner secure login
      card for Anaxa's browser, or one tap at github.com/new) — then Anaxa
      pushes + enables Pages
- [ ] Upload video/mintmemo-demo.mp4 to YouTube as Unlisted; send the link
- [ ] Submit before 15 Dec 23:59 UTC
