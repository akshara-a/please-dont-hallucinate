# 06 — Self-Attention, Transformers & Hallucinations

Modern LLMs (and why we should tell them *please don't hallucinate!*) are built on the **Transformer** architecture introduced in *"Attention Is All You Need"* (2017).

## 1. Why Context Changes Everything

Compare these two sentences:
- *"The **animal** didn't cross the street because **it** was too tired."* → `it` refers to **animal**.
- *"The animal didn't cross the **street** because **it** was too wide."* → `it` refers to **street**.

Changing just the last word (`tired` vs. `wide`) flips what `"it"` means! **Self-Attention** lets every token look across the entire sentence and assign dynamic relevance weights to every other token.

## 2. Query, Key, and Value (Q / K / V) Intuition

Think of searching a library:
- **Query (`Q`):** What the current word is looking for (*"I'm `it`, looking for a noun that can be tired!"*).
- **Key (`K`):** What each word advertises (*"I'm `animal` — a living noun!"*, *"I'm `street` — a physical road!"*).
- **Value (`V`):** The actual meaning payload shared when there is a match.

The dot product `Q · K` measures relevance; **Softmax** converts those scores into positive weights that sum to `1.0` (100% of attention).

```text
Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d ) · V
```

## 3. Next-Token Prediction & Temperature

An autoregressive LLM does not "look up facts in a truth vault." At every step it outputs a **probability distribution** over the next possible token:
- **Low Temperature (`0.0 – 0.3`):** Picks the highest-probability safe token. More deterministic and factual, less creative.
- **High Temperature (`1.0 – 1.5`):** Flattens probabilities so rarer tokens get sampled. More creative and surprising — and higher risk of going off the rails!

## 4. Why Models Hallucinate

Because an LLM optimizes for **plausible next tokens**, not verified truth:
- A confident-sounding pattern can outscore `"I don't know"`.
- Ambiguous context leads attention heads to pull in the wrong facts.
- Rare entities or dates lack strong grounding in training weights.

**Antidote:** Pair NLP understanding with **retrieval (RAG), grounding, clear prompts, evaluation, and human verification** — never trust fluent prose without checking!
