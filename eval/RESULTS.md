# Prompt Clarity Check: accuracy results

Test set: 44 everyday prompts (property, travel, health, writing, code, money, parenting), each labeled with the phrases a careful reader should flag and the essentials that are missing. 32 used to tune the rules ("dev"), 12 held back and never used while tuning ("holdout"). This held true through v2.1; for v3, see the note in the v3 section.

Run it yourself (needs Node.js), from the repo root: `node eval/run_eval.js holdout --show-misses` (or `all`, `dev`). Fresh set: `node eval/run_eval.js fresh --set eval/testset_fresh.json --show-misses`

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

## Fresh test (2026-12-04): 20 prompts nobody tuned on
Written after v3 was finished, to check the v3 numbers on prompts that played no part in building it.

How it was made:
- 20 everyday prompts, written and labeled by a separate AI agent that was not allowed to open the tool, its word lists or the 44 prompts above. It got only the rubric from testset.json. File: `eval/testset_fresh.json`.
- Labels were checked against the rubric and frozen before the tool ran on them. None were changed. No rule was changed after seeing the results.
- AI step: `node eval/make_ai_request.js --set eval/testset_fresh.json`, pasted once into a new Claude chat (claude.ai, 2026-12-04). Reply saved as `eval/ai_answer_fresh_claude_2026-12-04.txt`.
- Scored with `node eval/run_eval.js fresh --set eval/testset_fresh.json [--ai eval/ai_answer_fresh_claude_2026-12-04.txt] --show-misses`.

| Measure (20 prompts, 21 gaps) | Rules only | Rules + AI |
|---|---|---|
| Gaps caught | 19% (4) | 76% (16) |
| False alarms | 6 | 7 |
| Flags that were real (precision) | 40% | 68% |
| Essentials checks correct | 75% | 75% |

What it shows:
- The word lists generalize even less than the 12 held-back prompts suggested (40% there, 19% here). The AI step is what finds most gaps on new prompts.
- Still missed with AI: "so harsh", "the middle part", "drags", "anything scary", and "the same routine". For the last one the tool did mark the gap through "as always", and the AI's "same routine as always" was skipped as already marked, but the marked words do not overlap the labeled words, so the test counts it as one miss and one false alarm.
- The 6 false alarms from the rules: "as always" (above), "good" inside a pasted essay, "everything" in "split everything", "better" in a comparison of two named options with criteria given, and "fix it" and "never" in the bathroom fan prompt ("never" is in "someone who's never done electrical work"). The AI added one more: "throwing up alot", arguably a fair catch the labels did not include. The AI also suggested "split everything", which overlaps the rule's "everything" and is not counted twice.
- Scoring note: one AI phrase, "fun but not over the top", covers two labeled gaps ("fun" and "not over the top") and counts as catching both. That is how the metric has always worked, but it flatters the 76% slightly.
- Essentials: the Goal check missed the task in 10 of 20 prompts. 7 were plain questions ("what should I change?", "is this normal?"), but 3 had a clear request ("can you reword", "Can you tailor", "can u figure out") and were still missed. Input was wrong in 6.
- These are the honest numbers for new prompts. The 100% on the 12 held-back prompts should be read next to them.

## Honest limits of the v3 test
- One run of one AI. Chat AIs answer differently each time, so a second run can move these numbers.
- Batch, not single: the test sends 44 prompts in one request; the page sends one at a time. The AI may behave differently.
- The fresh test has the same limits: one run of one AI, all 20 prompts in one request. It has 21 labeled gaps, so each gap is about 5 percentage points. Its labels were written by an AI agent and reviewed by the builder, not by independent people.
- The test set and the v2 misses are public, so a future AI may have seen them. Use a new chat, and freeze the request wording before each new measurement.
- With 10 labeled gaps in the held-back set, each gap is 10 percentage points (about 5 in the fresh set).
- A "false alarm" means the AI flagged words the builder did not label. Some are fair catches; the labels decide.

## Honest limits of this test
- Small sets (44 prompts, plus 20 fresh). The 44 were labeled by the builder and the 20 by an AI agent the builder reviewed, so neither is fully independent. Next: add prompts and labels from other people.
- One label fixed before tuning (d23: limits were missing, not present).
