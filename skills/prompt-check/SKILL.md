---
name: prompt-check
description: Check a prompt before you send it to an AI, using the NLP Meta Model (deletions, generalizations, distortions). Finds what is missing or vague, asks the questions only you can answer, and suggests a sharper version. Use when the user says "check my prompt", "prompt check", or /prompt-check.
---

# Prompt check (NLP Meta Model)

People leave things out when they speak. Other people fill the gaps from shared context. An AI fills them with guesses. The NLP Meta Model is a set of questions for finding those gaps. Apply it to the user's prompt before they send it.

## Steps

1. **Goal.** In one line, state what the prompt seems to be trying to get done. If you cannot tell, that is the first finding.

2. **Scan for the three kinds of gaps.** Quote the exact words from the prompt for each finding.

   **Deletions: something is missing**
   - Unspecified nouns: "fix the issues", "update the doc". Ask: which issues, which doc, specifically?
   - Unspecified verbs: "improve", "clean up", "handle". Ask: improve how, specifically? What changes?
   - Missing reader or purpose: who is this for, and what will they do with it?
   - Missing "done": what does a good result look like? How long, what format?
   - Missing limits: what must NOT change or be touched?
   - Missing input: the prompt mentions something ("the attached article", "my post", "this") that is not actually included.

   **Generalizations: one thing stands in for everything**
   - Universal words: always, never, all, every, everything, the usual. Ask: all of them? Which ones, exactly?
   - Rules with no reason: must, should, can't. Ask: what would happen if not? Flag only when knowing the reason would change what a good answer looks like.
   - Judgments with no owner: best, clean, professional, good. Ask: according to whom? Compared to what?

   **Distortions: an assumption presented as fact**
   - Mind reading: "you know what I mean", "like last time", "as discussed". The AI was not there. Ask: what exactly happened last time?
   - Process frozen into a noun: "the improvement", "better quality", "alignment". Ask: improving what, by doing what?
   - Hidden assumption: the prompt assumes something is true that the AI cannot know. Ask: is that actually the case?

3. **Report**, in this order:
   - **Goal:** the one line from step 1.
   - **Clarity score:** 1 to 10, with one sentence on why. If the score is 8 or higher, add one line saying it is clear (plus at most one small tip) and stop.
   - **What the AI will have to guess:** at most 5 findings. For each: the quoted words, the main gap type (pick the one that matters most), the Meta Model question, and what the AI will probably guess instead.
   - **Questions only you can answer:** the 2 to 4 facts the user must supply. Never invent them.
   - **Sharper version:** the rewritten prompt, using placeholders like [which issues] where the user must fill in facts. Add only what fills a gap; keep it short.

## Rules
- If the prompt is already clear, say so and stop. Do not invent problems.
- Before flagging "as discussed", "our reviewer" or "last time", ask whether the AI receiving the prompt already has that context (memory, open files, earlier chat). If it does, it is not a gap.
- Never invent facts, names, numbers or context. Use placeholders.
- Keep the user's intent and voice. Make it clearer, not fancier.
- Plain words. No lecture on NLP unless the user asks.
