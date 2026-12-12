# MintMemo — Bonk (BONK)

Solana mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`  
Generated: 2026-12-11T01:34:05.213Z · Data mode: public · Score coverage: 86%

## Verdict: LOWER RISK — safety score 95/100

Main risk drivers:
- 30-day volatility & drawdown: Daily volatility 6.3% over 30 days; worst peak-to-trough drawdown 42.7%.

## Snapshot

| Metric | Value | Source |
|---|---|---|
| Price | $0.00000187 | CG-1/GT-1 |
| Market cap | $164.96M | CG-1 |
| Fully diluted value | $164.96M | CG-1 |
| 24h volume | $14.92M | CG-1 |
| Change 24h / 7d / 30d | -0.1% / -9.5% / -33.5% | CG-1/CG-2 |
| Distance from ATH | -96.8% | CG-1 |
| DEX reserve (all tracked pools) | $1.30M | GT-1 |
| Tracked pools | 20 | GT-3 |
| Supply (onchain) | 87,994,253,931,720.64 | SOL-2 |
| Decimals | 5 | SOL-1 |
| Token program | SPL Token | SOL-1 |
| Categories | BNB Chain Ecosystem, Solana Ecosystem, Polygon Ecosystem, Meme, Arbitrum Ecosystem, Ethereum Ecosystem | CG-1 |

## Checks

- **[PASS] CoinGecko listing** — Listed as Bonk (BONK), market-cap rank #161. [CG-1]
- **[PASS] Mint authority** — Revoked — supply cannot be inflated by the issuer. [SOL-1]
- **[PASS] Freeze authority** — Revoked — holder accounts cannot be frozen by the issuer. [SOL-1]
- **[PASS] DEX liquidity (total reserve)** — $1.30M across 20 tracked pool(s) (0.8% of market cap). Thin reserves mean exits move the price hard. [GT-1]
- **[UNKNOWN] Holder concentration (top 10)** — Largest-accounts read unavailable; not guessed. [SOL-3]
- **[PASS] Trading activity (24h volume / market cap)** — $14.92M in 24h = 9.04% of market cap. [CG-1/GT-1]
- **[PASS] Supply overhang (market cap / FDV)** — Market cap is 100% of fully diluted value ($164.96M); the rest is unissued or locked supply that can dilute holders. [CG-1]
- **[PASS] Pool age (oldest tracked pool)** — Oldest tracked pool is 1435 day(s) old. Young pools have no track record through a full market cycle. [GT-3]
- **[WARN] 30-day volatility & drawdown** — Daily volatility 6.3% over 30 days; worst peak-to-trough drawdown 42.7%. [CG-2]

## Top pools (GeckoTerminal)

| Pool | Reserve | 24h volume | Created |
|---|---|---|---|
| Bonk / USDC | $188.8k | $149.7k | 2026-05-01 |
| Bonk / SOL | $182.2k | $174.9k | 2026-05-01 |
| Bonk / SOL | $79.0k | $408.50 | 2023-07-05 |
| Bonk / USDC | $57.0k | $15.6k | 2026-06-16 |
| Bonk / SOL | $45.1k | $3.4k | 2023-07-05 |

## Comparables — Solana Meme [CG-3]

Median market cap in the top-25 sample: $23.56M; median 30d change: -27.2%. BONK ranks #3 in this sample.

| Token | Market cap | 30d |
|---|---|---|
| Official Trump (TRUMP) | $232.56M | -34.9% |
| Pudgy Penguins (PENGU) | $205.40M | -47.0% |
| Bonk (BONK) | $164.96M | -33.6% |
| dogwifhat (WIF) | $116.74M | -25.9% |
| Useless Coin (USELESS) | $78.12M | -44.4% |

## Data gaps (stated, not filled)

- Largest-accounts read failed (429 Too many requests for a specific RPC call); holder concentration marked unknown rather than guessed.

## Sources

- **CG-1** CoinGecko coin by contract (identity, market data, categories) — https://api.coingecko.com/api/v3/coins/solana/contract/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263?localization=false&tickers=false&community_data=false&developer_data=false (HTTP 200, 2026-12-11T01:33:53.374Z)
- **GT-1** GeckoTerminal token (price, FDV, total reserve, 24h DEX volume) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 (HTTP 200, 2026-12-11T01:33:53.899Z)
- **GT-2** GeckoTerminal token info (name, socials, description) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info (HTTP 200, 2026-12-11T01:33:54.097Z)
- **GT-3** GeckoTerminal pools (per-pool reserve, volume, creation date) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools?page=1 (HTTP 200, 2026-12-11T01:33:54.304Z)
- **CG-2** CoinGecko 30-day market chart (price history) — https://api.coingecko.com/api/v3/coins/bonk/market_chart?vs_currency=usd&days=30 (HTTP 200, 2026-12-11T01:33:54.613Z)
- **CG-3** CoinGecko category markets: Solana Meme (comparables) — https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-meme-coins&order=market_cap_desc&per_page=25&page=1&price_change_percentage=30d (HTTP 200, 2026-12-11T01:33:54.815Z)
- **SOL-1** Solana RPC mint account (authorities, decimals, program) [getAccountInfo] — https://api.mainnet-beta.solana.com (HTTP 200, 2026-12-11T01:33:55.297Z)
- **SOL-2** Solana RPC token supply [getTokenSupply] — https://api.mainnet-beta.solana.com (HTTP 200, 2026-12-11T01:33:55.387Z)
- **SOL-3** Solana RPC largest token accounts (holder concentration) [getTokenLargestAccounts] — https://api.mainnet-beta.solana.com (HTTP rpc-error 429, 2026-12-11T01:34:05.210Z)

---
Market data by [CoinGecko](https://www.coingecko.com) and GeckoTerminal. Onchain data via Solana RPC. MintMemo is a due-diligence aid, not financial advice. Verify before you trade.
