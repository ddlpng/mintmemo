// Data layer: CoinGecko (core) + GeckoTerminal (CoinGecko's DEX API) + Solana RPC.
// Every fetch is recorded in a source ledger so the memo can cite each figure.
//
// Plan handling:
//  - No key            -> public CoinGecko endpoints + public GeckoTerminal API.
//                         Works out of the box, rate-limited.
//  - COINGECKO_API_KEY -> Analyst (or above) key: pro-api host, x-cg-pro-api-key
//                         header, plus onchain token info / top holders /
//                         holders chart (Analyst-only endpoints).
//  - COINGECKO_DEMO_KEY-> free Demo key: api.coingecko.com + x-cg-demo-api-key.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Ledger {
  constructor() { this.entries = []; }
  add(id, label, url, status) {
    // One entry per source id: retries replace, so the ledger shows the
    // final outcome of each endpoint, not every attempt.
    const e = { id, label, url, status, fetched_at: new Date().toISOString() };
    const i = this.entries.findIndex((x) => x.id === id);
    if (i >= 0) this.entries[i] = e; else this.entries.push(e);
    return e;
  }
}

async function fetchJson(url, { headers = {}, ledger, id, label, retries = 2 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: { accept: 'application/json', ...headers } });
      const text = await res.text();
      let body = null;
      try { body = JSON.parse(text); } catch { /* non-JSON */ }
      if (ledger) ledger.add(id, label, url, res.status);
      if (res.status === 429 && attempt < retries) { await sleep(2500 * (attempt + 1)); continue; }
      return { ok: res.ok, status: res.status, body };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(1200 * (attempt + 1));
    }
  }
  if (ledger) ledger.add(id, label, url, `error: ${lastErr?.message ?? 'network'}`);
  return { ok: false, status: 0, body: null, error: String(lastErr?.message ?? lastErr) };
}

export function cgConfig(env = process.env) {
  if (env.COINGECKO_API_KEY) {
    return { mode: 'analyst', base: 'https://pro-api.coingecko.com/api/v3',
             headers: { 'x-cg-pro-api-key': env.COINGECKO_API_KEY } };
  }
  if (env.COINGECKO_DEMO_KEY) {
    return { mode: 'demo', base: 'https://api.coingecko.com/api/v3',
             headers: { 'x-cg-demo-api-key': env.COINGECKO_DEMO_KEY } };
  }
  return { mode: 'public', base: 'https://api.coingecko.com/api/v3', headers: {} };
}

const GT = 'https://api.geckoterminal.com/api/v2';

