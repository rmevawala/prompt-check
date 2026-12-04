# Prompt Clarity Check

Check an AI prompt before you send it. It marks the words an AI would have to guess and what is missing, asks you a quick question for each, and builds a clearer prompt from your answers, ready to copy into your AI.

**Try it:** https://rmevawala.github.io/prompt-check/

Runs entirely in your browser. The page sends nothing anywhere. The optional deeper check uses your own AI: you do the copying, so your prompt is seen by whichever AI you paste it into, as with any prompt you send.

## Why

People leave things out when they talk. Other people fill the gaps from shared context. An AI fills them with guesses.

The NLP Meta Model is a set of questions practitioners use to find what is missing in what people say. This tool points those questions at your prompt, plus one check of its own for asking the AI to predict the future:

| Gap | What it sounds like | The question it asks |
|---|---|---|
| Vague (deletion) | "make it better", "fix it" | Better how? Compared to what? |
| All or nothing (generalization) | "the usual issues", "always" | Which ones, exactly? |
| Mind reading (distortion) | "like last time", "as discussed", "my business" | The AI was not there. What happened? Which one? |
| Prediction | "where will prices be" | Nobody can know. Ask for ranges and assumptions. |

## How the score works

The score comes from fixed rules, not from an AI. The same prompt always gets the same score.

- **Coverage, 60 points:** 10 each for the six things every prompt needs: goal, input, audience, format, limits, and what done looks like.
- **Clarity, 40 points:** 8 points off each time a marked phrase appears.

## Deeper check with your own AI (optional)

Word lists miss things. Copy the request the page builds into ChatGPT, Claude or Copilot, then paste its answer back. Your AI only suggests words. The fixed rules decide what counts (the words must really be in your prompt, and when Input is already marked missing, a short suggestion like "this email" is not charged a second time), and you can remove any suggestion. The score is still the same fixed math: AI points, the rules judge, you decide.

## More ways it helps

- **Type of task.** Pick general, code, a decision, or personal help. Essentials that do not apply (like "audience" for a code fix) show as "Not needed" and count as covered. General checks all six.
- **Where and when.** "Near me", "close to me", "soon", "ASAP" and similar are marked: the AI does not know where you are or what your deadline is.
- **Team rules.** Write your team's own standard, one rule per line. `avoid: synergy = Say what you will actually do.` marks a word like any other guess word, with your team's note (team rules win over the built-in ones). `require: customer | client = Name the customer.` means every prompt must contain one of those words; a missing one becomes a question in your fix list, your answer is added to your clearer prompt as `Customer: ...`, and it does not change the score. Copy the team link to share the rules: they travel inside the link. Opening a link shows its rules for review and does not replace your own saved rules until you edit them.
- **Your habits.** When you copy the clearer version of your own prompt (not the built-in examples), the page notes which gaps it had, once for each different prompt, in your browser only. After a few prompts it shows the gaps you leave most often. "Forget my habits" clears it.
- **Prove it: run both.** Send your original prompt and your clearer prompt to the same AI, paste both answers back, and the page compares simple signals, better or worse: questions the AI asked you back, hedging words, specific numbers, and length. Counts, not a grade.

## How accurate it is

Measured against 44 labeled everyday prompts. 32 were used to tune the rules; 12 were held back and never used while tuning (true through v2.1; see the v3 note below).

| | v1 | v2 |
|---|---|---|
| Gaps caught, tuning set (32 prompts) | 54% | 100% |
| Gaps caught, held-back set (12 prompts, 10 gaps) | 30% | 40% |
| False alarms, all 44 | 4 | 0 |
| Essentials checks correct, all 44 | 82% | 95% |

The rules alone raised no false alarms, but word lists do not keep up with how people actually talk, so they missed a lot on prompts they had never seen.

With the deeper check (v3, one Claude run, 2026-12-04):

| Held-back set (12 prompts, 10 gaps) | Rules only | Rules + AI |
|---|---|---|
| Gaps caught | 40% | 100% |
| False alarms | 0 | 2 |

The first run had 5 false alarms on this set; one rule was added after seeing them, so these 12 prompts are no longer an unseen test for that rule. This was one run, with all 44 prompts sent to the AI in one request; the page checks one prompt at a time, and AI answers vary between runs. The test set is small and was labeled by the builder. Full details and limits: [eval/RESULTS.md](eval/RESULTS.md).

Fresh test (2026-12-04, after v3 was finished): 20 new prompts, written and labeled by a separate AI agent that was not allowed to open the tool, its word lists or the first 44 prompts. Labels were frozen before the first run, and no rule was changed after. The Rules + AI column is one Claude run, with all 20 prompts in one request.

| Fresh set (20 prompts, 21 gaps) | Rules only | Rules + AI |
|---|---|---|
| Gaps caught | 19% | 76% |
| False alarms | 6 | 7 |

On truly new prompts the rules alone catch little, and they raise false alarms the first 44 prompts never showed. The AI step does most of the finding. Both are real limits; details in [eval/RESULTS.md](eval/RESULTS.md).

Run the test yourself (needs Node.js):

```
node eval/run_eval.js holdout --show-misses
node eval/run_eval.js holdout --ai eval/ai_answer_claude_2026-12-04.txt
node eval/run_eval.js fresh --set eval/testset_fresh.json --ai eval/ai_answer_fresh_claude_2026-12-04.txt
```

To measure with your own AI: `node eval/make_ai_request.js`, paste `eval/ai_request.txt` into a new chat, save the reply, and pass it with `--ai`. For the fresh set, add `--set eval/testset_fresh.json` to both commands and paste `eval/ai_request_fresh.txt` instead.

Found a phrase it misses? Open an issue with the prompt. Every miss becomes a test case for the next version.

## Other ways to use it

- **Any AI chat:** copy everything below the line in [prompt.md](prompt.md), then paste your prompt at the end.
- **Claude Code:** copy `skills/prompt-check` into `~/.claude/skills/`, then type `/prompt-check` followed by your prompt.

## Notes

- It never invents the missing facts. It asks you, and only your answers go into the clearer prompt.
- The Meta Model is used here as a practical communication checklist, not as a scientific claim.

[MIT License](LICENSE).
