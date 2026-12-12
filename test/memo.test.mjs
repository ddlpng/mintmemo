import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, renderMarkdown } from '../src/memo.mjs';

// Fixture shaped like the live responses verified on 2026-12-11.
const base = {
  mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', mode: 'public',
  cg: { id: 'bonk', name: 'Bonk', symbol: 'bonk', market_cap_rank: 161,
        categories: ['Solana Meme', 'Meme'],
        market_data: { current_price: { usd: 0.00000187 }, market_cap: { usd: 164e6 },
          fully_diluted_valuation: { usd: 164e6 }, total_volume: { usd: 15e6 },
          price_change_percentage_24h: -0.4, price_change_percentage_30d: -33,
          ath_change_percentage: { usd: -96 } } },
  gt: { price_usd: '0.00000187', total_reserve_in_usd: '1300000', volume_usd: { h24: '400000' } },
  gtInfo: null, chart: { prices: Array.from({ length: 721 }, (_, i) => [i, 100 - i / 20]) },
  pools: [{ name: 'Bonk / SOL', address: 'pool1', reserve_in_usd: '182000',
            volume_usd: { h24: '175000' }, pool_created_at: '2023-07-05T00:00:00Z',
            price_change_percentage: { h24: '-0.2' } }],
  comparables: null, holders: null, warnings: [], ledger: [],
  solana: { mintAccount: { owner_program: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
              info: { decimals: 5, mintAuthority: null, freezeAuthority: null } },
            supply: { uiAmountString: '87994253931720.64' }, largest: null },
};

test('revoked authorities + deep liquidity score as lower risk', () => {
  const a = analyze(structuredClone(base));
  assert.equal(a.verdict, 'LOWER RISK');
  assert.ok(a.score >= 75);
  assert.equal(a.checks.find((c) => c.id === 'concentration').status, 'unknown');
});

test('active freeze authority on a memecoin caps the verdict at high risk', () => {
  const d = structuredClone(base);
  d.solana.mintAccount.info.freezeAuthority = 'SomeAuthority1111111111111111111111111111';
  const a = analyze(d);
  assert.equal(a.checks.find((c) => c.id === 'freeze-auth').status, 'fail');
  assert.equal(a.verdict, 'HIGH RISK');
});

test('stablecoin authorities warn instead of failing', () => {
  const d = structuredClone(base);
  d.cg.categories = ['Stablecoins'];
  d.solana.mintAccount.info.mintAuthority = 'Issuer111111111111111111111111111111111111';
  d.solana.mintAccount.info.freezeAuthority = 'Issuer111111111111111111111111111111111111';
  const a = analyze(d);
  assert.equal(a.checks.find((c) => c.id === 'mint-auth').status, 'warn');
  assert.notEqual(a.verdict, 'HIGH RISK');
});

test('memo cites sources and carries CoinGecko attribution', () => {
  const a = analyze(structuredClone(base));
  const md = renderMarkdown(base.mint, base, a);
  assert.match(md, /\[CG-1\]/);
  assert.match(md, /Market data by \[CoinGecko\]/);
  assert.match(md, /not financial advice/);
});
