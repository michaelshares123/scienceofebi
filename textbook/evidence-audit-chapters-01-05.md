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
| C5-01 | 5 | Ang et al. (2006/2009), Fu (2009), Bali & Cakici (2008), Bali et al. (2011): idiosyncratic volatility / lottery-like characteristics and expected returns | **Partially verified (primary-source review; not independently replicated)** | Primary publication review now confirms distinct estimands: Ang et al. (2006) sort on prior-month daily residual volatility from the FF3 model; monthly value-weighted portfolios, July 1963–Dec 2000, yield raw high-minus-low return −1.06%/month and FF3 alpha spread −1.31%/month (t = −7.00). Ang et al. (2009) extend lagged residual-volatility sorts to 23 developed markets and report a −1.31%/month high-minus-low adjusted spread after global market, size and value controls; the paper explicitly says this is not proof that residual volatility is itself a priced risk factor. Fu (2009) estimates conditional expected residual volatility with EGARCH and reports a positive relation; he argues Ang et al.'s negative result is largely related to reversal among small, high-volatility stocks. Bali & Cakici (2008) find no robustly significant relation across alternative frequency, weights, breakpoints and sample screens. These findings do not estimate the same quantity and must not be compressed into a simple universal risk/return rule. The reported results have not been reproduced from raw security-level data in this audit. |
| C5-02 | 5 | Volatility example: +5% each year versus −15%, +25%, −15%, +25%; terminal wealth about $121.55 versus $112.89 from $100 | **Verified (arithmetic)** | 100×1.05⁴ = $121.55; 100×0.85×1.25×0.85×1.25 = $112.89. Same 5% arithmetic mean, different compounded result. |
| C5-03 | 5 | Rare-loss example: +2% with 99% probability, −98% with 1% probability; expected return +1% | **Verified (arithmetic; hypothetical probabilities)** | 0.99×2% + 0.01×(−98%) = +1.00%. The stated probabilities are illustrative assumptions, not empirical estimates. |
| C5-04 | 5 | Purchasing-power example: 3% nominal interest and 6% inflation; real return −2.83%, purchasing power $48,585 from $50,000 | **Verified (arithmetic)** | 1.03/1.06−1 = −2.8302%; $51,500/1.06 ≈ $48,584.91. Before tax. |
| C5-05 | 5 | Sequence example: $100,000, $10,000 start-of-year withdrawals, −20% then +25% versus reverse order; ending balances $77,500 and $82,000 | **Verified (arithmetic)** | Loss-first: (100−10)×0.8−10, then ×1.25 = $77,500; gain-first: (100−10)×1.25−10, then ×0.8 = $82,000 (amounts in thousands). Withdrawals are applied at start of each year. |
| C5-06 | 5 | Tail example: 95 outcomes +1%, four −10%, one −50%; worst 5% average loss 18% | **Verified (discrete-tail convention stated)** | Mean loss among the five worst equally likely outcomes = (4×10%+50%)/5 = 18%. VaR boundary is −10% under the specified worst-five convention; discrete probability mass requires an explicit convention. |
| C5-07 | 5 | Maya's reserve example after a 35% equity fall: $90,000 reserve + $210,000×65% = $226,500 | **Verified (arithmetic; hypothetical case)** | 90,000 + 136,500 = 226,500. This is a scenario balance, not a recommendation or probability estimate. |
| C5-08 | 5 | Pástor–Stambaugh (2003): high versus low aggregate-liquidity-sensitivity stocks earned 7.5 percentage points annually, 1966–1999, adjusted for market, size, value and momentum | **Verified (published abstract; not independently replicated)** | The University of Chicago Press abstract confirms the 34-year sample, 7.5% annual spread and stated factor adjustments. This is a historical cross-sectional result, not a current expected premium or retail-investable net return. |
| C5-09 | 5 | Pástor–Stambaugh (2012): long-horizon predictive variance can exceed short-horizon variance from an investor's perspective | **Verified (published paper; model-dependent interpretation)** | The authors distinguish predictive variance, which includes uncertainty about expected returns and model parameters given finite data, from true variance conditional on known parameters. Their result does not say realised volatility mechanically rises with every longer holding period; it concerns investor predictive uncertainty and depends on model/prior assumptions. |
| C5-10 | 5 | Parker–Julliard (2005): three-year ultimate consumption risk explains much more cross-sectional return variation than contemporaneous consumption risk in 25 Fama–French portfolios | **Verified (published abstract; interpretation qualified)** | University of Chicago Press abstract confirms the reported comparison. This is evidence about a particular consumption-risk measure and test-portfolio cross-section, not unique causal identification of the value/size premiums. |
| C5-11 | 5 | Acharya–Pedersen (2005): liquidity-adjusted CAPM includes expected illiquidity and three liquidity covariance channels | **Verified (published abstract; model and empirical evidence)** | Publisher abstract confirms the model and evidence of flight to liquidity. It is a specific equilibrium model; it does not imply every illiquid security earns a predictable premium after costs. |
| C5-12 | 5 | Bali–Cakici–Whitelaw (2011): prior-month maximum daily return is negatively related to future stock returns; including MAX changes the idiosyncratic-volatility relation | **Verified (published abstract; not independently replicated)** | Publisher abstract reports >1%/month lowest-versus-highest MAX decile return differences and persistence of the MAX characteristic. Small, illiquid-stock concentration and portfolio implementability remain material caveats. |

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



### Primary-paper review: idiosyncratic-volatility evidence (29 December 2026)

**Ang, Hodrick, Xing & Zhang (2006), Journal of Finance 61(1), 259–299.** Full paper inspected. The authors form monthly value-weighted quintile portfolios using daily idiosyncratic volatility relative to the Fama–French three-factor model, estimated over the prior month. The full sample is July 1963–December 2000. Table VI reports high-minus-low raw monthly return of −1.06 percentage points and high-minus-low FF3 alpha of −1.31 percentage points, with Newey–West t-statistic −7.00 for the alpha spread. The paper also reports the highest-IVOL quintile is only 1.9% of market value on average, despite containing 20% of the stocks. This is an important implementability/weighting caveat: equal-count quintiles do not imply equal capital weight, and the most extreme stocks contribute little aggregate market value. The authors test robustness to several controls and formation/holding periods, but their result is a historical characteristic-sorted anomaly, not a causal demonstration that idiosyncratic volatility is a priced common risk.

**Ang, Hodrick, Xing & Zhang (2009), Journal of Financial Economics 91, 1–23.** Publisher full abstract and article preview inspected. The paper extends the lagged-IVOL result to 23 developed markets. The reported extreme-quintile adjusted high-minus-low difference is −1.31% per month after global market, size and value controls; the negative pattern is reported in each G7 country. The authors explicitly distinguish lagged realised volatility from unobservable expected volatility and state that they do not claim the anomaly is a priced risk factor. The result is not an investable net return and should not be presented as a forecast.

**Fu (2009), Journal of Financial Economics 91, 24–37.** Publisher article page and full abstract/preview inspected. Fu argues that lagged realised IVOL is a poor proxy for expected IVOL because volatility varies through time. He estimates conditional expected residual volatility with EGARCH and reports a positive relation; a one-standard-deviation increase is associated with approximately 1% higher monthly return in the cross-section, and the paper reports a 1.75% monthly long-short spread between extreme conditional-IVOL groups. Fu further attributes much of Ang et al.'s negative lagged-IVOL finding to return reversal among small, high-IVOL stocks and highlights transaction-cost concerns. This is a model-based conditional-volatility estimate, not a direct observed variable; its conclusion depends on EGARCH specification and estimation choices. It does not simply invalidate the lagged-IVOL finding, because the papers ask different empirical questions.

**Bali & Cakici (2008), Journal of Financial and Quantitative Analysis 43, 29–58.** Cambridge University Press abstract inspected. They systematically vary data frequency, portfolio weighting, breakpoints and sample screens for size, price and liquidity. Their abstract concludes there is no robustly significant relation across those choices. This makes specification sensitivity a central result, not a minor caveat.

**Current audit conclusion:** the competing published findings and their principal methodological differences are now checked against primary publisher/journal material. They are not yet independently replicated. A defensible educational statement is that lagged realised IVOL, forecast conditional IVOL and alternative portfolio constructions can produce materially different empirical relations; no universal rule that more standalone volatility earns more return is supported by this literature. Keep “reported study finding” distinct from “independently reproduced result.”



### Primary-paper review: liquidity, consumption risk, horizon risk and lottery-like returns (29 December 2026)

**Pástor & Stambaugh (2003), Journal of Political Economy 111(3), 642–685.** The publisher abstract confirms the liquidity measure is built from individual-stock measures estimated with daily data, averaged into a monthly aggregate measure, and that the high- versus low-liquidity-sensitivity return spread is 7.5% annually over 1966–1999 after market, size, value and momentum adjustments. The reported spread is a historical cross-sectional result. It is not a current premium forecast, an ETF return, or an after-cost retail implementation result.

**Acharya & Pedersen (2005), Journal of Financial Economics 77(2), 375–410.** The publisher abstract confirms their liquidity-adjusted CAPM. Required returns depend on expected liquidity and covariances involving security returns/liquidity and market returns/liquidity. The paper also identifies a persistent negative liquidity shock as associated with low contemporaneous returns and higher predicted future returns. This is a model-specific decomposition of liquidity channels, not a blanket claim that every illiquid asset compensates investors sufficiently for its costs.

**Pástor & Stambaugh (2012), Journal of Finance 67(2), 431–478.** The published full text was inspected. The key object is predictive variance from the investor's information set, which includes uncertainty about the current expected return and the parameters governing returns and predictors. The paper distinguishes this from “true” variance conditional on known parameters. Mean reversion can reduce long-horizon variance, but uncertainty about parameters and imperfect predictors can more than offset that reduction in predictive variance. The paper reports that with quarterly data, the 25-year predictive variance is 92% larger than the one-year variance and the 50-year variance nearly three times the one-year variance under its benchmark priors. This is not the simplistic claim that realised annualised volatility always increases with horizon; the distinction between predictive and true variance is essential, and results are model/prior dependent.

**Parker & Julliard (2005), Journal of Political Economy 113(1), 185–222.** The publisher abstract and author-hosted full paper confirm the comparison: contemporaneous consumption risk explains little of the variation across the 25 Fama–French portfolios, while their three-year “ultimate consumption risk” measure explains a large fraction. The chapter should present this as evidence for a particular consumption-based measure and test-portfolio set, not proof that this mechanism uniquely explains expected returns or that the result automatically generalises to all assets and periods.

**Bali, Cakici & Whitelaw (2011), Journal of Financial Economics 99(2), 427–446.** The publisher abstract confirms that the prior-month maximum daily return (MAX) is negatively related to future returns, with lowest-versus-highest MAX decile raw and risk-adjusted return differences exceeding 1% per month. MAX is persistent in the paper's sample. The same abstract notes that extreme-MAX stocks tend to be small and illiquid, and the working-paper record reports that including MAX reverses the negative idiosyncratic-volatility relation in their specifications. This is a conditional empirical result, not causal proof that lottery preferences are the sole mechanism; small-stock trading costs matter.

**Research audit status:** publisher/journal primary-source checks have now been completed for the core Chapter 5 empirical references listed above. This does not equal independent replication. The underlying CRSP/international security data, portfolio sorts, factor adjustments, standard errors, transaction costs and sensitivity tests have not yet been reproduced from raw inputs. Mark all such findings as “published result checked” rather than “independently replicated.”



### Primary-paper review: growth and shareholder wealth concentration (29 December 2026)

