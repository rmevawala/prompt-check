# Prompt Clarity Check

Check an AI prompt before you send it. It marks the words an AI would have to guess, scores what is missing, and gives you a sharper version to fill in.

**Try it:** https://rmevawala.github.io/prompt-check/

Runs entirely in your browser. Nothing you type is sent anywhere.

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

## How accurate it is

Measured against 44 labeled everyday prompts. 32 were used to tune the rules; 12 were held back and never used while tuning.

| | v1 | v2 |
|---|---|---|
| Gaps caught, tuning set (32 prompts) | 54% | 100% |
| Gaps caught, held-back set (12 prompts, 10 gaps) | 30% | 40% |
| False alarms, all 44 | 4 | 0 |
| Essentials checks correct, all 44 | 82% | 95% |

In testing it raised no false alarms. But word lists do not keep up with how people actually talk, so it misses a lot on prompts it has never seen. The test set is small and was labeled by the builder. Details and limits: [eval/RESULTS.md](eval/RESULTS.md).

Run the test yourself (needs Node.js):

```
node eval/run_eval.js holdout --show-misses
```

Found a phrase it misses? Open an issue with the prompt. Every miss becomes a test case for the next version.

## Other ways to use it

- **Any AI chat:** copy everything in [prompt.md](prompt.md), then paste your prompt at the end.
- **Claude Code:** copy `skills/prompt-check` into `~/.claude/skills/`, then type `/prompt-check` followed by your prompt.

## Notes

- It never invents the missing facts. It leaves [placeholders] for you to fill in.
- The Meta Model is used here as a practical communication checklist, not as a scientific claim.

[MIT License](LICENSE).
