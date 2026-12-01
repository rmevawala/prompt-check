# Prompt Clarity Check: accuracy results

Test set: 44 everyday prompts (property, travel, health, writing, code, money, parenting), each labeled with the phrases a careful reader should flag and the essentials that are missing. 32 used to tune the rules ("dev"), 12 held back and never used while tuning ("holdout").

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

## What it still misses (held-back set)
sound smarter, fair, something catchy, our launch, my morning routine, make it pop.
Lesson: word lists do not generalize to how people actually talk.

## Honest limits of this test
- Small set (44 prompts). Labels were written by the builder, so they are not fully independent. Next: add prompts and labels from other people.
- One label fixed before tuning (d23: limits were missing, not present).
