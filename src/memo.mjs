// Analysis + memo rendering. Deterministic rules, no LLM in the loop:
// the same inputs always produce the same memo, and every figure carries
// the id of the source it came from (see the ledger in sources.mjs).

export const fmtUsd = (n) => {
  if (n == null || !Number.isFinite(Number(n))) return 'n/a';
  n = Number(n);
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}k`;
  if (Math.abs(n) >= 1) return `$${n.toFixed(2)}`;
  return `$${n.toPrecision(3)}`;
};
export const fmtPct = (n, digits = 1) =>
  n == null || !Number.isFinite(Number(n)) ? 'n/a' : `${Number(n).toFixed(digits)}%`;
const num = (v) => (v == null ? null : Number.isFinite(Number(v)) ? Number(v) : null);
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : null;
};

export function analyze(data) {
  const { cg, gt, pools, chart, comparables, solana } = data;
  const md = cg?.market_data ?? {};
  const info = solana?.mintAccount?.info ?? null;

  const price = num(md.current_price?.usd) ?? num(gt?.price_usd);
  const mcap = num(md.market_cap?.usd) ?? num(gt?.market_cap_usd);
  const fdv = num(md.fully_diluted_valuation?.usd) ?? num(gt?.fdv_usd);
  const vol24 = num(md.total_volume?.usd) ?? num(gt?.volume_usd?.h24);
  const reserve = num(gt?.total_reserve_in_usd);
  const supplyUi = num(solana?.supply?.uiAmountString ?? solana?.supply?.uiAmount);

  // Holder concentration from RPC largest accounts (token accounts, not
  // wallets — pool vaults included; the memo says so explicitly).
  let top1 = null, top10 = null;
  if (solana?.largest?.length && supplyUi) {
    const shares = solana.largest.map((a) => (num(a.uiAmountString ?? a.uiAmount) ?? 0) / supplyUi * 100);
    top1 = shares[0] ?? null;
    top10 = shares.slice(0, 10).reduce((a, b) => a + b, 0);
  }
  // Analyst top holders (wallets, labelled) when available.
  let cgTop10 = null;
  if (data.holders?.length) {
    const pcts = data.holders.map((h) => num(h.percentage ?? h.percent ?? h.share)).filter((v) => v != null);
    if (pcts.length) cgTop10 = pcts.slice(0, 10).reduce((a, b) => a + b, 0);
  }

  // 30d price path stats
  let vol30 = null, maxDd30 = null, change30 = num(md.price_change_percentage_30d);
  if (chart?.prices?.length > 10) {
    const px = chart.prices.map((p) => p[1]).filter((v) => v > 0);
    const daily = [];
    for (let i = 24; i < px.length; i += 24) daily.push(Math.log(px[i] / px[i - 24]));
    if (daily.length > 3) {
      const mean = daily.reduce((a, b) => a + b, 0) / daily.length;
      vol30 = Math.sqrt(daily.reduce((a, b) => a + (b - mean) ** 2, 0) / daily.length) * 100;
    }
    let peak = px[0]; maxDd30 = 0;
    for (const p of px) { peak = Math.max(peak, p); maxDd30 = Math.max(maxDd30, (peak - p) / peak * 100); }
    if (change30 == null && px.length) change30 = (px[px.length - 1] / px[0] - 1) * 100;
  }

  const poolAges = pools.map((p) => p.pool_created_at).filter(Boolean).sort();
  const oldestPool = poolAges[0] ?? null;
  const poolAgeDays = oldestPool ? (Date.now() - Date.parse(oldestPool)) / 86400000 : null;
  const topPoolReserve = pools.length ? Math.max(...pools.map((p) => num(p.reserve_in_usd) ?? 0)) : null;

  const compStats = comparables ? (() => {
    const coins = comparables.coins.filter((c) => num(c.market_cap) > 0);
    const mcaps = coins.map((c) => num(c.market_cap));
    const mine = coins.findIndex((c) => c.id === cg?.id);
    return {
      category: comparables.category, sample: coins.length,
      median_mcap: median(mcaps),
      rank_in_sample: mine >= 0 ? mine + 1 : null,
      median_30d: median(coins.map((c) => num(c.price_change_percentage_30d_in_currency)).filter((v) => v != null)),
      top: coins.slice(0, 5).map((c) => ({ name: c.name, symbol: (c.symbol || '').toUpperCase(),
        market_cap: num(c.market_cap), change_30d: num(c.price_change_percentage_30d_in_currency) })),
    };
  })() : null;

  const facts = {
    name: cg?.name ?? data.gtInfo?.name ?? gt?.name ?? 'Unknown token',
    symbol: (cg?.symbol ?? gt?.symbol ?? '').toUpperCase() || '?',
    coin_id: cg?.id ?? gt?.coingecko_coin_id ?? null,
    listed_on_coingecko: Boolean(cg),
    categories: (cg?.categories ?? []).filter(Boolean),
    market_cap_rank: cg?.market_cap_rank ?? null,
    price, mcap, fdv, vol24, reserve,
    change_24h: num(md.price_change_percentage_24h),
    change_7d: num(md.price_change_percentage_7d),
    change_30d: change30,
    ath_change: num(md.ath_change_percentage?.usd),
    mcap_fdv_ratio: mcap && fdv ? mcap / fdv : null,
    vol_mcap_ratio: vol24 && mcap ? vol24 / mcap : null,
    reserve_mcap_ratio: reserve && mcap ? reserve / mcap : null,
    decimals: info?.decimals ?? gt?.decimals ?? null,
    supply_ui: supplyUi,
    mint_authority: info ? info.mintAuthority : undefined,
    freeze_authority: info ? info.freezeAuthority : undefined,
    token_program: solana?.mintAccount?.owner_program ?? null,
    is_token_2022: solana?.mintAccount?.owner_program === 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
    top1_share: top1, top10_share: top10, cg_top10_share: cgTop10,
    largest_accounts: (solana?.largest ?? []).slice(0, 10).map((a) => ({
      address: a.address, ui_amount: num(a.uiAmountString ?? a.uiAmount),
      share_pct: supplyUi ? (num(a.uiAmountString ?? a.uiAmount) ?? 0) / supplyUi * 100 : null,
    })),
    pool_count: pools.length, oldest_pool: oldestPool, pool_age_days: poolAgeDays,
    top_pool_reserve: topPoolReserve,
    top_pools: [...pools].sort((a, b) => (num(b.reserve_in_usd) ?? 0) - (num(a.reserve_in_usd) ?? 0))
      .slice(0, 5).map((p) => ({ name: p.name, address: p.address,
        reserve_usd: num(p.reserve_in_usd), volume_24h_usd: num(p.volume_usd?.h24),
        created_at: p.pool_created_at, change_24h: num(p.price_change_percentage?.h24) })),
    vol30_daily_pct: vol30, max_drawdown_30d_pct: maxDd30,
    comparables: compStats,
    homepage: cg?.links?.homepage?.find(Boolean) ?? data.gtInfo?.websites?.[0] ?? null,
    twitter: cg?.links?.twitter_screen_name ?? data.gtInfo?.twitter_handle ?? null,
    sentiment_up: num(cg?.sentiment_votes_up_percentage),
  };

  const checks = buildChecks(facts);
  const scored = checks.filter((c) => c.status !== 'unknown');
  const weightTotal = checks.reduce((a, c) => a + c.weight, 0);
  const weightScored = scored.reduce((a, c) => a + c.weight, 0);
  const score = weightScored
    ? Math.round(scored.reduce((a, c) => a + c.weight * c.points, 0) / weightScored) : null;
  const coverage = weightTotal ? Math.round(weightScored / weightTotal * 100) : 0;

  let verdict;
  if (score == null || coverage < 40) verdict = 'INSUFFICIENT DATA';
  else if (score >= 75) verdict = 'LOWER RISK';
  else if (score >= 55) verdict = 'ELEVATED RISK';
  else if (score >= 35) verdict = 'HIGH RISK';
  else verdict = 'EXTREME RISK';
  // Hard overrides: a live freeze authority or near-zero liquidity caps the verdict.
  const hardFails = checks.filter((c) => c.hard && c.status === 'fail');
  if (hardFails.length && (verdict === 'LOWER RISK' || verdict === 'ELEVATED RISK')) verdict = 'HIGH RISK';

  return { facts, checks, score, coverage, verdict,
           reasons: checks.filter((c) => c.status === 'fail' || c.status === 'warn')
                          .map((c) => `${c.label}: ${c.detail}`) };
}

function buildChecks(f) {
  const C = [];
  const add = (id, label, weight, status, detail, source, hard = false) =>
    C.push({ id, label, weight, status, detail, source, hard,
             points: status === 'pass' ? 100 : status === 'warn' ? 50 : status === 'fail' ? 0 : null });

  add('listed', 'CoinGecko listing', 8,
    f.listed_on_coingecko ? 'pass' : 'warn',
    f.listed_on_coingecko
      ? `Listed as ${f.name} (${f.symbol})${f.market_cap_rank ? `, market-cap rank #${f.market_cap_rank}` : ''}.`
      : 'Not listed on CoinGecko; only DEX data exists. Unlisted tokens carry extra discovery and legitimacy risk.',
    'CG-1');

  // Regulated stablecoins retain authorities by design; that is issuer-trust
  // risk, not the same signal as an anonymous memecoin keeping them.
  const isStable = f.categories.some((c) => /stablecoin/i.test(c));
  add('mint-auth', 'Mint authority', 14,
    f.mint_authority === undefined ? 'unknown' : f.mint_authority === null ? 'pass' : isStable ? 'warn' : 'fail',
    f.mint_authority === undefined ? 'Mint account could not be read.'
      : f.mint_authority === null ? 'Revoked — supply cannot be inflated by the issuer.'
      : isStable ? `Active (${f.mint_authority}) — expected for an issuer-backed stablecoin; safety rests on the issuer's reserves and redemption, not on revoked keys.`
      : `Still active (${f.mint_authority}) — issuer can mint new supply at any time.`,
    'SOL-1', !isStable);

  add('freeze-auth', 'Freeze authority', 14,
    f.freeze_authority === undefined ? 'unknown' : f.freeze_authority === null ? 'pass' : isStable ? 'warn' : 'fail',
    f.freeze_authority === undefined ? 'Mint account could not be read.'
      : f.freeze_authority === null ? 'Revoked — holder accounts cannot be frozen by the issuer.'
      : isStable ? `Active (${f.freeze_authority}) — stablecoin issuers keep freeze powers for compliance; your balance can be frozen by the issuer.`
      : `Still active (${f.freeze_authority}) — issuer can freeze holder accounts.`,
    'SOL-1', !isStable);

  add('liquidity', 'DEX liquidity (total reserve)', 16,
    f.reserve == null ? 'unknown' : f.reserve >= 1e6 ? 'pass' : f.reserve >= 1e5 ? 'warn' : 'fail',
    f.reserve == null ? 'No GeckoTerminal reserve data.'
      : `${fmtUsd(f.reserve)} across ${f.pool_count} tracked pool(s)${f.reserve_mcap_ratio != null ? ` (${fmtPct(f.reserve_mcap_ratio * 100)} of market cap)` : ''}. Thin reserves mean exits move the price hard.`,
    'GT-1', true);

  const conc = f.cg_top10_share ?? f.top10_share;
  add('concentration', 'Holder concentration (top 10)', 14,
    conc == null ? 'unknown' : conc <= 30 ? 'pass' : conc <= 50 ? 'warn' : 'fail',
    conc == null ? 'Largest-accounts read unavailable; not guessed.'
      : `Top 10 ${f.cg_top10_share != null ? 'wallets' : 'token accounts (pool vaults included)'} hold ${fmtPct(conc)} of supply${f.top1_share != null ? `; largest single account ${fmtPct(f.top1_share)}` : ''}.`,
    f.cg_top10_share != null ? 'CG-5' : 'SOL-3');

  add('volume', 'Trading activity (24h volume / market cap)', 10,
    f.vol_mcap_ratio == null ? 'unknown' : f.vol_mcap_ratio >= 0.02 ? 'pass' : f.vol_mcap_ratio >= 0.005 ? 'warn' : 'fail',
    f.vol_mcap_ratio == null ? 'Volume or market cap unavailable.'
      : `${fmtUsd(f.vol24)} in 24h = ${fmtPct(f.vol_mcap_ratio * 100, 2)} of market cap.`,
    'CG-1/GT-1');

  add('overhang', 'Supply overhang (market cap / FDV)', 8,
    f.mcap_fdv_ratio == null ? 'unknown' : f.mcap_fdv_ratio >= 0.8 ? 'pass' : f.mcap_fdv_ratio >= 0.4 ? 'warn' : 'fail',
    f.mcap_fdv_ratio == null ? 'FDV unavailable.'
      : `Market cap is ${fmtPct(f.mcap_fdv_ratio * 100, 0)} of fully diluted value (${fmtUsd(f.fdv)}); the rest is unissued or locked supply that can dilute holders.`,
    'CG-1');

  add('age', 'Pool age (oldest tracked pool)', 8,
    f.pool_age_days == null ? 'unknown' : f.pool_age_days >= 180 ? 'pass' : f.pool_age_days >= 30 ? 'warn' : 'fail',
    f.pool_age_days == null ? 'No pool creation dates available.'
      : `Oldest tracked pool is ${Math.floor(f.pool_age_days)} day(s) old. Young pools have no track record through a full market cycle.`,
    'GT-3');

  add('volatility', '30-day volatility & drawdown', 8,
    f.vol30_daily_pct == null ? 'unknown'
      : f.vol30_daily_pct <= 4 && (f.max_drawdown_30d_pct ?? 0) <= 35 ? 'pass'
      : f.vol30_daily_pct <= 8 && (f.max_drawdown_30d_pct ?? 0) <= 60 ? 'warn' : 'fail',
    f.vol30_daily_pct == null ? 'No 30-day price history (unlisted or chart unavailable).'
      : `Daily volatility ${fmtPct(f.vol30_daily_pct)} over 30 days; worst peak-to-trough drawdown ${fmtPct(f.max_drawdown_30d_pct)}.`,
    'CG-2');

  return C;
}

