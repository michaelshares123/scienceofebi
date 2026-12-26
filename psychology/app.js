"use strict";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  key = "ebi.psych.v2";
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) =>
  n.toLocaleString("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  });
const num = (n, d = 1) =>
  Number(n.toFixed(d)).toLocaleString("en-AU", { maximumFractionDigits: d });
const pct = (n) => num(n, 2) + "%",
  stamp = () => new Date().toISOString(),
  date = (s) =>
    new Date(s).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
const blank = () => ({
  answers: [],
  logs: [],
  journal: [],
  runs: [],
  dark: matchMedia("(prefers-color-scheme:dark)").matches,
});
let db = blank(),
  blocked = false;
try {
  let v = localStorage.getItem(key);
  if (v) Object.assign(db, JSON.parse(v));
} catch {
  blocked = true;
}
function status() {
  $("#storage").textContent = blocked
    ? "Storage unavailable or full. Changes may only last until you leave. Export a copy before closing."
    : "Saved in this browser only. Clearing browsing data can remove your history.";
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    blocked = false;
  } catch {
    blocked = true;
  }
  status();
}
function theme() {
  document.documentElement.toggleAttribute("data-dark", db.dark);
  $("#theme").textContent = db.dark ? "Light mode" : "Dark mode";
}
$("#theme").onclick = () => {
  db.dark = !db.dark;
  theme();
  save();
};
theme();
status();
const link = (route, label, cls = "") =>
  `<a href="#${route}" class="${cls}">${label}</a>`;
const heading = (tag, title, desc) =>
  `<small>${tag}</small><h1>${title}</h1><p class="lead">${desc}</p>`;
const card = (route, tag, title, desc, action = "Open →") =>
  `<a href="#${route}" class="card"><small>${tag}</small><h3>${title}</h3><p>${desc}</p><b>${action}</b></a>`;
const stats = (rows) =>
  rows.length
    ? `<div class="stats">${rows.map(([k, v]) => `<div class="card">${esc(k)}<strong>${esc(v)}</strong></div>`).join("")}</div>`
    : "";
const table = (head, rows) =>
  `<div class="scroll" tabindex="0"><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => "<tr>" + row.map((v) => `<td>${esc(v)}</td>`).join("") + "</tr>").join("")}</tbody></table></div>`;
const input = (name, [label, v, min, max, step = "any"]) =>
  `<label>${label}<input type="number" name="${name}" min="${min}" max="${max}" step="${step}" value="${esc(v)}" required></label>`;
const radios = (name, labels, selected) =>
  labels
    .map(
      (l, j) =>
        `<label class="choice"><input required type="radio" name="${name}" value="${j}" ${j === selected ? "checked" : ""}>${l}</label>`,
    )
    .join("");
