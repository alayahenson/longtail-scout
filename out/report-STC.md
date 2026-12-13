# Due diligence — shitoshicoin (STC)

**Risk score: 25/100 — Worth a look**

STC scores 25/100 (Worth a look). Pool liquidity is only $3,587.547 — thin pools are cheap to manipulate and hard to exit. Pool is 3 minutes old — no track record exists yet.

| Fact | Value |
|---|---|
| Token | `BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR` |
| Pool | STC / WBTC on pump-fun (`3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr`) |
| Pool created | 2026-12-07T00:22:08Z |
| Price | $0.000005001142404 |
| Liquidity (pool reserve) | $3,587.547 |
| 24h volume | $1,106.372 |

## Rule evidence
- **thin_liquidity** (+20 pts): Pool liquidity is only $3,587.547 — thin pools are cheap to manipulate and hard to exit.
  - metric: `reserve_in_usd` = `3587.5471`
  - threshold: >= $5,000 preferred; points scale up below $5,000
  - source: `/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr`
  - snapshot: `live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z`
- **pool_age_infancy** (+5 pts): Pool is 3 minutes old — no track record exists yet.
  - metric: `pool_age_minutes` = `3`
  - threshold: >= 60 minutes
  - source: `/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr`
  - snapshot: `live:/onchain/networks/solana/pools/3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr@2026-12-07T00:25:21.290Z`

---
Data: CoinGecko Onchain API (https://www.coingecko.com)
Not financial advice. Scores are a transparent rules check over CoinGecko data, not a guarantee of safety.