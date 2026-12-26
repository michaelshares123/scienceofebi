"use strict";
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const compound = (a, r, t) => a * (1 + r / 100) ** t;
function seeded(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return (x + 0.5) / 4294967296;
  };
}
function normal(r) {
  return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
}
const base = ["Starting balance ($)", 100000, 1, 1e9],
  period = ["Years", 10, 1, 60, 1],
  rate = ["Annual return (%)", 7, -50, 40],
  cash = ["Cash return per year (%)", 3, -20, 30],
  drop = ["Market fall (%)", 30, 0, 95];
const toolsList = [
  [
    "Panic selling",
    "Compare staying invested with moving to cash after a fall.",
    [
      base,
      drop,
      ["Next market move (%)", 40, -95, 300],
      ["Cash return over same period (%)", 2, -50, 50],
    ],
    ([b, d, r, c]) =>
      compare(
        "Stayed invested",
        b * (1 - d / 100) * (1 + r / 100),
        "Sold after fall",
        b * (1 - d / 100) * (1 + c / 100),
        "Apply the same initial loss to both. Only the next return differs. Selling can help if falls continue.",
      ),
    "pt sell",
  ],
  [
    "Performance chasing",
    "What happens after switching to the recent winner?",
    [
      base,
      period,
      ["Current fund future return (% p.a.)", 7, -50, 40],
      ["Other fund future return (% p.a.)", 5, -50, 40],
      ["One-off switch cost (%)", 0.2, 0, 10],
    ],
    ([b, t, r, s, c]) =>
      compare(
        "Original fund",
        compound(b, r, t),
        "Switched",
        compound(b * (1 - c / 100), s, t),
        "The second path loses the switch cost upfront. Future returns are your assumptions. Try swapping them.",
      ),
    "flow recency",
  ],
  [
    "Excess trading",
    "Measure repeated trading friction.",
    [
      base,
      rate,
      period,
      ["Extra trades per year", 24, 0, 500, 1],
      ["Cost per trade (% of portfolio)", 0.03, 0, 5],
    ],
    ([b, r, t, n, c]) =>
      compare(
        "No extra trades",
        compound(b, r, t),
        "After costs",
        compound(b, r, t) * (1 - c / 100) ** (n * t),
        "Each extra trade uses a fraction of total wealth. Gross returns are identical. Trade benefits and capital gains tax are excluded.",
      ),
    "trade",
  ],
  [
    "Market timing",
    "Try missing both good and bad days.",
    [
      base,
      ["Return on all other days combined (%)", 5, -95, 300],
      ["First missed day (%)", 6, -95, 100],
      ["Second missed day (%)", -3, -95, 100],
    ],
    ([b, r, u, v]) =>
      compare(
        "Invested throughout",
        compound(compound(compound(b, r, 1), u, 1), v, 1),
        "Out for two days",
        compound(b, r, 1),
        "Cash earns zero on missed days. Multiply growth factors, including negative moves. The result depends on which days were missed.",
      ),
    "forecast",
  ],
  [
    "Remaining in cash",
    "Compare purchasing power under two constant returns.",
    [base, period, rate, cash, ["Inflation (% p.a.)", 3, -10, 30]],
    ([b, t, r, c, i]) =>
      compare(
        "Invested in today’s dollars",
        compound(b, r, t) / compound(1, i, t),
        "Cash in today’s dollars",
        compound(b, c, t) / compound(1, i, t),
        "Divide each final value by accumulated inflation. A fixed return hides investment risk and the flexibility of cash.",
      ),
    "unknown",
  ],
  [
    "Delaying investing",
    "Separate skipped deposits from missed growth.",
    [
      ["Monthly deposit ($)", 500, 1, 1e6],
      period,
      ["Delay (months)", 12, 0, 720, 1],
      rate,
    ],
    ([b, t, d, r]) => {
      if (d > 12 * t) throw Error("Delay exceeds the investment period.");
      return compare(
        "Started now",
        annuity(b, t * 12, r),
        "Started later",
        annuity(b, t * 12 - d, r),
        "End-of-month deposits. The late start skips " +
          money(b * d) +
          " of contributions. The rest of the gap is growth or losses. No catch-up deposits.",
      );
    },
    "delay",
  ],
  [
    "Behavioural return gap",
    "Compare fund and investor returns with one deposit.",
    [
      base,
      ["First year (%)", 25, -95, 200],
      ["Deposit after year one ($)", 50000, 0, 1e9],
      ["Second year (%)", -15, -95, 200],
    ],
    ([b, x, c, y]) => {
      let end = compound(compound(b, x, 1) + c, y, 1),
        fund = Math.sqrt((1 + x / 100) * (1 + y / 100)) - 1,
        irr = (2 * end) / (Math.sqrt(c * c + 4 * b * end) + c) - 1;
      return {
        metrics: [
          ["Fund p.a.", pct(100 * fund)],
          ["Investor p.a.", pct(100 * irr)],
          ["Fund minus investor", num(100 * (fund - irr), 2) + " pp"],
        ],
        note:
          "The fund compounds two years equally. The investor rate makes both deposits grow to " +
          money(end) +
          ". A cash flow changes the dollars exposed in year two. The gap in percentage points cannot identify a mistake.",
      };
    },
    "flow",
  ],
  [
    "Checking frequency",
    "How many red updates might you see?",
    [
      rate,
      ["Annual volatility (%)", 18, 0, 100],
      period,
      ["Checks per year", 12, 1, 365, 1],
    ],
    ([r, v, t, n]) => {
      let mu = Math.log1p(r / 100) - (v / 100) ** 2 / 2;
      let p = v ? cdf(-mu / ((v / 100) * Math.sqrt(n))) : +(r < 0);
      return {
        metrics: [
          ["Chance per check", pct(100 * p)],
          ["Expected red updates", num(p * n * t)],
          ["All updates", n * t],
        ],
        note: "A red update means a fall since the previous check. Independent lognormal returns use your arithmetic expected annual return and annualised log volatility. More checks can reveal more losses without changing wealth.",
      };
    },
    "check field",
  ],
  [
    "Drawdown and comfort",
    "Separate financial capacity from discomfort.",
    [
      base,
      drop,
      ["Largest loss you feel able to tolerate ($)", 20000, 0, 1e9],
      ["Money needed immediately ($)", 40000, 0, 1e9],
    ],
    ([b, d, c, n]) => ({
      metrics: [
        ["After fall", money(b * (1 - d / 100))],
        ["Loss beyond comfort", money(Math.max(0, (b * d) / 100 - c))],
        [
          "Cash need shortfall if sold",
          money(Math.max(0, n - b * (1 - d / 100))),
        ],
        ["Recovery required", pct((100 * d) / (100 - d))],
      ],
      note: "A fall shrinks the amount left to grow. Divide the loss by the remaining balance to find the recovery percentage. Needs are assumed payable from this balance alone.",
    }),
    "fear well",
  ],
  [
    "Leverage and stress",
    "Compare daily resetting with an unleveraged path.",
    [
      base,
      ["Daily multiple", 2, 1, 4, 0.1],
      ["Day one (%)", -15, -95, 100],
      ["Day two (%)", 17.65, -95, 100],
      ["Personal loss threshold ($)", 25000, 0, 1e9],
    ],
    ([b, l, x, y, h]) => {
      let m = b * Math.max(0, 1 + (l * x) / 100),
        z = m * Math.max(0, 1 + (l * y) / 100);
      return compare(
        "Unleveraged",
        compound(compound(b, x, 1), y, 1),
        "Daily reset",
        z,
        "Day one ends at " +
          money(m) +
          " with gearing. The largest loss from the starting balance " +
          (b - Math.min(b, m, z) > h ? "exceeds" : "stays within") +
          " your threshold. Apply the multiple each day with a zero floor. Excludes funding costs and intraday events.",
      );
    },
    "lev",
  ],
  [
    "Retirement underspending",
    "Compare two budgets with uncertain spending needs.",
    [
      base,
      ["Annual desired spending ($)", 6000, 0, 1e8],
      ["Annual actual spending ($)", 4000, 0, 1e8],
      ["Annual real return (%)", 3, -50, 30],
      period,
    ],
    ([b, d, a, r, t]) => {
      let path = (w) => {
        let m = b,
          paid = 0;
        for (let i = 0; i < t; i++) {
          m *= 1 + r / 100;
          let n = Math.min(m, w);
          paid += n;
          m -= n;
        }
        return [m, paid];
      };
      let x = path(d),
        y = path(a);
      return compare(
        "Left at desired budget",
        x[0],
        "Left at actual budget",
        y[0],
        "End-of-year spending in today’s dollars totals " +
          money(x[1]) +
          " and " +
          money(y[1]) +
          " respectively, capped by available money. Remaining wealth can fund care or a bequest. No pension rules are modelled.",
      );
    },
    "retire super",
  ],
  [
    "Independence and present bias",
    "What does spending part of each deposit do to a target date?",
    [
      base,
      ["Target in today’s dollars ($)", 750000, 1, 1e9],
      ["Monthly savings ($)", 1500, 0, 1e6],
      ["Monthly amount redirected to spending ($)", 250, 0, 1e6],
      ["Annual real return (%)", 4, -50, 30],
    ],
    ([b, g, s, d, r]) => {
      if (d > s) throw Error("Spending exceeds planned saving.");
      function time(n) {
        let m = b;
        for (let i = 0; i <= 1200; i++) {
          if (m >= g) return i + " months";
          m = m * (1 + r / 100) ** (1 / 12) + n;
        }
        return "Beyond 100 years";
      }
      return {
        metrics: [
          ["Full saving", time(s)],
          ["With spending", time(s - d)],
        ],
        note: "End-of-month real deposits accumulate at a fixed real return. The target is a personal milestone. This calculation cannot establish sustainable retirement income.",
      };
    },
    "delay well",
  ],
];
function annuity(b, n, r) {
  let i = Math.expm1(Math.log1p(r / 100) / 12);
  return i ? (b * Math.expm1(n * Math.log1p(i))) / i : b * n;
}
function compare(x, a, y, b, note) {
  return {
    metrics: [
      [x, money(a)],
      [y, money(b)],
      ["First minus second", money(a - b)],
    ],
    note,
  };
}
function cdf(x) {
  if (x === 0) return 0.5;
  let a = Math.abs(x),
    t = 1 / (1 + 0.2316419 * a);
  let p =
    0.39894228 *
    Math.exp(-0.5 * a * a) *
    t *
    (0.31938153 +
      t *
        (-0.356563782 +
          t * (1.781477937 + t * (-1.821255978 + 1.330274429 * t))));
  return x < 0 ? p : 1 - p;
}
function simulate(
  { b, years, r, v, threshold, wait, seed, block, history },
  runs = 2000,
) {
  const random = seeded(seed),
    base = [],
    changed = [],
    diff = [],
    traces = [],
    hits = [];
  for (let j = 0; j < runs; j++) {
    let a = b,
      m = b,
      peak = b,
      days = 0,
      trigger = 0,
      k = 0,
      raw = [b],
      switched = [b];
    for (let i = 0; i < years * 12; i++) {
      if (history && i % block === 0) k = Math.floor(random() * history.length);
      let f = history
        ? 1 + history[k++ % history.length] / 100
        : Math.exp(
            (Math.log1p(r / 100) - 0.5 * (v / 100) ** 2) / 12 +
              (v / 100 / Math.sqrt(12)) * normal(random),
          );
      a *= f;
      if (days > 0) days--;
      else m *= f;
      peak = Math.max(peak, a);
      if (!trigger && a <= peak * (1 - threshold / 100) && i + 1 < years * 12) {
        trigger = i + 1;
        days = wait;
      }
      if (!j) {
        raw.push(a);
        switched.push(m);
      }
    }
    if (!j) traces.push(raw, switched);
    base.push(a);
    changed.push(m);
    diff.push(m - a);
    hits.push(trigger);
  }
  return { base, changed, diff, hits, traces };
}
function quantiles(values) {
  let s = [...values].sort((a, b) => a - b);
  return [0.05, 0.25, 0.5, 0.75, 0.95].map((p) => {
    let x = p * (s.length - 1),
      i = Math.floor(x);
    return s[i] + (x - i) * (s[i + 1] - s[i]);
  });
}