const ICON = { pass: 'PASS', warn: 'WARN', fail: 'FAIL', unknown: 'UNKNOWN' };

export function renderMarkdown(mint, data, a) {
  const f = a.facts;
  const L = [];
  L.push(`# MintMemo — ${f.name} (${f.symbol})`);
  L.push('');
  L.push(`Solana mint: \`${mint}\`  `);
  L.push(`Generated: ${new Date().toISOString()} · Data mode: ${data.mode} · Score coverage: ${a.coverage}%`);
  L.push('');
  L.push(`## Verdict: ${a.verdict}${a.score != null ? ` — safety score ${a.score}/100` : ''}`);
  L.push('');
  if (a.reasons.length) {
    L.push('Main risk drivers:');
    for (const r of a.reasons) L.push(`- ${r}`);
  } else L.push('No failing or warning checks among the data available.');
  L.push('');
  L.push('## Snapshot');
  L.push('');
  L.push(`| Metric | Value | Source |`);
  L.push(`|---|---|---|`);
  const row = (k, v, s) => L.push(`| ${k} | ${v} | ${s} |`);
  row('Price', fmtUsd(f.price), 'CG-1/GT-1');
  row('Market cap', fmtUsd(f.mcap), 'CG-1');
  row('Fully diluted value', fmtUsd(f.fdv), 'CG-1');
  row('24h volume', fmtUsd(f.vol24), 'CG-1');
  row('Change 24h / 7d / 30d', `${fmtPct(f.change_24h)} / ${fmtPct(f.change_7d)} / ${fmtPct(f.change_30d)}`, 'CG-1/CG-2');
  row('Distance from ATH', fmtPct(f.ath_change), 'CG-1');
  row('DEX reserve (all tracked pools)', fmtUsd(f.reserve), 'GT-1');
  row('Tracked pools', String(f.pool_count), 'GT-3');
  row('Supply (onchain)', f.supply_ui != null ? f.supply_ui.toLocaleString('en-US') : 'n/a', 'SOL-2');
  row('Decimals', f.decimals ?? 'n/a', 'SOL-1');
  row('Token program', f.is_token_2022 ? 'Token-2022' : 'SPL Token', 'SOL-1');
  row('Categories', f.categories.slice(0, 6).join(', ') || 'n/a', 'CG-1');
  L.push('');
  L.push('## Checks');
  L.push('');
  for (const c of a.checks) L.push(`- **[${ICON[c.status]}] ${c.label}** — ${c.detail} [${c.source}]`);
  L.push('');
  if (f.top_pools.length) {
    L.push('## Top pools (GeckoTerminal)');
    L.push('');
    L.push('| Pool | Reserve | 24h volume | Created |');
    L.push('|---|---|---|---|');
    for (const p of f.top_pools) {
      L.push(`| ${p.name ?? p.address} | ${fmtUsd(p.reserve_usd)} | ${fmtUsd(p.volume_24h_usd)} | ${(p.created_at ?? '').slice(0, 10)} |`);
    }
    L.push('');
  }
  if (f.comparables) {
    const c = f.comparables;
    L.push(`## Comparables — ${c.category} [CG-3]`);
    L.push('');
    L.push(`Median market cap in the top-${c.sample} sample: ${fmtUsd(c.median_mcap)}; median 30d change: ${fmtPct(c.median_30d)}.` +
      (c.rank_in_sample ? ` ${f.symbol} ranks #${c.rank_in_sample} in this sample.` : ''));
    L.push('');
    L.push('| Token | Market cap | 30d |');
    L.push('|---|---|---|');
    for (const t of c.top) L.push(`| ${t.name} (${t.symbol}) | ${fmtUsd(t.market_cap)} | ${fmtPct(t.change_30d)} |`);
    L.push('');
  }
  if (data.warnings.length) {
    L.push('## Data gaps (stated, not filled)');
    L.push('');
    for (const w of data.warnings) L.push(`- ${w}`);
    L.push('');
  }
  L.push('## Sources');
  L.push('');
  for (const s of data.ledger) L.push(`- **${s.id}** ${s.label} — ${s.url} (HTTP ${s.status}, ${s.fetched_at})`);
  L.push('');
  L.push('---');
  L.push('Market data by [CoinGecko](https://www.coingecko.com) and GeckoTerminal. Onchain data via Solana RPC. ' +
         'MintMemo is a due-diligence aid, not financial advice. Verify before you trade.');
  return L.join('\n') + '\n';
}

export function toJson(mint, data, a) {
  return {
    tool: 'MintMemo', version: '1.0.0', mint,
    generated_at: new Date().toISOString(), data_mode: data.mode,
    verdict: a.verdict, score: a.score, coverage_pct: a.coverage,
    facts: a.facts, checks: a.checks, warnings: data.warnings, sources: data.ledger,
    attribution: 'Market data by CoinGecko and GeckoTerminal; onchain data via Solana RPC.',
  };
}
