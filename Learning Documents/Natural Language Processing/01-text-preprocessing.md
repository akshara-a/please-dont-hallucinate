# 01 — Text Preprocessing

Computers do not read words, grammar, or sarcasm the way humans do — they process **numbers**. Text preprocessing turns messy raw human text into clean, structured units called **tokens**.

## 1. Tokenization

**Tokenization** splits a sequence of characters into smaller pieces (tokens).

| Strategy | Example: `"Don't stop learning!"` | Trade-off |
|---|---|---|
| Whitespace split | `["Don't", "stop", "learning!"]` | Fast, but glues punctuation to words |
| Word + punctuation | `["Do", "n't", "stop", "learning", "!"]` | Cleaner vocabulary; handles punctuation |
| Subword (BPE / WordPiece) | `["Don", "'", "t", "stop", "learn", "ing", "!"]` | Handles rare words, typos, and emojis well — used by modern LLMs |

> **Rule of thumb:** Punctuation like `?` or `!` often carries meaning (question vs. excitement), so most NLP pipelines keep it as its own token instead of deleting it blindly.

### What Is BPE (Byte Pair Encoding)?

**BPE** is the subword tokenization algorithm used by modern LLMs (GPT, Llama, etc.). It does **not** use a grammar dictionary — it learns pieces straight from data:

1. Start with individual characters (e.g., `l`, `o`, `w`, `e`, `r`).
2. Count every adjacent pair across the training corpus and **merge the most frequent pair** into a new token.
3. Repeat until you reach your target vocabulary size (e.g., 32,000 or 100,000 tokens).

**Why `"believ"` and NOT `"believe"` inside `"unbelievable"`?**
- Subword tokenizers must reconstruct the original text **character-for-character** (lossless!).
- English drops the silent **`e`** before `-able` and `-ing`: `un` + **`believ`** + `able` = **`unbelievable`** ✅ (and **`believ`** + `ing` = **`believing`** ✅).
- Using `believe` would produce `unbeliev`**`e`**`able` ❌ — a misspelling!
- The **`##`** marker (e.g., `##able`) comes from **WordPiece** (BERT's sibling of BPE) and means *"attached to the previous chunk with no space."* GPT-style BPE instead marks word starts with a space symbol (`Ġ`).

## 2. Normalization

Normalization reduces accidental duplicates so `"AI"`, `"ai"`, and `"AI."` do not become three separate vocabulary entries:
- Lowercasing (careful: `"Apple"` the company vs. `"apple"` the fruit!)
- Trimming extra whitespace or normalizing Unicode quotes
- Handling contractions, URLs, emails, and hashtags deliberately

## 3. Stopword Removal

**Stopwords** are ultra-frequent glue words such as `the`, `is`, `in`, `and`, `of`, `a`.

- **Helpful for:** Search engines, topic modeling, keyword extraction, Bag of Words.
- **Dangerous for:** Sentiment analysis (`"not"` changes meaning!), question answering, and LLMs.

Example:
```text
Raw:      "The quick brown fox is jumping over the lazy dog"
Filtered: ["quick", "brown", "fox", "jumping", "lazy", "dog"]
```
That removes **40%** of tokens while preserving the core scene.

## 4. Stemming vs. Lemmatization

Both map inflected words back to a base form — but they work very differently:

| Word | Stemming (Rule-based chopping) | Lemmatization (Dictionary + Grammar) |
|---|---|---|
| `studies` | `studi` | `study` |
| `running` | `run` | `run` |
| `better` | `better` | `good` |
| `mice` | `mice` | `mouse` |
| `universities` | `univers` | `university` |

- **Stemming** is blazing fast, crude, and can create non-words (`studi`, `univers`).
- **Lemmatization** uses vocabulary + part-of-speech knowledge to return valid dictionary lemmas (`good`, `study`).

## Quick Check
1. Why might removing `"not"` from `"This phone is not great"` break a sentiment classifier?
2. Why do modern LLMs prefer **subword** tokenization over whole-word dictionaries?
