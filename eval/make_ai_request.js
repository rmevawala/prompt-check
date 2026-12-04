// Build one request with all test prompts, for measuring the "deeper check with your own AI" step.
// Usage (from the repo root): node eval/make_ai_request.js
// Writes eval/ai_request.txt (paste it into a NEW chat with your AI, memory off) and eval/ai_ids.json
// (which P number is which test prompt). The prompts are shuffled with a fixed seed and numbered P1, P2, ...
// so the AI cannot tell which ones were held back, and the held-back ones are not all at the end.
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const main = html.split("<script>").map(s => s.split("</script>")[0]).find(s => s.includes("function analyze("));
const { aiRequest } = new Function(main.split("const esc =")[0] + "; return { aiRequest };")();

const data = JSON.parse(fs.readFileSync(path.join(__dirname, "testset.json"), "utf8"));
let seed = 20261204;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const order = data.items.map(it => it.id);
for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

const byId = Object.fromEntries(data.items.map(it => [it.id, it]));
const ids = {};
const items = order.map((id, i) => { ids[`P${i + 1}`] = id; return { id: `P${i + 1}`, text: byId[id].prompt }; });
const request = aiRequest(items) + "\n";
fs.writeFileSync(path.join(__dirname, "ai_request.txt"), request);
fs.writeFileSync(path.join(__dirname, "ai_ids.json"), JSON.stringify({ ids }, null, 1) + "\n");
console.log(`Wrote eval/ai_request.txt (${items.length} prompts) and eval/ai_ids.json`);
