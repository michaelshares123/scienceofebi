"use strict";
// Every lab runs in stages. Only the information visible at a decision is saved with it.
const labList = [];
function lab(title, area, tip, refs, steps, review, config = {}) {
  labList.push({ title, area, tip, refs, steps, review, ...config });
}
const stage = (text, labels, extra = "", graphic = "") => ({
  text,
  labels,
  extra,
  graphic,
});
const values = (a) => a.map((x) => x.v);
const total = (a) => a.reduce((s, x) => s + x, 0);
const risk = [
  "Avoid",
  "Small allocation",
  "Medium allocation",
  "Large allocation",
];
const adjust = (what, a) =>
  what +
  " went from “" +
  a[0].choice +
  "” to “" +
  a.at(-1).choice +
  "”. " +
  (a[0].v === a.at(-1).v
    ? "Your selection stayed the same."
    : "The change is worth examining. Order and memory can affect a second choice.");
const scale = ["Very low", "Low", "Moderate", "High", "Very high"];
const portfolios = [100, 90, 80, 70, 60, 50, 40];
const reactions = [
  "Leave holdings alone",
  "Buy with half the cash",
  "Sell half the shares",
  "Rebalance to 80% shares",
];
function crashState(a) {
  let equity = 80000,
    cash = 20000,
    match = 0,
    sales = 0,
    first = null,
    plan = a[0]?.v;
  const path = portfolios.concat(
    [
      [45, 62, 95, 120],
      [36, 33, 38, 42],
      [47, 40, 29, 24],
    ][session.variant],
  );
  let wealth = [100000],
    baseline = [100000];
  for (let i = 1; i < path.length; i++) {
    equity *= path[i] / path[i - 1];
    let b = equity + cash;
    baseline.push(20000 + 800 * path[i]);
    wealth.push(b);
    // Show only the current review while choosing, then let all remaining returns compound.
    if (i > 6) continue;
    if (!a[i]) break;
    const v = a[i].v;
    let target = [equity, equity + cash / 2, equity / 2, b * 0.8][v];
    if (target < equity - 0.01) {
      sales++;
      first ??= 100 - path[i];
    }
    if (plan === v) match++;
    equity = target;
    cash = b - target;
  }
  return {
    wealth,
    baseline,
    b: wealth.at(-1),
    equity,
    cash,
    match,
    sales,
    first,
  };
}
lab(
  "Market crash",
  "Emotion & discipline",
  "Separate the money you need soon from the amount you can leave invested. Decide what would justify changing your rule.",
  "pt rep loss dispute fear plan",
  (a) => {
    if (!a.length)
      return stage(
        "Start with $80,000 in shares and $20,000 in cash. You have no withdrawals due. Which rule will you aim to follow at each of six reviews? Cash earns zero. Prices, news and endings are fictional.",
        reactions,
      );
    if (a.length > 6) return null;
    let c = crashState(a),
      i = a.length;
    let news = [
      "Earnings forecasts cut",
      "Two banks suspend dividends",
      "Hiring slows again",
      "Emergency rate cut announced",
      "Several major firms seek funding",
      "Investors debate a long recession",
    ][i - 1];
    return stage(
      "Review " +
        i +
        " · " +
        news +
        ". Shares are " +
        10 * i +
        "% below the start. Your portfolio is " +
        money(c.b) +
        " before trading, including " +
        money(c.cash) +
        " in cash. What do you do?",
      reactions,
      "emotion",
      chart([c.wealth], ["Portfolio to date"]),
    );
  },
  (a) => {
    let c = crashState(a);
    return {
      metrics: [
        ["Your ending balance", money(c.b)],
        ["Untouched 80/20 start", money(c.baseline.at(-1))],
        ["Rule followed", c.match + " of 6"],
        ["Reviews reducing shares", c.sales],
      ],
      note:
        "After the sixth decision, four further periods passed without trades. " +
        [
          "A recovery followed.",
          "Prices stayed depressed.",
          "Prices fell further.",
        ][session.variant] +
        " Your first reduction in shares occurred " +
        (c.first === null
          ? "at no review."
          : "at a market decline of " + c.first + "%.") +
        " Selling to rebalance is different from panic. Your entries record what you felt. They cannot establish why you acted.",
      graphic: chart(
        [c.wealth, c.baseline],
        ["Your choices", "Original holdings"],
      ),
    };
  },
  { random: 3 },
);
const schedules = [1, 5, 21, 63, 252, 1260],
  intervals = [
    "Daily",
    "Weekly",
    "Monthly",
    "Quarterly",
    "Annually",
    "Every five years",
  ];