function chart(lines, legend) {
  const pts = lines.flat(),
    max = Math.max(...pts, 1),
    min = Math.min(...pts),
    span = max - min || 1;
  return `<div class="trace"><svg viewBox="0 0 500 190" role="img" aria-label="${esc(legend.join(" and "))} over time, range ${num(min)} to ${num(max)}"><g fill="currentColor" font-size="14">${[0, 0.5, 1].map((f) => `<text x="0" y="${16 + 139 * f}">${num(max - f * (max - min), 0)}</text><path d="M100 ${11 + 139 * f} H495" stroke="currentColor" opacity=".18"/>`).join("")}<text x="100" y="180">Start</text><text x="465" y="180">End</text></g>${lines.map((line, i) => `<polyline fill="none" stroke="${i ? "var(--gold)" : "var(--accent)"}" stroke-dasharray="${i ? "6 4" : "none"}" stroke-width="2.5" points="${line.map((v, j) => (100 + (395 * j) / Math.max(line.length - 1, 1)).toFixed(2) + "," + (11 + (139 * (max - v)) / span).toFixed(2)).join(" ")}"/>`).join("")}</svg><div class="hint">${legend.map((l, i) => (i ? "Dashed · " : "Solid · ") + l).join(" / ")}</div></div>`;
}
function calibration(groups) {
  return `<div class="trace"><svg viewBox="0 0 350 190" role="img" aria-label="Predicted versus observed probability, values in the table"><path d="M50 10V150H330M50 150L330 10" fill="none" stroke="currentColor"/><g fill="currentColor" font-size="12"><text x="0" y="14">100%</text><text x="20" y="155">0%</text><text x="90" y="175">Predicted chance → 100%</text></g>${groups.map(([x, y]) => `<circle cx="${50 + 280 * x}" cy="${150 - 140 * y}" r="5" fill="var(--accent)"/>`).join("")}</svg>Vertical axis shows actual frequency. The diagonal marks perfect agreement. Groups span 20 percentage points.</div>`;
}
const menu = {
  home: "Overview",
  assessment: "Reflect",
  labs: "Experiments",
  tools: "Calculators",
  simulation: "Simulate",
  journal: "Journal",
  dashboard: "Dashboard",
  research: "Research",
};
function go(p) {
  if (location.hash === "#" + p) render();
  else location.hash = p;
}
function home() {
  return `<div class="hero"><div><small>Behavioural finance &amp; investor psychology</small><h1>Would you stick to your plan?</h1><p>Step through a market crash with $100,000 in fictional money. Make six decisions before you see how the market ends.</p><div class="row">${link("lab/1", "Try the crash simulator →", "btn")} ${link("labs", "All 20 experiments")}</div></div><aside><small>One market · three possible endings</small><strong class="big">$100,000</strong><p>Starting portfolio · 80% shares</p><svg viewBox="0 0 350 146" role="img" aria-label="Illustration of a fall followed by three possible paths"><path d="M0 18H350M0 72H350M0 126H350" stroke="#527281" stroke-dasharray="4 4"/><g fill="none" stroke-width="3" stroke-linejoin="round"><path stroke="#fff" d="M2 16L35 36L50 28L78 60L112 48L130 75L162 70L185 94"/><path stroke="#9ff0cd" d="M185 94L207 72L230 76L260 39L284 45L320 13L348 6"/><path stroke="#91c8f8" d="M185 94L204 88L228 98L266 80L300 99L345 88"/><path stroke="#ffbd86" d="M185 94L207 110L236 102L283 130L306 118L345 141"/></g><circle cx="185" cy="94" r="5" fill="white"/></svg><p>Illustration only. The ending is hidden until your last choice.</p></aside></div>
 <h2>Build your own picture</h2><div class="grid">
 ${card("assessment", "01 · Reflect", "What do you expect to do?", "60 prompts across 12 themes. Pause between groups and return later.", "Start or resume →")}
 ${card("labs", "02 · Experiment", "What do you actually choose?", "Try pricing, forecasts, market crashes, super and ETF selection.", "Browse 20 experiments →")}
 ${card("dashboard", "03 · Review", "Where did you surprise yourself?", "Compare your answers with recorded choices and revisit saved studies.", "See my dashboard →")}</div>
 <h2>Explore a decision</h2><div class="grid">${card("tools", "12 calculators", "Put a number on it", "Measure the impact of fees, waiting, switching, leverage and spending.")}${card("simulation", "2,000 paired paths", "Replay a sell rule", "Test a move to cash with Monte Carlo or your own monthly returns.")}${card("journal", "Private journal", "Remember your reasons", "Keep the original reasoning and review it after 1, 3, 6 and 12 months.")}${card("research", "Research library", "Follow the evidence", "Explore 15 fields, bias definitions, alternative explanations and primary sources.")}</div>
 <p>Continue reading in <a href="../textbook/chapter-14.html">Chapter 14 · Behavioural finance</a> or <a href="../textbook/chapter-33.html">Chapter 33 · Factor underperformance</a>.</p>`;
}
function listing(isLab) {
  return (
    heading(
      isLab ? "20 interactive experiments" : "12 scenario calculators",
      isLab ? "Test your decisions" : "What is the difference?",
      isLab
        ? "Make a choice, see what changed and examine another explanation. Each activity adapts research for learning. None is a validated test."
        : "Change a single assumption to see what drives each result. Figures are illustrative. Costs, taxes and inflation are excluded unless specified.",
    ) +
    filterBox() +
    `<div class="grid search">${(isLab ? labList : toolsList).map((l, i) => (isLab ? card("lab/" + (i + 1), "Experiment " + (i + 1) + (db.logs.some((x) => x.id === i + 1) ? " · Completed" : ""), l.title, l.area) : card("tool/" + (i + 1), "Calculator " + (i + 1), l[0], l[1]))).join("")}</div>`
  );
}
const filterBox = () =>
  '<label class="noprint">Search this page<input id="filter" type="search" placeholder="Try super, fees or risk"></label><div role="status" id="matches"></div>';