// Category display name -> category_id, for the handful we map comparables to.
// Verified against GET /coins/categories/list on 2026-12-11; unknown categories
// fall back to a slug guess and are skipped gracefully if the API 404s.
const CATEGORY_IDS = {
  'Solana Meme': 'solana-meme-coins', 'Meme': 'meme-token',
  'Solana Ecosystem': 'solana-ecosystem', 'Dog-Themed': 'dog-themed',
  'AI Agents': 'ai-agents', 'Artificial Intelligence (AI)': 'artificial-intelligence',
  'Gaming (GameFi)': 'gaming', 'DeFi': 'decentralized-finance-defi',
  'Stablecoins': 'stablecoins', 'Layer 1 (L1)': 'layer-1',
};
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function gather(mint, { env = process.env, log = () => {} } = {}) {
  const cfg = cgConfig(env);
  const ledger = new Ledger();
  const out = { mint, mode: cfg.mode, ledger, cg: null, chart: null, gt: null,
                gtInfo: null, pools: [], comparables: null, onchain: null,
                holders: null, holdersChart: null, solana: null, warnings: [] };
  const cg = (path, id, label) =>
    fetchJson(`${cfg.base}${path}`, { headers: cfg.headers, ledger, id, label });

  // 1) CoinGecko coin by Solana contract address (core identity + market data)
  log('CoinGecko: resolving mint to coin…');
  const contract = await cg(
    `/coins/solana/contract/${mint}?localization=false&tickers=false&community_data=false&developer_data=false`,
    'CG-1', 'CoinGecko coin by contract (identity, market data, categories)');
  if (contract.ok && contract.body?.id) out.cg = contract.body;
  else out.warnings.push(`CoinGecko has no listed coin for this mint (HTTP ${contract.status}); falling back to GeckoTerminal DEX data.`);

  // 2) GeckoTerminal token + pools (liquidity, reserves, pool age, DEX volume)
  log('GeckoTerminal: token + pools…');
  const gt = await fetchJson(`${GT}/networks/solana/tokens/${mint}`,
    { ledger, id: 'GT-1', label: 'GeckoTerminal token (price, FDV, total reserve, 24h DEX volume)' });
  if (gt.ok) out.gt = gt.body?.data?.attributes ?? null;
  const gtInfo = await fetchJson(`${GT}/networks/solana/tokens/${mint}/info`,
    { ledger, id: 'GT-2', label: 'GeckoTerminal token info (name, socials, description)' });
  if (gtInfo.ok) out.gtInfo = gtInfo.body?.data?.attributes ?? null;
  const pools = await fetchJson(`${GT}/networks/solana/tokens/${mint}/pools?page=1`,
    { ledger, id: 'GT-3', label: 'GeckoTerminal pools (per-pool reserve, volume, creation date)' });
  if (pools.ok && Array.isArray(pools.body?.data)) {
    out.pools = pools.body.data.map((p) => p.attributes).filter(Boolean);
  }

  // 3) 30-day price history (volatility, drawdown) — needs a listed coin id
  const coinId = out.cg?.id ?? out.gt?.coingecko_coin_id ?? null;
  if (coinId) {
    log('CoinGecko: 30-day market chart…');
    const chart = await cg(`/coins/${coinId}/market_chart?vs_currency=usd&days=30`,
      'CG-2', 'CoinGecko 30-day market chart (price history)');
    if (chart.ok && Array.isArray(chart.body?.prices)) out.chart = chart.body;
    else out.warnings.push(`30-day chart unavailable (HTTP ${chart.status}).`);
  }

  // 4) Same-category comparables (most specific non-ecosystem category first)
  const cats = (out.cg?.categories ?? []).filter(Boolean);
  const specific = cats.filter((c) => !/ecosystem|index/i.test(c));
  // Prefer the most specific lens: a Solana category beats a generic one.
  const catName = specific.find((c) => /solana/i.test(c)) ?? specific[0] ?? cats[0] ?? null;
  if (catName) {
    const catId = CATEGORY_IDS[catName] ?? slugify(catName);
    log(`CoinGecko: comparables in category "${catName}"…`);
    const comp = await cg(
      `/coins/markets?vs_currency=usd&category=${catId}&order=market_cap_desc&per_page=25&page=1&price_change_percentage=30d`,
      'CG-3', `CoinGecko category markets: ${catName} (comparables)`);
    if (comp.ok && Array.isArray(comp.body) && comp.body.length) {
      out.comparables = { category: catName, category_id: catId, coins: comp.body };
    } else {
      out.warnings.push(`Comparables unavailable for category "${catName}" (HTTP ${comp.status}).`);
    }
  }

  // 5) Analyst-only onchain endpoints (skipped cleanly without a paid key)
  if (cfg.mode === 'analyst') {
    log('CoinGecko Analyst: onchain info + top holders…');
    const info = await cg(`/onchain/networks/solana/tokens/${mint}/info`,
      'CG-4', 'CoinGecko onchain token info (Analyst plan)');
    if (info.ok) out.onchain = info.body?.data?.attributes ?? null;
    const holders = await cg(`/onchain/networks/solana/tokens/${mint}/top_holders?holders=10`,
      'CG-5', 'CoinGecko onchain top holders (Analyst plan, beta)');
    if (holders.ok) out.holders = holders.body?.data?.attributes?.holders ?? null;
    else out.warnings.push(`Top holders endpoint returned HTTP ${holders.status}; using Solana RPC largest accounts instead.`);
    const hc = await cg(`/onchain/networks/solana/tokens/${mint}/holders_chart?days=30`,
      'CG-6', 'CoinGecko holders chart, 30 days (Analyst plan, beta)');
    if (hc.ok) out.holdersChart = hc.body?.data?.attributes?.token_holders_list ?? null;
  }

  // 6) Solana onchain truth via public RPC
  log('Solana RPC: mint account, supply, largest accounts…');
  out.solana = await solanaReads(mint, env, ledger);
  if (out.solana.largestError) {
    out.warnings.push(`Largest-accounts read failed (${out.solana.largestError}); holder concentration marked unknown rather than guessed.`);
  }

  out.ledger = ledger.entries;
  return out;
}

// JSON-RPC needs POST; fetchJson above is GET-only, so use a dedicated helper.
async function rpcPost(url, method, params, ledger, id, label, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      const body = await res.json().catch(() => null);
      ledger.add(id, `${label} [${method}]`, url, body?.error ? `rpc-error ${body.error.code}` : res.status);
      if (body?.error?.code === 429 && attempt < retries) { await sleep(3000 * (attempt + 1)); continue; }
      return body;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(1500 * (attempt + 1));
    }
  }
  ledger.add(id, `${label} [${method}]`, url, `error: ${lastErr?.message ?? 'network'}`);
  return null;
}

export async function solanaReads(mint, env = process.env, ledger = new Ledger()) {
  const url = env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
  const out = { rpc_url: url, mintAccount: null, supply: null, largest: null, largestError: null, slot: null };

  const acct = await rpcPost(url, 'getAccountInfo', [mint, { encoding: 'jsonParsed' }],
    ledger, 'SOL-1', 'Solana RPC mint account (authorities, decimals, program)');
  const val = acct?.result?.value;
  if (val) {
    out.slot = acct.result.context?.slot ?? null;
    out.mintAccount = {
      owner_program: val.owner,
      parsed_type: val.data?.parsed?.type ?? null,
      info: val.data?.parsed?.info ?? null,
      executable: val.executable,
    };
  } else if (acct?.result && acct.result.value === null) {
    out.mintAccount = null; out.notFound = true;
  }

  const supply = await rpcPost(url, 'getTokenSupply', [mint],
    ledger, 'SOL-2', 'Solana RPC token supply');
  if (supply?.result?.value) out.supply = supply.result.value;

  const largest = await rpcPost(url, 'getTokenLargestAccounts', [mint],
    ledger, 'SOL-3', 'Solana RPC largest token accounts (holder concentration)');
  if (largest?.result?.value) out.largest = largest.result.value;
  else out.largestError = largest?.error ? `${largest.error.code} ${largest.error.message}` : 'no response';

  return out;
}