**Ritter (2005), Pacific-Basin Finance Journal 13(5), 489–503.** Publisher article preview and author-hosted PDF inspected. The paper reports a cross-country correlation of −0.37 between compounded real equity returns and compounded real per-capita GDP growth for 16 countries over 1900–2002, with a reported p-value of 0.16. The paper's discussion also distinguishes the earlier Dimson et al. (2002) series, where the correlation was −0.27 for 1900–2000 and −0.03 for 1951–2000. These are different periods/data presentations and should not be mixed. Ritter's −0.37 is a descriptive cross-country association, not evidence that economic growth causes lower equity returns or that an investor should avoid high-growth economies. The article itself discusses survivorship, valuation, payout and the distinction between growth in an economy and cash flows accruing to existing listed shareholders.

**Bessembinder (2018), Journal of Financial Economics 129(3), 440–457.** Publisher article preview inspected. The paper uses CRSP monthly returns for common stocks listed on NYSE, Amex and Nasdaq from 1926–2016. It reports 42.6% of stocks had lifetime buy-and-hold returns, including reinvested dividends, exceeding matched one-month Treasury bills. The wealth-creation result is a separate calculation: approximately 25,300 firms generated nearly US$35 trillion of net wealth creation relative to Treasury bills through December 2016; 1,092 firms (slightly over 4%) account for all net wealth creation, while the remaining firms collectively matched Treasury-bill wealth. The top 90 firms account for over half. The paper also reports 73% of simulated single-stock 90-year strategies underperformed Treasury bills and 96% underperformed the value-weighted market, ignoring transaction costs. These statistics must not be conflated: 42.6% is the share beating bills over full lifetimes; ~4% is the share accounting for all net dollar wealth creation. The study is not a recommendation to pick winners or evidence that most diversified equity portfolios underperform bills.

**Bessembinder et al. (2023), Financial Analysts Journal 79(3).** CFA Institute article record and abstract inspected. The sample comprises more than 64,000 global common stocks over January 1990–December 2020. It reports that 55.2% of US stocks and 57.4% of non-US stocks underperformed one-month US Treasury bills in compound returns over the sample. Separately, the top 2.4% of firms account for all US$75.7 trillion of net global stock-market wealth creation; outside the US, 1.41% of firms account for US$30.7 trillion. The 2.4% and 1.41% are wealth-creation concentration statistics, not the share of stocks with positive returns. The global study uses a different period, universe and wealth-creation aggregation from the 2018 US study; do not treat their percentages as directly comparable replications.

**Current audit conclusion:** the published numerical claims and scope descriptions are checked against publisher/author records. The raw CRSP and global security-level databases have not been independently reprocessed in this audit. Keep the distinction between a published result checked and a result independently replicated explicit in chapter text and research metadata.



### Replication feasibility review: Bessembinder (2018) wealth-creation calculation — 29 December 2026

**Author-provided replication materials located.** ASU's W. P. Carey research page publicly links (i) company-level wealth-creation spreadsheets, including an updated 1926–2025 workbook, and (ii) the author's SAS program. The page states that the SAS program requires monthly CRSP stock-return data from the University of Chicago. The 2019 SAS file itself says that replacing references to 2019 with 2016 reproduces the wealth-creation outcomes in the 2018 JFE paper. This is substantially better provenance than a secondary blog or infographic: the author provides both the calculation code and company-level output. Sources: https://wpcarey.asu.edu/department-finance/faculty-research/do-stocks-outperform-treasury-bills and https://wpcarey.asu.edu/sites/g/files/litvpz246/files/2021-10/wealthcreation_2019.sas_.txt.

**Code-level method inspected.** The SAS program:
- selects CRSP common shares with share codes 10, 11 or 12;
- merges monthly risk-free returns from the Kenneth French data library;
- combines ordinary and delisting returns as (1 + RET) × (1 + DLRET) − 1 when both are present, and uses DLRET when RET is missing;
- calculates lagged market capitalisation from the prior month's absolute price and shares outstanding;
- calculates each security's monthly dollar gain relative to the risk-free rate as excess return × lagged market capitalisation;
- compounds each month's market and company dollar gains forward to the sample endpoint using subsequent Treasury-bill returns;
- aggregates security-level gains across share classes to the company identifier PERMCO, and ranks firms by lifetime wealth creation.

This is a useful independent specification check against the paper's description. It also identifies essential implementation choices that a reproduction must preserve: delisting returns, common-share filters, lagged rather than contemporaneous market capitalisation, the risk-free series, company-versus-security aggregation, and the endpoint used for compounding. The author page notes that company names are the most recent CRSP name associated with PERMCO and that individual share classes are calculated separately before being summed at company level.

**Reproduction status: not yet independently reproduced.** The published SAS program is not self-contained: it expects licensed CRSP monthly data (the code comments identify a WRDS CRSP monthly-stock-file extract) and a locally prepared Kenneth French risk-free-rate CSV. The 2026 ASU page also links a 1926–2025 spreadsheet, but a downloadable output spreadsheet is not a substitute for the raw monthly security-level input data. The spreadsheet download could not be retrieved in this execution environment, so no spreadsheet rows, rankings, firm counts or aggregate dollar totals have been independently recalculated here. No CRSP/WRDS credentials or licensed CRSP input file were available in the project workspace. Do not label this paper “replicated.”

**Audit decision.** Upgrade the data-provenance assessment from “no replication materials located” to **author code and output located; raw-data reproduction blocked by CRSP access**. A later reproduction can be run if a legally accessible CRSP extract is supplied or licensed. It should first reproduce the 2016 endpoint exactly, then compare the 2019/2025 updates as separate samples; do not silently substitute a newer endpoint for the 2016 published result. The global 2023 paper is a separate study and requires its own data/method audit.

**Methodological caution from the code review.** The program's dollar-wealth calculation is not the same statistic as the percentage of stocks whose lifetime buy-and-hold return beat Treasury bills. The former weights each monthly excess return by lagged market capitalisation and compounds dollar gains to a common endpoint; the latter compares each security's linked lifetime buy-and-hold return with a matched Treasury-bill investment. These two results must remain separate in the textbook and dashboard.



### Primary-paper and replication-material review: Frazzini & Pedersen (2014), Betting Against Beta — 29 December 2026

**Full published paper inspected.** Frazzini and Pedersen (2014), *Journal of Financial Economics* 111(1), 1–25, DOI 10.1016/j.jfineco.2013.10.005. The model is explicitly about heterogeneous leverage and margin constraints. Some investors cannot lever and therefore overweight high-beta securities; leveraged investors can buy low-beta securities but may be forced to deleverage when funding constraints tighten. The paper's BAB factor is not simply “buy low volatility”: it leverages the low-beta portfolio to beta one and shorts a high-beta portfolio scaled down to beta one. The construction is market-neutral by beta, not dollar-neutral in the risky securities alone (paper eq. 9).

**Published results and sample scope checked.** The paper reports a US equity BAB Sharpe ratio of 0.78 over 1926–March 2012, significant alphas after market, value, size, momentum and liquidity controls, and positive returns in each of four 20-year subperiods. It reports similar results across 19 other developed equity markets. The paper also reports a US Treasury BAB Sharpe ratio of 0.81. These are historical factor-portfolio results, not a retail product return, a guarantee, or an after-fee/financing/borrow-cost outcome. The authors also find that BAB loses when funding constraints tighten; higher TED spreads are associated with low contemporaneous BAB returns. An important qualification: the paper says lagged TED spreads predict returns negatively, which is not consistent with the model's simple prediction unless lagged spreads proxy for later tightening; the authors explicitly call that explanation speculative. The paper further notes that its calibration requires a large fraction of agents to face severe constraints and leaves empirical estimation of those constraints as future work.

**Author/affiliation and interpretation caveat.** Both authors were affiliated with AQR Capital Management as well as academic institutions. This does not invalidate the peer-reviewed paper, but the relationship should be disclosed when discussing the research and especially when presenting AQR's own factor dataset. AQR's dataset page states the data are the original BAB factor data used in the paper, covering US equities and 19 international equity markets plus several bond, futures, FX and commodity markets, through March 2012.

**Replication feasibility.** An original-paper BAB factor dataset is publicly listed by AQR (page dated 27 February 2018): https://www.aqr.com/Insights/Datasets/Betting-Against-Beta-Original-Paper-Data. This provides a route to independently recompute selected time-series summary statistics and factor regressions from the published BAB return series, subject to obtaining and validating the actual file. It is not, on the page's description, the complete raw security-level input panel or all formation-date holdings needed to rebuild the portfolios from scratch. No data file was downloaded or recalculated in this pass; therefore the paper remains **published result checked; replication materials located; independent replication not yet performed**.

**Implication for the textbook.** Explain BAB as a leveraged low-beta / de-leveraged high-beta spread with funding-liquidity crash exposure. Do not describe it as a free defensive premium or imply that a low-beta ETF necessarily captures the academic factor. An implementation comparison must account for leverage, financing, shorting/borrow, turnover, rebalancing, taxes, fees and the fund's actual beta construction. Source: full author-hosted paper https://pages.stern.nyu.edu/~afrazzin/pdf/Betting%20Against%20Beta%20-%20Frazzini%20and%20Pedersen.pdf and AQR dataset page above.



### Replication protocol refinement: AQR BAB original data and permitted use — 29 December 2026

**Original-series scope confirmed from AQR's own page.** The original Frazzini–Pedersen (2014) data set contains long/short BAB factors through March 2012 for US equities, 19 international equity markets and an international aggregate, plus Treasury, credit, equity-index futures, bond-futures, FX-forward and commodity-futures BAB series. This is the correct AQR dataset family to target for a paper-period check; the updated daily/monthly BAB pages are separate extended datasets and must not be substituted without explicitly labelling the analysis as updated-data robustness.

**Important licensing and provenance limitation.** AQR's data-library terms state that datasets may be downloaded, stored and analysed for personal, non-commercial research and educational purposes, including replication and historical backtesting. They do not grant permission to redistribute or sell the data, incorporate it into commercial products/services, or use it outside the spreadsheet's own terms. AQR also explains that its files are hypothetical academic portfolio return series, not live fund/product returns. Updated datasets can differ from original-paper series because providers revise historical data and some construction choices vary; even original files may contain small discrepancies. The site therefore must cite AQR and display the relevant terms, and should not host a redistributed copy of the workbook or factor series without separate permission. Sources: https://www.aqr.com/Insights/Datasets/About-the-AQR-Data-Library and https://www.aqr.com/Insights/Datasets/Betting-Against-Beta-Original-Paper-Data.

