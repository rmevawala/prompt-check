// Measure Prompt Clarity Check against the labeled test set.
// Usage (from the repo root): node eval/run_eval.js [all|dev|holdout|fresh] [--show-misses] [--ai eval/ai_answer.txt] [--set eval/testset_fresh.json]
// Loads the scoring code straight from ../index.html, so it measures exactly what the page runs.
// --ai: also apply an AI's answer to eval/ai_request.txt (the "deeper check with your own AI" step).
// --set: use another prompt file. testset.json pairs with ai_request.txt and ai_ids.json;
// testset_fresh.json pairs with ai_request_fresh.txt and ai_ids_fresh.json.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const main = html.split("<script>").map(s => s.split("</script>")[0]).find(s => s.includes("function analyze("));
if (!main) throw new Error("Could not find the scoring code in index.html");
const js = main.split("const esc =")[0];
const { analyze, parseAi } = new Function(js + "; return { analyze, parseAi };")();

const args = process.argv.slice(2);
const aiArg = args.indexOf("--ai");
const aiFile = aiArg >= 0 ? args[aiArg + 1] : null;
const setArg = args.indexOf("--set");
const setFile = setArg >= 0 ? args[setArg + 1] : path.join(__dirname, "testset.json");
if (setArg >= 0 && (!setFile || setFile.startsWith("--"))) throw new Error("--set needs a file: node eval/run_eval.js fresh --set eval/testset_fresh.json");
const suffix = (b => b === "testset" ? "" : "_" + b.replace(/^testset_?/, ""))(path.basename(setFile, ".json"));
if (aiArg >= 0 && (!aiFile || aiFile.startsWith("--"))) throw new Error("--ai needs a file: node eval/run_eval.js all --ai eval/ai_answer.txt");
const split = args.find((a, i) => !a.startsWith("--") && !(aiArg >= 0 && i === aiArg + 1) && !(setArg >= 0 && i === setArg + 1)) || "all";
const showMisses = args.includes("--show-misses");
const data = JSON.parse(fs.readFileSync(setFile, "utf8"));
if (!Array.isArray(data.items)) throw new Error(`${setFile} is not a test set: it has no "items" list`);
const splits = ["all", ...new Set(data.items.map(i => i.split))];
if (!splits.includes(split)) throw new Error(`Unknown split "${split}": use ${splits.join(", ")}` + (setArg < 0 && split === "fresh" ? ". The fresh set needs --set eval/testset_fresh.json" : ""));
const items = data.items.filter(i => split === "all" || i.split === split);

// Optional AI answer: maps P1, P2, ... back to test ids through eval/ai_ids.json (ai_ids_fresh.json with --set). Refuses an answer with
// missing or extra ids, and a request that no longer matches the test prompts.
const aiByTest = {};
if (aiFile) {
  const answer = parseAi(fs.readFileSync(aiFile, "utf8"));
  if (!answer) throw new Error("Could not read the AI answer: no JSON found in it");
  const { ids } = JSON.parse(fs.readFileSync(path.join(__dirname, `ai_ids${suffix}.json`), "utf8"));
  const request = fs.readFileSync(path.join(__dirname, `ai_request${suffix}.txt`), "utf8");
  const byId = Object.fromEntries(data.items.map(it => [it.id, it.prompt]));
  const stale = Object.entries(ids).filter(([p, id]) => !(id in byId) || !request.includes(`Prompt ${p}:\n<<<\n${byId[id]}\n>>>`));
  if (Object.keys(ids).length !== data.items.length || stale.length) throw new Error(`eval/ai_request${suffix}.txt does not match ${path.basename(setFile)}: run node eval/make_ai_request.js${suffix ? " --set " + setFile : ""} and ask the AI again`);
  const known = Object.keys(ids), given = Object.keys(answer);
  const missing = known.filter(p => !Array.isArray(answer[p])), extra = given.filter(p => !(p in ids));
  if (missing.length || extra.length) throw new Error(`AI answer does not match the request. Missing: ${missing.join(", ") || "none"}. Unexpected: ${extra.join(", ") || "none"}`);
  for (const [p, testId] of Object.entries(ids)) aiByTest[testId] = answer[p];
}

const KEYS = ["goal", "input", "audience", "format", "limits", "done"];
let expected = 0, caught = 0, hits = 0, falseAlarms = 0;
const ess = Object.fromEntries(KEYS.map(k => [k, { right: 0, total: 0 }]));
const misses = [];

for (const it of items) {
  for (const f of it.flags) if (!it.prompt.toLowerCase().includes(f.toLowerCase())) throw new Error(`${it.id}: label "${f}" not in prompt`);
  const a = analyze(it.prompt, aiByTest[it.id] || []);
  const low = it.prompt.toLowerCase();
  const spans = it.flags.map(f => { const s = low.indexOf(f.toLowerCase()); return { f, s, e: s + f.length }; });
  for (const sp of spans) {
    expected++;
    if (a.hits.some(h => h.start < sp.e && h.end > sp.s)) caught++;
    else misses.push(`${it.id} MISSED  "${sp.f}"`);
  }
  for (const h of a.hits) {
    hits++;
    if (!spans.some(sp => h.start < sp.e && h.end > sp.s)) { falseAlarms++; misses.push(`${it.id} FALSE   "${h.text}" (${h.type}${h.ai ? ", from AI" : ""})`); }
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
console.log(`Prompts: ${items.length} (${split})${aiFile ? "  rules + AI suggestions" : "  rules only"}`);
console.log(`Gaps caught (recall):        ${caught}/${expected} = ${pct(caught, expected)}`);
console.log(`Flags that were real (precision): ${hits - falseAlarms}/${hits} = ${pct(hits - falseAlarms, hits)}   false alarms: ${falseAlarms}`);
console.log(`Essentials checks right:     ${essRight}/${essTotal} = ${pct(essRight, essTotal)}   ` + KEYS.map(k => `${k} ${pct(ess[k].right, ess[k].total)}`).join(", "));
if (showMisses) console.log("\n" + misses.join("\n"));
