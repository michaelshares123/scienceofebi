"use strict";
// Key, citation, evidence design and scope, DOI
const papers = Object.fromEntries(
  `
pt|Kahneman & Tversky (1979) · Prospect theory|Decision model • People can evaluate changes relative to a reference point and give probabilities uneven weight. A model cannot specify your reference point.|10.2307/1914185
rep|Ruggeri et al. (2020) · Replicating decisions under risk|Multinational replication • Many original choice patterns recurred across 4,098 people in 19 countries. Survey gambles differ from investing a salary.|10.1038/s41562-020-0886-x
loss|Brown et al. (2024) · Estimates of loss aversion|Meta-analysis • Their mean fitted loss coefficient was 1.955 with a 95% probability interval of 1.820–2.102. This summarises model estimates across studies. It cannot tell us how painful your next loss will feel.|10.1257/jel.20221698
frame|Tversky & Kahneman (1981) · Framing decisions|Experiments • Equivalent choices described as gains or losses sometimes produce different preferences. Wording and sample matter.|10.1126/science.7455683
check|Gneezy & Potters (1997) · Evaluation periods|Experiment • More frequent evaluation reduced risk taking in this task. Feedback and opportunities to revise were connected, so an ideal checking schedule cannot be inferred.|10.1162/003355397555217
field|Larson, List & Metcalfe (2016) · Myopic loss aversion|Field working paper • Professional traders exposed to less frequent feedback took more risk. Retail investors may respond differently. Taking more risk is not automatically desirable.|10.3386/w22605
skill|Fama & French (2010) · Luck versus skill|Fund data and bootstrap • Comparing funds against chance helps assess extreme results. Our simulated coin-like choices simplify their research considerably.|10.1111/j.1540-6261.2010.01598.x
forecast|Mellers et al. (2014) · Forecasting tournament|Experiments • Training and teamwork improved geopolitical forecasts. Whether that transfers to market timing remains open.|10.1177/0956797614524255
brier|Brier (1950) · Probability forecasts|Method • Squared prediction errors reward honest probabilities in expectation. We use the binary, single-event convention, scaled from zero to one.|10.1175/1520-0493(1950)078<0001:VOFEIT>2.0.CO;2
sell|Odean (1998) · Reluctance to realise losses|Brokerage records • Investors realised relatively more gains than losses. A single sale cannot identify the motive. Counting opportunities to sell matters.|10.1111/0022-1082.00072
alt|Barberis & Xiong (2009) · Disposition effect revisited|Competing explanation • Some prospect theory models predict the opposite pattern. How and when gains count changes the prediction.|10.1111/j.1540-6261.2009.01448.x
news|Barber & Odean (2008) · All that glitters|Trading records • Unusual attention was associated with individual buying. News can also contain useful information. Attention alone does not identify a bad trade.|10.1093/rfs/hhm079
peer|Bursztyn et al. (2014) · Peer effects|Brokerage field experiment • Both information from others and wanting what others own affected choices. Context limits how far the results travel.|10.3982/ECTA11991
flow|Sirri & Tufano (1998) · Costly search and fund flows|Fund data • Money gravitated towards strong prior performers. Visibility and search costs offer another explanation besides extrapolation.|10.1111/0022-1082.00066
fee|Choi, Laibson & Madrian (2010) · Index fund choice|Experiment • Highlighting fees shifted choices towards cheaper funds. Over 80% still put some money outside the cheapest option in that treatment. Actual ETFs can differ on more than price.|10.1093/rfs/hhp097
anchor|Tversky & Kahneman (1974) · Judgement under uncertainty|Experimental synthesis • Starting values can pull estimates towards them. A purchase price can also matter for taxes.|10.1126/science.185.4157.1124
confirm|Nickerson (1998) · Confirmation bias|Review • Looking for evidence and interpreting it can both favour an existing belief. Seeking a positive test can sometimes be informative.|10.1037/1089-2680.2.2.175
memory|Fischhoff (1975) · Hindsight|Experiment • Knowing an outcome can change how predictable it seems. Ordinary forgetting can also change recall.|10.1037/0096-1523.1.3.288
mental|Thaler (1999) · Mental accounting|Review • Labels and separate budgets influence how we treat money. Buckets can aid self-control as well as obscure total risk.|10.1002/(SICI)1099-0771(199909)12:3<183::AID-BDM318>3.0.CO;2-F
regret|Loomes & Sugden (1982) · Regret theory|Model • Imagining a better alternative can change a choice. This model alone cannot prove why someone stayed in cash.|10.2307/2232669
unknown|Ellsberg (1961) · Risk and ambiguity|Choice problem • Many prefer specified chances to unknown ones. That preference can be reasonable when the source is unreliable.|10.2307/1884324
menu|Benartzi & Thaler (2001) · Naïve diversification|Plan data and experiments • The proportion of share funds offered can influence share exposure. Equal weights can also be a deliberate rule.|10.1257/aer.91.1.79
out|Baron & Hershey (1988) · Outcome bias|Experiments • Favourable outcomes improved ratings of reasoning, even with the same information available beforehand.|10.1037/0022-3514.54.4.569
outrep|Outcome bias replication (2023) · Decision quality|Preregistered replication • In a modified design with 692 participants the effect persisted. The study used a medical vignette, so the size of an investing effect is unknown.|10.5334/irsp.751
lev|Avellaneda & Zhang (2010) · Leveraged ETF paths|Financial model • Daily resetting compounds each daily move. Two paths with the same index finish can give very different geared returns. This is arithmetic, separate from emotion.|10.1137/090760805
retire|De Nardi, French & Jones (2010) · Why older people save|US retirement model • Uncertain costs and longevity can help explain high savings. Australian health funding and household circumstances differ.|10.1086/651674
super|Bateman et al. · Retirement portfolio preferences|Australian retirement choice experiment • How risk is displayed can affect selections. Stated choices do not necessarily predict super switches.|10.1017/S1474747213000188
trade|Barber & Odean (2000) · Trading and wealth|Brokerage records • High turnover coincided with lower net performance in this sample. Costs, selection and the trading period matter.|10.1111/0022-1082.00226
delay|Laibson (1997) · Golden eggs|Model • Disproportionate weight on today can create plans that change as time passes. Real liquidity needs also justify delay.|10.1162/003355397555253
default|Madrian & Shea (2001) · Inertia in retirement saving|US workplace study • Automatic enrolment influenced participation and investment choices. Defaults can convey information as well as reduce effort.|10.1162/003355301753265543
goals|Shefrin & Statman (2000) · Behavioural portfolio theory|Model • Separate layers may pursue safety and aspiration. Their combined risks can be hidden when each is viewed alone.|10.2307/2676187
fear|Lo, Repin & Steenbarger (2005) · Trader emotion|Day-trader study • Intense emotional responses were associated with poorer performance. A small specialist sample cannot establish cause or diagnose a visitor.|10.1257/000282805774670095
brain|Kuhnen & Knutson (2005) · Financial risk taking|Brain imaging experiment • Activity during anticipation was associated with choices in a task. A click cannot reveal a brain state or neurotransmitter level.|10.1016/j.neuron.2005.08.008
evo|Mishra (2014) · Decisions under risk|Integrative review • Need relative to resources may shift risk taking. Evolutionary accounts are hypotheses here. No ancestral cause can be read from a trade.|10.1177/1088868314530517
well|Netemeyer et al. (2018) · Financial wellbeing|Measurement research • Present money stress and perceived future security are distinguishable. Our reflection prompts do not reproduce this scale.|10.1093/jcr/ucx109
measure|Flake, Pek & Hehman (2017) · Construct validation|Methods review • Consistency alone cannot show that a scale measures what it claims. Evidence is needed for each intended interpretation.|10.1177/1948550617693063
plan|Gollwitzer & Sheeran (2006) · Implementation intentions|Meta-analysis • Linking a situation with an action helped goal pursuit across settings. An investment return improvement has not been established by this exercise.|10.1016/S0065-2601(06)38002-1
limit|Shleifer & Vishny (1997) · Limits of arbitrage|Model • Capital constraints may prevent professional investors from correcting mispricing. Finding a bias does not by itself imply a tradable premium.|10.1111/j.1540-6261.1997.tb03807.x
dispute|Gal & Rucker (2018) · When do losses loom larger?|Critical review • The authors challenge the idea that losses always dominate equivalent gains. Context and competing explanations matter. Compare this argument with Brown et al.’s average across studies.|10.1002/jcpy.1047
control|Fenton-O’Creevy et al. (2003) · Trading on illusions|Trader study • Greater illusory control was associated with weaker trading performance. The evidence concerns professional traders. It cannot tell you why any one order was placed.|10.1348/096317903321208880
menus|Huberman & Jiang (2006) · Fund offerings and choices|Plan records • The share allocation of participants showed little sensitivity to the fraction of share funds offered. This challenges universal menu effects. A relationship between plan averages can miss individual differences.|10.1111/j.1540-6261.2006.00854.x
recency|Greenwood & Shleifer (2013) · Return expectations|Survey research, working paper • Expectations tracked past returns in several surveys. A recent event can still be informative if fundamentals changed.|10.3386/w18686
`
    .trim()
    .split("\n")
    .map((line) => {
      let [k, ...v] = line.split("|");
      return [k, v];
    }),
);
// Editorial labels describe support within this collection, not certainty scores.
function evidenceLevel(key) {
  const types = {
    "Replicated choice pattern": "rep out outrep",
    "Evidence synthesis": "loss confirm plan",
    "Contested interpretation": "pt dispute menu menus alt",
    "Theory or proposed mechanism": "goals limit regret delay evo retire",
    "Methods or calculation": "measure brier lev",
    "Preliminary working paper": "field recency",
    "Experiment in a specific setting":
      "frame check forecast peer fee memory super brain",
    "Observational evidence":
      "skill sell news flow fear trade default well control",
    "Concept or review": "anchor mental unknown",
  };
  return (
    Object.keys(types).find((name) => types[name].split(" ").includes(key)) ||
    "Read the methods"
  );
}
function sources(keys) {
  return keys
    .split(" ")
    .map((key) => {
      const [title, scope, doi] = papers[key];
      return `<details><summary>${title}</summary><small>${evidenceLevel(key)}</small><p>${scope}</p><a href="https://doi.org/${encodeURI(doi)}" target="_blank" rel="noopener noreferrer">Read paper · ${esc(doi)} ↗</a></details>`;
    })
    .join("");
}