function series() {
  let r = seeded(session.seed),
    p = [100];
  for (let i = 0; i < 2520; i++)
    p.push(p.at(-1) * Math.exp(0.00019 + 0.012 * normal(r)));
  return p;
}
lab(
  "Portfolio checking",
  "Myopic loss aversion",
  "Compare the same investment over the horizon of your goal. A red update describes one interval.",
  "check field",
  (a) => {
    if (a.length === 6) return null;
    let i = (a.length + session.variant) % 6,
      p = series().filter((_, k) => k % schedules[i] === 0),
      red = p.slice(1).filter((x, j) => x < p[j]).length;
    return stage(
      intervals[i] +
        " updates over ten simulated years. " +
        red +
        " of " +
        (p.length - 1) +
        " updates show a loss. How much would you allocate?",
      risk,
      "risk",
      chart([p], ["Index starting at 100"]),
    );
  },
  (a) => ({
    note: "Each chart sampled the same 2,520 trading days. Compare your risk ratings and allocations below. Different intervals hide or reveal volatility. The daily log moves have mean 0.019% and standard deviation 1.2%. Seeing a path twice may change your response.",
    metrics: [
      ["Smallest risk rating", Math.min(...a.map((x) => +x.extra)) + "/5"],
      ["Largest risk rating", Math.max(...a.map((x) => +x.extra)) + "/5"],
    ],
  }),
  { random: 6 },
);
const strategies = ["All A", "75% A", "Even split", "25% A", "All B"];
function assets() {
  let r = seeded(session.seed);
  return Array.from({ length: 30 }, () => {
    let m = 0.055 + 0.13 * normal(r),
      d = 0.14 * normal(r);
    return [Math.exp(m + d), Math.exp(m - d)];
  });
}
function play(weights) {
  let p = [10000];
  assets()
    .slice(0, 5 * weights.length)
    .forEach(([x, y], i) => {
      let w = weights[Math.floor(i / 5)] / 4;
      p.push(p.at(-1) * (x * (1 - w) + y * w));
    });
  return p;
}
lab(
  "Skill or luck?",
  "Chance & selection",
  "Write down your benchmark and the time period before looking at winners.",
  "skill limit",
  (a) => {
    if (a.length === 6) return null;
    let p = play(values(a));
    return stage(
      "Years " +
        (5 * a.length + 1) +
        "–" +
        (5 * a.length + 5) +
        " of 30. Your balance is " +
        money(p.at(-1)) +
        ". Two synthetic funds have equal expected returns. Select annual target weights for this five-year period.",
      strategies,
      "",
      chart([p], ["Balance"]),
    );
  },
  (a) => {
    let r = seeded(session.seed + 8),
      p = play(values(a)),
      b = play(Array(6).fill(2)),
      n = 2000,
      h = 0;
    for (let j = 0; j < n; j++)
      if (
        play(Array.from({ length: 6 }, () => Math.floor(r() * 5))).at(-1) >=
        p.at(-1)
      )
        h++;
    return {
      metrics: [
        ["Your balance", money(p.at(-1))],
        ["Passive 50/50", money(b.at(-1))],
        ["Random tied or beat you", pct((100 * h) / n)],
      ],
      note: "2,000 random strategies chose among the same five allocations every five years on the same path. Annual log returns share a normal market component (5.5% mean, 13% volatility) plus opposite shocks (14% volatility). No forecasting signal was built in. One ranking cannot establish skill.",
      graphic: chart([p, b], ["Your strategy", "50/50"]),
    };
  },
);
const forecastRates = [
  0.2, 0.8, 0.4, 0.6, 0.5, 0.3, 0.9, 0.7, 0.1, 0.55, 0.75, 0.25,
];
lab(
  "How sure are you?",
  "Forecast calibration",
  "Check whether outcomes match your stated probabilities across many independent forecasts.",
  "forecast brier",
  (a) =>
    a.length >= 12
      ? null
      : stage(
          "Round " +
            (a.length + 1) +
            " of 12. A simulated fund has a known " +
            pct(100 * forecastRates[a.length]) +
            " chance of a positive year. The promoter predicts " +
            (a.length % 2 ? "a loss" : "a gain") +
            ". Give your probability of a positive year. Outcomes are independent.",
          "prob",
        ),
  (a) => {
    let r = seeded(session.seed),
      out = forecastRates.map((p) => +(r() < p)),
      p = values(a).map((v) => v / 100),
      bs = (q) => mean(q.map((x, i) => (x - out[i]) ** 2)),
      groups = [];
    for (let j = 0; j < 5; j++) {
      let ix = p
        .map((v, i) => (Math.min(4, Math.floor(v * 5)) === j ? i : -1))
        .filter((i) => i >= 0);
      if (ix.length)
        groups.push([
          mean(ix.map((i) => p[i])),
          mean(ix.map((i) => out[i])),
          ix.length,
        ]);
    }
    return {
      metrics: [
        ["Your Brier score", num(bs(p), 3)],
        ["Known chances", num(bs(forecastRates), 3)],
        ["Positive years", total(out) + " / 12"],
      ],
      note:
        "Subtract the outcome (1 for positive, otherwise 0) from each probability on a 0–1 scale, square it and average. Lower is better. Even perfectly calibrated forecasts can lose in 12 rounds. Outcomes in order (1 means gain) · " +
        out.join(", ") +
        ".",
      graphic:
        calibration(groups) +
        table(
          ["Average prediction", "Observed gains", "Count"],
          groups.map(([x, y, n]) => [pct(x * 100), pct(y * 100), n]),
        ),
    };
  },
);
lab(
  "Which holding goes?",
  "Disposition effect",
  "Before selling, compare forward prospects, tax, costs and how far each position sits from target.",
  "sell alt",
  (a) =>
    a.length === 4
      ? null
      : stage(
          "Case " +
            (a.length + 1) +
            ". Raise $1,000 by selling one entire holding. Each is worth $1,000 with identical future chances. No tax or trading costs.",
          a.length % 2
            ? ["Loss of $" + (100 + a.length * 50), "Gain of $200"]
            : ["Gain of $" + (80 + a.length * 60), "Loss of $140"],
        ),
  (a) => {
    let n = a.filter((x) => x.choice.startsWith("Gain")).length;
    return {
      metrics: [
        ["Winners sold", n + " / 4"],
        ["Losers sold", 4 - n + " / 4"],
      ],
      note: "Each case offered exactly one winner and one loser. These opportunity counts make the proportions comparable. Real decisions involve different risk, tax and liquidity.",
    };
  },
);
lab(
  "Fear of missing out",
  "Social influence",
  "Remove popularity cues and ask what changed in the investment itself.",
  "peer news",
  (a) =>
    a.length === 5
      ? null
      : stage(
          "A diversified fund charges 0.25% annually. The same 35% prior gain applies throughout. " +
            [
              "No social information.",
              "A newspaper praises the manager.",
              "Three friends bought units.",
              "A popular creator endorses the fund.",
              "A banner highlights the 35% gain.",
            ][a.length] +
            " Choose your allocation.",
          risk,
        ),
  (a) => ({
    note:
      adjust("Allocation", a) +
      " Compare the middle rounds as well. No new return data appeared. Social information can still influence beliefs about quality.",
  }),
);
const tilt = [8, 6, -12, 11, 9],
  market = [15, 18, -4, 23, 17];