function calculator(i) {
  const [title, desc, fields, , refs] = toolsList[i - 1];
  return (
    heading("Calculator " + i + " / 12", title, desc) +
    `<form id="calc"><div class="grid">${fields.map((f, j) => input("n" + j, f)).join("")}</div><button>Calculate</button></form><div id="output" aria-live="polite" tabindex="-1"></div>${sources(refs)}${link("tools", "← All calculators")}`
  );
}
const simFields = {
  b: base,
  years: ["Years", 20, 1, 60, 1],
  threshold: ["Sell after fall from peak (%)", 25, 1, 99],
  wait: ["Months in cash", 6, 1, 720, 1],
  seed: ["Random seed", 42, 0, 4294967295, 1],
  r: ["Expected annual return (%)", 7, -40, 40],
  v: ["Annual log volatility (%)", 18, 0, 90],
  block: ["Months per block", 6, 1, 120, 1],
};
function simulation() {
  return (
    heading(
      "Behavioural simulation",
      "When would selling help?",
      "Compare two copies of the same portfolio across 2,000 possible markets. One stays invested. The other sells once after a fall, then buys back after a fixed wait.",
    ) +
    `<p><a href="../custom-etf/">Bring an ETF portfolio</a> · <a href="../scenario-lab/">Transfer from the scenario lab</a></p><form id="sim"><label>How should we generate returns?<select name="method"><option value="mc">Monte Carlo · simulated months</option><option value="bb">Block bootstrap · resample your history</option></select></label>
 <div class="grid">${Object.keys(simFields)
   .map((k) => input(k, simFields[k]))
   .join("")}</div>
 <label>Monthly returns as percentages, oldest first<textarea name="history" placeholder="Use at least 12 monthly returns separated by spaces or commas. Enter −2 for a 2% loss."></textarea></label>
 <label>Original scenario and any clarifications (optional)<textarea name="scenario" maxlength="5000"></textarea></label>
 <button>Compare 2,000 paths</button></form><div id="output" aria-live="polite" tabindex="-1"></div>
 <details><summary>Rules, assumptions and limitations</summary><p>We measure at month end against the highest balance so far, including the starting balance. The first qualifying fall triggers a sale at that close if another month remains. Cash earns zero for the selected months or until the horizon. Then the full balance returns to the market. No further switches, deposits, spreads, tax or interest. Same-close execution is optimistic.</p><p>Monte Carlo draws independent normal log returns with monthly mean [ln(1 + expected annual return) − annual log variance / 2] / 12 and standard deviation equal to annual log volatility divided by √12. It can miss clustered losses and extreme events.</p><p>Block bootstrap starts blocks at uniformly drawn months with replacement. Each block wraps to the start when necessary. It preserves some neighbouring months and can introduce artificial joins. Short samples and long blocks reduce variety. Neither model predicts the future. Percentiles use linear interpolation on sorted results.</p></details>${sources("check trade")}<a href="../scenario-lab/index.html">Full scenario laboratory →</a>`
  );
}
function runSim(p) {
  let x = Object.fromEntries(Object.keys(simFields).map((k) => [k, +p[k]]));
  if (p.method === "bb") {
    let raw = p.history
      .trim()
      .replaceAll("−", "-")
      .split(/[\s,]+/);
    if (
      raw.length < 12 ||
      raw.length > 6000 ||
      raw.some(
        (s) =>
          !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) || +s <= -100 || +s > 500,
      )
    )
      throw Error(
        "Enter 12–6,000 monthly percentages above −100 and at most 500, without % signs.",
      );
    x.history = raw.map(Number);
    if (x.history.length < x.block)
      throw Error("Block length exceeds your sample.");
  }
  const { base, changed, diff, hits, traces } = simulate(x);
  if (
    [...base, ...changed, ...diff].some(
      (n) => !Number.isFinite(n) || Math.abs(n) > 1e100,
    )
  )
    throw Error(
      "These inputs produce extreme results. Reduce the horizon or check the return units.",
    );
  let q = [base, changed, diff].map(quantiles),
    n = hits.filter(Boolean).length,
    h = diff.filter((d) => d > 0.005).length,
    m = diff.filter((d) => d < -0.005).length;
  return {
    metrics: [
      ["Rule triggered", pct(n / 20)],
      ["Selling helped", pct(h / 20)],
      ["Selling hurt", pct(m / 20)],
      ["Within half a cent", pct((2000 - h - m) / 20)],
    ],
    note:
      "Across all paths, the middle difference was " +
      money(q[2][2]) +
      ". Positive means the sale helped. Percentages include paths with no sale. Each difference compares the same path before sorting, so subtracting the two medians can give a different answer.",
    columns: ["Percentile", "Stay", "Sell rule", "Sell minus stay"],
    rows: [5, 25, 50, 75, 95].map((v, i) => [
      v + "%",
      ...q.map((a) => money(a[i])),
    ]),
    traces,
  };
}
function runReport(run) {
  const { title, params, labels, result } = run;
  return `<article><small>${esc(title)} · ${date(run.when)}</small><h3>Your recorded inputs</h3>${table(
    ["Input", "As entered"],
    Object.entries(params).map(([k, v]) => [labels[k], v]),
  )}${stats(result.metrics)}<p>${esc(result.note)}</p>${result.rows ? table(result.columns, result.rows) + "<h3>First simulated path</h3>" + chart(result.traces, ["Stay invested", "Sell rule"]) + "<p>Every point is one month apart. This example is one possible path, not the median. No cash interest, fees or tax. Sales happen once at month end.</p>" : ""}<p class="hint">Illustration in AUD. Unspecified costs, tax and inflation are excluded.</p></article>`;
}
function bindModel(id) {
  const f = $("#sim") || $("#calc"),
    out = $("#output"),
    sim = f.id === "sim";
  function update() {
    out.innerHTML = "";
    if (!sim) return;
    let bb = f.elements.method.value === "bb";
    for (let k of ["r", "v", "block", "history"]) {
      let el = f.elements[k];
      el.disabled = el.parentElement.hidden = bb === ["r", "v"].includes(k);
    }
    f.elements.history.required = bb;
  }
  f.oninput = update;
  update();
  if (sim) {
    let t;
    try {
      t = JSON.parse(sessionStorage.getItem("ebi.transfer"));
      sessionStorage.removeItem("ebi.transfer");
    } catch {}
    if (t) {
      f.insertAdjacentHTML(
        "beforebegin",
        '<p class="notice">Inputs transferred from another tool. Check the balance, return units and horizon. The original scenario is preserved below.</p>',
      );
      for (let k of [
        "b",
        "method",
        "history",
        "block",
        "r",
        "v",
        "seed",
        "scenario",
      ])
        if (t[k] != null) f.elements[k].value = t[k];
      update();
    }
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    try {
      let params = Object.fromEntries(new FormData(f)),
        labels = Object.fromEntries(
          Object.keys(params).map((k) => [
            k,
            f.elements[k].parentElement.firstChild.textContent.trim(),
          ]),
        );
      let run = {
        when: stamp(),
        params,
        labels,
        title: sim ? "Sell rule · " + params.method : toolsList[id - 1][0],
        result: sim
          ? runSim(params)
          : toolsList[id - 1][3](Object.values(params).map(Number)),
      };
      out.innerHTML =
        runReport(run) +
        '<div class="row"><button id="storeRun">Save to dashboard</button><button class="sub" id="pdf">Print / Save PDF</button></div>';
      $("#storeRun").onclick = (e) => {
        db.runs.unshift(run);
        db.runs.length = Math.min(30, db.runs.length);
        save();
        e.target.disabled = true;
        e.target.textContent = "Added to dashboard";
      };
      $("#pdf").onclick = printPage;
      out.focus({ preventScroll: true });
      out.scrollIntoView({ block: "start" });
    } catch (err) {
      out.innerHTML = '<p class="notice">' + esc(err.message) + "</p>";
    }
  };
}

