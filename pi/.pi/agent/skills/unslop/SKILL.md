---
name: unslop
description: Remove AI writing tells from docs, commit messages, PR text, and agent-facing prose. Use for /unslop, or when text reads like a language model wrote it.
disable-model-invocation: true
---

# Unslop

Edit the text, keep the meaning, match the intended tone. Scan for the patterns, then rewrite.

## Cut

- Trailing "-ing" clauses that add no fact ("highlighting...", "ensuring...").
- Vague attributions ("experts believe", "studies show"). Name the source or delete the claim.
- AI vocabulary: additionally, crucial, delve, enhance, foster, landscape, pivotal, showcase, testament, underscore, vibrant.
- "not just X, but Y", forced triads, and generic conclusions. State the point once.
- Filler: "in order to", "it is important to note that", "at the end of the day".
- Chatbot phrasing: "I hope this helps", "let me know if", "great question", praise and agreement openers.
- Metaphor, aphorism, personified code, and figurative verbs where a literal phrase exists.

## Say it plainly

- "is" or "has", not "serves as", "stands as", "boasts", "features".
- One name per thing, repeated. No synonym rotation.
- "use", not "utilize" or "leverage".
- Active voice with a named actor, unless the actor is unknown or irrelevant.
- The mechanism or the number, not how it feels. Cut any sentence that could appear unchanged in another project's docs.
- Concrete nouns over abstractions: substrate, wedge, vector, nexus, primitive, harness, surface, scaffolding, paradigm, ratchet, north star, flywheel.
- Whole sentences with articles and verbs. Spell out arrows, abbreviations, and symbols.
- A stronger verb instead of an adverb.

## Shape

- One idea per sentence. Split what a reader has to reread.
- Period or comma instead of an em dash, en dash, hyphen used as a dash, or parenthetical aside.
- A colon only before a list or an example, never as a mid-sentence connector.
- "from X to Y" only when X and Y sit on a real scale.
- At most one hedge ("may").
- Sentence-case headings.
- No decorative emojis. Straight quotes.
- Bold only for real terms. No bold label restating its own line; a bold lead-in ending in a period and adding new detail is fine.

## Output

Return the rewritten text. Note only what changed in meaning. No diff narration, no list of rules applied.
