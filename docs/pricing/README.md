# Vignette pricing model

Status: no factory quote yet. Every cost below is a placeholder marked [Guess]. Replace them with quoted numbers before any price goes on the page (`vignette-v4/presale.js`).

## The two formulas

Price needed for a target profit share `m` on each channel:

```
Amazon price  = (landed + FBA fee) / (1 - referral - ads - returns - m)
Direct price  = (landed + own shipping) / (1 - card fee - m)
```

`landed` = factory price + packaging + freight + duty + inspection, per set, delivered to the US.
Direct sales (presale) skip Amazon's referral, FBA and ad costs. That gap is what pays for the early discounts.

## Worked example with placeholder costs

| Input | Value | Source |
|---|---|---|
| Tiles, per set | $65 | [Guess] middle of Wetop's public $53-73 |
| Box, tray, pouch, shufflers, cards, dice, rods, dealer tile | $45 | [Guess] |
| Freight, duty, inspection | $20 | [Guess] duty on goods from China changes often; ask a broker |
| **Landed** | **$130** | |
| Amazon referral | 15% | Amazon's published rate for most categories; confirm for Toys & Games |
| FBA fee, heavy box | $16 | [Guess] use Amazon's revenue calculator with the real box weight |
| Ads | 10% | [Guess] |
| Returns and damage | 3% | [Guess] |
| Card fee (Stripe) | 3% | Stripe's standard US rate is close to this |
| Own shipping, presale | $25 | [Guess] |
| Target profit | 30% of price | Owner, 2026-12-08 |

| Result | Value |
|---|---|
| Amazon price for 30% | (130 + 16) / (1 - .15 - .10 - .03 - .30) = **$348** |
| Lowest direct price that still makes 30% | (130 + 25) / (1 - .03 - .30) = **$231** |
| Largest presale discount off $348 that still makes 30% | **about 33%** |

Read: with these guesses, $279 (Mahjong Atelier's price) does not reach 30% on Amazon. Either the landed cost comes in under about $100, the price sits near $349, or the box gets simpler.

## Tiers (proposal, owner to set)
- Founding, sets 1 to 50: the deepest discount, at most the 30% floor above.
- Early, sets 51 to 200: about half the founding discount.
- Standard: launch price.
- Threshold: at least the factory minimum order (50 to 100 sets from the shortlist), plus enough margin to pay for the Amazon stock order. Deadline: one date, stated on the page.

## What the factory quote must give us
Price at 100, 300 and 500 sets for each numbered line in `docs/packaging/premium-spec.md` and the tile RFQ, sample cost and lead time, carton size and weight (for FBA and freight), and HS code (for duty).
