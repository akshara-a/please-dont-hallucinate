# 04 — Word Embeddings & Semantics

BoW and TF-IDF treat `"car"` and `"automobile"` as completely unrelated columns (`0` overlap). **Word embeddings** solve this by placing words into a shared geometric space where **similar meanings live close together**.

> *"You shall know a word by the company it keeps."* — J.R. Firth (1957)

## 1. Dense Vectors

Instead of a huge sparse table with 50,000 zeros and one `1`, an embedding represents each word as a short list of real numbers (e.g., 300 or 1,536 dimensions) learned from context:

```text
king   = [ 0.92,  0.85,  0.10, ... ]   (high royalty, masculine)
queen  = [ 0.91, -0.82,  0.12, ... ]   (high royalty, feminine)
apple  = [-0.40,  0.02,  0.88, ... ]   (food, unrelated to royalty)
```

Real dimensions aren't hand-labeled — neural networks learn them automatically by predicting missing or neighboring words across billions of tokens.

## 2. Cosine Similarity

To measure how similar two word vectors are, NLP measures the **angle** between them rather than raw length:

```text
cos(θ) = (A · B) / (‖A‖ × ‖B‖)
```

- **`+1.0`** → Same direction (very similar meaning)
- **`0.0`** → Perpendicular (unrelated)
- **`-1.0`** → Opposite direction

## 3. Geometric Analogies (Vector Arithmetic)

Because directions encode relationships (like *gender*, *capital-of*, *young-to-old*), you can literally do math on meaning:

- `King − Man + Woman ≈ Queen`
- `Paris − France + Japan ≈ Tokyo`
- `Puppy − Dog + Cat ≈ Kitten`
- `CPU − Computer + Human ≈ Brain`

## Limitation of Static Embeddings
Classic embeddings (Word2Vec, GloVe) give `"bank"` only **one** fixed vector — mixing `"river bank"` and `"savings bank"` together. Contextual embeddings in **Transformers** (see Guide 06) fix this!
