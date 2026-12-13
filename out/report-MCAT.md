# Due diligence — MoonCat (MCAT)

**Risk score: 100/100 — Likely trap — avoid**

MCAT scores 100/100 (Likely trap — avoid). Mint authority is still live — the issuer can print new supply at any time. Freeze authority is still live — the issuer can freeze your wallet's tokens. Pool liquidity is only $3,200 — thin pools are cheap to manipulate and hard to exit. Top 10 wallets hold 78% of supply — a coordinated dump needs very few people. A single wallet holds 34% of supply. 800 trades in the last hour came from only 40 unique wallets (5.0% unique) — a classic wash-trading fingerprint.

| Fact | Value |
|---|---|
| Token | `MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9` |
| Pool | MCAT / SOL on raydium (`PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7`) |
| Pool created | 2026-12-04T03:12:00Z |
| Price | $0.000412 |
| Liquidity (pool reserve) | $3,200 |
| 24h volume | $184,000 |

## Rule evidence
- **mint_authority_live** (+25 pts): Mint authority is still live — the issuer can print new supply at any time.
  - metric: `mint_authority` = `8fGhJ3kL6mN9pQ2rS5tV8wX1yZ4aB7cD0eF3gH6jK`
  - threshold: must be null (renounced)
  - source: `/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info`
  - snapshot: `fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z`
- **freeze_authority_live** (+20 pts): Freeze authority is still live — the issuer can freeze your wallet's tokens.
  - metric: `freeze_authority` = `8fGhJ3kL6mN9pQ2rS5tV8wX1yZ4aB7cD0eF3gH6jK`
  - threshold: must be null (renounced)
  - source: `/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info`
  - snapshot: `fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/info#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z`
- **thin_liquidity** (+20 pts): Pool liquidity is only $3,200 — thin pools are cheap to manipulate and hard to exit.
  - metric: `reserve_in_usd` = `3200`
  - threshold: >= $5,000 preferred; points scale up below $5,000
  - source: `/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7`
  - snapshot: `fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z`
- **holder_concentration_top10** (+20 pts): Top 10 wallets hold 78% of supply — a coordinated dump needs very few people.
  - metric: `top10_holder_share_pct` = `78`
  - threshold: <= 60%
  - source: `/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders`
  - snapshot: `fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z`
- **single_holder_dominance** (+10 pts): A single wallet holds 34% of supply.
  - metric: `top1_holder_share_pct` = `34`
  - threshold: <= 25%
  - source: `/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders`
  - snapshot: `fixture:/onchain/networks/solana/tokens/MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9/top_holders#MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9@2026-12-04T06:00:00Z`
- **wash_trading_signal** (+15 pts): 800 trades in the last hour came from only 40 unique wallets (5.0% unique) — a classic wash-trading fingerprint.
  - metric: `unique_trader_ratio_h1` = `0.05`
  - threshold: >= 0.15 healthy; < 0.08 strong wash signal
  - source: `/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7`
  - snapshot: `fixture:/onchain/networks/solana/pools/PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7#PooLMCAT9sVdR4wZmH6tYbN3cF8aJ5eP1qSxK2nD7@2026-12-04T06:00:00Z`

---
Data: CoinGecko Onchain API (https://www.coingecko.com)
Not financial advice. Scores are a transparent rules check over CoinGecko data, not a guarantee of safety.