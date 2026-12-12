# MintMemo — USDC (USDC)

Solana mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`  
Generated: 2026-12-11T01:33:43.725Z · Data mode: public · Score coverage: 86%

## Verdict: LOWER RISK — safety score 84/100

Main risk drivers:
- Mint authority: Active (BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG) — expected for an issuer-backed stablecoin; safety rests on the issuer's reserves and redemption, not on revoked keys.
- Freeze authority: Active (7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar) — stablecoin issuers keep freeze powers for compliance; your balance can be frozen by the issuer.

## Snapshot

| Metric | Value | Source |
|---|---|---|
| Price | $1.00 | CG-1/GT-1 |
| Market cap | $69.63B | CG-1 |
| Fully diluted value | $69.62B | CG-1 |
| 24h volume | $13.08B | CG-1 |
| Change 24h / 7d / 30d | -0.0% / 0.1% / 0.0% | CG-1/CG-2 |
| Distance from ATH | -4.2% | CG-1 |
| DEX reserve (all tracked pools) | $288.82M | GT-1 |
| Tracked pools | 20 | GT-3 |
| Supply (onchain) | 8,514,106,505.728 | SOL-2 |
| Decimals | 6 | SOL-1 |
| Token program | SPL Token | SOL-1 |
| Categories | Stablecoins, USD Stablecoin, Solana Ecosystem, Avalanche Ecosystem, Polygon Ecosystem, Near Protocol Ecosystem | CG-1 |

## Checks

- **[PASS] CoinGecko listing** — Listed as USDC (USDC), market-cap rank #4. [CG-1]
- **[WARN] Mint authority** — Active (BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG) — expected for an issuer-backed stablecoin; safety rests on the issuer's reserves and redemption, not on revoked keys. [SOL-1]
- **[WARN] Freeze authority** — Active (7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar) — stablecoin issuers keep freeze powers for compliance; your balance can be frozen by the issuer. [SOL-1]
- **[PASS] DEX liquidity (total reserve)** — $288.82M across 20 tracked pool(s) (0.4% of market cap). Thin reserves mean exits move the price hard. [GT-1]
- **[UNKNOWN] Holder concentration (top 10)** — Largest-accounts read unavailable; not guessed. [SOL-3]
- **[PASS] Trading activity (24h volume / market cap)** — $13.08B in 24h = 18.79% of market cap. [CG-1/GT-1]
- **[PASS] Supply overhang (market cap / FDV)** — Market cap is 100% of fully diluted value ($69.62B); the rest is unissued or locked supply that can dilute holders. [CG-1]
- **[PASS] Pool age (oldest tracked pool)** — Oldest tracked pool is 224 day(s) old. Young pools have no track record through a full market cycle. [GT-3]
- **[PASS] 30-day volatility & drawdown** — Daily volatility 0.0% over 30 days; worst peak-to-trough drawdown 0.1%. [CG-2]

## Top pools (GeckoTerminal)

| Pool | Reserve | 24h volume | Created |
|---|---|---|---|
| GRAM / USDC | $9.94B | $223.2k | 2026-12-01 |
| MONERO / USDC | $5.92B | $416.4k | 2026-12-05 |
| APT / USDC | $4.80B | $223.1k | 2026-11-14 |
| TAO / USDC | $4.50B | $131.3k | 2026-07-11 |
| QNT / USDC | $4.34B | $172.4k | 2026-11-05 |

## Comparables — Stablecoins [CG-3]

Median market cap in the top-25 sample: $1.44B; median 30d change: 0.0%. USDC ranks #2 in this sample.

| Token | Market cap | 30d |
|---|---|---|
| Tether (USDT) | $171.80B | 0.0% |
| USDC (USDC) | $69.63B | 0.0% |
| USDS (USDS) | $7.04B | -0.0% |
| Ethena USDe (USDE) | $4.59B | -0.0% |
| Dai (DAI) | $4.21B | -0.0% |

## Data gaps (stated, not filled)

- Largest-accounts read failed (429 Too many requests for a specific RPC call); holder concentration marked unknown rather than guessed.

## Sources

- **CG-1** CoinGecko coin by contract (identity, market data, categories) — https://api.coingecko.com/api/v3/coins/solana/contract/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v?localization=false&tickers=false&community_data=false&developer_data=false (HTTP 200, 2026-12-11T01:33:31.485Z)
- **GT-1** GeckoTerminal token (price, FDV, total reserve, 24h DEX volume) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v (HTTP 200, 2026-12-11T01:33:31.935Z)
- **GT-2** GeckoTerminal token info (name, socials, description) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/info (HTTP 200, 2026-12-11T01:33:32.284Z)
- **GT-3** GeckoTerminal pools (per-pool reserve, volume, creation date) — https://api.geckoterminal.com/api/v2/networks/solana/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/pools?page=1 (HTTP 200, 2026-12-11T01:33:32.774Z)
- **CG-2** CoinGecko 30-day market chart (price history) — https://api.coingecko.com/api/v3/coins/usd-coin/market_chart?vs_currency=usd&days=30 (HTTP 200, 2026-12-11T01:33:33.019Z)
- **CG-3** CoinGecko category markets: Stablecoins (comparables) — https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=stablecoins&order=market_cap_desc&per_page=25&page=1&price_change_percentage=30d (HTTP 200, 2026-12-11T01:33:33.339Z)
- **SOL-1** Solana RPC mint account (authorities, decimals, program) [getAccountInfo] — https://api.mainnet-beta.solana.com (HTTP 200, 2026-12-11T01:33:33.768Z)
- **SOL-2** Solana RPC token supply [getTokenSupply] — https://api.mainnet-beta.solana.com (HTTP 200, 2026-12-11T01:33:33.912Z)
- **SOL-3** Solana RPC largest token accounts (holder concentration) [getTokenLargestAccounts] — https://api.mainnet-beta.solana.com (HTTP rpc-error 429, 2026-12-11T01:33:33.994Z)
- **SOL-3** Solana RPC largest token accounts (holder concentration) [getTokenLargestAccounts] — https://api.mainnet-beta.solana.com (HTTP rpc-error 429, 2026-12-11T01:33:37.447Z)
- **SOL-3** Solana RPC largest token accounts (holder concentration) [getTokenLargestAccounts] — https://api.mainnet-beta.solana.com (HTTP rpc-error 429, 2026-12-11T01:33:43.722Z)

---
Market data by [CoinGecko](https://www.coingecko.com) and GeckoTerminal. Onchain data via Solana RPC. MintMemo is a due-diligence aid, not financial advice. Verify before you trade.
