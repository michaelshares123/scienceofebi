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
| C1-02 | 1 | Ritter correlation: two-sided p = 0.16 and approximate 95% Fisher interval [−0.73, 0.15] | **Verified statistic; interval is independently calculated** | Important correction after full-paper check: Ritter explicitly reports his own calculation as r = −0.37 with p = 0.16 (article p. 495; PDF page 7). The Fisher-z interval [−0.73, 0.15] is a separate approximate calculation from r and n = 16, not a reported interval in the paper. It assumes independent observations and the conventional sampling approximation; it is not a re-analysis of the underlying country data. |
| C1-03 | 1 | Bessembinder (2018): roughly 4% of US listed firms accounted for net dollar wealth creation above Treasury bills, 1926–2016 | **Verified (scope-qualified)** | The published abstract and article support the concentration finding. Define wealth creation relative to the matched one-month Treasury-bill benchmark; do not rewrite this as “only 4% of stocks made money” or as a future probability. |
| C1-04 | 1 | Finance and growth: Grossman–Stiglitz (1980), Levine (2005), Rajan–Zingales (1998) | **Partially verified** | The conceptual summaries are consistent with the named works at a high level. Full-text page-by-page checks and identification-assumption review remain open. Rajan–Zingales is a cross-industry/country design, not a randomised causal experiment. |
| C2-01 | 2 | Shareholder residual claim and simplified liquidation examples | **Conceptually verified; arithmetic check pending for all exhibits** | Original chapter defines the company as a separate legal entity and explicitly warns that insolvency priority depends on law, security and claim ranking. The simplified example must remain clearly labelled as hypothetical and not legal advice. |
| C2-02 | 2 | Execution-cost example: 600 shares, midpoint $10.00, average execution $10.035, $5 brokerage; $26 shortfall = 43.33 bps of $6,000 | **Verified (arithmetic)** | 600 × ($10.035 − $10.00) + $5 = $26; $26 / $6,000 × 10,000 = 43.33 bps. This verifies the arithmetic only. The $10.035 execution price is a teaching input, not observed market data. |
| C2-03 | 2 | Glosten–Milgrom (1985): asymmetric information can generate a positive bid–ask spread and transaction prices convey information | **Verified (theoretical result)** | Publisher abstract supports this interpretation. Avoid presenting the model as a complete empirical account of every observed spread; inventory, processing and other mechanisms can also matter. |
| C2-04 | 2 | One-year $1,050 bond cash flow: price $1,000 at 5% yield and $954.55 at 10% yield | **Verified (arithmetic)** | 1,050/1.05 = 1,000; 1,050/1.10 = 954.545. Assumes a single certain payment at year-end, with no default, options, taxes or transaction costs. |
| C2-05 | 2 | Harbour/Coastal simplified EV: $550m and $800m; EV/operating profit 10x and about 14.5x | **Verified (arithmetic; definitions qualified)** | Equity + debt − cash gives 500+100−50=550 and 500+350−50=800. Dividing by $55m operating profit gives 10.0x and 14.545x. The chapter appropriately warns that EV conventions vary and are awkward for financial firms. |
| C2-06 | 2 | ASIC September 2026 quarterly average best bid/ask depth: $677k top 200 and $674k all securities, versus June $718k and $691k | **Verified (official published statistic; interpretation qualified)** | ASIC's September-quarter release confirms the rounded quarterly averages and the comparison with June. These are turnover-weighted aggregate measures under ASIC methodology, not executable depth for every security or a guaranteed order size. See INFO 177 methodology. |
| C3-01 | 3 | Present value of $100: $95.24 at 5%; $90.91 at 10% | **Verified (arithmetic)** | Single-period discounting: 100/1.05 and 100/1.10. Assumes one-year timing and annual effective rates. |
| C3-02 | 3 | Harbour Tools: book equity $57m, market capitalisation $80m, book-to-market 0.7125, enterprise value $105m from $80m + $38m debt − $13m cash | **Verified (arithmetic; input assumptions)** | Arithmetic is internally consistent. Confirm every balance-sheet input and whether debt/cash definitions match the chapter's EV convention before treating as anything beyond a hypothetical case. |
| C3-03 | 3 | Earnings yield: $10m earnings / $80m market cap = 12.5%; / $120m = 8.33% | **Verified (arithmetic)** | Correct under the stated simplified definition. Must not be conflated with expected shareholder return. |
| C3-04 | 3 | Present value of $100 in one year at 5% and 10%: $95.24 and $90.91; in ten years: $61.39 and $38.55 | **Verified (arithmetic)** | Recalculated using annual compounding: 100/(1+r)^t. Assumes one certain end-period payment and constant annual discount rate. |
| C3-05 | 3 | Harbour Tools operating stress case: sales fall from $100m to $80m; operating profit $17m to $9m; pretax profit $14m to $6m | **Verified (conditional arithmetic)** | With COGS at 60% of sales and administration, depreciation and interest held fixed, the changes follow arithmetically. This is a scenario, not a forecast or distress probability. |
| C3-06 | 3 | Chapter 3 research extension: reinvestment = growth / incremental ROIC; FCF $8m and EV $160m at ROIC 12%; FCF $6m and EV $120m at ROIC 8% | **Verified (model arithmetic; assumptions)** | Reinvestment rates 4%/12%=1/3 and 4%/8%=1/2 of NOPAT $12m; FCF $8m/$6m. Perpetuity values 8/(9%-4%)=$160m and 6/(9%-4%)=$120m. Assumes stable growth, constant ROIC, appropriate enterprise discount rate and growth below discount rate. |
| C4-01 | 4 | RBA Mathews (2019): Australian share total nominal return 10.2%, 10-year government bonds 6.2%, CPI 3.9%, geometric annualised, 1917Q1–2019Q1 | **Verified (published table)** | RBA Bulletin Table 1 reports these exact figures and period. The RBA describes shares' real return as about 6%; the 10.2% figure is historical, nominal and geometric—not a forecast or a directly investable index return net of modern fees/tax. |
| C4-02 | 4 | Bessembinder (2018) US 4% vs Bessembinder et al. (2023) global 2.4% | **Verified (different samples; keep distinct)** | US paper covers CRSP US common stocks, 1926–2016. Global study covers 64,000+ stocks over 1990–2020 and reports the top 2.4% account for all net global wealth creation. These percentages are not directly comparable as if drawn from one identical sample. |
| C5-01 | 5 | Ang et al. (2006/2009), Fu (2009), Bali & Cakici (2008), Bali et al. (2011): idiosyncratic volatility / lottery-like characteristics and expected returns | **Partially verified (competing evidence)** | Ang et al. (2009) report a negative relation internationally; Fu (2009) reports a positive relation using conditional expected volatility; Bali & Cakici document sensitivity to measurement/specification. These are not interchangeable tests. Full-text design comparison, sample windows and variable definitions remain open. |
| C5-02 | 5 | Volatility example: +5% each year versus −15%, +25%, −15%, +25%; terminal wealth about $121.55 versus $112.89 from $100 | **Verified (arithmetic)** | 100×1.05⁴ = $121.55; 100×0.85×1.25×0.85×1.25 = $112.89. Same 5% arithmetic mean, different compounded result. |
| C5-03 | 5 | Rare-loss example: +2% with 99% probability, −98% with 1% probability; expected return +1% | **Verified (arithmetic; hypothetical probabilities)** | 0.99×2% + 0.01×(−98%) = +1.00%. The stated probabilities are illustrative assumptions, not empirical estimates. |
| C5-04 | 5 | Purchasing-power example: 3% nominal interest and 6% inflation; real return −2.83%, purchasing power $48,585 from $50,000 | **Verified (arithmetic)** | 1.03/1.06−1 = −2.8302%; $51,500/1.06 ≈ $48,584.91. Before tax. |
| C5-05 | 5 | Sequence example: $100,000, $10,000 start-of-year withdrawals, −20% then +25% versus reverse order; ending balances $77,500 and $82,000 | **Verified (arithmetic)** | Loss-first: (100−10)×0.8−10, then ×1.25 = $77,500; gain-first: (100−10)×1.25−10, then ×0.8 = $82,000 (amounts in thousands). Withdrawals are applied at start of each year. |
| C5-06 | 5 | Tail example: 95 outcomes +1%, four −10%, one −50%; worst 5% average loss 18% | **Verified (discrete-tail convention stated)** | Mean loss among the five worst equally likely outcomes = (4×10%+50%)/5 = 18%. VaR boundary is −10% under the specified worst-five convention; discrete probability mass requires an explicit convention. |
| C5-07 | 5 | Maya's reserve example after a 35% equity fall: $90,000 reserve + $210,000×65% = $226,500 | **Verified (arithmetic; hypothetical case)** | 90,000 + 136,500 = 226,500. This is a scenario balance, not a recommendation or probability estimate. |
| C5-08 | 5 | Pástor–Stambaugh (2003): high versus low aggregate-liquidity-sensitivity stocks earned 7.5 percentage points annually, 1966–1999, adjusted for market, size, value and momentum | **Verified (published abstract; not independently replicated)** | The University of Chicago Press abstract confirms the 34-year sample, 7.5% annual spread and stated factor adjustments. This is a historical cross-sectional result, not a current expected premium or retail-investable net return. |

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


