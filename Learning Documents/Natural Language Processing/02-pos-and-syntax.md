# 02 — Part-of-Speech (POS) Tagging & Syntax

**Part-of-Speech (POS) tagging** labels every token in a sentence with its grammatical role based on both its definition and its **surrounding context**.

## Core POS Tags

| Tag | Full Name | Role | Examples |
|---|---|---|---|
| `NOUN` | Noun | Person, place, thing, or idea | `model`, `city`, `book`, `arrow` |
| `VERB` | Verb | Action or state of being | `train`, `book`, `flies`, `is` |
| `ADJ` | Adjective | Describes a noun | `fast`, `blue`, `noisy`, `neural` |
| `ADV` | Adverb | Modifies a verb, adjective, or adverb | `quickly`, `very`, `never` |
| `PRON` | Pronoun | Replaces a noun | `I`, `she`, `they`, `it` |
| `DET` | Determiner | Introduces a noun | `the`, `a`, `an`, `this` |
| `PREP` | Preposition | Shows relationship in time/space | `in`, `on`, `with`, `like` |

## Why POS Tagging Is Hard: Lexical Ambiguity

English loves reusing the exact same spelling for completely different jobs! A dictionary lookup alone cannot solve it:

1. *"I **book** (`VERB`) a **book** (`NOUN`)."*
2. *"Time **flies** (`VERB`) like an **arrow** (`NOUN`)."* vs. *"Fruit **flies** (`NOUN`) like a **banana** (`NOUN`)."*
3. *"They **saw** (`VERB`) the **saw** (`NOUN`)."*
4. *"A **fast** (`ADJ`) runner runs **fast** (`ADV`)."*

Context clues solve ambiguity:
- Words after `a`, `an`, `the`, or adjectives are usually `NOUN`s.
- Words after a subject pronoun (`I`, `she`, `they`) are often `VERB`s.

## Where POS Tagging Shows Up
- **Lemmatization:** `"saw"` as a `VERB` → `"see"`, while `"saw"` as a `NOUN` → `"saw"`.
- **Information Extraction:** Finding `(Subject, Action, Object)` triples from documents.
- **Text-to-Speech (TTS):** `"read"` (present `VERB`) vs. `"read"` (past `VERB`), `"record"` (`NOUN` stress on first syllable) vs. `"record"` (`VERB` stress on second syllable).
