# Evidence audit register — Chapters 1–5

**Status:** Active working audit; not a quality certification.  
**Scope of this pass:** primary-source spot checks of high-impact empirical claims and selected numerical examples in the expanded summaries, plus reconciliation against the original master textbook.  
**Status vocabulary:** Verified = source and stated result align within the stated scope; Partially verified = source supports the direction or broad statement but a required detail, replication, or competing specification remains unchecked; Needs correction = a demonstrated discrepancy; Not yet checked = no conclusion.

## Audit rules

1. Separate the original textbook's claim from the expanded summary's paraphrase.
2. Record sample, period, universe, currency, return definition and benchmark wherever the paper supplies them.
3. Distinguish descriptive findings, statistical associations, causal estimates, theoretical results and teaching examples.
4. Recalculate deterministic examples independently. Do not treat a successful arithmetic check as validation of empirical inputs.
5. Do not award a 9.5/10 rating until all material claims, references, equations, figures, data inputs and the six quality criteria have been reviewed.

## Initial findings

| ID | Chapter | Claim / exhibit | Audit result | Notes / remaining work |
|---|---|---|---|---|
| C1-01 | 1 | Ritter (2005): cross-country correlation of −0.37 between compounded real equity returns and real per-capita GDP growth, 16 countries, 1900–2002 | **Verified (reported statistic)** | Publisher abstract and original paper agree on the coefficient, observation count and period. It is a cross-sectional association, not a causal estimate or a forecast. The original paper's country table and sample construction should be retained with the claim. |
| C1-02 | 1 | Ritter correlation: two-sided p ≈ 0.16 and approximate 95% Fisher interval [−0.73, 0.15] | **Partially verified (calculation)** | Recomputed from r = −0.37 and n = 16 using the conventional Pearson-correlation t test and Fisher-z interval. This assumes independent observations and the usual bivariate-normal approximation; the uncertainty calculation is not a re-analysis of Ritter's underlying country data or robustness tests. Label as an approximate textbook calculation, not a reported paper result. |
| C1-03 | 1 | Bessembinder (2018): roughly 4% of US listed firms accounted for net dollar wealth creation above Treasury bills, 1926–2016 | **Verified (scope-qualified)** | The published abstract and article support the concentration finding. Define wealth creation relative to the matched one-month Treasury-bill benchmark; do not rewrite this as “only 4% of stocks made money” or as a future probability. |
| C1-04 | 1 | Finance and growth: Grossman–Stiglitz (1980), Levine (2005), Rajan–Zingales (1998) | **Partially verified** | The conceptual summaries are consistent with the named works at a high level. Full-text page-by-page checks and identification-assumption review remain open. Rajan–Zingales is a cross-industry/country design, not a randomised causal experiment. |
| C2-01 | 2 | Shareholder residual claim and simplified liquidation examples | **Conceptually verified; arithmetic check pending for all exhibits** | Original chapter defines the company as a separate legal entity and explicitly warns that insolvency priority depends on law, security and claim ranking. The simplified example must remain clearly labelled as hypothetical and not legal advice. |
| C2-02 | 2 | Execution-cost example: 600 shares, midpoint $10.00, average execution $10.035, $5 brokerage; $26 shortfall = 43.33 bps of $6,000 | **Verified (arithmetic)** | 600 × ($10.035 − $10.00) + $5 = $26; $26 / $6,000 × 10,000 = 43.33 bps. This verifies the arithmetic only. The $10.035 execution price is a teaching input, not observed market data. |
| C2-03 | 2 | Glosten–Milgrom (1985): asymmetric information can generate a positive bid–ask spread and transaction prices convey information | **Verified (theoretical result)** | Publisher abstract supports this interpretation. Avoid presenting the model as a complete empirical account of every observed spread; inventory, processing and other mechanisms can also matter. |
| C3-01 | 3 | Present value of $100: $95.24 at 5%; $90.91 at 10% | **Verified (arithmetic)** | Single-period discounting: 100/1.05 and 100/1.10. Assumes one-year timing and annual effective rates. |
| C3-02 | 3 | Harbour Tools: book equity $57m, market capitalisation $80m, book-to-market 0.7125, enterprise value $105m from $80m + $38m debt − $13m cash | **Verified (arithmetic; input assumptions)** | Arithmetic is internally consistent. Confirm every balance-sheet input and whether debt/cash definitions match the chapter's EV convention before treating as anything beyond a hypothetical case. |
| C3-03 | 3 | Earnings yield: $10m earnings / $80m market cap = 12.5%; / $120m = 8.33% | **Verified (arithmetic)** | Correct under the stated simplified definition. Must not be conflated with expected shareholder return. |
| C4-01 | 4 | RBA Mathews (2019): Australian share total nominal return 10.2%, 10-year government bonds 6.2%, CPI 3.9%, geometric annualised, 1917Q1–2019Q1 | **Verified (published table)** | RBA Bulletin Table 1 reports these exact figures and period. The RBA describes shares' real return as about 6%; the 10.2% figure is historical, nominal and geometric—not a forecast or a directly investable index return net of modern fees/tax. |
| C4-02 | 4 | Bessembinder (2018) US 4% vs Bessembinder et al. (2023) global 2.4% | **Verified (different samples; keep distinct)** | US paper covers CRSP US common stocks, 1926–2016. Global study covers 64,000+ stocks over 1990–2020 and reports the top 2.4% account for all net global wealth creation. These percentages are not directly comparable as if drawn from one identical sample. |
| C5-01 | 5 | Ang et al. (2006/2009), Fu (2009), Bali & Cakici (2008), Bali et al. (2011): idiosyncratic volatility / lottery-like characteristics and expected returns | **Partially verified (competing evidence)** | Ang et al. (2009) report a negative relation internationally; Fu (2009) reports a positive relation using conditional expected volatility; Bali & Cakici document sensitivity to measurement/specification. These are not interchangeable tests. Full-text design comparison, sample windows and variable definitions remain open. |