## Chapter 1 source-to-summary reconciliation — 29 December 2026

**Source inspected:** complete Chapter 1 text, master pages 5–26, from the original 1,293-page PDF. The expanded-summary HTML was separately fetched from the repository and its 12 numbered sections, synthesis, glossary and assessment questions were inspected.

- The source chapter contains sections 1.1–1.12. The expanded summary has 12 corresponding sections, with some source sections combined or retitled for readability. The conceptual sequence is retained: definition/purpose; saving and capital formation; markets; primary/secondary flows; equity/debt; timing and uncertainty; growth versus returns; investing/speculation/gambling; productive assets; allocation; competition/diversification; price and real outcomes.
- The source's core qualifications are retained in the expanded summary: price matters; secondary-market trades transfer ownership; economic growth is not shareholder return; the Ritter result is descriptive rather than causal or predictive; Bessembinder's concentration result is not a future probability or a claim that only a small fraction of stocks earn positive returns; and productive businesses can still be overpriced.
- The source's assessment themes are represented in the expanded questions. The expanded summary also supplies plain-English key terms and a further-reading list.
- The original Chapter 1 source text explicitly describes its literature review as selective, not a systematic review or independent peer review. That limitation must remain visible in the site-wide evidence presentation.
- **Ritter correction:** the full published paper explicitly reports the correlation of −0.37 and p = 0.16 for 16 countries, 1900–2002 (article p. 495 / PDF page 7). The audit row C1-02 has been corrected: p = 0.16 is not merely an independently calculated value. The Fisher-z interval remains an independent approximate calculation and must be labelled accordingly.
- The source's technical extension at master p. 26 is separate from the 12-section chapter summary. Its worked case is arithmetically consistent: $105/$100 − 1 = 5%; real return at 3% inflation is 1.05/1.03 − 1 = 1.9417%. At a $103 purchase price, nominal return is 105/103 − 1 = 1.9417%, and real return is (105/103)/1.03 − 1 = −1.0275%.
- The separate advanced lab at master p. 1,294 is also arithmetically consistent under its stated one-year, $110 payoff and 6% hurdle: present value = $103.7736; investor NPVs at prices $80/$100/$120 are +$23.77 / +$3.77 / −$16.23; simple holding-period returns are 37.5% / 10.0% / −8.33%. The source correctly labels these as hypothetical.

