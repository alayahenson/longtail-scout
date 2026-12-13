> **HISTORICAL SNAPSHOT REPLAY — NOT CURRENT MARKET DATA**
>
> Pool fetched 2026-12-07T00:25:21.290Z · Saved CoinGecko responses

# shitoshicoin (STC)

LongTail Scout · Solana

Pool report · STC / WBTC · pump-fun

**25/100** · Incomplete coverage — inconclusive · 3/8 checks assessed

2 flags across 3 assessed checks.

Points cap at 100. Missing checks add no points. A low score can reflect missing data.

## Coverage gaps

- Mint authority, Freeze authority — Authority status unknown
- Top 10 share, Largest holder — Holder data unavailable
- Trader concentration — 2 trades in 1h · minimum 300

## Pool facts

- **Token address** · ` BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR `
- **Pool address** · ` 3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- **Pair** · STC / WBTC
- **DEX** · pump-fun
- **Created UTC** · 2026-12-07T00:22:08.000Z
- **Age at pool fetch** · 3.22 min
- **USD price** · $0.000005001142404
- **Reserve** · $3,587.5471
- **24h volume** · $1,106.3716012121

## Rule inputs

### Authorities

- **Mint** · Unknown
- **Freeze** · Unknown

### Ownership

- **Largest holder** · Unknown
- **Top 10 share** · Unknown

### 1h activity

- **Buys** · 2
- **Sells** · 0
- **Total** · 2
- **Buyers** · 2
- **Sellers** · 0
- **Reported unique_traders** · 2 · Unverified definition
- **Eligible ratio** · Not assessed
- **Eligibility** · Minimum 300 trades
- **1h price change** · 0%

## Checks

#### Mint authority · Unknown

Authority status unknown

- rule: ` mint_authority_live `
- mint_authority: ` null `
- threshold: ` active +25, absent clear `
- reason: ` authority_unknown `
- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info@2026-12-07T00:25:21.252Z `
- fetched UTC: ` 2026-12-07T00:25:21.252Z `

#### Freeze authority · Unknown

Authority status unknown

- rule: ` freeze_authority_live `
- freeze_authority: ` null `
- threshold: ` active +20, absent clear `
- reason: ` authority_unknown `
- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info@2026-12-07T00:25:21.252Z `
- fetched UTC: ` 2026-12-07T00:25:21.252Z `

#### Thin liquidity · Flagged +20

$3,587.5471

- rule: ` thin_liquidity `
- reserve_in_usd: ` 3587.5471 `
- threshold: ` USD <5000 +20, <25000 +12, <75000 +5 `
- source: ` /onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- snapshot: ` live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z `
- fetched UTC: ` 2026-12-07T00:25:21.290Z `

#### Top 10 share · Unknown

Holder data unavailable

- rule: ` holder_concentration_top10 `
- top10_holder_share_pct: ` null `
- threshold: ` >60% +20, >45% +12, >35% +5 `
- reason: ` holders_missing `
- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders@2026-12-07T00:25:21.024Z `
- fetched UTC: ` 2026-12-07T00:25:21.024Z `

#### Largest holder · Unknown

Holder data unavailable

- rule: ` single_holder_dominance `
- top1_holder_share_pct: ` null `
- threshold: ` >25% +10 `
- reason: ` holders_missing `
- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders@2026-12-07T00:25:21.024Z `
- fetched UTC: ` 2026-12-07T00:25:21.024Z `

#### Trader concentration · Not assessed

2 trades in 1h · minimum 300

- rule: ` wash_trading_signal `
- unique_trader_ratio_h1: ` null `
- threshold: ` Heuristic: ≥300 trades in 1h, eligible distinct/trades <0.08 +15, <0.15 +7 `
- reason: ` low_flow `
- source: ` /onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- snapshot: ` live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z `
- fetched UTC: ` 2026-12-07T00:25:21.290Z `

#### 1h price rise · Below trigger

0%

- rule: ` price_spike_h1 `
- price_change_h1_pct: ` 0 `
- threshold: ` >300% +10, >150% +5 `
- source: ` /onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- snapshot: ` live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z `
- fetched UTC: ` 2026-12-07T00:25:21.290Z `

#### New pool · Flagged +5

3.22 min

- rule: ` pool_age_infancy `
- pool_age_minutes: ` 3.2215 `
- threshold: ` <60 minutes +5 `
- created UTC: ` 2026-12-07T00:22:08Z `
- source: ` /onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- snapshot: ` live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z `
- fetched UTC: ` 2026-12-07T00:25:21.290Z `

#### All sources

**tokenInfo**

- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/info@2026-12-07T00:25:21.252Z `
- fetched UTC: ` 2026-12-07T00:25:21.252Z `

**baseToken**

- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR@2026-12-07T00:25:21.935Z `
- fetched UTC: ` 2026-12-07T00:25:21.935Z `

**price (base token fallback)**

- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR@2026-12-07T00:25:23.088Z `
- fetched UTC: ` 2026-12-07T00:25:23.088Z `

**holders**

- source: ` /onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders `
- snapshot: ` live:/onchain/networks/solana/tokens/BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR/top_holders@2026-12-07T00:25:21.024Z `
- fetched UTC: ` 2026-12-07T00:25:21.024Z `

**pool**

- source: ` /onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr `
- snapshot: ` live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z `
- fetched UTC: ` 2026-12-07T00:25:21.290Z `

**discovery**

- source: ` /onchain/pools/megafilter `
- snapshot: ` live:/onchain/pools/megafilter@2026-12-07T00:25:19.911Z `
- fetched UTC: ` 2026-12-07T00:25:19.911Z `

---

[CoinGecko](https://www.coingecko.com) Onchain API · Snapshot IDs refer to local files excluded from this repository.

Uncalibrated screening rules. Coverage counts assessed checks. No score guarantees safety. Not financial advice.