const questions = [
  "What decision are you considering?",
  "Why now?",
  "What evidence supports it?",
  "What would challenge it?",
  "What would change your mind?",
  "How do you feel?",
  "What alternatives did you consider?",
  "How does this fit your investment policy?",
  "What outcome could be checked in 12 months?",
];
const months = [1, 3, 6, 12];
function dueDate(s, n) {
  let d = new Date(s),
    day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(
    Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()),
  );
  d.setHours(0, 0, 0, 0);
  return d;
}
function journal() {
  return (
    heading(
      "Decision journal",
      "Record the reasoning",
      "Write down your expectations while the outcome is unknown. Follow-ups appear here when due. There are no emails or background reminders.",
    ) +
    `<details ${db.journal.length ? "" : "open"}><summary>New decision</summary><form id="entry">${questions.map((q, i) => `<label>${q}<textarea required name="j${i}" maxlength="1500"></textarea></label>`).join("")}${input("prob", ["Probability of the stated outcome (%)", null, 0, 100])}<button>Save dated entry</button></form></details>
 ${db.journal
   .map(
     (
       j,
       i,
     ) => `<article><small>${date(j.when)}</small><h2>${esc(j.notes[0])}</h2>${table(["Before the outcome", "Your record"], questions.map((q, k) => [q, j.notes[k]]).concat([["Probability", pct(j.p)]]))}
 ${months
   .map((n) => {
     let d = dueDate(j.when, n),
       r = j.reviews[n];
     return `<details><summary>${n} month${n === 1 ? "" : "s"} · ${date(d)} · ${r ? "Reviewed" : d <= new Date() ? "Due" : "Upcoming"}</summary>${
       r
         ? table(
             ["Reviewed " + date(r.when), "Your record"],
             [
               ["Process", r.reason],
               ["Outcome", r.outcome],
               ["Next change", r.change],
               ...(n === 12
                 ? [
                     ["Forecast result", r.hit],
                     [
                       "Brier score",
                       r.hit === "Unresolved"
                         ? "Pending"
                         : num((j.p / 100 - +(r.hit === "Yes")) ** 2, 3),
                     ],
                   ]
                 : []),
             ],
           )
         : d > new Date()
           ? "<p>Return on this date to record a review.</p>"
           : `<form data-review="${i},${n}"><label>Given only the evidence available then, what was sound or missing?<textarea name="reason" required maxlength="1500"></textarea></label><label>What happened?<textarea name="outcome" required maxlength="1500"></textarea></label><label>What would you change in your process?<textarea name="change" required maxlength="1500"></textarea></label>${n === 12 ? '<label>Did the stated outcome occur?<select name="hit"><option>Unresolved</option><option>Yes</option><option>No</option></select></label>' : ""}<button>Save review</button></form>`
     }</details>`;
   })
   .join(
     "",
   )}<button class="sub" data-remove="${i}">Delete this decision</button></article>`,
   )
   .join("")}${sources("memory out outrep plan")}`
  );
}
function bindJournal() {
  document
    .querySelectorAll("[data-review]")
    .forEach((f) => (f.record = db.journal[f.dataset.review.split(",")[0]]));
  document
    .querySelectorAll("[data-remove]")
    .forEach((b) => (b.record = db.journal[b.dataset.remove]));
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    let f = new FormData(e.target),
      notes = questions.map((_, i) => f.get("j" + i));
    if (notes.some((x) => !x.trim()))
      return alert("Please enter a response for each question.");
    db.journal.unshift({
      notes,
      p: +f.get("prob"),
      when: stamp(),
      reviews: {},
    });
    save();
    render();
  };
  document.querySelectorAll("[data-review]").forEach(
    (f) =>
      (f.onsubmit = (e) => {
        e.preventDefault();
        let [i, n] = f.dataset.review.split(",");
        if (db.journal[i] !== f.record)
          return alert(
            "Your records changed in another tab. Reopen the journal before saving.",
          );
        db.journal[i].reviews[n] = {
          ...Object.fromEntries(new FormData(f)),
          when: stamp(),
        };
        save();
        render();
      }),
  );
  document.querySelectorAll("[data-remove]").forEach(
    (b) =>
      (b.onclick = () => {
        if (db.journal[b.dataset.remove] !== b.record)
          return alert(
            "Your records changed in another tab. Reopen the journal before deleting.",
          );
        if (confirm("Delete this entry and its reviews from this browser?")) {
          db.journal.splice(+b.dataset.remove, 1);
          save();
          render();
        }
      }),
  );
}
function journalAccuracy() {
  const resolved = db.journal.filter((j) =>
    ["Yes", "No"].includes(j.reviews[12]?.hit),
  );
  if (!resolved.length) return "";
  const probabilities = resolved.map((j) => j.p / 100),
    outcomes = resolved.map((j) => +(j.reviews[12].hit === "Yes"));
  const errors = probabilities.map((p, i) => (p - outcomes[i]) ** 2);
  return (
    "<h2>12-month forecast record</h2>" +
    stats([
      ["Resolved forecasts", resolved.length],
      ["Mean probability", pct(mean(probabilities) * 100)],
      ["Observed frequency", pct(mean(outcomes) * 100)],
      ["Mean Brier score", num(mean(errors), 3)],
    ]) +
    "<p>The score averages squared differences between probabilities and actual outcomes. Zero is perfect. Unresolved forecasts are excluded. A small, selected set of predictions cannot show persistent skill. Matching averages can conceal errors for individual forecasts.</p>" +
    sources("brier forecast")
  );
}
function dashboard() {
  const complete = db.answers.filter(Number.isInteger).length === 60,
    logs = db.logs,
    done = new Set(logs.map((x) => x.id)),
    due = db.journal.flatMap((j) =>
      months.filter((n) => !j.reviews[n] && dueDate(j.when, n) <= new Date()),
    ).length;
  return (
    heading(
      "Personal dashboard",
      "Your decision history",
      "Self-reports and simulated choices measure different things. Compare the reasons behind them. A difference is a starting point for reflection.",
    ) +
    stats([
      ["Experiments tried", done.size + " / 20"],
      [
        "Prompts answered",
        db.answers.filter(Number.isInteger).length + " / 60",
      ],
      ["Journal entries", db.journal.length],
      ["Reviews due", due],
    ]) +
    `<div class="row">${link("assessment", complete ? "Review profile" : "Resume self-reflection", "btn")}${link("journal", "Open journal", "btn")}${link("labs", "All experiments")}</div>
 ${journalAccuracy()}<h2>My portfolio</h2><p>Start from <a href="../custom-etf/">your ETF portfolio</a> and open “Test my response to a fall” to bring your holdings here. Save the simulation to revisit its balance, weights and results below.</p><h2>Expectations and observations</h2>
 <div class="grid">${dimensions
   .map((d, i) => {
     let log = logs.find((x) => x.id === d.lab);
     return `<article><small>${d.name}</small><h3>${complete ? score(i, db.answers) + " / 100 reported habits" : "Questionnaire incomplete"}</h3><p>${labList[d.lab - 1].title}</p>${log ? `<p>${date(log.when)} · ${esc(log.result.metrics?.map(([k, v]) => k + " · " + v).join(" / ") || log.result.note)}</p>` : '<p class="hint">No simulation recorded yet.</p>'}${link("lab/" + d.lab, log ? "Repeat exercise →" : "Try exercise →")}</article>`;
   })
   .join("")}</div>
 <h2>Experiment records</h2><p>Latest 100 completed exercises. Each preserves the decisions and debrief.</p>
 ${logs.map((x, i) => `<details><summary>${date(x.when)} · ${esc(x.title)}</summary>${reviewLab(x)}</details>`).join("")}
 <h2>Saved scenarios</h2><p>Latest 30 saved results. Open a scenario to inspect the original inputs and rerun it.</p>
 ${db.runs.map((r, i) => `<details><summary>${date(r.when)} · ${esc(r.title)}</summary>${runReport(r)}<button data-load="${i}">Load these inputs</button></details>`).join("")}
 <h2>Data on this device</h2><p>Exports include personal journal text and your full local history. Store them privately. The PDF button prints the current page, including expanded records.</p><div class="row"><button id="export">Download JSON record</button><button class="sub" id="clear">Clear psychology data</button></div>`
  );
}
let restoreRun;
function bindDashboard() {
  $("#export").onclick = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(db, null, 2)], { type: "application/json" }),
    );
    a.download = "investor-reflection.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#clear").onclick = () => {
    if (
      confirm(
        "Permanently clear this browser’s psychology journal, answers, scenarios and lab history?",
      )
    ) {
      db = blank();
      session = null;
      save();
      theme();
      render();
    }
  };
  document.querySelectorAll("[data-load]").forEach(
    (b) =>
      (b.onclick = () => {
        restoreRun = db.runs[+b.dataset.load];
        let i = toolsList.findIndex((t) => t[0] === restoreRun.title);
        go(i < 0 ? "simulation" : "tool/" + (i + 1));
      }),
  );
}
function printPage() {
  let opened = [
    ...document.querySelectorAll("main details:not([open])"),
  ].filter((d) => !d.querySelector("form"));
  opened.forEach((d) => (d.open = true));
  let edited = [...document.querySelectorAll("textarea")];
  edited.forEach((t) => {
    t.style.height = t.scrollHeight + 10 + "px";
  });
  window.addEventListener(
    "afterprint",
    () => {
      opened.forEach((d) => (d.open = false));
      edited.forEach((t) => (t.style.height = ""));
    },
    { once: true },
  );
  window.print();
}
$("#print").onclick = printPage;
window.addEventListener("storage", (e) => {
  if (e.key === key) {
    try {
      db = e.newValue ? JSON.parse(e.newValue) : blank();
      theme();
      $("#storage").textContent =
        "Another tab updated your records. Refresh to see its changes before editing.";
    } catch {
      blocked = true;
      status();
    }
  }
});
const areas = `
Prospect theory|A fall from $120 to $100 can feel like a loss even if you bought at $80. The reference point changes the story. Compare what you paid, your goal and the current value separately.|pt rep loss|12
Cognitive biases|When a fund disappoints, list what would make you sell and what would make you buy more. Are you testing both claims equally hard?|anchor confirm memory|10
Behavioural portfolio theory|Two funds labelled “safety” and “growth” can own the same banks. Combine all holdings before deciding how much diversification the labels provide.|goals mental|13
Risk psychology|A person might accept a 30% fall emotionally but need a deposit next month. Distinguish willingness, ability to pay and how likely a fall seems.|super unknown|12
Emotional regulation|Relief after selling can be real even when the financial effect is uncertain. Record the feeling, the action and the practical reason separately.|fear plan|1
Decision science|A sensible choice can lose money. Compare the alternatives that were available at the time before looking at the result.|out outrep|17
Metacognition|A claim of 80% confidence makes a testable prediction over many similar cases. Record the misses too. Compare against a simple base rate.|forecast brier|4
Social psychology|A friend buying a fund may have learned something, or you may want to share the experience. Ask what new facts they can supply.|peer news|6
Neuroeconomics|A study may relate brain activity to anticipation in a controlled task. A real investor also faces bills, taxes and social pressure. Avoid turning a laboratory association into a personal label.|brain fear|18
Evolutionary psychology|Someone below a critical savings target may see little appeal in a safe option that cannot reach it. Compare this explanation with a cash constraint before inferring a fixed appetite for risk.|evo pt|15
Behavioural economics|An employer’s default fund may become a lifelong holding because changing it takes effort. Ask what you would select from a blank page.|default menu|16
Temporal psychology|A contribution planned for next month can be postponed every payday. Compare your preferred plan today with the one you chose when payday arrived.|delay plan|14
Financial wellbeing|Two people with the same assets may have very different bills and feelings of security. Name one immediate constraint and one future worry before interpreting a sale.|well retire|1
Retirement & Australian super|A lump sum and its possible annual spending can create different impressions. Translate between them using an explicit horizon. Real super involves changing returns, tax, withdrawal rules and circumstances.|super retire|19
Psychometrics|If someone repeats an answer, it may be consistent without predicting what they will do. A useful validation study needs independent samples, reliable measurement and outcomes observed outside the test.|measure|4
`
  .trim()
  .split("\n")
  .map((s) => s.split("|"));