**Chapter 1 reconciliation status:** source coverage and structural/conceptual reconciliation completed for master pages 5–26. This is not a full Chapter 1 certification: not every cited paper in the literature review has been independently reviewed; figures, accessibility, page anchors, all links and live mobile/desktop rendering remain to be tested. The Bessembinder, finance-and-growth and other empirical/theoretical claims remain governed by the claim-level statuses above.



## Chapter 2 source-to-summary reconciliation — 29 December 2026

**Source inspected:** complete Chapter 2 text, master pages 27–50, from the original PDF. The expanded-summary HTML was separately fetched and its 13 numbered topics (some combined), integrated Southern Grid case, key terms and assessment were inspected.

- All 13 source topics are represented in the expanded summary: share ownership/residual claims; bonds and credit risk; primary/secondary markets; market participants/infrastructure; market capitalisation and enterprise value; price formation; spreads/liquidity; market makers; arbitrage; information/event studies; and imperfect informational efficiency.
- The expanded summary retains the source's important limitations: share ownership is not direct ownership of company property; nominal share price is not company size; debt yield is not a guaranteed realised return; dilution is not automatically value destruction; secondary trades do not directly finance the issuer; an apparent ETF premium to stale NAV is not automatically arbitrage; and relative-value trades are not risk-free arbitrage.
- Independently checked core arithmetic: bond price $1,050/1.05 = $1,000 and $1,050/1.10 = $954.55; Harbour/Coastal EVs $550m/$800m and EV/operating-profit multiples 10.0x/14.545x; order-book average for a 600-share purchase = ($300×$10.02 + $300×$10.05)/600 = $10.035; midpoint shortfall $21 plus $5 brokerage = $26, or 43.33 basis points of $6,000; 1,000-share spread round trip = $40 or 0.4% of $10,000 under unchanged-quote/depth assumptions.
- **Official data check:** ASIC's September 2026 quarterly release confirms the source chapter's average best-bid/ask depth values: $677,000 for the largest 200 securities and $674,000 across all securities, versus $718,000 and $691,000 in June. ASIC's methodology explains that depth is averaged over time and turnover-weighted across securities. These figures must not be presented as depth available for any individual security or as a guaranteed execution amount.
- **Scope note:** Chapter 2 includes contemporary Australian market data. Any later update to that section should preserve the quarter, ASIC definitions and comparison basis; do not silently substitute monthly values for quarterly averages.

