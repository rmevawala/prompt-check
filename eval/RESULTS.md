# Prompt Clarity Check: accuracy results

Test set: 44 everyday prompts (property, travel, health, writing, code, money, parenting), each labeled with the phrases a careful reader should flag and the essentials that are missing. 32 used to tune the rules ("dev"), 12 held back and never used while tuning ("holdout"). This held true through v2.1; for v3, see the note in the v3 section.

Run it yourself (needs Node.js), from the repo root: `node eval/run_eval.js holdout --show-misses` (or `all`, `dev`)

## v1 vs v2 (2026-11-12)

| Measure | v1 | v2 |
|---|---|---|
| Gaps caught, tuning set (32) | 54% | 100% |
| Gaps caught, held-back set (12) | 30% | 40% |
| Gaps caught, all 44 | 54% | 87% |
| False alarms, all 44 | 4 | 0 |
| Flags that were real (precision), all 44 | 86% | 100% |
| Essentials checks correct, all 44 | 82% | 95% |
| Essentials checks correct, held-back set | 75% | 89% |

## What changed in v2
- More vague phrases (stand out, healthier, the right way, actually works, what's going on, fix it)
- Mind reading families (like we discussed, the other client, same thing as before) and unnamed references (my business, our product)
- Prediction phrases (will definitely go up, next big thing)
- Fewer false alarms: dropped bare "all" and "every"; "safe" only in phrases like "stay safe"
- Audience recognizes people (to my landlord, my 16 year old, two adults, aimed at coffee lovers)
- Limits recognize "not", "no X", "skip"; "keep it short" counts as format, not a limit

## v2.1 (2026-12-01): clearer page, two small rule fixes
- Plain-language help for every section, more examples with a filled-in version of each, light and dark theme.
- A quoted phrase followed by "I mean" and real text (By "nice" I mean outdoors) is no longer flagged: it is already answered. An unfilled [bracket] after it still counts as a gap.
- "Done means" followed by real text now counts as stating what done looks like. "Done means: [...]" does not.
- Re-run after the change: every number above is unchanged. Note: the 44 test prompts contain no "By ... I mean" or "Done means" lines, so these two rules were checked separately (filled examples score 100; the unfilled sharper versions do not gain points), not by this test set.

## What v2 still missed (held-back set)
sound smarter, fair, something catchy, our launch, my morning routine, make it pop.
Lesson: word lists do not generalize to how people actually talk.

## v3 (2026-12-04): deeper check with your own AI
The visitor's own AI (ChatGPT, Claude, Copilot) suggests phrases. The fixed rules still decide what counts and do all the scoring. A suggestion only counts if those exact words are in the prompt, and the visitor can remove any suggestion.

How it was measured:
- `node eval/make_ai_request.js` writes `eval/ai_request.txt`: all 44 prompts in one request, shuffled with a fixed seed and numbered P1 to P44, so the AI cannot tell which were held back.
- Pasted once into a new Claude chat (claude.ai, 2026-12-04). The reply is saved as `eval/ai_answer_claude_2026-12-04.txt`.
- Scored with `node eval/run_eval.js holdout --ai eval/ai_answer_claude_2026-12-04.txt` (or `all`, `dev`).

| Measure | Rules only (v2.1) | Rules + AI, first run | Rules + AI, with the double-count rule |
|---|---|---|---|
| Gaps caught, held-back set (12 prompts, 10 gaps) | 40% | 100% | 100% |
| False alarms, held-back set | 0 | 5 | 2 |
| Gaps caught, all 44 | 87% | 100% | 100% |
| False alarms, all 44 | 0 | 14 | 3 |
| Flags that were real (precision), all 44 | 100% | 77% | 94% |

What the first run showed: the AI caught every phrase the word list missed, but 11 of its 14 extra flags pointed at material the prompt mentions but does not include ("this email", "my code", "the documentation"). The Input check already marks that gap, so the same gap was being charged twice.

The double-count rule: when the Input check marks the material as missing, a short AI suggestion (up to 3 words) that is just the reference itself ("this email", "my code") is not counted again. If the material is pasted, or the suggestion is longer ("the data from last time"), it counts as usual. Known limit: "this" also starts phrases that are not material ("this week's meals"); the Input check already treats those as material, so a short AI suggestion there is skipped too. It was added AFTER seeing the results above, including the held-back set, so the held-back numbers in the last column are no longer an unseen test. The real test of this rule is a new set of prompts.

Remaining false alarms (3): "will grow" (a prediction phrase the labels did not include), and "it" and "brief" in one prompt.

## v3 additions (2026-12-04): task type, where/when, team rules, habits, run both
- Where/when phrases ("near me", "soon", "ASAP") are now marked. None of the 44 test prompts contain them, so every number above is unchanged (re-run after the change).
- Task type, team rules, habits and run both are optional and off by default. The test runs in the default "General" type with no team rules, which is the scoring measured above.
- A phrase the prompt explains (By "nice" I mean ..., or Instead of "where will": show ...) now counts as explained everywhere it appears, not only in the quoted spot. The 44 test prompts contain no such lines, so the numbers are unchanged; this matters when a visitor answers the questions and checks the result again.
- Not measured: whether the run-both signals (questions asked back, hedging words, specific numbers) track answer quality. They are shown as counts, not a grade.

## Honest limits of the v3 test
- One run of one AI. Chat AIs answer differently each time, so a second run can move these numbers.
- Batch, not single: the test sends 44 prompts in one request; the page sends one at a time. The AI may behave differently.
- The test set and the v2 misses are public, so a future AI may have seen them. Use a new chat, and freeze the request wording before each new measurement.
- With 10 labeled gaps in the held-back set, each gap is 10 percentage points.
- A "false alarm" means the AI flagged words the builder did not label. Some are fair catches; the labels decide.

## Honest limits of this test
- Small set (44 prompts). Labels were written by the builder, so they are not fully independent. Next: add prompts and labels from other people.
- One label fixed before tuning (d23: limits were missing, not present).
