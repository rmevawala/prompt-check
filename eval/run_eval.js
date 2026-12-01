// Measure Prompt Clarity Check against the labeled test set.
// Usage (from the repo root): node eval/run_eval.js [all|dev|holdout] [--show-misses]
// Loads the scoring code straight from ../index.html, so it measures exactly what the page runs.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const main = html.split("<script>").map(s => s.split("</script>")[0]).find(s => s.includes("function analyze("));
if (!main) throw new Error("Could not find the scoring code in index.html");
const js = main.split("const esc =")[0];
const { analyze } = new Function(js + "; return { analyze };")();

const split = process.argv[2] || "all";
const showMisses = process.argv.includes("--show-misses");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "testset.json"), "utf8"));
const items = data.items.filter(i => split === "all" || i.split === split);

const KEYS = ["goal", "input", "audience", "format", "limits", "done"];
let expected = 0, caught = 0, hits = 0, falseAlarms = 0;
const ess = Object.fromEntries(KEYS.map(k => [k, { right: 0, total: 0 }]));
const misses = [];

for (const it of items) {
  for (const f of it.flags) if (!it.prompt.toLowerCase().includes(f.toLowerCase())) throw new Error(`${it.id}: label "${f}" not in prompt`);
  const a = analyze(it.prompt);
  const low = it.prompt.toLowerCase();
  const spans = it.flags.map(f => { const s = low.indexOf(f.toLowerCase()); return { f, s, e: s + f.length }; });
  for (const sp of spans) {
    expected++;
    if (a.hits.some(h => h.start < sp.e && h.end > sp.s)) caught++;
    else misses.push(`${it.id} MISSED  "${sp.f}"`);
  }
  for (const h of a.hits) {
    hits++;
    if (!spans.some(sp => h.start < sp.e && h.end > sp.s)) { falseAlarms++; misses.push(`${it.id} FALSE   "${h.text}" (${h.type})`); }
  }
  for (const k of KEYS) {
    const predMissing = !a.parts.find(p => p.key === k).ok;
    const expMissing = it.missing.includes(k);
    ess[k].total++;
    if (predMissing === expMissing) ess[k].right++;
    else misses.push(`${it.id} ${k.toUpperCase().padEnd(8)} expected ${expMissing ? "missing" : "present"}, got ${predMissing ? "missing" : "present"}`);
  }
}

const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0) + "%";
const essRight = KEYS.reduce((s, k) => s + ess[k].right, 0), essTotal = KEYS.reduce((s, k) => s + ess[k].total, 0);
console.log(`Prompts: ${items.length} (${split})`);
console.log(`Gaps caught (recall):        ${caught}/${expected} = ${pct(caught, expected)}`);
console.log(`Flags that were real (precision): ${hits - falseAlarms}/${hits} = ${pct(hits - falseAlarms, hits)}   false alarms: ${falseAlarms}`);
console.log(`Essentials checks right:     ${essRight}/${essTotal} = ${pct(essRight, essTotal)}   ` + KEYS.map(k => `${k} ${pct(ess[k].right, ess[k].total)}`).join(", "));
if (showMisses) console.log("\n" + misses.join("\n"));
