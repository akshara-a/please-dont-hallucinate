# 05 — Sentiment Analysis & Named Entity Recognition (NER)

Once we understand words and structure, we can extract **high-level meaning**: *What emotion is expressed?* and *Who/what/where/when is mentioned?*

## 1. Sentiment Analysis

Sentiment analysis classifies text polarity (e.g., **Positive**, **Neutral**, **Negative**) or specific emotions.

### Lexicon (Rule-Based) Approach
Each word gets a score from a dictionary:
- `"awesome"` = `+2`, `"good"` = `+1`, `"terrible"` = `-2`, `"slow"` = `-1`.

### Where Simple Counting Fails
1. **Negation:** `"This laptop is not bad"` — naive sum sees `"bad" (-1)` and wrongly marks it negative! A smarter rule flips polarity inside a negation window (`"not bad"` → `+0.8`).
2. **Sarcasm & Irony:** `"Oh fantastic, another 4-hour flight delay!"` — contains `"fantastic"` (`+2`) yet clearly expresses frustration!
3. **Domain Shift:** `"unpredictable"` is *positive* for a thriller movie, *negative* for a database.

## 2. Named Entity Recognition (NER)

NER finds and classifies real-world spans inside unstructured text:

| Tag | Meaning | Examples |
|---|---|---|
| `PERSON` | People (real or fictional) | `Ada Lovelace`, `Alan Turing` |
| `ORG` | Companies, institutions, teams | `OpenAI`, `ISRO`, `Google` |
| `LOC` | Countries, cities, landmarks | `Bengaluru`, `Tokyo`, `Mars` |
| `DATE` | Dates, months, durations | `Monday`, `2026`, `June 5` |
| `PRODUCT` | Tools, apps, models | `PyTorch`, `Gemini`, `iPhone` |

Example tagged sentence:
```text
[Ada Lovelace](PERSON) inspired teams at [MIT](ORG) in [Boston](LOC) before [2025](DATE).
```

NER powers **search filters, resume parsing, news indexing, and privacy redaction** (automatically masking names/dates/IDs).
