# 03 — Bag of Words, N-grams & TF-IDF

Once text is tokenized and cleaned, how do we turn sentences into numbers that an algorithm can compare?

## 1. Bag of Words (BoW)

Imagine dumping every word of a document into a paper bag, shaking it up, and counting how often each word appears. **Order is ignored** — only frequency remains.

| Document | `ai` | `code` | `cat` | `model` |
|---|---|---|---|---|
| Doc 1: `"ai model writes code"` | 1 | 1 | 0 | 1 |
| Doc 2: `"cat loves ai cat"` | 1 | 0 | 2 | 0 |

**Strength:** Simple, fast, great baseline for spam filters and topic sorting.  
**Weakness:** `"dog bites man"` and `"man bites dog"` get the **exact same vector**! Also `"not good"` loses the link between `"not"` and `"good"`.

## 2. N-grams: Bringing Back Local Order

An **N-gram** is a sliding window of `N` consecutive tokens:
- **Unigrams (N = 1):** `"not"`, `"good"`
- **Bigrams (N = 2):** `"not good"`
- **Trigrams (N = 3):** `"is not good"`

Adding bigrams helps classic models spot phrases like `"machine learning"`, `"New York"`, and `"not bad"`.

## 3. TF-IDF: Finding Words That Actually Matter

Raw counts reward boring words that show up in *every* document (like `"the"` or `"data"` in an AI textbook). **TF-IDF** boosts words that are frequent in *this* document but rare across *all* documents.

```text
TF(t, d)  = (count of term t in doc d) / (total terms in doc d)
IDF(t)    = log( N / df(t) )     where N = total docs, df(t) = docs containing t
TF-IDF    = TF(t, d) × IDF(t)
```

| Word | Appears in Doc 1? | Appears in ALL docs? | TF-IDF Score |
|---|---|---|---|
| `"the"` | Often | Yes (every doc) | **Very low** (`log(N/N) = 0`) |
| `"model"` | Sometimes | Almost all | Medium / low |
| `"attention"` | Several times | Only Doc 1 | **Very high** (signature keyword!) |

> **Intuition:** TF asks *"How loud is this word here?"* — IDF asks *"How rare is this word everywhere else?"*