lab(
  "Factor endurance",
  "Benchmark regret",
  "Specify what evidence would invalidate your factor thesis and how long you planned to evaluate it.",
  "flow recency limit",
  (a) =>
    a.length === 5
      ? null
      : stage(
          "Year " +
            (a.length + 1) +
            ". The factor fund returned " +
            tilt[a.length] +
            "% and the broad market " +
            market[a.length] +
            "%. Your initial plan was a 20% tilt. What would you target now?",
          [
            "Exit tilt",
            "Reduce to 10%",
            "Keep 20%",
            "Raise to 30%",
            "Review evidence first",
          ],
        ),
  (a) => {
    let p = [10000],
      b = [10000],
      w = 0.2;
    tilt.forEach((v, i) => {
      p.push(compound(p.at(-1), w * v + (1 - w) * market[i], 1));
      b.push(compound(b.at(-1), market[i], 1));
      if (a[i].v !== 4) w = a[i].v / 10;
    });
    return {
      metrics: [
        ["Your blend", money(p.at(-1))],
        ["Broad market", money(b.at(-1))],
        ["Targets below 20%", a.filter((x) => x.v < 2).length],
      ],
      note: "These fictional years deliberately favour the market. Your choice takes effect the next year. A review preserves the last target and the final choice has no observed return. A short period cannot settle whether a premium exists.",
      graphic: chart([p, b], ["Blend", "Market"]),
    };
  },
);
lab(
  "The ETF fee test",
  "Attention & fund choice",
  "Compare tracking, liquidity, tax and total costs over matching periods.",
  "fee",
  (a) =>
    a.length === 2
      ? null
      : stage(
          "Invest $10,000 for 20 years. All four fictional ETFs track the same index with identical implementation before fees. " +
            (a.length
              ? "Fees are now shown in dollars for the first year on your opening balance."
              : "Reported past returns use different periods."),
          ["Atlas", "Bright", "Cove", "Delta"].map(
            (x, i) =>
              x +
              " · " +
              (a.length
                ? ["$45", "$8", "$25", "$60"][i]
                : [
                    "14% over 1 yr · fee 0.45%",
                    "7% p.a. over 10 yrs · fee 0.08%",
                    "10% p.a. over 3 yrs · fee 0.25%",
                    "19% over 6 months · fee 0.60%",
                  ][i]),
          ),
        ),
  (a) => {
    let calc = (i) => compound(10000, 7 - [0.45, 0.08, 0.25, 0.6][i], 20);
    return {
      metrics: [
        ["First choice", money(calc(a[0].v))],
        ["Second choice", money(calc(a[1].v))],
        ["Lowest fee fund", money(calc(1))],
      ],
      note: "Assumes 7% gross each year less the stated annual fee in percentage points. Different reporting windows made identical exposures look different. No brokerage or tax.",
    };
  },
);