**Chapter 2 reconciliation status:** source coverage and structural/conceptual reconciliation completed for master pages 27–50. This is not a full Chapter 2 certification: the remaining theoretical and empirical references, all source links, figures and captions, accessibility, page anchors, and live desktop/mobile rendering remain to be tested.



## Chapter 3 source-to-summary reconciliation — 29 December 2026

**Source inspected:** complete Chapter 3 core text, master pages 52–76, and its technical research extension at master p. 77. The expanded-summary HTML was separately fetched; its 16 source sections are grouped into 12 readable topic headings, followed by the Harbour Tools case, glossary, questions and the reinvestment extension.

- The expanded summary covers all 16 source topics: time value and present value; opportunity cost; discount rates; expected cash flows; payout and retention; the three statements; book versus market value; profitability; tangible/intangible assets; leverage/distress; business quality versus investment price; and the price/profitability/investment relationship.
- The main conceptual qualifications are preserved: earnings are not cash available for distribution; free cash flow needs a defined convention; book value is not market value; accounting proxies are not identical to academic factor definitions; leverage can raise ROE without improving operations; low price is not necessarily cheap; and a raw firm characteristic is not a factor return loading.
- Independently recalculated present values: $100/(1.05) = $95.24; $100/(1.10) = $90.91; $100/(1.05^10) = $61.39; $100/(1.10^10) = $38.55.
- Harbour Tools checks: book equity $57m and market equity $80m imply B/M = 57/80 = 0.7125; EV = 80+38−13 = $105m under the explicit assumption that all cash is excess and book debt approximates market debt; earnings yields are 10/80 = 12.5% and 10/120 = 8.33%. In the stress scenario, 20% lower sales with COGS at 60% and the stated fixed costs gives operating profit $9m and pretax profit $6m. These are conditional calculations from fictional inputs.
- The p. 77 stable-growth extension is internally consistent under its stated assumptions: reinvestment rate = growth / incremental ROIC; at NOPAT $12m, growth 4%, ROIC 12%, reinvestment is one-third ($4m), FCF $8m and EV $160m at a 9% discount rate. At ROIC 8%, reinvestment is one-half ($6m), FCF $6m and EV $120m. This is a simplified stable-growth identity, not a valuation forecast.
- **Open issue:** full-text/source-level verification of the research literature (Novy-Marx, Cooper–Gulen–Schill, Eisfeldt–Kim–Papanikolaou, Fama–French and accounting standards) is still required. The chapter itself explicitly describes its research treatment as selective and not an independent audit or peer review.

**Chapter 3 reconciliation status:** source coverage and structural/conceptual reconciliation completed for master pages 52–77. This is not a full Chapter 3 certification: all cited research, definitions and reference links still require source-by-source verification; figures, page anchors, accessibility and live desktop/mobile rendering remain open.



## Chapter 4 source-to-summary reconciliation — 29 December 2026

**Source inspected:** complete Chapter 4 text, master pages 78–109, and the technical return-measurement extension at master p. 110. The expanded-summary HTML was separately fetched and its 13 numbered themes, Australian historical-return example, case study, key terms and assessment prompts were inspected.

