# 07 — Teacher & Classroom Guide

Use **LexiQuest** as a live, zero-install teaching deck and hands-on lab for students learning NLP from scratch.

## Suggested 50-Minute Session Plan

| Time | Activity | What to Do in LexiQuest |
|---|---|---|
| 0–5 min | Hook | Open the **Front Page** live pipeline demo. Ask a student to shout out a funny or sarcastic sentence and watch tokens + sentiment appear. |
| 5–12 min | World 1: Token Slicer | Toggle **Teacher Mode** ON if you want instant jumps. Play 1–2 rounds together; discuss why `"don't"` splits and why `"not"` shouldn't be treated like `"the"`. |
| 12–18 min | World 2: Grammar Guard | Project *"Time flies like an arrow"* and *"I book a book"*. Let the class vote on each tag before clicking! |
| 18–26 min | World 3: Vector Forge | Compare `"the"`, `"model"`, and `"attention"`. Ask: *"Why does a word that appears everywhere have TF-IDF near zero?"* |
| 26–34 min | World 4: Meaning Galaxy | Solve `King − Man + Woman` on the SVG vector plane. Point out the parallel displacement arrows! |
| 34–40 min | World 5: Entity & Vibe | Run the sarcasm review and ask why a naive dictionary fails. |
| 40–47 min | World 6: Attention Arena | Compare `"tired"` vs. `"wide"` — then drag the **Temperature** slider from `0.0` to `1.5` and link back to **hallucinations**. |
| 47–50 min | Challenge | Assign students to explore Worlds 1–6 or test their own tricky sentence in the **NLP Lab**. |

## Using Teacher Mode
Click **Teacher Mode** in the top navigation bar to:
- Unlock all 6 worlds immediately (jump between topics mid-lecture)
- Keep detailed explanations visible for class discussion
- Reset saved demo progress between batches

## Deploying to GitHub Pages
1. Commit and push `index.html`, `.nojekyll`, `css/`, `js/`, and `Learning Documents/Natural Language Processing/` to your GitHub repository.
2. Open **Settings → Pages** in GitHub.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. Share your live link (`https://<user>.github.io/<repo>/`) with students — zero backend or build tools needed!