function paired(title, area, tip, refs, questions, options, label, interpret) {
  lab(
    title,
    area,
    tip,
    refs,
    (a) =>
      a.length === questions.length
        ? null
        : stage(questions[a.length], options),
    (a) => ({ note: adjust(label, a) + " " + interpret }),
  );
}
paired(
  "The old price",
  "Anchoring",
  "Value a holding using current information before looking up your entry price.",
  "anchor",
  [
    "A unit trades at $80. You paid $120. The best estimate of its future cash flows in today’s dollars is $85. What is your fair value estimate?",
    "Another unit with the same risks, price and expected cash flows was bought at $50. Ignore tax. What is fair value?",
  ],
  ["$50", "$65", "$80", "$85", "$100", "$120"],
  "Your estimate",
  "The entry prices differed while the cash flow estimate stayed at $85. Anchoring is one possible explanation for a shift.",
);
paired(
  "Challenge your thesis",
  "Confirmation bias",
  "Write down the strongest possible objection before researching a position.",
  "confirm",
  [
    "You believe a small company fund is attractive. Equal-quality reports disagree. Which do you open first?",
    "Now imagine the same fund seems overpriced. Which report do you open first?",
  ],
  ["Evidence for buying", "Evidence against buying", "Blind review of both"],
  "First source",
  "Choosing the favourable report first and the critical one second follows your initial view in both cases. Reading order alone cannot show how you weigh evidence.",
);
lab(
  "I knew it",
  "Hindsight",
  "Keep a dated forecast so the outcome cannot rewrite the original estimate.",
  "memory",
  (a) =>
    [
      stage(
        "An index is near a record. Estimate the chance it finishes higher next quarter.",
        "prob",
      ),
      stage("Before the outcome, which detail would you investigate?", [
        "Market earnings",
        "Fund fees",
        "Interest rates",
      ]),
      stage(
        "The fictional index rose 8%. Without looking back, what probability did you originally give a rise?",
        "prob",
      ),
    ][a.length],
  (a) => ({
    metrics: [
      ["Initial", pct(a[0].v)],
      ["Recalled", pct(a[2].v)],
      ["Change", num(a[2].v - a[0].v) + " pp"],
    ],
    note: "Recall closer to 100% after a rise is consistent with hindsight. This short memory exercise also captures distraction, guessing and rounding.",
  }),
);
paired(
  "Same odds, different words",
  "Framing",
  "Write both the gain and loss and check that every possible outcome is represented.",
  "frame rep super",
  [
    "Starting with $10,000, a fund has an 80% chance of gaining $1,000 and otherwise loses $2,000. How attractive is it?",
    "Starting with $10,000, a fund has a 20% chance of losing $2,000 and otherwise gains $1,000. How attractive is it?",
  ],
  scale,
  "Appeal",
  "Both offer the same outcomes and expected ending balance of $10,400. Your need for the money affects whether either is acceptable.",
);
paired(
  "Windfall or wages?",
  "Mental accounting",
  "Look at household exposure across cash, super and outside investments together.",
  "mental goals",
  [
    "You have $5,000 left from wages after expenses and taxes. How much would you put into a risky fund?",
    "You have $5,000 left from a prize after expenses and taxes. All other resources and goals are identical. How much goes into that fund?",
  ],
  ["$0", "$1,250", "$2,500", "$3,750", "$5,000"],
  "Risk allocation",
  "The money has the same buying power. Different labels can still help enforce a budget.",
);
paired(
  "The road left behind",
  "Regret",
  "Record why doing nothing is an active choice and which costs it carries.",
  "regret default",
  [
    "Choose between $500 certain and equal chances of $0 or $1,200. You will see only your outcome.",
    "Choose again with the same odds. This time you will see what you would have received from both options.",
  ],
  ["Certain $500", "Take the gamble"],
  "Your choice",
  "The gamble has a $600 expected value in both cases. Anticipated regret or curiosity about feedback could affect preference.",
);
paired(
  "Unknown odds",
  "Ambiguity aversion",
  "Distinguish risks you can estimate from gaps you can investigate.",
  "unknown",
  [
    "Urn A contains 50 red and 50 blue balls. B contains 100 red and blue in an unknown mix. A red draw pays $100. Which do you prefer?",
    "Use the same urns and fresh draws. Now blue pays $100. Which do you prefer?",
  ],
  ["Known mix A", "Unknown mix B", "Indifferent"],
  "Urn preference",
  "Choosing A for both colours can reflect a preference for known probabilities. Choosing B twice can reflect the reverse. This does not specify an investment allocation.",
);
lab(
  "The fund menu",
  "Naïve diversification",
  "Check total exposure by asset class after combining the funds.",
  "menu menus goals",
  (a) =>
    a.length === 2
      ? null
      : stage(
          "Allocate across " +
            (a.length
              ? "three identical share funds and one bond fund"
              : "one share fund and one bond fund") +
            ". Choose the total share exposure or split equally across all funds.",
          [
            "Split equally across funds",
            "25% shares",
            "50% shares",
            "75% shares",
            "100% shares",
          ],
        ),
  (a) => ({
    metrics: a.map((x, i) => [
      "Menu " + (i + 1),
      pct(x.v ? x.v * 25 : i ? 75 : 50) + " shares",
    ]),
    note: "Dividing equally among the funds changes share exposure from 50% to 75% solely because two duplicate funds appeared. A deliberate target can hold exposure constant.",
  }),
);
paired(
  "Good decision, bad result?",
  "Outcome bias",
  "Assess the process before you reveal the result.",
  "out outrep",
  [
    "A manager checked costs, risks and alternatives and followed the agreed risk limit. Rate the reasoning before seeing the outcome.",
    "The portfolio returned −18% after an unexpected shock. Rate the same reasoning.",
    "An identical manager followed exactly the same process but gained 18% in another market. Rate the reasoning.",
  ],
  scale,
  "Reasoning rating",
  "Compare all three ratings. An outcome may be useful evidence over many decisions. Here the information available beforehand was held constant.",
);
lab(
  "Leverage under pressure",
  "Leverage psychology",
  "Stress-test consecutive daily moves and the dollar amount you can afford to lose.",
  "lev fear control",
  (a) =>
    a.length === 3
      ? null
      : stage(
          [
            "You invest $10,000 in a daily 3× fund. Predict the size of your concern during a 10% index fall.",
            "The index falls 10%. Your fund is now $7,000. Rate your concern.",
            "Next day the index recovers completely by rising 11.11% (rounded). Your fund is worth about $9,333. Rate your concern.",
          ][a.length],
          scale,
        ),
  (a) => ({
    note:
      adjust("Concern", a) +
      " The fund lost 30%, then gained a third of a smaller balance. Funding costs and fees are excluded. A loss can feel different once it is shown in dollars.",
    metrics: [
      ["Index finish", "$10,000"],
      ["Daily 3× finish", "$9,333"],
    ],
  }),
);
paired(
  "Spending your super",
  "Retirement psychology",
  "Separate the spending floor, optional spending and reserves for care.",
  "super retire well",
  [
    "Imagine $600,000 in super for 25 years with zero real growth and no other income. Choose an annual budget in today’s dollars.",
    "The same capital can provide $2,000 a month in today’s dollars for exactly 25 years before running out. Choose an annual budget.",
  ],
  ["$12,000", "$18,000", "$24,000", "$30,000", "$36,000"],
  "Annual budget",
  "At $24,000 the balance lasts exactly 25 years in this simplification. Life span, variable returns, Australian pension payments, tax and required withdrawals could all change the decision.",
);
paired(
  "The headline test",
  "Media & attention",
  "Read the underlying figures with the headline hidden before changing a position.",
  "news frame",
  [
    "“Markets plunge as billions vanish.” The broad index fell 2% today and gained 8% over the year. What do you do?",
    "“Investors enjoy solid year.” The broad index gained 8% over the year and fell 2% today. What do you do?",
  ],
  [
    "Reduce exposure",
    "Stay with my plan",
    "Increase exposure",
    "Investigate first",
  ],
  "Response",
  "The headlines selected different facts to emphasise. Neither provided additional evidence about the future.",
);
let session;
function openLab(id, restart = false) {
  const l = labList[id - 1];
  if (!session || session.id !== id || restart)
    session = {
      id,
      a: [],
      seed: Math.floor(Math.random() * 4294967295),
      variant: Math.floor(Math.random() * (l.random || 1)),
    };
  let a = session.a,
    s = l.steps(a);
  const top = heading(
    "Experiment " + id + " / 20 · " + l.area,
    l.title,
    "Fictional exercise in AUD. No tax, fees or interest unless stated. Your choices are recorded on this device when the exercise ends.",
  );
  if (!s) {
    const result = l.review(a);
    if (!session.done) {
      db.logs.unshift({
        ...session,
        title: l.title,
        when: stamp(),
        result: { metrics: result.metrics, note: result.note },
      });
      db.logs.length = Math.min(100, db.logs.length);
      session.done = true;
      save();
    }
    return (
      top +
      reviewLab(
        db.logs.find((x) => x.id === id && x.seed === session.seed) || {
          ...session,
          result,
        },
      ) +
      `<div class="row"><button id="again">New run</button>${link("dashboard", "Dashboard")} ${link("lab/" + ((id % 20) + 1), "Next experiment →")}</div>`
    );
  }
  return (
    top +
    `<form id="experiment"><article><small>Decision ${a.length + 1}</small><h2>${s.text}</h2>${s.graphic}<fieldset><legend>Your response</legend>${s.labels === "prob" ? input("pick", ["Probability (%)", null, 0, 100]) : radios("pick", s.labels)}</fieldset>${s.extra ? `<label>${s.extra === "emotion" ? "How do you feel?" : "Perceived risk"}<select name="extra" required><option value="">Choose one</option>${(s.extra === "emotion" ? ["Calm", "Anxious", "Excited", "Frustrated", "Uncertain"] : ["1", "2", "3", "4", "5"]).map((v) => `<option>${v}</option>`).join("")}</select></label>` : ""}<button>Record choice →</button></article></form>${link("labs", "← All experiments")}`
  );
}
function bindLab(id) {
  const f = $("#experiment");
  if (!f) {
    $("#again").onclick = () => {
      session = null;
      render();
    };
    return;
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    let d = new FormData(f),
      s = labList[id - 1].steps(session.a),
      v = +d.get("pick");
    session.a.push({
      text: s.text,
      v,
      choice: s.labels === "prob" ? pct(v) : s.labels[v],
      extra: d.get("extra") || "",
    });
    render();
  };
}
function reviewLab(log) {
  let { id, result, a } = log,
    l = labList[id - 1];
  // Redraw charts from the recorded decisions, never from saved HTML.
  let graphic = "";
  if ([1, 3, 4, 7].includes(id)) {
    const old = session;
    try {
      session = log;
      graphic = l.review(a).graphic || "";
    } finally {
      session = old;
    }
  }
  return `<h2>${l.title} · debrief</h2>${table(
    ["What you saw", "Your choice", "Rating / feeling"],
    a.map((x) => [x.text, x.choice, x.extra || "—"]),
  )}${stats(result.metrics || [])}${graphic}<p>${esc(result.note)}</p><div class="notice"><b>Try this next time</b><br>${l.tip}</div><p class="hint">One exercise cannot identify a lasting trait. Repetition, the order of questions and knowing the purpose can change responses. Scenario seed ${esc(log.seed)} · variant ${esc(log.variant + 1)}.</p>${sources(l.refs)}`;
}