## Primary sources checked in this pass

- Ritter (2005), *Economic growth and equity returns*, publisher record and original PDF: https://www.sciencedirect.com/science/article/pii/S0927538X05000338 and https://site.warrington.ufl.edu/ritter/files/2015/04/Economic-growth-and-equity-returns-2005.pdf
- Bessembinder (2018), *Do stocks outperform Treasury bills?*: https://jmc877.github.io/Corporate-Finance/Bessembinder%20JoFE%20Intro.pdf
- Bessembinder et al. (2023), *Long-term shareholder returns: Evidence from 64,000 global stocks*: https://r.jordan.im/download/investing/bessembinder2023.pdf
- RBA (2019), *The Australian Equity Market over the Past Century*: https://www.rba.gov.au/publications/bulletin/2019/jun/the-australian-equity-market-over-the-past-century.html
- Glosten & Milgrom (1985), *Bid, ask and transaction prices in a specialist market with heterogeneously informed traders*: https://www.sciencedirect.com/science/article/pii/0304405X85900443
- Ang et al. (2009), *High idiosyncratic volatility and low returns: International and further U.S. evidence*: https://www.sciencedirect.com/science/article/pii/S0304405X08001542
- Fu (2009), *Idiosyncratic risk and the cross-section of expected stock returns*: https://www.sciencedirect.com/science/article/abs/pii/S0304405X08001694

## Open work — do not mark complete

- [ ] Read and reconcile the complete original source text for every section of Chapters 1–5 against the expanded summaries.
- [ ] Check every remaining empirical claim and every cited paper, including full sample definitions, tables, variable construction and limitations.
- [ ] Independently reproduce every non-trivial table, graph and empirical statistic from the cited data or author-provided replication files where available.
- [ ] Audit every deterministic calculation, unit, rounding choice and formula in all five chapters.
- [ ] Verify all figures, captions, master-page anchors, references and links.
- [ ] Run a separate readability, pedagogy, accessibility and mobile-rendering review.
- [ ] Obtain independent academic review and learner testing before any 9.5/10 acceptance decision.

**Current conclusion:** This is a first evidence ledger, not a completed audit of Chapters 1–5. No chapter receives a new quality score from this work.