**Independent validation plan defined (not yet executed).** Once the workbook is lawfully downloaded and its sheet definitions inspected, the reproducible analysis should:
1. Identify the exact US-equity BAB return column, return frequency, units (percent versus decimal), date range, missing-value codes and whether returns are excess or total.
2. Restrict to the paper's sample endpoint (March 2012) and exact start date shown in the workbook/paper; do not silently extend the sample.
3. Calculate arithmetic mean, sample standard deviation, annualised Sharpe using the correct frequency conversion, geometric compound return, maximum drawdown, worst month, skewness and kurtosis. State whether volatility/Sharpe are arithmetic and whether the risk-free adjustment is already embedded.
4. Reconcile the calculated Sharpe with the paper's reported US equity BAB Sharpe (0.78), allowing only documented differences in sample dates, return definitions, annualisation and missing observations.
5. Estimate time-series regressions on matched-period Fama–French factors (and momentum where the paper's specification requires it), with Newey–West/HAC standard errors and an explicitly stated lag rule. Report alpha in monthly and annualised terms, factor loadings, t-statistics, sample count and R-squared.
6. Run subperiod checks only at the exact boundaries used in the paper; do not choose breakpoints after inspecting returns.
7. Independently verify selected international and asset-class series as separate analyses, not pooled into the US equity result.
8. Record file name, sheet, column, download date, SHA-256 hash, units, transformations and code version so another analyst can rerun it.

**Current status:** the primary AQR source confirms that a static original dataset exists and defines the scope; AQR's general terms and methodology caveats have been reviewed. The actual workbook binary has not been downloaded, hashed or analysed in this environment. No Sharpe, alpha, drawdown or regression statistic has yet been independently recalculated from the factor file. Therefore this remains **replication protocol prepared; dataset analysis pending**, not a completed replication.



---

# Expanded-summary audit — Chapters 6–10

**Scope:** Reconcile the existing expanded-mode summaries in `textbook/chapter-06.html` through `chapter-10.html` against the corresponding chapters in the 1,469-page master PDF. Recalculate selected deterministic examples and record provenance limitations. This is a focused content audit, not full academic peer review or a 9.5/10 certification.

## Chapter mapping and source coverage

| Chapter | Subject | Master pages | Expanded summary | Audit status |
|---|---|---:|---|---|
| 6 | Expected returns and the price of risk | 142–188 | 12 sections | **Content reconciled; selected arithmetic verified** |
| 7 | The science of diversification | 189–221 | 12 sections | **Content reconciled; correlation arithmetic verified** |
| 8 | Harry Markowitz and modern portfolio theory | 222–250 | 11 sections | **Content reconciled; selected arithmetic verified; historical results not independently replicated** |
| 9 | The market portfolio and global diversification | 251–276 | 12 sections | **Content reconciled; selected currency and allocation arithmetic verified** |
| 10 | The development of CAPM | 277–294 | 11 sections | **Content reconciled with material source limitation disclosed** |

## Selected claim and calculation checks

| ID | Chapter | Item | Result | Qualification / remaining work |
|---|---|---|---|---|
| C6-01 | 6 | Standard error of a sample mean under the chapter's illustrative IID normal model: annual standard deviation 18%, sample lengths 5, 20 and 100 years | **Verified (arithmetic)** | 18%/√5 = 8.0498%; 18%/√20 = 4.0249%; 18%/√100 = 1.8%. These are model-implied sampling standard deviations, not empirical confidence intervals for actual equity returns. |
| C6-02 | 6 | Expected, required and realised return distinctions | **Verified (conceptual)** | The summary correctly separates an unobservable conditional expectation, an investor's required compensation and an observed outcome. Historical average is not relabelled as a directly observed forward expectation. |
| C6-03 | 6 | Australian equity versus long-government-bond geometric return difference in Mathews (2019) | **Partially verified** | The chapter reports 10.0% versus 6.3%, a 3.7 percentage-point geometric difference, and explicitly says this is not a matched equity-minus-bill premium. Underlying RBA table/data vintage and calculation should be rechecked before any stronger acceptance claim. |
| C6-04 | 6 | Mehra–Prescott equity premium puzzle and competing explanations | **Partially verified** | Summary preserves the puzzle as a challenge to a restricted calibrated model class, not a proof that all rational explanations fail. Full paper-level audit of every alternative explanation remains outstanding. |
| C7-01 | 7 | Two equal-weight assets, each with 20% volatility, combined volatility at correlations +1, +0.5, 0, −0.5 and −1 | **Verified (arithmetic)** | Applying the two-asset variance identity gives 20.00%, 17.32%, 14.14%, 10.00% and 0.00%. The zero-volatility endpoint requires equal volatility, fixed equal weights and perfectly stable −1 correlation; the summary states the restrictive assumptions. |
| C7-02 | 7 | Currency conversion: foreign asset +8%, foreign currency −10% or +10% against AUD | **Verified (arithmetic)** | 1.08×0.90−1 = −2.8%; 1.08×1.10−1 = +18.8%. Multiplicative conversion is correctly explained. |
| C7-03 | 7 | Australian share weight approximately 1.6% in the cited global benchmark example; 30% domestic allocation | **Partially verified** | The summary correctly distinguishes a deliberate home-country overweight from a neutral global market allocation. The exact index snapshot date, investable universe and country-weight source need fresh issuer-document verification before treating 1.6% as a current figure. |
| C8-01 | 8 | Mean–variance framework, opportunity set, global minimum variance and efficient frontier | **Verified (conceptual alignment)** | The summary correctly treats these as conditional model outputs and identifies estimation error, constraints, turnover and implementation frictions. Markowitz (1952) is a theoretical portfolio-choice contribution, not a backtest. |
| C8-02 | 8 | Walk-forward asset-class comparison, 1973–2022 estimation/test design and reported CAGRs/volatilities | **Partially verified (design and arithmetic interpretation only)** | The summary correctly distinguishes the initial 1973–1982 estimation window from the 1983–2022 test period and labels the exercise a historical asset-class proxy experiment, not an ETF backtest or replication of DeMiguel et al. The reported 60/40, equal-weight, mean–variance and minimum-variance statistics have not been independently regenerated from the raw annual series. |
| C8-03 | 8 | Optimisation and turnover/cost interpretation | **Verified (interpretive qualification)** | The summary reports mean–variance's higher gross CAGR alongside higher volatility and turnover, and explicitly notes that taxes and transaction costs were excluded. No net-of-cost outperformance claim is made. |
| C9-01 | 9 | Cash/risky-asset example: 50% risky asset with 8% expected return and 16% volatility; cash at 3% | **Verified (arithmetic under assumptions)** | Expected one-year wealth on $100 = $50×1.08 + $50×1.03 = $105.50; volatility = 8% if cash is certain and the risky exposure is halved. |
| C9-02 | 9 | Leveraged example: invest $150 in risky fund, borrow $50 at 3% | **Verified (arithmetic under assumptions)** | $150×1.08 − $50×1.03 = $110.50; volatility = 24% under the linear, frictionless assumptions. At a 6% borrowing rate, expected wealth is $109.00. |
| C9-03 | 9 | Global benchmark comparison: 30% of $100,000 versus 1.6% benchmark weight | **Verified (arithmetic)** | Domestic allocation = $30,000; 1.6% benchmark reference = $1,600. This quantifies relative overweight, not a required allocation. |
| C9-04 | 9 | Currency example: +8% local asset return and ±10% foreign-currency move | **Verified (arithmetic)** | −10% currency move: −2.8% AUD return; +10% currency move: +18.8% AUD return. |
| C10-01 | 10 | Four-outcome beta example: correlation 0.80, company volatility 20%, market volatility 16% | **Verified (arithmetic)** | Beta = correlation × relative volatility = 0.80×(20/16) = 1.00. Market-linked share of variance in the constructed one-factor example = 0.80² = 64%. These are properties of the hypothetical four-outcome construction, not empirical estimates. |
| C10-02 | 10 | CAPM expected returns at risk-free rate 3%, market expectation 8%, beta 0.7, 1.5 and −0.4 | **Verified (arithmetic)** | 6.5%, 10.5% and 1.0%, respectively. The market premium is an assumed input, not generated by CAPM. |
| C10-03 | 10 | Manager return 12%, market 10%, cash 3%, beta 1.4 or 1.1 | **Verified (arithmetic)** | CAPM comparison at beta 1.4 is 12.8% (−0.8 percentage-point residual); at beta 1.1 it is 10.7% (+1.3 points). These are illustrations conditional on the beta estimate, not measured alpha. |
| C10-04 | 10 | Fama–French (2004) historical beta-pricing comparison | **Partially verified** | Summary correctly treats the reported flatter realised beta-return relation as a challenge to the simple CAPM, not proof that every beta application is useless. The exact portfolio construction, sample and endpoint values require a full-paper/table-level check before independent verification. |
| C10-05 | 10 | Source integrity of the chapter itself | **Material limitation disclosed** | Master p. 277 explicitly says this is a reconstructed reading edition because the original embedded chapter PDF could not be transferred into the compilation workspace; illustrations were recreated from documented examples. The expanded summary now places this limitation at the start. Line-by-line fidelity to the unavailable embedded source cannot be certified. |

## Corrections and changes made in this pass

1. **Chapter 8:** Added an explicit statement that the walk-forward statistics are reported chapter calculations and have not been independently rebuilt from the underlying annual return series.
2. **Chapter 10:** Promoted the reconstructed-source limitation into the opening of the expanded summary, rather than leaving the limitation only in the closing discussion.
3. No other text was changed where the targeted source and arithmetic checks did not establish a specific error. Avoiding unnecessary rewrites preserves the already-present chapter-specific work.

## Structural and publication checks

- Confirmed the correct master PDF is the 1,469-page *The Science of Evidence-Based Investing* equities textbook, not the separate fixed-income textbook.
- Confirmed chapter titles and master-page ranges against the master PDF contents/opening pages.
- Confirmed each of the five website files contains an expanded-summary panel and that the chapter title and master-page citation correspond to the correct equity chapter.
- GitHub content updates succeeded for Chapter 8 and Chapter 10. The resulting commits are recorded in the conversation's tool result; the latest content SHA must be fetched before any further edit.
- **Not checked in this pass:** live GitHub Pages rendering, every reading-mode interaction, all internal links and image accessibility, every chapter calculation, every citation's primary source, all empirical data series, or the complete six-criterion academic review.

## Acceptance decision

**Expanded summaries present and selectively audited; Chapters 6–10 are not certified at 9.5/10.** The selected deterministic calculations above pass. The largest open evidence tasks are (i) reproduce Chapter 8's historical walk-forward outputs from its exact source data and code, (ii) verify Chapter 9's historical global-index country weight against the dated MSCI source, (iii) complete full-paper/table checks for the key empirical claims in Chapters 6 and 10, and (iv) recover or otherwise independently reconcile Chapter 10's unavailable embedded original. A structural or arithmetic pass alone is not an academic quality grade.


# Expanded-summary audit — Chapters 11–15

## Scope and source mapping

The five website chapter files contained the full extracted chapter text and Cliff Notes / 60-second modes, but did **not** contain an expanded-summary mode at the start of this pass. The expanded summaries below have now been added as a separate reading-depth option. They are grounded in the chapter text and its embedded research supplements; they do not replace the full chapter.

| Chapter | Title | Original chapter master pages | Website file |
|---|---|---:|---|
| 11 | Testing CAPM against reality | 295–312 | `textbook/chapter-11.html` |
| 12 | Beyond a single source of risk | 313–331 | `textbook/chapter-12.html` |
| 13 | The Efficient Market Hypothesis | 332–351 | `textbook/chapter-13.html` |
| 14 | Behavioural finance and limits to arbitrage | 352–372 | `textbook/chapter-14.html` |
| 15 | The evidence on active versus passive investing | 373–392 | `textbook/chapter-15.html` |

The chapter files also contain later research supplements in the compiled textbook's evidence-review section (master pages 1,406–1,415). These are distinguished in the summaries from the original chapter narrative.

## Selected claim and arithmetic checks

| ID | Claim or calculation | Status | Audit note |
|---|---|---|---|
| C11-01 | Black, Jensen and Scholes high-minus-low monthly excess return: 2.13% − 0.91% = 1.22 pp; CAPM comparison approximately 1.51 pp | **Arithmetic verified; primary table check pending** | The difference is correct from the chapter's rounded values. The chapter correctly labels the comparison as a rounded-summary reconstruction. Full table transcription and portfolio-beta conventions remain to be checked against the original paper. |
| C11-02 | Four-month Fama–MacBeth teaching example: slopes +2, −2, +2, +1 pp; mean 0.75 pp | **Verified (arithmetic)** | Sample SD ≈1.893 pp; illustrative standard error = SD/√4 ≈0.946 pp. Independence is an explicit simplifying assumption; four months are not a credible empirical inference sample. |
| C11-03 | Twenty independent 5% tests: probability of at least one false positive | **Verified (arithmetic)** | 1−0.95²⁰ ≈64.15%. The chapter correctly labels independence as an illustration and warns that real tests are often dependent. |
| C11-04 | Fama–French (1993) comparison of mean absolute monthly intercepts: 0.2604 to 0.0884 pp | **Partially verified** | The summary preserves the chapter's corrected reported figures and says this is not proof of universal superiority. Underlying 25-portfolio monthly data and the paper's exact alpha construction have not been independently regenerated in this pass. The reported joint tests still reject both specifications at 5% in the chapter's 32-asset comparison. |
| C11-05 | Noisy-beta simulation and GRS joint test | **Methodology qualified; replication pending** | The summary distinguishes a controlled errors-in-variables mechanism from an explanation of any specific anomaly. A GRS statistic cannot be rebuilt from printed alpha cells alone; monthly residual and factor-return matrices are required. |
| C12-01 | Two-factor attribution example: 0.1 − 0.2×6% + 0.8×3% = +1.3%; actual −2% implies residual −3.3 pp | **Verified (arithmetic)** | Correct under the stated market and Treasury excess returns and loadings. It is an ex-post attribution example, not a forecast. |
| C12-02 | Expected premiums of 5% market and 0% term with loadings 0.2 and 0.8 | **Verified (arithmetic)** | Expected factor contribution is 0.2×5% + 0.8×0% = 1.0% before intercept. Zero term premium does not imply zero term exposure or hedging value. |
| C12-03 | Fama–French (1993) stock/bond factor definitions | **Conceptual distinction checked; full paper audit pending** | The summary correctly distinguishes TERM and DEF in the original 1993 stock/bond paper, including DEF as corporate-bond less long-government-bond returns, from the later equity-only five-factor model. Full series reproduction is outstanding. |
| C13-01 | EMH weak, semi-strong and strong forms; joint-hypothesis problem | **Conceptually aligned; full citation audit pending** | The summary avoids claiming that efficiency means stable or intrinsically correct prices. It distinguishes information sets and notes that abnormal-return tests depend on a normal-return model. |
| C13-02 | Challenger event-study example: raw return −11.86%; hypothetical market return −2%, beta 1.2; market-model residual −9.46 pp | **Verified (arithmetic; illustration only)** | −11.86% − [1.2×(−2%)] = −9.46 pp. The chapter explicitly distinguishes this hypothetical market-model adjustment from its historical raw-return standardisation. |
| C13-03 | Historical switching-rule threshold/cost sensitivity | **Partially verified** | The supplement states a 1929–1977 training period and 1978–2025 holdout, with specified transaction-cost assumptions. This is retrospective and sensitive to threshold selection; the full 97-year return series and trading logic have not been independently regenerated here. |
| C14-01 | Disposition-effect reconstruction: PGR 14.84%, PLR 9.76%; December 10.83%, 12.79% | **Arithmetic verified; source-data audit pending** | Full-year difference is 5.08 pp from rounded displayed values (reported 5.09 pp before rounding); December difference is −1.96 pp. The chapter properly avoids inferring individual utility or causality from aggregate counts. |
| C14-02 | Full-year realised-to-paper gain/loss odds ratio | **Verified (arithmetic)** | Using displayed PGR and PLR gives approximately 1.61. Exact reported ratio depends on unrounded counts. |
| C14-03 | Convergence path: 6% borrow fee, 20% maintenance, required initial equity $80.69 | **Partially verified** | The summary accurately presents this as a conditional path result from the stated hypothetical assumptions, not an estimated liquidation probability. Re-running the complete monthly path from the archived inputs remains necessary. |
| C15-01 | Active/passive exact fee hurdle: index 8% gross, 0.10% fee; active 1.00% fee | **Verified (arithmetic)** | (1.08×0.999)/0.99−1 = 8.9818% gross active return to tie, under the stated fee timing. This is slightly more than the simple 0.90 pp fee gap. |
| C15-02 | Australian persistence cohort: 20 of 67 repeat; 10 close/merge | **Verified (arithmetic from reported counts)** | Original-cohort repeat = 20/67 = 29.85%; survivor-only repeat = 20/57 = 35.09%. These are peer-rank transitions, not benchmark outperformance or investor wealth outcomes. |
| C15-03 | Capacity example: A$2m gross value added, 1% fee, A$100m / A$400m assets | **Verified (arithmetic under fixed-opportunity assumption)** | Gross value added is 2% / 0.5%; net value is +A$1m / −A$2m; break-even assets = A$200m. This is a stylised fixed-dollar-opportunity model, not a universal capacity estimate. |
| C15-04 | Value tilt: 0.40 loading and 0.70 pp extra annual cost | **Verified (arithmetic under assumptions)** | Break-even expected value premium = 0.70/0.40 = 1.75% per year. The summary correctly calls this a conditional hurdle, not a forecast. |

## Changes made

1. Added a dedicated **Expanded summary** reading mode to each of Chapters 11–15, leaving the full chapter, Cliff Notes and 60-second modes intact.
2. Wrote chapter-specific teaching summaries that explain the central argument, methods, examples, practical implications and evidence boundaries.
3. Distinguished original chapter pages from the later research supplements where relevant.
4. Corrected the HTML document title metadata from “Chapter 1” to the actual chapter number in each of the five files.
5. Did not assign any 9.5/10 score or mark the chapters academically complete.

## Structural checks completed

- Confirmed the five chapter files now contain one expanded-summary panel, one expanded-mode control, and the mode controller includes `expanded`.
- Confirmed the five original chapter page ranges and the five document headings.
- Confirmed that the new summaries sit alongside, rather than overwrite, the original chapter text and existing reading modes.
- GitHub writes succeeded. The individual commit and blob SHAs are recorded in the tool results for this pass; fetch the current blob SHA before any subsequent edit.

## Outstanding checks and acceptance decision

**Expanded-summary mode added; Chapters 11–15 are not certified at 9.5/10.** The arithmetic checks above are limited to displayed examples and stated assumptions. Outstanding work includes primary-paper table verification for BJS, Fama–MacBeth, Fama–French (1993), Odean and LSV; independent regeneration of the chapter's historical switching-rule, beta-error, bond-factor and convergence-path supplements; a complete SPIVA/persistence source audit; checking all citations and source links; and browser-level validation of mode switching, mobile layout, accessibility and live GitHub Pages deployment. A summary being present is not evidence that its underlying empirical data are fully reproduced.


# Expanded-summary audit — Chapters 16–20

## Scope and chapter mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 16 | What actually constitutes a factor? | 393–410 | `textbook/chapter-16.html` |
| 17 | The Fama–French three-factor model | 411–428 | `textbook/chapter-17.html` |
| 18 | The economic foundations of the five-factor model | 429–445 | `textbook/chapter-18.html` |
| 19 | The market factor (MKT-RF) | 446–462 | `textbook/chapter-19.html` |
| 20 | The size factor (SMB) | 463–478 | `textbook/chapter-20.html` |

The original chapter HTML contained the full extracted text, Cliff Notes and 60-second mode, but no expanded-summary panel at the start of this pass. Each now has a separate expanded mode. The existing full text was retained.

## Selected claim and calculation checks

| ID | Claim/calculation | Status | Audit note |
|---|---|---|---|
| C16-01 | Distinction among characteristic, factor return, regression loading and expected premium | **Conceptually verified** | The summary keeps these as separate statistical/economic objects. A characteristic is not a traded factor return; a loading is conditional on the regressors; a historical mean is not a known expected premium. |
| C16-02 | Simple value slope 0.80 versus market-controlled slope 0.40 | **Partially verified** | Correctly identified as a constructed illustration. Without the original underlying synthetic observations/covariance matrix, the estimates cannot be independently regenerated. |
| C16-03 | Core/satellite capital weights 56%, 24%, 20% | **Verified (arithmetic)** | Replacing 20% of a 70/30 core proportionally gives 80%×70%=56%, 80%×30%=24%, and 20% satellite. This does not itself establish factor loadings. |
| C17-01 | FF3 construction of SMB and HML | **Primary-source definition checked** | Fama and French (1993) describe SMB as the average of three small portfolios less three big portfolios; HML as the average of high-B/M portfolios less low-B/M portfolios, with size balanced. Source: original paper and official French data-library definitions. |
| C17-02 | Small-value monthly alpha falls from 0.54 pp to zero at displayed precision after adding SMB and HML | **Partially verified** | Retained as a rounded chapter-reported comparison, not an independently regenerated estimate. Raw monthly returns, exact sample and covariance matrix are needed for inference. |
| C17-03 | Factor return attribution example | **Verified (arithmetic)** | FF3 model: −0.10 + 1.00×2 + 0.50×(−1) + 0.40×3 = 2.60 pp fitted excess return. The market-only model gives 0.20 + 1.10×2 = 2.40 pp; against a realised 2.50 pp, residuals are +0.10 pp and −0.10 pp respectively. These are one-observation illustrations, not evidence of skill. |
| C18-01 | Project valuation: cost $10, next-year payoff $12, discount rate 8% | **Verified (arithmetic)** | PV = 12/1.08 = $11.111…; NPV = $1.111… . Conditional on the stated cash flow and discount rate. |
| C18-02 | FF5 factor identities and definitions | **Primary-source definition checked** | Fama and French (2015) define market, size, value, profitability and investment dimensions. The summary correctly distinguishes RMW/CMA and notes that five-factor SMB averages size spreads from B/M, profitability and investment sorts. |
| C18-03 | Small weak-profitability/high-investment pricing problem and conditional HML redundancy | **Primary-source abstract and paper text checked** | The original paper explicitly reports the model's difficulty with small firms that invest a lot despite low profitability, and that HML is redundant for describing average returns in their US sample. This is not general proof of no value premium in every market or period. |
| C19-01 | $100 +20%, then −10% versus cash +4%, +4% | **Verified (arithmetic)** | Risky wealth = 100×1.20×0.90 = $108. Cash wealth = 100×1.04² = $108.16. |
| C19-02 | 1928–2025 market excess return mean 8.44 pp, SD 19.70 pp, n=98 | **Partially verified** | The arithmetic standard error under independent-year assumptions is 19.70/√98 ≈1.99 pp. The source series/vintage and annual risk-free proxy are identified in the chapter, but the raw source file was not downloaded and independently recomputed in this pass. |
| C19-03 | 35% LVR example: $30 equity finances $46.15 gross assets | **Verified (arithmetic)** | If LVR = debt/gross assets = 35%, equity is 65% of gross assets; gross assets = $30/0.65 ≈$46.15. This excludes fees, interest and margin requirements. |
| C20-01 | Market equity and split invariance | **Verified (definition)** | Price×shares is unchanged by a pure share split when price and share count adjust inversely; enterprise value is a different measure. |
| C20-02 | FF3 versus FF5 SMB construction | **Primary-source definition checked** | The official French data library describes FF3 SMB using three small and three big size/BM portfolios. FF5 SMB averages size spreads across B/M, operating-profitability and investment sorts. These series must not be treated as identical. |
| C20-03 | Factor attribution: 1.05×3% + 0.65×(−2%) | **Verified (arithmetic)** | Fitted excess return = 3.15%−1.30%=1.85%, with other factor contributions and alpha set to zero. |
| C20-04 | FF5 SMB mean 0.29% monthly, SD 3.07%, t=2.31 over 1963–2013 | **Partially verified** | Retained as the chapter's reported historical result, not an independently regenerated factor series. The monthly mean/SD imply a simple independent-month t-statistic of roughly 2.31 only under the corresponding sample-size and assumptions; autocorrelation and HAC treatment must be checked against the source method. |
| C20-05 | Satellite loading change from −0.10 to +0.70 at 20% weight | **Verified (arithmetic)** | Change in portfolio loading = 0.20×[0.70−(−0.10)] = +0.16 under common definitions and fixed weights. Actual ETF loading requires estimation from returns. |

## Primary sources consulted in this pass

- Fama and French (1993), “Common Risk Factors in the Returns on Stocks and Bonds,” *Journal of Financial Economics* 33, 3–56. Original-paper copy and publisher record consulted.
- Fama and French (2015), “A Five-Factor Asset Pricing Model,” *Journal of Financial Economics* 116, 1–22. Full-paper copy, publisher record and abstract consulted.
- Banz (1981), “The Relationship Between Return and Market Value of Common Stocks,” *Journal of Financial Economics* 9, 3–18. Publisher record and paper abstract consulted.
- Kenneth French Data Library, official FF3 and FF5 factor descriptions, including the exact SMB portfolio constructions.

## Changes made

1. Added expanded-summary panels to Chapters 16–20.
2. Added the expanded-mode buttons and included the new mode in each chapter's mode controller.
3. Corrected the document title metadata, which had incorrectly said “Chapter 1” in each of these five files.
4. Kept the source text, existing notes and 60-second summaries intact.
5. Added chapter-specific evidence boundaries and avoided upgrading chapter-reported historical figures to independent replications.

## Structural verification and acceptance decision

**Expanded summaries added; Chapters 16–20 are not certified at 9.5/10.** The HTML checks confirm one expanded panel and one expanded control per file, all four reading modes in the mode controller, no duplicate HTML IDs, and correct master-page ranges. This is not browser-level validation.

Open work includes reproducing the FF3/FF5 factor series and the Chapter 19/20 historical premium calculations from exact archived data vintages; verifying all chapter-reported alpha/t-statistic tables and covariance tests; independently regenerating the synthetic loading experiment; checking all citations and links; and testing reading-mode behaviour, keyboard access, mobile presentation and live GitHub Pages deployment. Factor definitions checked against official sources do not substitute for raw-data replication or a complete academic review.


# Expanded-summary audit — Chapters 21–25

## Scope and source mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 21 | The value factor (HML) | 479–494 | `textbook/chapter-21.html` |
| 22 | The profitability factor (RMW) | 495–511 | `textbook/chapter-22.html` |
| 23 | The investment factor (CMA) | 512–541 | `textbook/chapter-23.html` |
| 24 | Integrating the five factors | 542–572 | `textbook/chapter-24.html` |
| 25 | Momentum and trend following | 573–606 | `textbook/chapter-25.html` |

## Claim checks and evidence boundaries

| ID | Claim or issue | Status | Audit note |
|---|---|---|---|
| C21-01 | HML is high-minus-low book-to-market, size-balanced | **Definition checked** | Consistent with Fama–French factor construction. HML is a relative long–short return, not a long-only value portfolio. |
| C21-02 | Value characteristic, factor return, loading and premium are distinct | **Conceptually verified** | The summary separates accounting ratios, realised factor spreads, regression sensitivities and expected compensation. |
| C21-03 | HML redundancy in FF5 | **Primary-paper qualification checked** | Fama and French (2015) report HML redundancy for describing average returns in their tested US sample and model. This is not a universal claim that value has no premium or diversification value in all markets and periods. |
| C22-01 | RMW definition and profitability construction | **Definition checked** | The summary identifies RMW as robust minus weak operating profitability and notes that numerator, denominator, accounting lag, breakpoints and data vintage matter. |
| C22-02 | Corrected Table 2A source erratum | **Source correction incorporated** | Master p.1433 states 31/32 original cells differed from the recovered published transcription. Corrected displayed spreads include small low-B/M 0.78 pp/month, small high-B/M 0.70 (difference 0.08, not 0.47), and big high-B/M 0.11 (not 0.26). The summary explicitly rejects the superseded values and notes intermediate groups need not be monotonic. |
| C23-01 | CMA construction and asset-growth definition | **Definition checked; raw data not replicated** | The summary describes conservative-minus-aggressive asset growth, dated accounting inputs and the need to avoid look-ahead. Asset growth includes more than capital expenditure. |
| C23-02 | Risk versus behavioural explanations of investment | **Conceptually qualified** | Both are presented as hypotheses requiring separate tests; the factor return alone does not identify a mechanism. |
| C24-01 | FF5 return-attribution framework | **Conceptually verified** | Alpha, five factor contributions and residual are distinguished. Loadings are conditional regression slopes, not capital weights. |
| C24-02 | Factor covariance and portfolio risk | **Conceptually verified** | The summary correctly explains that factor variance contributions depend on covariance, not simply on adding individual volatilities. |
| C24-03 | R-squared and model comparison | **Methodological qualification verified** | Ordinary in-sample R-squared cannot fall when regressors are added; pricing errors, joint tests, uncertainty and out-of-sample performance are needed for comparison. |
| C24-04 | GRS test and redundancy | **Conceptually qualified** | GRS concerns joint zero intercepts under assumptions. Rejection does not prove every factor is useless; spanning and alpha tests are sample- and asset-dependent. |
| C25-01 | Momentum signal months t−12 to t−2 | **Definition checked** | Consistent with standard prior 2–12 month equity momentum convention. Exact universe, breakpoints and formation/execution lag still need source-specific validation. |
| C25-02 | Cross-sectional versus time-series momentum | **Conceptually verified** | Relative ranking and directional own-history signals are explicitly distinguished. |
| C25-03 | Momentum crash risk | **Conceptually qualified** | Summary explains sharp rebound exposure, especially the former-loser leg; not a guaranteed crash schedule or a complete risk model. |
| C25-04 | Momentum and trend historical returns | **Not independently replicated** | Chapter-reported factor and trend simulations are not represented as newly downloaded or reproduced. Exact rules, universe, delistings, futures collateral and cost model remain required. |

## Primary-source and data-source checks

- Fama and French (2015), “A Five-Factor Asset Pricing Model,” *Journal of Financial Economics* 116, 1–22. The paper reports that FF5 improves on FF3 for many tested average-return patterns, identifies the small low-profitability/aggressive-investment weakness, and describes HML redundancy within its examined sample. <https://doi.org/10.1016/j.jfineco.2014.10.010>
- Kenneth French Data Library: official factor definitions, historical archives and July-vintage archives for US FF3/FF5 and the 2×3 portfolios used to construct them. The library notes a September 2021 CRSP/Compustat link and universe-methodology transition; data vintage therefore matters. <https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html>
- Fama and French (2012), “Size, Value, and Momentum in International Stock Returns,” *Journal of Financial Economics* 105, 457–472. The paper describes international value and momentum evidence and the conventional momentum signal. <https://doi.org/10.1016/j.jfineco.2012.05.011>
- Fama and French (2018), “Choosing Factors,” *Journal of Financial Economics* 128, 234–252, compares nested and non-nested factor model choices including momentum. <https://doi.org/10.1016/j.jfineco.2018.02.012>

## Changes made

1. Added expanded-summary reading mode to Chapters 21–25.
2. Added each expanded-mode button and registered it with the four-mode controller.
3. Corrected the HTML title metadata from “Chapter 1” to the correct chapter number and title.
4. Incorporated the important Table 2A correction already documented on Chapter 22's source-correction note.
5. Preserved existing full chapter, Cliff Notes and 60-second content.

## Structural checks and acceptance decision

**Expanded summaries added; Chapters 21–25 are not certified at 9.5/10.** The post-write checks confirm the correct source-page ranges, one expanded panel and control per file, four reading modes in the controller, and no duplicate HTML IDs.

Outstanding work includes raw-data reconstruction of HML/RMW/CMA and momentum series from exact archived vintages; full primary-paper table and statistical inference checks; reproduction of the Chapter 23 and 25 simulations; validation of the Chapter 22 erratum's complete corrected table against the recovered published source; full citation/link audit; and browser testing for reading-mode interaction, mobile layout, accessibility and live deployment. A correct factor definition is not the same as independent empirical replication.


# Expanded-summary audit — Chapters 26–30

## Scope and source mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 26 | Quality, defensive equities and alternative factors | 607–644 | `textbook/chapter-26.html` |
| 27 | Competing modern asset-pricing models | 645–684 | `textbook/chapter-27.html` |
| 28 | How to read and evaluate an academic finance paper | 685–709 | `textbook/chapter-28.html` |
| 29 | Empirical asset pricing and statistical testing | 710–737 | `textbook/chapter-29.html` |
| 30 | The factor zoo and the replication crisis | 738–767 | `textbook/chapter-30.html` |

## Claim checks and evidence boundaries

| ID | Claim or issue | Status | Audit note |
|---|---|---|---|
| C26-01 | QMJ is broader than RMW | **Definition checked** | QMJ combines profitability, growth and safety dimensions; it is not interchangeable with the FF operating-profitability factor. |
| C26-02 | Beta, volatility, drawdown and minimum variance differ | **Conceptually verified** | Distinct risk measures and estimation dependence are explained. |
| C26-03 | BAB is beta-balanced low-beta long/high-beta short | **Primary-paper concept checked** | Frazzini and Pedersen (2014) define a leveraged long-low-beta/short-high-beta strategy. It has financing, shorting, funding-liquidity and estimation risks; not a low-volatility guarantee. Full return-series replication remains outstanding. |
| C27-01 | q-factor model differs from FF5 | **Primary-paper concept checked** | Hou, Xue and Zhang's q-factor model uses market, size, investment and profitability factors with its own construction rules. It is not FF5 with renamed variables. |
| C27-02 | PCA and machine learning limitations | **Methodological qualification checked** | PCA explains covariance directions, not automatically priced risk; forecasting requires chronological holdouts and realistic costs. |
| C27-03 | Competing model comparison | **Conceptually verified** | Matched assets, periods, return definitions and criteria are necessary; model rankings depend on evaluation metrics. |
| C28-01 | Paper evaluation and replication distinctions | **Conceptually verified** | Summary separates author-reported results, reproduction with original data, and independent replication in new data or periods. |
| C28-02 | Claim-to-evidence ledger | **Process recommendation** | The summary recommends recording exact table/page, data vintage, assumptions, replication status and falsifying evidence. |
| C29-01 | OLS alpha, beta and R-squared interpretation | **Conceptually verified** | Distinct statistical quantities; high R-squared does not imply zero alpha. |
| C29-02 | Robust standard errors and resampling | **Methodologically qualified** | Dependence, heteroskedasticity, matched resampling and block-length sensitivity are described; chapter numerical results are not recalculated. |
| C29-03 | Fama–MacBeth estimated-beta uncertainty | **Conceptually verified** | Two-pass tests face noisy first-stage exposures and errors-in-variables concerns. |
| C30-01 | Independent 20-test false-positive example | **Arithmetic checked** | Under 20 independent true nulls tested at 5%, family-wise probability is 1−0.95^20 = 64.15%. Independence is an explicit simplifying assumption. |
| C30-02 | Hou, Xue and Zhang 452-anomaly replication | **Primary source checked** | Published 2019 RFS paper reports 158/452 (35%) significant in sorts at |t|≥1.96 using NYSE breakpoints and value-weighted returns; the multiple-testing hurdle reduces the success rate. This is their protocol and sample, not a universal failure rate. |
| C30-03 | Publication decay mechanisms | **Conceptually qualified** | Selection and post-publication trading are both possible explanations; decay alone does not identify causality. |

## Primary sources consulted

- Frazzini, A. and Pedersen, L.H. (2014), “Betting Against Beta,” *Journal of Financial Economics* 111(1), 1–25. <https://doi.org/10.1016/j.jfineco.2013.10.005>
- Hou, K., Xue, C. and Zhang, L. (2015), “Digesting Anomalies: An Investment Approach,” *Review of Financial Studies* 28(3), 650–705. <https://doi.org/10.1093/rfs/hhu068>
- Hou, K., Xue, C. and Zhang, L. (2020), “Replicating Anomalies,” *Review of Financial Studies* 33(5), 2019–2133. <https://doi.org/10.1093/rfs/hhy131>. The authors' published version reports 452 anomaly variables, 158 significant in value-weighted NYSE-breakpoint sorts at the conventional |t|≥1.96 threshold (35%), with a materially lower pass rate under their multiple-testing hurdle. See also the NBER working-paper record: <https://www.nber.org/papers/w23394>.
- Harvey, C.R., Liu, Y. and Zhu, H. (2016), “... and the Cross-Section of Expected Returns,” *Review of Financial Studies* 29(1), 5–68. <https://doi.org/10.1093/rfs/hhv059>.

## Changes made

1. Added expanded-summary reading mode to Chapters 26–30.
2. Added one expanded-mode button per file and registered it in the four-mode controller.
3. Corrected HTML title metadata from “Chapter 1” to the actual chapter number and title.
4. Preserved original chapter text, Cliff Notes and 60-second takeaways.
5. Added this audit section and explicitly recorded which empirical claims have not been independently replicated.

## Structural checks and acceptance decision

**Expanded summaries added; Chapters 26–30 are not certified at 9.5/10.** Post-write checks confirm correct source-page ranges, one expanded panel and control per file, the four-mode controller, correct title metadata and no duplicate HTML IDs.

Outstanding work: reproduce the BAB, QMJ, q-factor and anomaly replication results from exact source datasets and vintage; inspect full statistical tables and supplements; reproduce the chapter's worked resampling examples; validate all citations and hyperlinks; and perform browser, mobile, keyboard, screen-reader and live-deployment tests. The 452-anomaly statistic is attributed to the published authors' design and must not be represented as our own independent replication.


# Expanded-summary audit — Chapters 31–35

## Scope and source mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 31 | International evidence and external validity | 768–796 | `textbook/chapter-31.html` |
| 32 | Estimating future factor premiums | 797–826 | `textbook/chapter-32.html` |
| 33 | Factor underperformance and investor behaviour | 827–859 | `textbook/chapter-33.html` |
| 34 | The implementation of factor strategies | 860–894 | `textbook/chapter-34.html` |
| 35 | ETFs and systematic investment funds | 895–930 | `textbook/chapter-35.html` |

## Claim checks and evidence boundaries

| ID | Claim or issue | Status | Audit note |
|---|---|---|---|
| C31-01 | Four-region matched comparison covers 426 common USD months, July 1990–December 2025 | **Source range checked; series not rebuilt** | The same global shocks affect all regions; this is not four independent replications. |
| C31-02 | Local and global factor benchmarks can yield different loadings and fit | **Methodological qualification checked** | Griffin (2002) finds domestic factor models explain more time-series variation and generally lower pricing errors than a world model in the tested international stock data. This is not a universal claim for every asset or later sample. |
| C31-03 | USD asset loss −8%, USD appreciation +10%, AUD return +1.2% | **Arithmetic checked** | (1−0.08)(1+0.10)−1 = 1.2%; returns compound multiplicatively. |
| C32-01 | Historical estimates use 750 monthly US observations | **Source description checked; raw series not rebuilt** | Arithmetic monthly means annualised are not geometric compound returns. |
| C32-02 | Shrinkage of premium estimates | **Conceptually checked** | Estimate depends on sample uncertainty and prior assumptions; no unique objective shrinkage target. |
| C32-03 | Positive expected premium may experience extended negative realised periods | **Conceptually checked** | Bootstrap results are conditional on historical sample and resampling design; not future-regime guarantees. |
| C33-01 | Relative versus absolute return and relative wealth | **Conceptually checked** | Percentage-point active return differs from compounded portfolio/benchmark wealth ratio. |
| C33-02 | Switching rules require exposure-matched static baseline | **Methodological check** | Prevents mistaking lower average risk exposure for successful timing. No chapter switching simulation independently rebuilt. |
| C33-03 | Paired block bootstrap and cash-flow timing | **Methodologically qualified** | Paired resampling preserves observed co-movement and some serial dependence; results depend on block scheme and do not forecast novel regimes. |
| C34-01 | Turnover and actual trade sizing | **Definition checked** | One-way turnover and total traded value differ. Use drifted pre-trade weights and state the convention. |
| C34-02 | Factor implementation costs | **Primary source checked** | Li et al. (2019) model market impact using 49,867 trades worth US$56.6bn during 2009–2016; costs depend on liquidity, turnover and trade concentration. Not a current universal cost estimate. |
| C34-03 | Capacity is strategy-specific | **Conceptually checked** | Depends on liquidity, trade size, turnover, execution and market conditions; AUM alone is insufficient. |
| C35-01 | ETF secondary trading vs primary creation/redemption | **Mechanics checked** | Arbitrage can narrow premiums/discounts but is constrained by execution, liquidity, financing and market-hour differences. |
| C35-02 | Tracking difference vs tracking error | **Definition checked** | Average/period return gap differs from variability of active returns; distributions and matched benchmark conventions matter. |
| C35-03 | 35% LVR gearing example | **Arithmetic checked** | $100/(1−0.35) = $153.85 gross assets, approximately $53.85 borrowing before costs. |
| C35-04 | EXUS issuer exhibit dated June 2026 | **Source date checked** | Historical issuer exhibit, not a current quote or refreshed product data. |
| C35-05 | Australian ETF tax and holdings analysis | **General guidance only** | Product-specific issuer tax statements, AMIT adjustments, withholding, franking and current holdings must be checked before factual product claims. |

## Primary sources consulted

- Griffin, J.M. (2002), “Are the Fama and French Factors Global or Country Specific?”, *Review of Financial Studies* 15(3), 783–803. <https://doi.org/10.1093/rfs/15.3.783>. The study reports stronger in-sample and out-of-sample explanatory performance for domestic factor models than world factors in the tested international stocks.
- Hou, Xue and Zhang (2020), “Replicating Anomalies,” *Review of Financial Studies* 33(5), 2019–2133. <https://doi.org/10.1093/rfs/hhy131>. The published paper reports 65% of 452 anomalies fail the single |t|≥1.96 hurdle under NYSE breakpoints and value-weighted returns, and 82% fail its multiple-testing hurdle of 2.78. This is a more precise source figure than the simplified 158/452 pass count; definitions and exclusions must be aligned when quoting it.
- Li, F., Chow, T.-M., Pickard, A. and Garg, Y. (2019), “Transaction Costs of Factor-Investing Strategies,” *Financial Analysts Journal* 75(2). <https://doi.org/10.1080/0015198X.2019.1567190>. The study models market impact using index rebalancing trades and relates cost to liquidity demand, turnover and turnover concentration.
- CFA Institute summary of Li et al. (2019), including the study's 49,867 trades / US$56.6bn dataset and its methodology-specific capacity illustrations. <https://rpc.cfainstitute.org/research/financial-analysts-journal/2019/ip-transaction-costs-of-factor-investing-strategies>.
- Stankov, K., Schiereck, D. and Flögel, V. (2024), “Cost mitigation of factor investing in emerging equity markets,” *Journal of Asset Management* 25, 303–325. <https://doi.org/10.1057/s41260-024-00353-4>. The study explores liquidity-relative order limits in emerging-market implementation; its findings should not be mechanically transferred to Australian products.

## Changes made

1. Added expanded-summary reading mode to Chapters 31–35.
2. Added the expanded-mode button and registered it with the four-mode controller in each file.
3. Corrected title metadata from “Chapter 1” to each actual chapter number and title.
4. Preserved full text, Cliff Notes and 60-second takeaways.
5. Added this audit section, distinguishing arithmetic and definition checks from empirical results that remain source-reported.

## Structural checks and acceptance decision

**Expanded summaries added; Chapters 31–35 are not certified at 9.5/10.** Structural verification after write confirms one expanded panel and one control per file, four modes in the controller, correct page ranges and title metadata, and no duplicate HTML IDs.

Outstanding work: reconstruct the international factor panels from archived regional data; independently verify the 750-month premium estimates and all shrinkage/valuation experiments; reproduce drawdown and paired-bootstrap results; calculate actual product-level implementation costs and capacity with dated holdings/trades; refresh ETF issuer data and tax documents; validate all citations and links; and conduct browser, mobile, keyboard, screen-reader and live-deployment testing.


# Expanded-summary audit — Chapters 36–40

## Scope and source mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 36 | Academically driven active investment managers | 931–966 | `textbook/chapter-36.html` |
| 37 | The global ETF research laboratory | 967–1008 | `textbook/chapter-37.html` |
| 38 | Portfolio construction for real investors | 1009–1046 | `textbook/chapter-38.html` |
| 39 | Reproducing academic factor research | 1047–1082 | `textbook/chapter-39.html` |
| 40 | Evaluating actual investment funds with asset-pricing models | 1083–1122 | `textbook/chapter-40.html` |

## Claim checks and evidence boundaries

| ID | Claim or issue | Status | Audit note |
|---|---|---|---|
| C36-01 | Active-investor arithmetic and cap-weighted baseline | **Conceptual qualification checked** | Aggregate active dollars sum to the market portfolio before costs under the defined market universe; after costs aggregate active management is negative-sum. This does not identify which individual managers will outperform. |
| C36-02 | SPIVA methodology | **Official methodology checked** | S&P DJI describes category-appropriate benchmarks, survivorship-bias correction, asset-weighted and equal-weighted returns, and style consistency. SPIVA is a historical category-level base rate, not a direct test of every systematic factor strategy. |
| C36-03 | Manager laboratory, 2010–2025 and paired circular bootstrap | **Source-reported; not rebuilt** | The fictional strategy laboratory must not be described as actual manager track records. |
| C37-01 | Global ETF issuer exhibit dated 31 July 2026 | **Source date checked** | Preserve date label; not a live quote or current holdings snapshot. |
| C37-02 | Total-return and common-period comparisons | **Methodology checked** | Use monthly returns including distributions, aligned dates, currency and cash conventions; distinguish NAV from market-price returns. |
| C37-03 | Direct paired test of factor-loading differences | **Methodology checked** | A difference in separate significance labels does not establish a significant difference. The chapter's 36/60/120-month paired experiment is fictional. |
| C38-01 | 35% LVR example: $30 net capital | **Arithmetic checked** | $30/(1−0.35) = $46.1538 gross assets; borrowing approximately $16.1538 before costs. |
| C38-02 | Look-through holdings and portfolio architectures | **Conceptual check** | Multiple ETF tickers do not guarantee diversification; factor loadings and holdings dates must be compatible. |
| C38-03 | Household tax and gearing | **General guidance only** | Actual Australian tax outcomes depend on structure, distributions, investor circumstances and current law; the example excludes funding, tax and transaction costs. |
| C39-01 | 606 monthly observations, July 1963–December 2013 | **Source-reported reconstruction; not independently rebuilt** | Complete replication requires archived data vintage, all component series, code and exact portfolio construction conventions. |
| C39-02 | HML–CMA correlation approximately 0.698 versus rounded published 0.70 | **Source-reported reconstruction; independent check outstanding** | Agreement to rounded value is not full validation of all tables. |
| C39-03 | FF5 SMB reconstruction | **Known data limitation** | FF5 SMB combines three size spreads; incomplete component data prevents complete reconstruction from partial cells. |
| C40-01 | AVUV/DFSV comparison, 46 matched months ending December 2025 | **Source-reported; raw data not rebuilt** | Must align market-price/NAV choice, distributions, currency, cash and dates. |
| C40-02 | Paired 95% intervals for five factor-loading differences include zero | **Source-reported; not independently rebuilt** | Failure to establish a difference is not proof of equal exposures or equivalence. |
| C40-03 | Regression R-squared and alpha interpretation | **Definition checked** | R-squared is in-sample variation explained, not wealth attribution; alpha is conditional on model and sample, not proof of skill. |

## Primary sources consulted

- S&P Dow Jones Indices, SPIVA methodology. <https://www.spglobal.com/spdji/en/research-insights/spiva/about-spiva/>. The methodology addresses survivorship bias, appropriate benchmarks, asset-weighted versus equal-weighted returns and style consistency.
- Li, F., Chow, T.-M., Pickard, A. and Garg, Y. (2019), “Transaction Costs of Factor Investing Strategies,” *Financial Analysts Journal* 75(2). CFA Institute summary: <https://rpc.cfainstitute.org/research/financial-analysts-journal/2019/ip-transaction-costs-of-factor-investing-strategies>. The study's 49,867 trades and US$56.6bn sample is specific to its 2009–2016 investible-index universe and methodology; not a universal cost schedule.
- MSCI, *Foundations of Factor Investing* (2013). <https://www.msci.com/documents/1296102/1336482/Foundations_of_Factor_Investing.pdf>. Discusses the distinction between academic long–short factor portfolios and investable index implementation, including liquidity, transaction costs and capacity.
- Griffin, J.M. (2002), “Are the Fama and French Factors Global or Country Specific?”, *Review of Financial Studies* 15(3), 783–803. <https://doi.org/10.1093/rfs/15.3.783>. Relevant background on domestic versus global factor benchmarks; not a direct validation of the chapter's later four-region dataset.
- Fama and French, *Data Library*. <https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/data_library.html>. Official source for factor definitions and downloadable historical data; exact data vintage must be archived for replication.

## Changes made

1. Added expanded-summary reading mode to Chapters 36–40.
2. Added expanded-mode control and registered it in the four-mode controller in each file.
3. Corrected document title metadata from “Chapter 1” to the actual chapter number and title.
4. Preserved full text, Cliff Notes and 60-second takeaway modes.
5. Added this audit section, with a clear distinction between arithmetic checks, methodology checks and empirical results still requiring raw-data reconstruction.

## Structural checks and acceptance decision

**Expanded summaries added; Chapters 36–40 are not certified at 9.5/10.** Post-write verification confirms one expanded panel and one expanded control per file, four modes in the controller, correct page ranges and title metadata, and no duplicate HTML IDs.

Outstanding work: independently reconstruct the manager and ETF comparisons from archived total-return series; verify the chapter's 2010–2025 bootstrap and 36/60/120-month coefficient experiments; fully reproduce the 606-month factor tables from exact archived factor files and all component series; independently rebuild AVUV/DFSV regressions and paired intervals; validate current issuer holdings, fees and tax documentation; and conduct browser, mobile, keyboard, screen-reader and live-deployment tests.


# Expanded-summary audit — Chapters 41–42

## Scope and source mapping

| Chapter | Title | Master pages | Website file |
|---|---|---:|---|
| 41 | The strongest arguments for and against factor investing | 1123–1161 | `textbook/chapter-41.html` |
| 42 | Final capstone: becoming an independent evidence-based investor | 1162–1271 | `textbook/chapter-42.html` |

## Claim checks and evidence boundaries

| ID | Claim or issue | Status | Audit note |
|---|---|---|---|
| C41-01 | Sharpe active-management arithmetic | **Conceptual qualification checked** | Aggregate active dollars equal the market portfolio before costs within the defined market; aggregate active dollars underperform after costs. Does not identify individual winners. |
| C41-02 | Bessembinder concentration of long-run wealth creation | **Literature reference checked; source chapter figures not independently regenerated** | Concentration illustrates the risk of excluding future winners; exact estimates depend on sample and methodology. |
| C41-03 | Harvey, Liu and Zhu (2016) multiple-testing hurdle | **Primary paper abstract checked** | Their framework argues newly proposed factors require a t-statistic above 3.0, rather than the conventional 2.0. This is a framework-specific threshold, not a universal law for every test. |
| C41-04 | Factor replication debate | **Competing primary literature checked** | Jensen, Kelly and Pedersen (2023) report more favourable replication conclusions using a Bayesian framework and a broad 93-country dataset. This contrasts with, but does not mechanically refute, Harvey et al.; methods and estimands differ. |
| C41-05 | Chapter historical and paired circular-bootstrap portfolio experiments | **Source-reported; not rebuilt** | Conditional experiments, not actual fund track records or objective future probabilities. |
| C42-01 | US ETF comparison: VTI, DFAU, AVUV and DFSV | **Source-reported; raw data not rebuilt** | 46 monthly observations from March 2022 to December 2025. Short period; no robust long-run product ranking. |
| C42-02 | CAPM, FF3, FF5 and momentum regression interpretation | **Methodology checked** | Betas are conditional historical sensitivities; alpha is model-dependent; adjusted R-squared is fit, not proof of skill or future performance. |
| C42-03 | HAC intervals and paired coefficient tests | **Methodology checked** | HAC addresses specified dependence assumptions. Direct paired tests are needed; separate significance labels are insufficient. |
| C42-04 | Capstone assessment and model answers | **Structure checked; pedagogical validation outstanding** | Twelve assessment tasks are present in the source chapter. Need independent marking, answer-key verification and accessibility/usability testing. |

## Primary sources consulted

- Harvey, C.R., Liu, Y. and Zhu, H. (2016), “... and the Cross-Section of Expected Returns,” *Review of Financial Studies* 29(1), 5–68. <https://doi.org/10.1093/rfs/hhv059>. The authors propose a higher significance hurdle for newly discovered factors to account for extensive multiple testing.
- Jensen, T.I., Kelly, B. and Pedersen, L.H. (2023), “Is There a Replication Crisis in Finance?”, *Journal of Finance*. <https://doi.org/10.1111/jofi.13249>. Their Bayesian analysis reaches more favourable conclusions about factor replication and reports evidence across 93 countries. It is an important counterpoint, not a reason to ignore data mining or implementation constraints.
- McLean, R.D. and Pontiff, J. (2016), “Does Academic Research Destroy Stock Return Predictability?”, *Journal of Finance* 71(1), 5–32. <https://doi.org/10.1111/jofi.12365>. Examines post-publication changes in return predictability.
- Hou, K., Xue, C. and Zhang, L. (2020), “Replicating Anomalies,” *Review of Financial Studies* 33(5), 2019–2133. <https://doi.org/10.1093/rfs/hhy131>. Large-scale replication evidence using specified portfolio construction and statistical criteria.
- S&P Dow Jones Indices, SPIVA methodology. <https://www.spglobal.com/spdji/en/research-insights/spiva/about-spiva/>. Relevant to benchmark selection and survivorship-bias controls when interpreting active fund performance.

## Changes made

1. Added expanded-summary reading mode to Chapters 41 and 42.
2. Added expanded-mode control and registered it in the four-mode controller.
3. Corrected document title metadata to the actual chapter number and title.
4. Preserved full text, Cliff Notes and 60-second takeaway modes.
5. Added this audit section, including competing interpretations of factor replication and explicit limits on the short ETF comparison.

## Structural checks and acceptance decision

**Expanded summaries added; Chapters 41–42 are not certified at 9.5/10.** Post-write verification confirms one expanded panel and one expanded control per file, four modes in the controller, correct page ranges and title metadata, and no duplicate HTML IDs.

Outstanding work: independently reproduce the factor evidence and source chapter portfolio experiments; reconstruct the 46-month ETF total-return panel and all CAPM/FF3/FF5/momentum regressions from archived data; verify paired intervals and all assessment answers; audit all 42 expanded summaries against the full master source; validate references and page mapping; conduct browser, mobile, keyboard, screen-reader and live-deployment testing.


# Website-wide quality audit — 29 December 2026

## Scope and evidence reviewed

This is a separate audit of the live website chapter files, not a retroactive claim that the entire textbook has passed source-level validation.

- Retrieved all 42 website chapter HTML files from the repository default branch.
- Confirmed all 42 files contain exactly one expanded-summary panel and one control each for Full, Cliff Notes, Expanded and 60-second modes.
- Confirmed no chapter file was missing during retrieval.
- Retrieved the 1,469-page December 2026 master editorial-review PDF from the user's Library and inspected the opening pages of Chapter 1 and the final acceptance register (PDF pp. 5–10 and 1467–1469).
- Inspected the complete Chapter 1 expanded-summary panel in the website HTML.
- Reviewed the existing chapter audit entries and the competing factor-replication evidence cited in the final chapters.

## Findings

| Area | Result | Interpretation |
|---|---|---|
| Chapter file coverage | 42/42 retrieved | All expected chapter files exist in the default branch. |
| Reading-mode structure | 42/42 pass the four-control structural check | This confirms markup presence only; it does not prove that the controls work in a browser. |
| Chapter 1 expanded-summary fidelity | Initial spot-check broadly consistent with the source chapter's 12-section structure and central distinctions | A complete line-by-line source comparison has not yet been completed. |
| Research extensions and page anchors | Chapter 1 summary points to additional research pages outside its core chapter range | The audit must follow those references and validate the exact supporting page, not only the chapter's main page span. |
| Final acceptance register | Master PDF reports 42/42 at 9.50/10 under an internal equal-weighted six-criterion editorial standard | The PDF itself states these are bounded editorial judgements, not university grades or proof of exhaustive source validation. |
| Earlier chapter assessments | The final register records prior scores below 9.5 for Chapters 36–42 before raising them to 9.5 | The final score should be treated as an editorial decision requiring transparent criterion-level evidence, not as an independently reproduced empirical result. |
| Source authentication | Existing audit records several source-reported results and unrebuilt datasets/regressions | These limitations must remain visible; a numerical editorial score cannot erase them. |
| Browser and accessibility testing | Not yet evidenced by this audit | No claim of live interaction, mobile, keyboard, screen-reader or deployment verification is made here. |

## Chapter 1 spot-check

The website's expanded summary preserves the key distinctions visible in the master source pages inspected: investing versus buying a security; saving versus national-account investment; primary versus secondary markets; equity versus debt; expected, required and realised returns; economic growth versus shareholder returns; and price paid versus future payoff. It also retains qualifications around Ritter (2005), Sharpe (1991), Bessembinder (2018), and hypothetical teaching examples.

This is a positive initial result, not a completed audit. The full source chapter, its later research extensions and every numerical exhibit still require claim-by-claim mapping and independent checks.

## Cross-literature correction standard

The factor-replication discussion must distinguish different samples, estimands and inferential methods. Hou, Xue and Zhang (2020), Harvey, Liu and Zhu (2016), and Jensen, Kelly and Pedersen (2023) do not estimate one interchangeable quantity. The latter's Bayesian framework reports substantially more favourable replication results, including a 93-country dataset; this should be presented as a competing methodology and evidence base, not as a simple universal pass/fail verdict.

## Acceptance status

**No new 9.5/10 certification is issued by this website-wide structural pass.** The master PDF's internal 9.50 scorecard is recorded as an existing editorial claim, not independently endorsed by this audit.

The next acceptance gate is a chapter-by-chapter source-to-website review: (1) compare every expanded summary with its full master chapter; (2) map factual claims to exact page-level references; (3) independently recalculate every material numerical example; (4) distinguish reproduced, source-reported, hypothetical and unverified results; (5) test assessment answers; and (6) run browser, mobile, keyboard and accessibility checks. Fixes must be committed and re-fetched before being marked complete.


## Website implementation and editorial-status reconciliation — Chapters 1–5 (29 December 2026)

### Repository checks

The five live HTML chapter files were fetched from the repository, edited, committed individually and fetched again. The following checks were run on the post-edit versions:

| Check | Ch. 1 | Ch. 2 | Ch. 3 | Ch. 4 | Ch. 5 |
|---|---:|---:|---:|---:|---:|
| Chapter file fetched | Pass | Pass | Pass | Pass | Pass |
| Full reading-mode control and panel | Pass | Pass | Pass | Pass | Pass |
| Cliff Notes control and panel | Pass | Pass | Pass | Pass | Pass |
| Expanded control and panel | Pass | Pass | Pass | Pass | Pass |
| 60-second control and panel | Pass | Pass | Pass | Pass | Pass |
| Duplicate HTML IDs | None | None | None | None | None |
| Broken same-page fragment targets | None | None | None | None | None |
| Empty/unlabelled button text | None | None | None | None | None |
| Education/no-advice notice | Present | Present | Present | Present | Present |
| Current editorial-status note | Added and re-fetched | Added and re-fetched | Added and re-fetched | Added and re-fetched | Added and re-fetched |

These are static source checks. They do not prove JavaScript works in all browsers, that external links resolve, or that the pages pass mobile, keyboard, screen-reader or other accessibility testing.

### Editorial-status consistency correction

A visible status note was added to each chapter page. It records the **9.50/10 internal score shown in the master edition's final acceptance register (pp. 1,467–1,468)** and explicitly distinguishes that editorial judgement from external peer review or complete empirical replication.

This also resolves a presentation inconsistency for readers of Chapters 4 and 5: older provisional assessments remain in the historical source-text record, but the new status note identifies the later final register as the current internal editorial position. The historical source text was not silently rewritten.

### Chapter 1–5 source and calculation review

The existing source-to-summary reconciliations for master pp. 5–141 were reviewed alongside the expanded-summary panels and the existing claim-level evidence ledger. The review confirms the documented topic coverage and the arithmetic checks already recorded above. It does **not** upgrade partially verified literature claims to independently reproduced results.

Material boundaries retained:
- Chapter 1: Ritter's reported (r=-0.37), (n=16), 1900–2002 and reported (p=0.16) are distinguished from the separately calculated approximate Fisher interval. The finance-and-growth literature remains selectively reviewed, not a systematic review.
- Chapter 2: the $26 / 43.33 bp execution shortfall is a hypothetical order-book calculation. ASIC's quarterly average depth is not executable depth for a particular investor or security.
- Chapter 3: Harbour Tools and stable-growth valuations are hypothetical, conditional calculations. Accounting measures and academic factor definitions are not interchangeable.
- Chapter 4: historical return and wealth-creation studies remain source-reported unless a raw-data replication is explicitly documented. Annual observations do not establish intrayear drawdowns or future probabilities.
- Chapter 5: the conflicting idiosyncratic-volatility findings are presented as different empirical designs and estimands. The Pástor–Stambaugh, Parker–Julliard and other published results are not represented as security-level replications performed by this website.

### Acceptance decision

The five chapters now display the master edition's current internal 9.50/10 score consistently, with a clear scope and limitation statement. This implementation change is complete and verified in the repository.

**The independent quality audit remains open.** The score is not upgraded by this implementation pass. Outstanding gates include complete reference-link validation, all figure/caption and source-page checks, browser execution tests, responsive/mobile review, keyboard and screen-reader accessibility, independent academic review and learner testing. Keep reported empirical findings distinct from independently reproduced results.


---

## Chapter 6–10 audit — December 2026

**Scope:** source-text fidelity, expanded-summary reconciliation, targeted deterministic calculations, latest research notes for Chapters 6–8, and static HTML checks. This is a substantive first pass, not a complete source audit or a 9.5/10 acceptance decision.

### Source-text fidelity and structure

- The repository's source-fidelity records report exact decoded HTML `<pre>` text matches for all **153 chapter pages**: Chapter 6 (47/47), Chapter 7 (33/33), Chapter 8 (29/29), Chapter 9 (26/26), Chapter 10 (18/18).
- The comparison is text-only. It explicitly does **not** verify original artwork, charts, table layout, or visual rendering.
- The supplement-fidelity record confirms the complete verbatim research-lab text is present outside the full-reading mode for all five chapters (master pages 1299–1303). This is presence verification, not full reconciliation of every later supplement.
- All five live chapter files were checked for exactly one Full, Cliff Notes, Expanded Summary and 60-second mode panel; no duplicate HTML IDs; no broken same-page fragment links; and the education/no-financial-advice notice.
- These are static checks. Browser execution, keyboard/screen-reader accessibility, mobile layout and visual figure verification remain open.

### Chapter-specific findings

| ID | Chapter | Finding | Status |
|---|---|---|---|
| C6-01 | 6 | Expected, required and realised returns are distinguished; forecast conventions and the latent nature of expectations are represented accurately in the expanded summary. | Verified conceptually |
| C6-02 | 6 | Controlled sampling illustration: 18% / √5 = 8.05 pp; / √20 = 4.02 pp; / √100 = 1.80 pp. Approximate 95% ranges around a 7% mean are −8.8% to +22.8% (five years) and 3.5% to 10.5% (100 years). | Verified arithmetic; assumptions must remain prominent |
| C6-03 | 6 | Equity premium is defined against a matched safe asset; the summary correctly distinguishes geometric share-minus-long-bond returns from a bill-relative arithmetic premium. | Verified conceptually |
| C6-04 | 6 | Pástor–Stambaugh (2012) and Jondeau–Zhang–Zhu (2021) are presented as differing model specifications, not as a settled universal long-horizon result. | Partially verified; full-text methods review open |
| C6-05 | 6 | Latest master p. 1387 reports a 98-year US equity-minus-bill arithmetic mean of 8.44 pp, SD 19.70 pp, and t interval 4.49–12.39 pp; block-bootstrap ranges are reported for 1-, 5- and 10-year blocks. | Reported result transcribed; raw-series and bootstrap reproduction open |
| C7-01 | 7 | Two-asset 20% volatility illustration gives portfolio volatility 20.00%, 17.32%, 14.14%, 10.00% and 0.00% at correlations +1, +0.5, 0, −0.5 and −1, respectively, under equal weights and equal volatility. | Verified arithmetic; perfect hedge is explicitly conditional |
| C7-02 | 7 | Diversification is described as reducing idiosyncratic exposure, not eliminating common market, liquidity, currency or factor risks. | Verified conceptually |
| C7-03 | 7 | Latest master p. 1388 reports 98 matched annual US equity and 10-year Treasury observations; full-sample correlation 0.018 and 60/40 volatility 12.12%. Subperiod and outcome-conditioned groups are described as sample-dependent and descriptive. | Reported result transcribed; raw-series reproduction open |
| C7-04 | 7 | The text warns that conditioning on realised future equity outcomes cannot create a tradable signal; Forbes–Rigobon and Longin–Solnik are not claimed as replications of this table. | Verified interpretation; full paper audit open |
| C8-01 | 8 | The expanded summary distinguishes the theoretical efficient frontier from estimated portfolios and emphasises estimation risk, constraints and robustness. | Verified conceptually |
| C8-02 | 8 | The original walk-forward comparison is explicitly labelled as an annual asset-class proxy exercise, not an ETF backtest or a replication of DeMiguel et al. | Verified scope qualification |
| C8-03 | 8 | Latest master p. 1389 reports a common 1993–2022 holdout comparison: net CAGR 7.56% for 50/50, 5.76% for 10-year GMV and 6.27% for 20-year GMV; net SD 9.70%, 8.40% and 8.63%, respectively. | Reported result transcribed; archived-series and weight reconstruction open |
| C8-04 | 8 | The new note says analytic GMV weights were checked against a 10,001-point feasible-grid search and explicitly limits the inference to the specified two-asset design. | Reported validation transcribed; independent reproduction open |
| C9-01 | 9 | Liability-matched safety, two-fund separation assumptions, theoretical market portfolio versus equity proxy, and household-level Australian home-bias exposures are distinguished. | Verified conceptually |
| C9-02 | 9 | 50/50 cash/risky example: expected wealth $105.50 and 8% volatility; 150% risky exposure funded at 3%: expected wealth $110.50 and 24% volatility. | Verified arithmetic; frictionless hypothetical |
| C9-03 | 9 | Foreign return conversion: 1.08 × 0.90 − 1 = −2.8%; 1.08 × 1.10 − 1 = +18.8%. | Verified arithmetic |
| C9-04 | 9 | December 2025 MSCI ACWI IMI Australia weight (~1.6%) is dated, and is not presented as a live current weight or a required allocation. | Scope qualification present; index source and methodology check open |
| C10-01 | 10 | CAPM expected-return examples are arithmetically consistent with 3% cash and a 5% market premium: beta 0.7 → 6.5%; beta 1.5 → 10.5%; beta −0.4 → 1.0%. | Verified arithmetic |
| C10-02 | 10 | The text distinguishes CML, SML and a time-series regression scatterplot; it does not equate a fitted regression intercept with manager skill. | Verified conceptually |
| C10-03 | 10 | Financing example: beta 1.4 implies 11.4% at a 3% cash rate and 6% market premium; the example's 10.6% levered return is 0.8 pp lower because of the 2 pp borrowing spread on 40% debt. | Verified arithmetic |
| C10-04 | 10 | The 1966–2025 small-cap regression is identified as a time-series fit against an S&P 500 proxy, distinct from Fama–French's cross-sectional ten-portfolio CAPM test. | Verified interpretation; raw data and original exhibit reproduction open |
| C10-05 | 10 | Master p. 293 records that the chapter is reconstructed, original full historical scatter/rolling-beta charts were not transferred, and external review/full independent replication remain outstanding. | Material limitation retained; prevents 9.5 acceptance until addressed or adequately replaced |

### New on-page evidence notes

The five chapter pages now display a December 2026 editorial-status section with the current master-scorecard values and the relevant new evidence or source limitation:

- Chapter 6: 8.33/10
- Chapter 7: 8.17/10
- Chapter 8: 8.17/10
- Chapter 9: 8.25/10
- Chapter 10: 8.25/10

These are the current recorded internal editorial scores, not newly awarded scores. The new research in Chapters 6–8 does not itself justify a grade increase. Chapter 10's reconstruction limitation is now made prominent on the page.

### Acceptance blockers

- [ ] Reconstruct the Chapter 6–8 empirical exhibits from the exact archived source series, including bootstrap and walk-forward code, seeds, dates and return conventions.
- [ ] Verify the underlying published papers and tables for the equity-premium, consumption-risk, crisis-dependence, international-diversification and CAPM claims.
- [ ] Reconcile every figure and table visually against the master; text-presence matching is not figure verification.
- [ ] Review Chapter 9's global-index weight, currency, 1987 and gearing evidence against original sources.
- [ ] Recover or explicitly replace Chapter 10's unavailable original charts and independently reproduce the regression and simulation exhibits.
- [ ] Validate all outbound reference URLs and master-page navigation.
- [ ] Run real browser, responsive/mobile, keyboard and screen-reader checks; complete independent academic and learner review.

**Current conclusion:** the five chapters have strong source-text preservation and coherent expanded summaries, and several core calculations pass deterministic checks. The remaining research and visual-validation gaps are material. None of Chapters 6–10 is certified at 9.5/10 in this pass.
