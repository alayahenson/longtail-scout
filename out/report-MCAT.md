> **OFFLINE FIXTURE DEMO — NOT LIVE MARKET DATA**
>
> Fixture as of 2026-12-04T06:00:00Z · Synthetic tokens, addresses and figures

# MoonCat (MCAT)

LongTail Scout · Solana

Pool report · MCAT / SOL · raydium

**100/100** · Very high signal score · 8/8 checks assessed

6 flags across 8 assessed checks.

Points cap at 100. Missing checks add no points. A low score can reflect missing data.

## Pool facts

- **Token address** · ` MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9 `
- **Pool address** · ` PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- **Pair** · MCAT / SOL
- **DEX** · raydium
- **Created UTC** · 2026-12-04T03:12:00.000Z
- **Age at pool fetch** · 168 min
- **USD price** · $0.000412
- **Reserve** · $3,200
- **24h volume** · $184,000

## Rule inputs

### Authorities

- **Mint** · Reported active
- **Freeze** · Reported active

### Ownership

- **Largest holder** · 34%
- **Top 10 share** · 78%

### 1h activity

- **Buys** · 412
- **Sells** · 388
- **Total** · 800
- **Buyers** · 21
- **Sellers** · 19
- **Reported unique_traders** · 32 · Fixture distinct
- **Eligible ratio** · 4%
- **Eligibility** · Minimum 300 trades
- **1h price change** · +68.4%

## Checks

#### Mint authority · Flagged +25

Reported active

- rule: ` mint_authority_live `
- mint_authority: ` 8fGhJ3kL6mN9pQ2rS5tV8wX1yZ4aB7cD0eF3gH6jK `
- threshold: ` active +25, absent clear `
- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### Freeze authority · Flagged +20

Reported active

- rule: ` freeze_authority_live `
- freeze_authority: ` 8fGhJ3kL6mN9pQ2rS5tV8wX1yZ4aB7cD0eF3gH6jK `
- threshold: ` active +20, absent clear `
- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### Thin liquidity · Flagged +20

$3,200

- rule: ` thin_liquidity `
- reserve_in_usd: ` 3200 `
- threshold: ` USD <5000 +20, <25000 +12, <75000 +5 `
- source: ` /onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- snapshot: ` fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### Top 10 share · Flagged +20

78%

- rule: ` holder_concentration_top10 `
- top10_holder_share_pct: ` 78 `
- threshold: ` >60% +20, >45% +12, >35% +5 `
- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### Largest holder · Flagged +10

34%

- rule: ` single_holder_dominance `
- top1_holder_share_pct: ` 34 `
- threshold: ` >25% +10 `
- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### Trader concentration · Flagged +15

32 distinct / 800 trades (4%)

- rule: ` wash_trading_signal `
- unique_trader_ratio_h1: ` 0.04 `
- threshold: ` Heuristic: ≥300 trades in 1h, eligible distinct/trades <0.08 +15, <0.15 +7 `
- distinct / trades: ` 32 / 800 `
- source: ` /onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- snapshot: ` fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### 1h price rise · Below trigger

+68.4%

- rule: ` price_spike_h1 `
- price_change_h1_pct: ` 68.4 `
- threshold: ` >300% +10, >150% +5 `
- source: ` /onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- snapshot: ` fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### New pool · Below trigger

168 min

- rule: ` pool_age_infancy `
- pool_age_minutes: ` 168 `
- threshold: ` <60 minutes +5 `
- created UTC: ` 2026-12-04T03:12:00Z `
- source: ` /onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- snapshot: ` fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

#### All sources

**tokenInfo**

- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

**baseToken**

- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

**price**

- source: ` /simple/token_price `
- snapshot: ` fixture:/simple/token_price#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

**holders**

- source: ` /onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders `
- snapshot: ` fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

**pool**

- source: ` /onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7 `
- snapshot: ` fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

**discovery**

- source: ` /onchain/pools/megafilter `
- snapshot: ` fixture:/onchain/pools/megafilter#new_pools@2026-12-04T06:00:00Z `
- fetched UTC: ` 2026-12-04T06:00:00Z `

---

[CoinGecko](https://www.coingecko.com) Onchain API schema · Synthetic examples in fixtures/.

Uncalibrated screening rules. Coverage counts assessed checks. No score guarantees safety. Not financial advice.