- The expanded summary covers the source's 13 topics: nominal/real returns; price/total returns; arithmetic/compound returns; historical/expected/required/realised/excess returns; income/capital appreciation; historical-performance bias; distributions; skewness/tails; exceptional stocks; Bessembinder evidence; and implications for diversification and missed winners.
- It retains key distinctions: real versus nominal purchasing power; total-return versus price-only indices; cash-flow timing and TWR versus MWR; a factor spread versus a long-only fund return; observed excess returns versus expected risk premiums; and individual-stock return distributions versus portfolio wealth creation.
- Independently recalculated examples: 2022–23 cumulative CPI factor 1.078×1.041 = 1.121178 against hypothetical investment factor 1.05² = 1.1025, giving a real purchasing-power loss of about 1.76%; US-dollar currency conversion examples are internally consistent; $10,000×1.30×0.80 = $10,400 and CAGR ≈1.98%; the ten-stock example gives mean +20% and median −30%; the 20-year binary model gives expected wealth ≈$265.33 and median ≈$148.02; the 100-stock example ends at $15,400 from $10,000; and the master p. 110 cash-flow extension yields TWR 8% and MWR ≈1.194% per equal period.
- The source itself explicitly states that the CRSP and international security-level datasets were not obtained and that Bessembinder's results were not independently replicated. This limitation must not be lost when the summary cites those findings.
- The source's own acceptance note says external peer review, fuller paper-by-paper verification and reader testing remain outstanding. The current audit does not override that disclosure.
- **Open empirical work:** Bessembinder (2018/2023), Farago & Hjalmarsson, Fama & French (2018), Pástor & Stambaugh, Jorion & Goetzmann, Barber & Odean, and the cited ABS/Damodaran/RBA series require source-by-source full-text or dataset-level review and, where feasible, independent reproduction. The arithmetic checks above do not independently reproduce the underlying empirical studies.

**Chapter 4 reconciliation status:** source coverage and structural/conceptual reconciliation completed for master pages 78–110. This is not a full Chapter 4 certification: full empirical replication, reference-link verification, figure/data provenance audit, accessibility and live desktop/mobile rendering remain open.



## Chapter 5 source-to-summary reconciliation — 29 December 2026

**Source inspected:** complete Chapter 5 core text, master pages 111–140, and the technical tail-risk extension at master p. 141. The expanded-summary HTML was separately fetched and all 14 numbered topics, historical workshop, glossary and assessment structure were inspected.

- The expanded summary covers the full 14-topic structure: risk versus uncertainty; volatility and its limits; permanent loss; purchasing power; sequence risk; market/funding liquidity; systematic/idiosyncratic risk; downside/tail risk; risk capacity/tolerance; consumption-state risk; competing empirical evidence; compensated/uncompensated risk; and risk relative to objectives.
- It preserves the critical distinction between observed return variation and household funding risk, including the role of liabilities, withdrawals, liquidity, model uncertainty and the investor's broader balance sheet.
- Independently recalculated core examples: constant 5% versus alternating −15%/+25% returns; the 99% +2% / 1% −98% rare-loss expected return; the 3% nominal / 6% inflation real return; the two withdrawal sequences; the discrete 5% expected-shortfall example; and the Maya reserve arithmetic.
- The master p. 141 extension is arithmetically consistent: five equiprobable outcomes have a zero arithmetic mean; worst 20% loss is 30%; a 30% loss needs 42.86% recovery; −10% followed by −30% creates a 37% drawdown and requires 58.73% recovery.
- The chapter explicitly labels the 7.5 percentage-point Pástor–Stambaugh liquidity spread and international residual-volatility results as reported findings rather than original replication results. The historical S&P 500 workshop is calculated from rounded annual observations, not a replication of the cited security-level studies. These limitations are preserved.
- **Open empirical work:** full-text and data-level checks remain for Pástor–Stambaugh (2003, 2012), Acharya–Pedersen (2005), Parker–Julliard (2005), Ang et al. (2006, 2009), Fu (2009), Bali–Cakici (2008), Bali–Cakici–Whitelaw (2011), Frazzini–Pedersen (2014), Fama–Schwert (1977), and Bengen (1994). Their results are not independently replicated in this pass.

**Chapter 5 reconciliation status:** source coverage and structural/conceptual reconciliation completed for master pages 111–141. This is not a full Chapter 5 certification: research replication, source-link verification, complete figure/data provenance, accessibility and live desktop/mobile rendering remain open.

