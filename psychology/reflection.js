"use strict";
const dimensions = `
Loss aversion|pt rep loss|1|A fall in price makes me want to leave even when my goal is unchanged.|I check how much money I actually need soon before selling.|I would reject a plan solely because it could show a temporary loss.|I can separate an uncomfortable drop from an unaffordable one.|A red balance makes me ignore the alternatives.
Overconfidence|forecast measure|4|I expect most of my forecasts to beat a simple benchmark.|I record how confident I am before I see results.|I think a short winning streak proves my skill.|I look at how often my previous predictions were right.|I rarely consider that my estimated range could be too narrow.
Recency bias|recency flow|7|Last year’s winner usually seems like the best choice to me.|I compare different periods before judging a strategy.|A few bad months make me assume a fund will keep falling.|I ask whether recent news changes long-term evidence.|I treat the latest market mood as a reliable forecast.
Confirmation bias|confirm|10|I prefer research that backs what I own.|I can name evidence that would change my view.|I dismiss a critical source before checking its methods.|I look for the strongest argument against my decision.|I hold criticism to a higher standard than praise.
Anchoring|anchor|9|My purchase price determines what I think a holding is worth.|I make an independent estimate before looking at targets.|I focus on getting back to even before considering alternatives.|I check whether an old price is relevant today.|A previous market high feels like a promise of future value.
Herd behaviour|peer news|6|I feel pressure to own what friends are buying.|I check sources before following a popular idea.|I give extra weight to investments trending online even without new evidence.|I can wait while others are celebrating a trade.|Popularity alone makes a fund feel safer.
Disposition effect|sell alt|5|I sell winning positions mainly to feel successful.|I compare future prospects for both winners and losers.|I keep poor investments because selling would admit a mistake.|I consider taxes and target weights before realising a gain.|I avoid closing a loss even when my original reason is gone.
Emotional regulation|fear plan|1|Market stress makes it hard to follow my decision process.|I can pause to identify the emotion behind a trade.|Excitement makes me skip checks I would normally do.|I review a plan when calm before acting on alarming news.|I trade to make an unpleasant feeling go away.
Ambiguity aversion|unknown|15|I avoid an unfamiliar option before checking its evidence.|I distinguish missing information from a known chance of loss.|A precise estimate convinces me even if its source is weak.|I consider a range of outcomes when reliable probabilities are missing.|I treat familiarity as proof of safety.
Investment discipline|plan default|1|I change my strategy without writing down why.|I have a rule for reviewing my investments.|I ignore my target allocation when prices move quickly.|I record exceptions to my plan and their reasons.|I rarely check whether a trade fits my stated goals.
Impulsivity|trade delay|20|I place orders before checking the total cost.|I can wait for information even when a decision feels urgent.|I trade mainly because the market is open.|I check the consequences of acting immediately.|An alert can trigger a purchase I had never considered.
Long-term orientation|delay retire|19|I judge a long-term goal mainly by this week’s return.|I connect each investment to a time horizon.|I postpone planned saving without checking what the delay costs.|I revisit what I will need to spend in future years.|I ignore future needs when markets are exciting.
`
  .trim()
  .split("\n")
  .map((line) => {
    let [name, refs, lab, ...items] = line.split("|");
    return { name, refs, lab: +lab, items };
  });
const answers = [
  "Strongly disagree",
  "Disagree",
  "Neither agree nor disagree",
  "Agree",
  "Strongly agree",
];
function score(d, a) {
  return dimensions[d].items.reduce(
    (s, _, i) => s + 5 * (i % 2 ? a[5 * d + i] : 4 - a[5 * d + i]),
    0,
  );
}
function assessment(page = 0) {
  const count = db.answers.filter(Number.isInteger).length;
  if (page === 12 && count === 60) {
    let marks = dimensions.map((d, i) => score(i, db.answers));
    return (
      heading(
        "Self-reflection",
        "Your 12 patterns",
        "Each score describes how closely your answers matched the review habits in these prompts. Higher means more reported use of those habits. No population norms or clinical cut-offs apply.",
      ) +
      `<div class="notice">Average alignment · <b>${num(mean(marks))} / 100</b>. This equal-weight summary has no established link to returns, risk tolerance or skill. Use individual answers for reflection.</div>${scoreNotes()}<div class="grid">${dimensions.map((d, i) => `<article><h3>${d.name}</h3><strong>${marks[i]} / 100</strong><progress aria-label="${d.name}" max="100" value="${marks[i]}"></progress><p>${labList[d.lab - 1].tip}</p>${link("lab/" + d.lab, "Compare in a simulation →")}<details><summary>Review five answers</summary>${d.items.map((q, j) => `<p>${q}<br><b>${answers[db.answers[5 * i + j]]}</b></p>`).join("")}</details>${sources(d.refs)}</article>`).join("")}</div>${link("assessment/0", "Review from the start")} · ${link("dashboard", "View dashboard")}`
    );
  }
  let ids = Array.from({ length: 5 }, (_, j) => {
    let k = page * 5 + j;
    return (k % 12) * 5 + Math.floor(k / 12);
  });
  return (
    heading(
      "60 prompts · Version 2",
      "How do you decide?",
      "Think about your usual behaviour over the past year. If you have little experience, answer hypothetically and treat the result as an expectation.",
    ) +
    `<p>Group ${page + 1} of 12 · ${count} saved responses</p><progress max="60" value="${count}" aria-label="Responses"></progress>${page === 0 ? scoreNotes() : ""}<form id="assessment">${ids.map((id, j) => `<fieldset><legend>${page * 5 + j + 1}. ${dimensions[Math.floor(id / 5)].items[id % 5]}</legend>${radios("q" + id, answers, db.answers[id])}</fieldset>`).join("")}<div class="row">${page ? link("assessment/" + (page - 1), "← Back") : ""}<button>${page === 11 ? "View profile" : "Save and continue →"}</button></div></form>`
  );
}
function scoreNotes() {
  return `<details><summary>How scoring works and what it can tell you</summary><p>New educational prompts cover 12 themes with five items each. The first, third and fifth items within each theme score 4 to 0 from strong disagreement to strong agreement. The second and fourth score 0 to 4. Multiply the total by five. One response step changes a theme by five points. No missing answers are filled in.</p><p>These prompts mix habits, feelings and beliefs. Agreement, memory and the desire to look consistent can affect answers. This version has no established reliability, validity or comparability with a previous questionnaire. Compare specific choices in the labs. A gap can reflect the situation.</p>${sources("measure")}</details>`;
}
function bindAssessment(page) {
  const form = $("#assessment");
  if (!form) return;
  form.onchange = (e) => {
    db.answers[+e.target.name.slice(1)] = +e.target.value;
    save();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    let next = page + 1;
    if (next === 12 && db.answers.filter(Number.isInteger).length < 60) {
      let k = Array.from({ length: 60 }, (_, i) => i).find(
        (i) => !Number.isInteger(db.answers[(i % 12) * 5 + Math.floor(i / 12)]),
      );
      next = Math.floor(k / 5);
    }
    go("assessment/" + next);
  };
}