const glossaryRefs = [
  "loss dispute",
  "check field",
  "skill",
  "forecast",
  "sell alt",
  "peer",
  "recency",
  "flow",
  "fee",
  "anchor",
  "confirm",
  "memory",
  "frame",
  "mental",
  "regret",
  "unknown",
  "menu menus",
  "out outrep",
  "control",
  "delay",
  "news",
  "default",
];
const glossary = `
Loss aversion|An equal loss may weigh more than a gain relative to a reference point.|1
Myopic loss aversion|Frequent short-term losses can dominate a long-term evaluation.|2
Survivorship bias|Studying only funds still open leaves failures out of the comparison.|3
Overconfidence|Confidence can exceed what a sequence of outcomes supports.|4
Disposition effect|An investor may realise gains more readily than losses when both could be sold.|5
Herding|Other people’s actions influence your own choice.|6
Recency bias|The latest result receives too much weight compared with the longer record.|7
Performance chasing|Money moves towards a recent winner, sometimes without testing whether success will persist.|7
Salience|A prominent number draws attention away from quieter details such as fees.|8
Anchoring|An initial number pulls a later estimate towards it.|9
Confirmation bias|Evidence supporting a preferred view gets an easier hearing.|10
Hindsight bias|An event seems easier to predict after it has happened.|11
Framing|A description changes preference even though the available outcomes are identical.|12
Mental accounting|The label attached to money changes how it gets used.|13
Regret aversion|Anticipated regret about the option left behind influences a decision.|14
Ambiguity aversion|Known chances feel preferable to poorly specified ones.|15
Naïve diversification|Evenly splitting among funds leaves the menu designer in charge of overall exposure.|16
Outcome bias|A good result makes the original reasoning look stronger than it was.|17
Illusion of control|Being able to trade quickly can feel like control over the direction of prices.|18
Present bias|Immediate costs or rewards get disproportionate weight compared with future ones.|19
Attention bias|A headline affects which investments get considered first.|20
Status quo bias|The existing choice gets special treatment simply because it is already in place.|14
`
  .trim()
  .split("\n")
  .map((s) => s.split("|"));
function research() {
  return (
    heading(
      "Evidence library",
      "Why we decide this way",
      "Explore 15 research areas and 22 common patterns. Open each source for its design, scope and limitations.",
    ) +
    `<div class="notice">Read the study type first. A replication checks whether a finding recurs. An experiment tests a change under specified conditions. Records show associations. Models describe possible mechanisms. The editorial ratings below describe the support in this reading list. Replication applies only to the tested choice pattern. Observation supports an association. Theory suggests a mechanism to test.</div>
 <p>Some explanations compete. Selling winners may reflect a preference for realising gains, a tax decision or a return to target weights. No single exercise identifies the cause. Where direct replications or comparable effect sizes are missing, uncertainty remains.</p>
 ${filterBox()}<h2>Where the evidence disagrees</h2>
 <div class="search"><details><summary>Do losses always hurt twice as much?</summary><p>Brown and colleagues pooled estimates from different settings. Their average is close to two. Gal and Rucker question whether a single rule applies across situations. Both ideas can coexist if responses depend on stakes and context. Avoid using the average as an individual risk score.</p>${sources("pt rep loss dispute")}</details>
 <details><summary>Can the fund menu change your asset allocation?</summary><p>One study found a relationship between the options offered and the share allocation. A later study of individual choices found a much weaker relationship. Check whether the research compared entire plans or individual savers.</p>${sources("menu menus")}</details>
 <details><summary>Is a profitable trade evidence of skill?</summary><p>Research on outcome bias examines how observers judge decisions. Research on fund performance asks whether a track record is unusual relative to chance. A good result alone answers neither question.</p>${sources("out outrep skill")}</details></div>
 <h2>Fields of study</h2><div class="search">${areas.map(([title, desc, refs, id]) => `<details><summary>${title}</summary><p>${desc}</p>${link("lab/" + id, "Try " + labList[id - 1].title + " →")}${sources(refs)}</details>`).join("")}</div>
 <h2>Bias directory</h2><div class="search grid">${glossary.map(([title, desc, id], i) => `<article><h3>${title}</h3><p>${desc}</p><p><b>Practical check</b> · ${labList[id - 1].tip}</p>${link("lab/" + id, labList[id - 1].title + " →")}${sources(glossaryRefs[i])}</article>`).join("")}</div>
 <h2>Source index · ${Object.keys(papers).length} readings</h2><div class="search">${sources(Object.keys(papers).join(" "))}</div>`
  );
}
function render() {
  let [route, part] = location.hash.slice(1).split("/"),
    i = Number(part),
    section =
      route === "lab"
        ? "labs"
        : route === "tool"
          ? "tools"
          : Object.hasOwn(menu, route)
            ? route
            : "home";
  if (route !== "lab") session = null;
  if (
    route === "assessment" &&
    (!Number.isInteger(i) ||
      i < 0 ||
      i > 12 ||
      (i === 12 && db.answers.filter(Number.isInteger).length !== 60))
  ) {
    let k = Array.from({ length: 60 }, (_, j) => j).find(
      (j) => !Number.isInteger(db.answers[(j % 12) * 5 + Math.floor(j / 12)]),
    );
    i = k === undefined ? 12 : Math.floor(k / 5);
  }
  $("nav").innerHTML = Object.entries(menu)
    .map(
      ([k, v]) =>
        `<a href="#${k}" ${k === section ? 'aria-current="page"' : ""}>${v}</a>`,
    )
    .join("");
  let pages = {
    home,
    assessment: () => assessment(i),
    labs: () => listing(true),
    tools: () => listing(false),
    simulation,
    journal,
    dashboard,
    research,
  };
  let labRoute = route === "lab" && Number.isInteger(i) && i >= 1 && i <= 20,
    toolRoute = route === "tool" && Number.isInteger(i) && i >= 1 && i <= 12;
  main.innerHTML = labRoute
    ? openLab(i)
    : toolRoute
      ? calculator(i)
      : pages[section]();
  document.title = $("h1").textContent + " | Investor psychology · EBI";
  if (labRoute) bindLab(i);
  if (route === "assessment") bindAssessment(i);
  if (route === "journal") bindJournal();
  if (route === "dashboard") bindDashboard();
  if (toolRoute || route === "simulation") {
    bindModel(i);
    if (restoreRun) {
      let f = $("#sim") || $("#calc");
      Object.entries(restoreRun.params).forEach(
        ([k, v]) => (f.elements[k].value = v),
      );
      f.oninput();
      restoreRun = null;
      f.requestSubmit();
    }
  }
  if ($("#filter"))
    $("#filter").oninput = (e) => {
      let q = e.target.value.toLowerCase().trim(),
        n = 0;
      document.querySelectorAll(".search>*").forEach((el) => {
        el.hidden = !el.textContent.toLowerCase().includes(q);
        if (!el.hidden) n++;
      });
      $("#matches").textContent = q ? n + " matching entries" : "";
    };
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();
