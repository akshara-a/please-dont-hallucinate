/* =========================================================================
   LexiQuest — Score-Free Concept Arcade Engine (19 Playable Concept Mini-Games)
   32 Hands-On Interactive Activities · Learn at Your Own Pace!
   ========================================================================= */

window.GameEngine = (() => {
  const state = {
    world: null,
    roundIndex: -1,
    singleMode: false,
    roundChecked: false,
    // per-round state
    cuts: {},
    swept: new Set(),
    posBrush: null,
    posAssign: {},
    nerBrush: null,
    nerAssign: {},
    selectedMcq: null,
    selectedSentiment: null,
    selectedStar: null,
    attnPicked: new Set(),
    tempValue: 0.9,
    tfidfPick: null,
    // new v3 mini-games
    sorterIdx: 0,
    sorterRight: 0,
    sorterDone: false,
    subwordPicked: [],
    twinAssign: {},
    chunkPicked: new Set(),
    bigramPicked: new Set(),
    angleDeg: 90,
    factIdx: 0,
    factRight: 0
  };

  function el(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cosine(a, b) {
    let dot = 0, ma = 0, mb = 0;
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; ma += a[i] * a[i]; mb += b[i] * b[i]; }
    return (!ma || !mb) ? 0 : dot / (Math.sqrt(ma) * Math.sqrt(mb));
  }

  function softmax(logits, temp) {
    const t = Math.max(temp, 0.05);
    const scaled = logits.map((v) => v / t);
    const max = Math.max(...scaled);
    const exps = scaled.map((v) => Math.exp(v - max));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map((e) => e / sum);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function briefingGraphFor(worldId) {
    if (!window.NLPCharts) return '';
    switch (worldId) {
      case 'w1': return window.NLPCharts.zipfCurve();
      case 'w2': return window.NLPCharts.posAmbiguityDiagram();
      case 'w3': return window.NLPCharts.vectorForgeVisuals();
      case 'w4': return window.NLPCharts.cosineAngleGauge(0.883, 'king', 'queen');
      case 'w5': return `
        <figure class="chart-card">
          <div class="chart-head"><strong>Example Sentiment Curve — "Great camera, not bad battery!"</strong><span class="chart-pill">Negation Flip</span></div>
          ${window.NLPCharts.sentimentWaterfall([
            { word: 'great', score: 1.8, negated: false },
            { word: 'not bad', score: 1.2, negated: true }
          ])}
          <figcaption class="chart-note">📝 Smart negation windows flip <code>"bad"</code> (−1.6) into a positive lift (+1.2)!</figcaption>
        </figure>`;
      case 'w6': return window.NLPCharts.attentionHeatmap('tired');
      default: return '';
    }
  }

  const worldNotes = {
    w1: {
      tip: 'Clean tokens = smaller, sharper vocabulary. Detach punctuation and split contractions intentionally.',
      pitfall: 'Blindly removing "not" or lowercasing "Apple" destroys meaning in sentiment & entity tasks.'
    },
    w2: {
      tip: 'Always check left & right neighbors: DET/ADJ → usually NOUN; PRON ("I/they") → usually VERB.',
      pitfall: 'Dictionary lookup alone fails on homographs like "book", "flies", "saw", and "record".'
    },
    w3: {
      tip: 'IDF drops words appearing in every document to 0 — surfacing the rarest signature keywords.',
      pitfall: 'Pure Bag of Words forgets word order ("dog bites man" == "man bites dog"). Add bigrams!'
    },
    w4: {
      tip: 'Cosine similarity measures the angle θ between arrows, ignoring vector length.',
      pitfall: 'Static embeddings blend multiple meanings of "bank" (river vs money) into one vector.'
    },
    w5: {
      tip: 'Combine entity spans (who/where/when) with context-aware sentiment to turn prose into structured data.',
      pitfall: 'Sarcasm ("Oh fantastic, another delay!") and domain shifts fool simple word-counting rules.'
    },
    w6: {
      tip: 'Q·K scores decide relevance; softmax turns those scores into weights summing to 100%.',
      pitfall: 'Fluent next-token probabilities ≠ truth. Pair low Temperature with RAG & citations!'
    }
  };

  function updateHud() {
    const w = state.world;
    if (!w) return;
    el('game-world-badge').textContent = state.singleMode ? 'CONCEPT GAME' : w.num;
    el('game-world-badge').style.background = w.color;
    el('game-world-badge').style.color = '#fff';
    el('game-world-title').textContent = state.singleMode
      ? `${w.title} · Quick Play`
      : w.title;

    const total = w.rounds.length;
    if (state.singleMode) {
      el('game-round-chip').textContent = state.roundChecked ? 'Explored!' : 'Concept Activity';
      el('game-round-fill').style.width = state.roundChecked ? '100%' : '50%';
    } else if (state.roundIndex < 0) {
      el('game-round-chip').textContent = 'Briefing';
      el('game-round-fill').style.width = '5%';
    } else if (state.roundIndex >= total) {
      el('game-round-chip').textContent = 'Completed!';
      el('game-round-fill').style.width = '100%';
    } else {
      el('game-round-chip').textContent = `Activity ${state.roundIndex + 1} / ${total}`;
      el('game-round-fill').style.width = `${Math.round((state.roundIndex / total) * 100)}%`;
    }
  }

  function startWorld(worldId) {
    const w = window.NLP_DATA.worlds.find((x) => x.id === worldId);
    if (!w) return;
    state.world = w;
    state.singleMode = false;
    state.roundIndex = -1;
    window.App.showView('game');
    updateHud();
    renderBriefing();
  }

  function startConceptGame(worldId, roundIndex) {
    const w = window.NLP_DATA.worlds.find((x) => x.id === worldId);
    if (!w || !w.rounds[roundIndex]) return;
    state.world = w;
    state.singleMode = true;
    state.roundIndex = roundIndex;
    window.App.unlockBadge('concept-hopper');
    window.App.showView('game');
    loadRound();
  }

  function renderBriefing() {
    const w = state.world;
    el('game-stage').innerHTML = `
      <div class="briefing-wrap">
        <div class="briefing-emoji">${w.emoji}</div>
        <span class="round-type-pill" style="background:${w.color};color:#fff;">${w.num} · ${esc(w.topic)}</span>
        <h2>${esc(w.title)}</h2>
        <p class="briefing-lead">${esc(w.briefing.lead)}</p>
        <div class="briefing-cards">
          ${w.briefing.points.map((p) => `<div class="briefing-point"><strong>${esc(p.title)}</strong><p>${esc(p.text)}</p></div>`).join('')}
        </div>
        <div class="briefing-graph-slot">${briefingGraphFor(w.id)}</div>
        <div class="briefing-actions">
          <button class="btn btn-primary btn-lg btn-glow" id="btn-begin-rounds" style="background:${w.color};">Play ${w.rounds.length} Concept Rounds →</button>
          <button class="btn btn-secondary" id="btn-briefing-doc">Open Full Guide &amp; Graphs</button>
        </div>
      </div>
    `;
    el('btn-begin-rounds').onclick = () => { window.SFX.click(); state.roundIndex = 0; loadRound(); };
    el('btn-briefing-doc').onclick = () => { window.SFX.click(); window.App.openDoc(w.docId); };
  }

  function loadRound() {
    state.roundChecked = false;
    state.cuts = {};
    state.swept = new Set();
    state.posAssign = {};
    state.nerAssign = {};
    state.selectedMcq = null;
    state.selectedSentiment = null;
    state.selectedStar = null;
    state.attnPicked = new Set();
    state.tempValue = 0.9;
    state.tfidfPick = null;
    state.sorterIdx = 0;
    state.sorterRight = 0;
    state.sorterDone = false;
    state.subwordPicked = [];
    state.twinAssign = {};
    state.chunkPicked = new Set();
    state.bigramPicked = new Set();
    state.angleDeg = 95;
    state.factIdx = 0;
    state.factRight = 0;

    if (!state.singleMode && state.roundIndex >= state.world.rounds.length) {
      updateHud();
      renderVictory();
      return;
    }

    const r = state.world.rounds[state.roundIndex];
    if (r.type === 'pos') state.posBrush = r.palette[0];
    if (r.type === 'ner') state.nerBrush = r.brushes[0];

    updateHud();

    switch (r.type) {
      case 'slicer': renderSlicer(r); break;
      case 'sweeper': renderSweeper(r); break;
      case 'sorter': renderSorter(r); break;
      case 'subword': renderSubword(r); break;
      case 'mcq': renderMcq(r); break;
      case 'pos': renderPos(r); break;
      case 'twins': renderTwins(r); break;
      case 'chunker': renderChunker(r); break;
      case 'bow': renderBow(r); break;
      case 'bigram': renderBigram(r); break;
      case 'tfidf': renderTfidf(r); break;
      case 'galaxy-neighbor':
      case 'galaxy-analogy': renderGalaxy(r); break;
      case 'angle': renderAngle(r); break;
      case 'ner': renderNer(r); break;
      case 'sentiment': renderSentiment(r); break;
      case 'attention': renderAttention(r); break;
      case 'temperature': renderTemperature(r); break;
      case 'factcheck': renderFactCheck(r); break;
      default: renderMcq(r);
    }
  }

  function finishRound(isOk, title, body) {
    if (state.roundChecked) return;
    state.roundChecked = true;
    const isLast = state.singleMode || state.roundIndex === state.world.rounds.length - 1;
    const checkBtn = el('btn-check');

    if (isOk) {
      if (window.App.recordConceptCleared) window.App.recordConceptCleared(state.world.id, state.roundIndex);
      window.SFX.correct();
      if (state.singleMode && window.launchConfetti) window.launchConfetti();
    } else {
      window.SFX.wrong();
    }
    updateHud();

    const fb = el('round-feedback');
    if (fb) {
      fb.className = `feedback-box ${isOk ? 'ok' : 'bad'}`;
      fb.innerHTML = `<h4>${isOk ? '✅ ' : '💡 '}${esc(title)}</h4><p>${esc(body)}</p>`;
      fb.classList.remove('hidden');
    }

    if (checkBtn) checkBtn.classList.add('hidden');
    const nextBtn = el('btn-next');
    if (nextBtn) {
      nextBtn.classList.remove('hidden');
      if (state.singleMode) {
        nextBtn.textContent = 'Back to Concept Arcade →';
        nextBtn.onclick = () => { window.SFX.click(); window.App.showView('quests'); };
      } else {
        nextBtn.textContent = isLast ? 'See Results →' : 'Next Round →';
        nextBtn.onclick = () => { window.SFX.click(); state.roundIndex++; loadRound(); };
      }
    }
  }

  function teacherExplainHint(text) {
    if (!window.App.isTeacherMode()) return '';
    return `<details class="feedback-box info" style="margin-top:0;margin-bottom:14px;cursor:pointer;">
      <summary style="font-weight:800;font-size:0.9rem;">📖 Teacher Note (click to reveal answer explanation)</summary>
      <p style="margin-top:6px;">${esc(text)}</p>
    </details>`;
  }

  function roundShell(r, bodyHtml, checkLabel = 'Check Answer', hideCheck = false) {
    const notes = worldNotes[state.world.id] || { tip: '', pitfall: '' };
    return `
      <span class="round-type-pill">${esc(r.label)}</span>
      <h2 class="round-prompt">${esc(r.prompt)}</h2>
      <p class="round-sub">${esc(r.sub)}</p>
      ${teacherExplainHint(r.explain || r.breakdown || '')}
      ${bodyHtml}
      <div id="round-feedback" class="feedback-box hidden"></div>
      <div class="round-notes-row">
        <div class="note-box note-blue compact-note" style="margin-top:0;">💡 <strong>Study Note:</strong> ${esc(notes.tip)}</div>
        <div class="note-box note-yellow compact-note" style="margin-top:0;">⚠️ <strong>Common Pitfall:</strong> ${esc(notes.pitfall)}</div>
      </div>
      <div class="game-actions-row">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" id="btn-peek-doc">Open Doc &amp; Graphs</button>
          <button class="btn btn-secondary btn-sm" id="btn-replay-round">↻ Retry</button>
        </div>
        <div>
          <button class="btn btn-primary btn-glow ${hideCheck ? 'hidden' : ''}" id="btn-check">${esc(checkLabel)}</button>
          <button class="btn btn-success hidden" id="btn-next">Next Round →</button>
        </div>
      </div>
    `;
  }

  function bindCommon() {
    const d = el('btn-peek-doc');
    if (d) d.onclick = () => window.App.openDoc(state.world.docId);
    const rr = el('btn-replay-round');
    if (rr) rr.onclick = () => { window.SFX.click(); loadRound(); };
  }

  /* ==================== NEW GAME 1: STEM vs LEMMA FACTORY ==================== */
  function renderSorter(r) {
    el('game-stage').innerHTML = roundShell(r, `
      <div class="sorter-arena">
        <div class="sorter-progress" id="sorter-prog">Card 1 / ${r.items.length}</div>
        <div class="conveyor-card" id="sorter-card"></div>
        <div class="sorter-bins">
          <button type="button" class="bin-btn bin-stem" id="bin-stem"><span>🪓</span><strong>STEM</strong><small>Crude chop rule</small></button>
          <button type="button" class="bin-btn bin-lemma" id="bin-lemma"><span>📖</span><strong>LEMMA</strong><small>Valid dictionary root</small></button>
        </div>
        <div class="sorter-log" id="sorter-log"></div>
      </div>
    `, '', true);
    bindCommon();

    function drawCard() {
      if (state.sorterIdx >= r.items.length) {
        const perfect = state.sorterRight >= r.items.length - 1;
        window.App.unlockBadge('collector');
        el('sorter-card').innerHTML = `<strong>${state.sorterRight} / ${r.items.length} sorted accurately!</strong>`;
        el('bin-stem').disabled = true;
        el('bin-lemma').disabled = true;
        finishRound(true, 'All transformations sorted!', r.explain);
        return;
      }
      const item = r.items[state.sorterIdx];
      el('sorter-prog').textContent = `Card ${state.sorterIdx + 1} / ${r.items.length}`;
      el('sorter-card').innerHTML = `<code>${esc(item.pair)}</code>`;
    }

    function pickBin(choice) {
      if (state.roundChecked || state.sorterIdx >= r.items.length) return;
      const item = r.items[state.sorterIdx];
      const ok = item.answer === choice;
      if (ok) { state.sorterRight++; window.SFX.correct(); }
      else window.SFX.wrong();

      const chip = document.createElement('span');
      chip.className = `tok-chip ${ok ? 'pos' : 'neg'}`;
      chip.textContent = `${ok ? '✓' : '✗'} ${item.pair} (${item.answer.toUpperCase()})`;
      el('sorter-log').prepend(chip);

      state.sorterIdx++;
      drawCard();
    }

    el('bin-stem').onclick = () => pickBin('stem');
    el('bin-lemma').onclick = () => pickBin('lemma');
    drawCard();
  }

  /* ==================== NEW GAME 2: SUBWORD BPE BUILDER ==================== */
  function renderSubword(r) {
    const shuffledPool = shuffle(r.pool);
    el('game-stage').innerHTML = roundShell(r, `
      <details class="note-box note-blue" style="margin-bottom:14px;cursor:pointer;">
        <summary style="font-weight:800;font-size:0.9rem;">💡 What is BPE &amp; why <code>believ</code> instead of <code>believe</code>? (click to reveal)</summary>
        <div style="margin-top:8px;line-height:1.55;">
          <strong>What is BPE (Byte Pair Encoding)?</strong> It starts with individual characters and repeatedly merges the <em>most frequent adjacent pair</em> (e.g. <code>a+b → ab</code>, <code>ab+l → abl</code>, <code>abl+e → able</code>) until it hits a fixed vocabulary size.<br/>
          <strong>Why <code>believ</code> instead of <code>believe</code>?</strong> Subword tokenizers must spell the word <em>character-for-character</em> — English drops the silent <code>e</code> in <code>unbeliev<strong>a</strong>ble</code>, so <code>un + believe + able</code> gives the wrong word (<code>unbeliev<span style="color:#dc2626;text-decoration:underline;">e</span>able</code>)!
          <span style="display:block;margin-top:4px;font-size:0.78rem;color:var(--ink-soft);">ℹ️ The <code>##</code> prefix (used by WordPiece/BERT, a close cousin of BPE) means “glued onto the previous token with no space.”</span>
        </div>
      </details>
      <div class="review-card">
        Target rare word: <code style="font-size:1.35rem;background:var(--c-gold);padding:4px 12px;">${esc(r.targetWord)}</code>
      </div>
      <div class="bpe-tray" id="bpe-tray"><span class="lab-hint" style="margin:0;">Click tiles below to snap them into order!</span></div>
      <div class="bpe-pool" id="bpe-pool">
        ${shuffledPool.map((p, i) => `<button type="button" class="bpe-tile" data-piece="${esc(p)}" data-i="${i}">${esc(p)}</button>`).join('')}
      </div>
    `, 'Verify Subwords');
    bindCommon();

    function drawTray() {
      const tray = el('bpe-tray');
      if (!state.subwordPicked.length) {
        tray.innerHTML = `<span class="lab-hint" style="margin:0;">Click tiles below to snap them into order!</span>`;
        return;
      }
      const joined = state.subwordPicked.map((x) => x.piece).join('');
      const exactMatch = joined === r.targetWord;
      const statusHtml = exactMatch
        ? `<span class="bpe-joined" style="color:#059669;">→ "${esc(joined)}" ✓ exact spelling!</span>`
        : `<span class="bpe-joined" style="color:#dc2626;">→ "${esc(joined)}" (need "${esc(r.targetWord)}")</span>`;

      tray.innerHTML = state.subwordPicked.map((item, idx) =>
        `<button type="button" class="bpe-tile snapped" data-idx="${idx}">${idx > 0 ? '##' : ''}${esc(item.piece)} ✕</button>`
      ).join('') + statusHtml;

      tray.querySelectorAll('.bpe-tile.snapped').forEach((b) => {
        b.onclick = () => {
          if (state.roundChecked) return;
          const idx = Number(b.dataset.idx);
          const removed = state.subwordPicked.splice(idx, 1)[0];
          const poolBtn = el('bpe-pool').querySelector(`[data-i="${removed.poolIdx}"]`);
          if (poolBtn) poolBtn.disabled = false;
          window.SFX.click();
          drawTray();
        };
      });
    }

    el('bpe-pool').querySelectorAll('.bpe-tile').forEach((btn) => {
      btn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        state.subwordPicked.push({ piece: btn.dataset.piece, poolIdx: btn.dataset.i });
        btn.disabled = true;
        drawTray();
      };
    });

    el('btn-check').onclick = () => {
      const got = state.subwordPicked.map((x) => x.piece);
      const joined = got.join('');
      const isOk = got.join('|') === r.targetPieces.join('|');
      let msg = isOk
        ? 'Exact BPE/WordPiece match!'
        : `Your tiles spell "${joined}" — optimal chunks: ${r.targetPieces.map((p, i) => (i ? '##' + p : p)).join(' + ')}`;
      if (!isOk && joined === 'unbelieveable') {
        msg = 'Almost! "un + believe + able" spells "unbelieveable" (extra "e"!). Use "believ" instead!';
      }
      finishRound(isOk, msg, r.explain);
    };
  }

  /* ==================== NEW GAME 3: AMBIGUITY TWINS ==================== */
  function renderTwins(r) {
    const cards = r.pairs.map((p, i) => `
      <div class="twin-row">
        <div class="twin-sent">${p.sentence}</div>
        <div class="twin-choices">
          ${p.choices.map((c) => `<button type="button" class="chip-btn twin-btn" data-i="${i}" data-val="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
      </div>
    `).join('');

    el('game-stage').innerHTML = roundShell(r, `<div class="twins-list">${cards}</div>`, 'Check Matches');
    bindCommon();

    el('game-stage').querySelectorAll('.twin-btn').forEach((btn) => {
      btn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const i = Number(btn.dataset.i);
        state.twinAssign[i] = btn.dataset.val;
        el('game-stage').querySelectorAll(`.twin-btn[data-i="${i}"]`).forEach((b) => b.classList.remove('active-twin'));
        btn.classList.add('active-twin');
      };
    });

    el('btn-check').onclick = () => {
      if (Object.keys(state.twinAssign).length < r.pairs.length) { window.App.toast('Pick a meaning for every sentence first!'); return; }
      let okCount = 0;
      r.pairs.forEach((p, i) => {
        const right = state.twinAssign[i] === p.answer;
        if (right) okCount++;
        el('game-stage').querySelectorAll(`.twin-btn[data-i="${i}"]`).forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === p.answer) b.style.background = '#d1fae5';
          else if (b.dataset.val === state.twinAssign[i]) b.style.background = '#fee2e2';
        });
      });
      const perfect = okCount === r.pairs.length;
      finishRound(perfect, perfect ? 'Homograph champion!' : `${okCount}/${r.pairs.length} right — review the green tags!`, r.explain);
    };
  }

  /* ==================== NEW GAME 4: SYNTAX PHRASE CHUNKER ==================== */
  function renderChunker(r) {
    const tiles = r.tokens.map((t, i) => `<button type="button" class="word-tile chunk-tile" data-i="${i}">${esc(t)}</button>`).join('');
    el('game-stage').innerHTML = roundShell(r, `
      <div class="sweep-sentence">${tiles}</div>
      <div style="text-align:center;margin-top:12px;" id="chunk-preview"><span class="lab-hint">Selected words will group into <code>[NP ...]</code></span></div>
    `, 'Lock Noun Phrase');
    bindCommon();

    el('game-stage').querySelectorAll('.chunk-tile').forEach((tile) => {
      tile.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const i = Number(tile.dataset.i);
        if (state.chunkPicked.has(i)) { state.chunkPicked.delete(i); tile.classList.remove('chunk-selected'); }
        else { state.chunkPicked.add(i); tile.classList.add('chunk-selected'); }
        const picked = [...state.chunkPicked].sort((a, b) => a - b).map((k) => r.tokens[k]);
        el('chunk-preview').innerHTML = picked.length ? `<code>[NP ${esc(picked.join(' '))}]</code>` : `<span class="lab-hint">None selected yet</span>`;
      };
    });

    el('btn-check').onclick = () => {
      const target = new Set(r.answerIndices);
      let perfect = state.chunkPicked.size === target.size;
      r.tokens.forEach((_, i) => {
        const tile = el('game-stage').querySelector(`.chunk-tile[data-i="${i}"]`);
        const isAns = target.has(i), didPick = state.chunkPicked.has(i);
        if (isAns && didPick) tile.classList.add('good');
        else if (isAns && !didPick) { tile.classList.add('missed'); perfect = false; }
        else if (!isAns && didPick) { tile.classList.add('wrong'); perfect = false; }
      });
      finishRound(perfect, perfect ? 'Clean parse tree chunk!' : 'Green/yellow tiles mark the complete subject Noun Phrase.', r.explain);
    };
  }

  /* ==================== NEW GAME 5: BIGRAM CATCHER ==================== */
  function renderBigram(r) {
    const all = shuffle([...r.valid, ...r.decoys]);
    el('game-stage').innerHTML = roundShell(r, `
      <div class="review-card" style="font-family:var(--font-mono);">"${esc(r.sentence)}"</div>
      <div class="options-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        ${all.map((g) => `<button type="button" class="option-btn bigram-btn" data-gram="${esc(g)}" style="text-align:center;font-family:var(--font-mono);">"${esc(g)}"</button>`).join('')}
      </div>
    `, 'Verify Bigrams');
    bindCommon();

    el('game-stage').querySelectorAll('.bigram-btn').forEach((b) => {
      b.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const g = b.dataset.gram;
        if (state.bigramPicked.has(g)) { state.bigramPicked.delete(g); b.classList.remove('selected'); }
        else { state.bigramPicked.add(g); b.classList.add('selected'); }
      };
    });

    el('btn-check').onclick = () => {
      const validSet = new Set(r.valid);
      const perfect = state.bigramPicked.size === validSet.size && [...state.bigramPicked].every((x) => validSet.has(x));
      el('game-stage').querySelectorAll('.bigram-btn').forEach((b) => {
        b.disabled = true;
        const g = b.dataset.gram;
        if (validSet.has(g)) b.classList.add('correct');
        else if (state.bigramPicked.has(g)) b.classList.add('incorrect');
      });
      finishRound(perfect, perfect ? 'Caught every consecutive bigram!' : 'Green cards show the exact L − 1 valid bigrams!', r.explain);
    };
  }

  /* ==================== NEW GAME 6: COSINE ANGLE MATCHER ==================== */
  function renderAngle(r) {
    el('game-stage').innerHTML = roundShell(r, `
      <div class="galaxy-layout" style="grid-template-columns:1fr 1fr;align-items:center;">
        <div id="angle-game-gauge"></div>
        <div class="temp-control" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Rotate Vector Angle θ</strong>
            <span class="hud-chip" id="angle-deg-chip">95°</span>
          </div>
          <input type="range" id="angle-slider" min="0" max="180" step="1" value="95" />
          <div class="temp-labels"><span>0° (cos +1.0)</span><span>90° (cos 0.0)</span><span>180° (cos −1.0)</span></div>
          <p class="lab-hint" style="margin-top:12px;">Target zone: <code>cos(θ) ∈ [${(r.targetCos - r.tolerance).toFixed(2)}, ${(r.targetCos + r.tolerance).toFixed(2)}]</code></p>
        </div>
      </div>
    `, 'Lock Angle');
    bindCommon();

    function draw() {
      const cosVal = Math.cos((state.angleDeg * Math.PI) / 180);
      el('angle-deg-chip').textContent = `${state.angleDeg}° · cos ${cosVal.toFixed(2)}`;
      if (window.NLPCharts) el('angle-game-gauge').innerHTML = window.NLPCharts.cosineAngleGauge(cosVal, r.wordA, r.wordB);
    }
    draw();
    el('angle-slider').oninput = (e) => { state.angleDeg = Number(e.target.value); draw(); };

    el('btn-check').onclick = () => {
      const cosVal = Math.cos((state.angleDeg * Math.PI) / 180);
      const ok = Math.abs(cosVal - r.targetCos) <= r.tolerance;
      finishRound(ok, ok ? `Bullseye! cos(${state.angleDeg}°) = ${cosVal.toFixed(2)}` : `Close! cos(${state.angleDeg}°) = ${cosVal.toFixed(2)} — aim near 32°!`, r.explain);
    };
  }

  /* ==================== NEW GAME 7: FACT vs HALLUCINATION JUDGE ==================== */
  function renderFactCheck(r) {
    el('game-stage').innerHTML = roundShell(r, `
      <div class="note-box note-green" style="margin-bottom:14px;">
        <strong>📄 Retrieved Source Evidence:</strong><br/>${esc(r.source)}
      </div>
      <div class="sorter-arena">
        <div class="sorter-progress" id="fact-prog">Claim 1 / ${r.cases.length}</div>
        <div class="conveyor-card" id="fact-card" style="font-size:1.12rem;"></div>
        <div class="sorter-bins">
          <button type="button" class="bin-btn bin-lemma" id="stamp-grounded"><span>✅</span><strong>GROUNDED</strong><small>Supported by source</small></button>
          <button type="button" class="bin-btn bin-halluc" id="stamp-halluc"><span>🚨</span><strong>HALLUCINATION</strong><small>Fake / unsupported</small></button>
        </div>
        <div class="sorter-log" id="fact-log"></div>
      </div>
    `, '', true);
    bindCommon();

    function drawClaim() {
      if (state.factIdx >= r.cases.length) {
        const perfect = state.factRight >= r.cases.length - 1;
        window.App.unlockBadge('fact-checker');
        el('fact-card').innerHTML = `<strong>All ${r.cases.length} claims reviewed!</strong>`;
        el('stamp-grounded').disabled = true;
        el('stamp-halluc').disabled = true;
        finishRound(true, 'All claims checked against evidence!', r.explain);
        return;
      }
      const c = r.cases[state.factIdx];
      el('fact-prog').textContent = `Claim ${state.factIdx + 1} / ${r.cases.length}`;
      el('fact-card').innerHTML = `"${esc(c.claim)}"`;
    }

    function judge(verdict) {
      if (state.roundChecked || state.factIdx >= r.cases.length) return;
      const c = r.cases[state.factIdx];
      const ok = c.answer === verdict;
      if (ok) { state.factRight++; window.SFX.correct(); }
      else window.SFX.wrong();

      const chip = document.createElement('div');
      chip.className = `note-box compact-note ${ok ? 'note-green' : 'note-rose'}`;
      chip.style.marginTop = '6px';
      chip.innerHTML = `${ok ? '✅' : '❌'} <strong>${c.answer.toUpperCase()}</strong> — ${esc(c.note)}`;
      el('fact-log').prepend(chip);

      state.factIdx++;
      drawClaim();
    }

    el('stamp-grounded').onclick = () => judge('grounded');
    el('stamp-halluc').onclick = () => judge('hallucination');
    drawClaim();
  }

  /* ==================== EXISTING INTERACTIVE GAMES ==================== */
  function getExpectedWordCuts(word, r) {
    if (r.customCuts && r.customCuts[word]) return r.customCuts[word];
    const cuts = [];
    for (let i = 1; i < word.length; i++) {
      if (/[^a-zA-Z0-9]/.test(word[i - 1]) !== /[^a-zA-Z0-9]/.test(word[i])) cuts.push(i);
    }
    return cuts;
  }

  function renderSlicer(r) {
    const words = r.text.split(' ');
    // Track which word boxes are currently split (true = split into token boxes)
    const splitState = words.map(() => false);
    const shouldSplit = words.map((w) => getExpectedWordCuts(w, r).length > 0);
    const targetSplitCount = shouldSplit.filter(Boolean).length;

    function wordPieces(word, wi) {
      const cuts = getExpectedWordCuts(word, r);
      if (!cuts.length) return [word];
      const out = [];
      let prev = 0;
      cuts.forEach((c) => { out.push(word.slice(prev, c)); prev = c; });
      out.push(word.slice(prev));
      return out;
    }

    const targetTokensTotal = words.reduce((s, w, wi) => s + wordPieces(w, wi).length, 0);

    el('game-stage').innerHTML = roundShell(r, `
      <div class="slicer-howto">
        <span class="howto-label">HOW TO PLAY</span>
        <span class="howto-ex">Tap any word box that has extra punctuation/symbols glued to it to pop it into separate token boxes!</span>
        <button type="button" class="btn-mini" id="btn-slicer-hint">💡 Hint</button>
      </div>

      <div class="slicer-hud-row">
        <span class="hud-chip" id="slicer-cuts-chip">✂ Split boxes: 0 / ${targetSplitCount}</span>
        <span class="hud-chip" id="slicer-tokens-chip">Token boxes: ${words.length} → Goal: ${targetTokensTotal}</span>
      </div>

      <div class="block-slicer-arena" id="block-slicer-arena"></div>

      <div class="slicer-output-box">
        <div class="slicer-output-head">
          <span class="mini-label" style="margin:0;">FINAL TOKEN BOXES</span>
          <span class="stage-meta" id="slicer-out-count">${words.length} boxes</span>
        </div>
        <div class="live-token-preview" id="slicer-preview"></div>
      </div>
    `, 'Check Token Boxes');
    bindCommon();

    function renderArena() {
      const arena = el('block-slicer-arena');
      const currentTokens = [];
      let splitCount = 0;

      arena.innerHTML = words.map((word, wi) => {
        const isSplit = splitState[wi];
        if (isSplit) splitCount++;
        const pieces = isSplit ? wordPieces(word, wi) : [word];
        pieces.forEach((p) => currentTokens.push(p));

        if (!isSplit) {
          return `
            <button type="button" class="word-block" data-wi="${wi}" aria-label="Word box ${esc(word)}. Click to split.">
              <span class="wb-text">${esc(word)}</span>
              <span class="wb-action">✂ Tap to split</span>
            </button>
          `;
        }

        // Split into crisp separate token boxes with undo button!
        const splitBoxes = pieces.map((p) => {
          const isPunct = /^[^a-zA-Z0-9]+$/.test(p) || p.startsWith("'");
          return `<span class="split-token-box ${isPunct ? 'is-punct' : ''}">${esc(p)}</span>`;
        }).join('<span class="split-plus" aria-hidden="true">+</span>');

        return `
          <button type="button" class="word-block is-split" data-wi="${wi}" aria-label="Split word ${esc(word)}. Click to merge back.">
            <span class="wb-split-row">${splitBoxes}</span>
            <span class="wb-action undo">↺ Split! (tap to undo)</span>
          </button>
        `;
      }).join('');

      el('slicer-cuts-chip').textContent = `✂ Split boxes: ${splitCount} / ${targetSplitCount}`;
      el('slicer-cuts-chip').classList.toggle('goal-hit', splitCount === targetSplitCount);
      el('slicer-tokens-chip').textContent = `Token boxes: ${currentTokens.length} → Goal: ${targetTokensTotal}`;
      el('slicer-tokens-chip').classList.toggle('goal-hit', currentTokens.length === targetTokensTotal);
      el('slicer-out-count').textContent = `${currentTokens.length} box${currentTokens.length === 1 ? '' : 'es'}`;

      el('slicer-preview').innerHTML = currentTokens.map((t, idx) => {
        const isPunct = /^[^a-zA-Z0-9]+$/.test(t) || t.startsWith("'");
        return `<span class="tok-chip tok-numbered ${isPunct ? 'punct' : ''}"><small class="tok-idx">${idx + 1}</small>${esc(t)}</span>`;
      }).join('');

      arena.querySelectorAll('.word-block').forEach((btn) => {
        btn.onclick = () => {
          if (state.roundChecked) return;
          const wi = Number(btn.dataset.wi);
          if (!shouldSplit[wi]) {
            window.SFX.wrong();
            btn.classList.remove('shake-no');
            void btn.offsetWidth;
            btn.classList.add('shake-no');
            window.App.toast(`"${words[wi]}" is already a single clean token!`);
            return;
          }
          window.SFX.click();
          splitState[wi] = !splitState[wi];
          renderArena();
        };
      });
    }

    renderArena();

    el('btn-slicer-hint').onclick = () => {
      if (state.roundChecked) return;
      const missingIdx = words.findIndex((_, wi) => shouldSplit[wi] && !splitState[wi]);
      if (missingIdx === -1) {
        window.App.toast('Every glued word box is split! Hit Check Token Boxes!');
        return;
      }
      const targetBtn = el('block-slicer-arena').querySelector(`.word-block[data-wi="${missingIdx}"]`);
      if (targetBtn) targetBtn.classList.add('hint-glow');
      window.App.toast(`Tap the glowing "${words[missingIdx]}" box to split it!`);
    };

    el('btn-check').onclick = () => {
      let perfect = true;
      words.forEach((_, wi) => {
        const btn = el('block-slicer-arena').querySelector(`.word-block[data-wi="${wi}"]`);
        if (shouldSplit[wi] && splitState[wi]) {
          btn.classList.add('wb-correct');
        } else if (shouldSplit[wi] && !splitState[wi]) {
          btn.classList.add('wb-missed');
          perfect = false;
        } else {
          btn.classList.add('wb-clean');
        }
      });
      finishRound(
        perfect,
        perfect ? 'Every glued word box split cleanly!' : 'Check the yellow box(es) that still have punctuation attached!',
        r.explain
      );
    };
  }

  function renderSweeper(r) {
    el('game-stage').innerHTML = roundShell(r, `<div class="sweep-sentence">${r.tokens.map((tok, i) => `<button type="button" class="word-tile" data-i="${i}">${esc(tok)}</button>`).join('')}</div><p style="text-align:center;margin-top:12px;font-size:0.86rem;color:var(--ink-muted);" id="sweep-count">0 stopwords selected</p>`, 'Sweep Noise');
    bindCommon();
    el('game-stage').querySelectorAll('.word-tile').forEach((tile) => {
      tile.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const i = Number(tile.dataset.i);
        if (state.swept.has(i)) { state.swept.delete(i); tile.classList.remove('selected'); }
        else { state.swept.add(i); tile.classList.add('selected'); }
        el('sweep-count').textContent = `${state.swept.size} word(s) marked as noise`;
      };
    });
    el('btn-check').onclick = () => {
      const target = new Set(r.stopwords);
      let perfect = true;
      r.tokens.forEach((_, i) => {
        const tile = el('game-stage').querySelector(`.word-tile[data-i="${i}"]`);
        const isStop = target.has(i), picked = state.swept.has(i);
        if (isStop && picked) tile.classList.add('good');
        else if (isStop && !picked) { tile.classList.add('missed'); perfect = false; }
        else if (!isStop && picked) { tile.classList.add('wrong'); perfect = false; }
      });
      finishRound(perfect, perfect ? 'Spotless corpus!' : 'Yellow = missed stopword, red = keyword you should keep!', r.explain);
    };
  }

  function renderMcq(r) {
    el('game-stage').innerHTML = roundShell(r, `<div class="options-grid">${r.options.map((o, i) => `<button type="button" class="option-btn" data-i="${i}">${esc(o.text)}</button>`).join('')}</div>`);
    bindCommon();
    el('game-stage').querySelectorAll('.option-btn').forEach((btn) => {
      btn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        state.selectedMcq = Number(btn.dataset.i);
        el('game-stage').querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      };
    });
    el('btn-check').onclick = () => {
      if (state.selectedMcq === null) { window.App.toast('Pick an option first!'); return; }
      const isOk = r.options[state.selectedMcq].ok;
      el('game-stage').querySelectorAll('.option-btn').forEach((b, i) => { b.disabled = true; if (r.options[i].ok) b.classList.add('correct'); else if (i === state.selectedMcq) b.classList.add('incorrect'); });
      finishRound(isOk, isOk ? 'Nailed it!' : 'Check the green answer!', r.explain);
    };
  }

  function renderPos(r) {
    let draggingTag = null;
    const brushes = r.palette.map((tag) =>
      `<button type="button" draggable="true" class="pos-brush pos-draggable pos-${tag} ${state.posBrush === tag ? 'active' : ''}" data-tag="${tag}" aria-label="Drag ${tag} tag"><span class="drag-grip" aria-hidden="true">⋮⋮</span>${tag}</button>`
    ).join('');
    const sentence = r.words.map((w, i) => `
      <div class="pos-word-wrap ${w.target ? 'target pos-dropzone' : ''}" data-i="${i}">
        <span class="pos-word-text">${esc(w.text)}</span>
        ${w.target
          ? `<button type="button" class="pos-tag-slot" id="pos-slot-${i}" data-i="${i}">Drop tag</button>`
          : `<span style="font-size:0.7rem;">&nbsp;</span>`}
      </div>
    `).join('');

    el('game-stage').innerHTML = roundShell(r, `
      <div class="pos-drag-hint">✋ <strong>Drag &amp; drop</strong> any POS tag onto a highlighted word box — or tap a tag then tap a word.</div>
      <div class="pos-palette" id="pos-palette">${brushes}</div>
      <div class="pos-sentence">${sentence}</div>
    `, 'Check Tags');
    bindCommon();

    function applyTag(i, tag) {
      if (state.roundChecked || !tag) return;
      window.SFX.click();
      state.posAssign[i] = tag;
      const slot = el(`pos-slot-${i}`);
      if (!slot) return;
      slot.textContent = tag;
      slot.className = `pos-tag-slot filled pos-pop pos-${tag}`;
    }

    el('game-stage').querySelectorAll('.pos-brush').forEach((b) => {
      // Click-to-select fallback (mobile & keyboard)
      b.onclick = () => {
        window.SFX.click();
        state.posBrush = b.dataset.tag;
        el('game-stage').querySelectorAll('.pos-brush').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
      };
      // Native Drag & Drop
      b.addEventListener('dragstart', (e) => {
        draggingTag = b.dataset.tag;
        state.posBrush = b.dataset.tag;
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', b.dataset.tag);
          e.dataTransfer.effectAllowed = 'copy';
        }
        b.classList.add('is-dragging');
      });
      b.addEventListener('dragend', () => {
        draggingTag = null;
        b.classList.remove('is-dragging');
        el('game-stage').querySelectorAll('.pos-dropzone').forEach((z) => z.classList.remove('drag-over'));
      });
    });

    el('game-stage').querySelectorAll('.pos-dropzone').forEach((wrap) => {
      const i = Number(wrap.dataset.i);
      wrap.onclick = () => applyTag(i, state.posBrush);

      wrap.addEventListener('dragover', (e) => {
        if (state.roundChecked) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        wrap.classList.add('drag-over');
      });
      wrap.addEventListener('dragleave', () => {
        wrap.classList.remove('drag-over');
      });
      wrap.addEventListener('drop', (e) => {
        e.preventDefault();
        wrap.classList.remove('drag-over');
        if (state.roundChecked) return;
        const tag = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || draggingTag || state.posBrush;
        applyTag(i, tag);
      });
    });

    el('btn-check').onclick = () => {
      const targets = r.words.map((w, i) => (w.target ? i : -1)).filter((i) => i >= 0);
      if (targets.some((i) => !state.posAssign[i])) { window.App.toast('Drop a tag onto every highlighted word first!'); return; }
      let okCount = 0;
      targets.forEach((i) => {
        const slot = el(`pos-slot-${i}`);
        if (state.posAssign[i] === r.words[i].answer) { okCount++; slot.textContent = `✓ ${r.words[i].answer}`; }
        else { slot.textContent = `✗ ${r.words[i].answer}`; slot.style.borderColor = '#ef4444'; }
      });
      finishRound(okCount === targets.length, okCount === targets.length ? 'Context master!' : `${okCount}/${targets.length} right — review the corrections above!`, r.explain);
    };
  }

  function renderBow(r) {
    const docsHtml = r.docs.map((d) => `<div class="doc-card"><strong>${esc(d.id)}</strong>"${esc(d.text)}"</div>`).join('');
    const head = `<tr><th>Document</th>${r.vocab.map((v) => `<th>${esc(v)}</th>`).join('')}</tr>`;
    const rows = r.docs.map((d, di) => `<tr><td><strong>${esc(d.id)}</strong></td>${r.vocab.map((_, vi) => `<td><input type="number" min="0" max="9" class="bow-input" id="bow-${di}-${vi}" value="0" /></td>`).join('')}</tr>`).join('');
    el('game-stage').innerHTML = roundShell(r, `<div class="corpus-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">${docsHtml}</div><table class="bow-table"><thead>${head}</thead><tbody>${rows}</tbody></table>`, 'Verify Matrix');
    bindCommon();
    el('btn-check').onclick = () => {
      let perfect = true;
      r.answers.forEach((row, di) => row.forEach((expected, vi) => {
        const inp = el(`bow-${di}-${vi}`); inp.disabled = true;
        if (Number(inp.value) === expected) inp.style.background = '#d1fae5';
        else { inp.style.background = '#fee2e2'; inp.value = expected; perfect = false; }
      }));
      finishRound(perfect, perfect ? 'Vectors forged!' : 'Check the corrected counts.', r.explain);
    };
  }

  function renderTfidf(r) {
    const docsHtml = r.docs.map((d, i) => `<div class="doc-card ${i === r.focusDoc ? 'focus' : ''}"><strong>${esc(d.id)}${i === r.focusDoc ? ' · FOCUS' : ''}</strong>"${esc(d.text)}"</div>`).join('');
    const cards = r.candidates.map((c) => `<button type="button" class="option-btn tfidf-choice" data-word="${esc(c.word)}" style="text-align:center;font-family:var(--font-mono);font-size:1.1rem;">"${esc(c.word)}"</button>`).join('');
    el('game-stage').innerHTML = roundShell(r, `<div class="corpus-grid">${docsHtml}</div><div class="options-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">${cards}</div><div id="tfidf-reveal" class="tfidf-bars hidden"></div>`, 'Check Keyword');
    bindCommon();
    el('game-stage').querySelectorAll('.tfidf-choice').forEach((btn) => {
      btn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        state.tfidfPick = btn.dataset.word;
        el('game-stage').querySelectorAll('.tfidf-choice').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      };
    });
    el('btn-check').onclick = () => {
      if (!state.tfidfPick) { window.App.toast('Select a candidate word first!'); return; }
      const maxScore = Math.max(...r.candidates.map((c) => c.score), 0.01);
      const rev = el('tfidf-reveal'); rev.classList.remove('hidden');
      rev.innerHTML = r.candidates.map((c) => `<div class="bar-row"><strong>${esc(c.word)}</strong><div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.score / maxScore) * 100)}%;background:${c.word === r.answer ? '#10b981' : '#9ca3af'};"></div></div><span>${c.score.toFixed(3)}</span></div><div style="font-size:0.78rem;color:var(--ink-muted);margin:-6px 0 4px 150px;">${esc(c.note)}</div>`).join('');
      const isOk = state.tfidfPick === r.answer;
      el('game-stage').querySelectorAll('.tfidf-choice').forEach((b) => { b.disabled = true; if (b.dataset.word === r.answer) b.classList.add('correct'); else if (b.dataset.word === state.tfidfPick) b.classList.add('incorrect'); });
      finishRound(isOk, isOk ? 'TF-IDF radar locked on!' : `Signature word: "${r.answer}"`, r.explain);
    };
  }

  function renderGalaxy(r) {
    const words = window.NLP_DATA.wordVectors;
    const W = 520, H = 370;
    const toPx = (x, y) => [55 + x * (W - 110), H - 45 - y * (H - 90)];
    const groupColors = { Royalty: '#facc15', People: '#38bdf8', City: '#f472b6', Country: '#fb923c', Animal: '#34d399' };
    const gridLines = [0.2, 0.4, 0.6, 0.8].map((g) => { const [gx] = toPx(g, 0), [, gy] = toPx(0, g); return `<line x1="${gx}" y1="25" x2="${gx}" y2="${H - 25}" stroke="rgba(255,255,255,0.08)" /><line x1="35" y1="${gy}" x2="${W - 35}" y2="${gy}" stroke="rgba(255,255,255,0.08)" />`; }).join('');
    let arrowsSvg = '';
    if (r.type === 'galaxy-analogy') {
      const [ax, ay] = toPx(words[r.a].x, words[r.a].y), [bx, by] = toPx(words[r.b].x, words[r.b].y), [cx, cy] = toPx(words[r.c].x, words[r.c].y), [tx, ty] = toPx(words[r.answer].x, words[r.answer].y);
      arrowsSvg = `<line x1="${bx}" y1="${by}" x2="${ax}" y2="${ay}" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arrow-gold)" /><line id="analogy-arrow" x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4" opacity="0.28" />`;
    }
    const starsSvg = Object.entries(words).map(([key, info]) => {
      const [px, py] = toPx(info.x, info.y), col = groupColors[info.group] || '#fff';
      const isHighlight = (r.type === 'galaxy-neighbor' && key === r.target) || (r.type === 'galaxy-analogy' && [r.a, r.b, r.c].includes(key));
      return `<g class="star-node" data-word="${key}" style="cursor:pointer;"><circle cx="${px}" cy="${py}" r="${isHighlight ? 14 : 10}" fill="${col}" fill-opacity="${isHighlight ? 1 : 0.85}" stroke="#ffffff" stroke-width="${isHighlight ? 3 : 1.5}" class="star-circle" /><text x="${px}" y="${py - 17}" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">${key}</text></g>`;
    }).join('');
    const refWord = r.type === 'galaxy-neighbor' ? r.target : r.c;
    const equation = r.type === 'galaxy-analogy' ? `${r.a} − ${r.b} + ${r.c} = <span id="eq-ans" style="color:var(--c-w4);">?</span>` : `Nearest to <span style="color:var(--c-w4);">${r.target}</span> = <span id="eq-ans">?</span>`;
    el('game-stage').innerHTML = roundShell(r, `<div class="galaxy-layout"><div class="galaxy-svg-wrap"><svg class="galaxy-svg" viewBox="0 0 ${W} ${H}"><defs><marker id="arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#facc15" /></marker></defs>${gridLines}<g id="sim-line-layer"></g>${arrowsSvg}${starsSvg}</svg></div><div class="galaxy-panel"><div class="equation-box">${equation}</div><div id="galaxy-angle-gauge">${window.NLPCharts ? window.NLPCharts.cosineAngleGauge(0, refWord, '?') : ''}</div><p class="lab-hint" id="galaxy-readout" style="margin-top:8px;">Click any star to measure angle θ!</p></div></div>`, 'Lock In Star');
    bindCommon();
    el('game-stage').querySelectorAll('.star-node').forEach((node) => {
      node.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const w = node.dataset.word; state.selectedStar = w; el('eq-ans').textContent = w;
        const sim = cosine(words[refWord].vec, words[w].vec);
        el('galaxy-readout').innerHTML = `<strong>${esc(w)}</strong> · Cosine to <strong>${esc(refWord)}</strong>: <code>${sim.toFixed(2)}</code>`;
        if (window.NLPCharts) el('galaxy-angle-gauge').innerHTML = window.NLPCharts.cosineAngleGauge(sim, refWord, w);
        el('game-stage').querySelectorAll('.star-circle').forEach((c) => c.setAttribute('stroke-width', '1.5'));
        node.querySelector('.star-circle').setAttribute('stroke-width', '4.5');
        const [x1, y1] = toPx(words[refWord].x, words[refWord].y), [x2, y2] = toPx(words[w].x, words[w].y);
        el('sim-line-layer').innerHTML = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a78bfa" stroke-width="2" />`;
      };
    });
    el('btn-check').onclick = () => {
      if (!state.selectedStar) { window.App.toast('Click a star first!'); return; }
      const aa = el('analogy-arrow'); if (aa) aa.setAttribute('opacity', '1');
      finishRound(state.selectedStar === r.answer, state.selectedStar === r.answer ? `Exact hit: "${r.answer}"!` : `Geometry lands on "${r.answer}"!`, r.explain);
    };
  }

  function renderNer(r) {
    const brushes = r.brushes.map((b) => `<button type="button" class="ner-brush ner-${b} ${state.nerBrush === b ? 'active' : ''}" data-tag="${b}">${b}</button>`).join('');
    el('game-stage').innerHTML = roundShell(r, `<div class="ner-palette">${brushes}</div><div class="ner-passage">${r.tokens.map((t, i) => `<button type="button" class="ner-token" id="ner-tok-${i}" data-i="${i}">${esc(t.text)}</button>`).join('')}</div>`, 'Check Entities');
    bindCommon();
    el('game-stage').querySelectorAll('.ner-brush').forEach((b) => { b.onclick = () => { window.SFX.click(); state.nerBrush = b.dataset.tag; el('game-stage').querySelectorAll('.ner-brush').forEach((x) => x.classList.remove('active')); b.classList.add('active'); }; });
    el('game-stage').querySelectorAll('.ner-token').forEach((tokBtn) => {
      tokBtn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const i = Number(tokBtn.dataset.i), text = r.tokens[i].text;
        if (state.nerAssign[i] === state.nerBrush) { delete state.nerAssign[i]; tokBtn.className = 'ner-token'; tokBtn.innerHTML = esc(text); }
        else { state.nerAssign[i] = state.nerBrush; tokBtn.className = `ner-token tagged ner-${state.nerBrush}`; tokBtn.innerHTML = `${esc(text)} <span class="ner-mini-label">${state.nerBrush}</span>`; }
      };
    });
    el('btn-check').onclick = () => {
      let perfect = true;
      r.tokens.forEach((t, i) => {
        if ((state.nerAssign[i] || null) !== t.tag) {
          perfect = false;
          const btn = el(`ner-tok-${i}`);
          if (t.tag) { btn.className = `ner-token tagged ner-${t.tag}`; btn.innerHTML = `${esc(t.text)} <span class="ner-mini-label">${t.tag}</span>`; btn.style.borderColor = '#ef4444'; }
          else btn.style.background = '#fee2e2';
        }
      });
      finishRound(perfect, perfect ? 'Every named entity nailed!' : 'Red outlines show missed/mismatched tags.', r.explain);
    };
  }

  function renderSentiment(r) {
    el('game-stage').innerHTML = roundShell(r, `<div class="review-card">${esc(r.review)}</div><div class="sentiment-choices"><button type="button" class="sent-btn" data-val="negative"><span>😠</span><span>Negative</span></button><button type="button" class="sent-btn" data-val="neutral"><span>😐</span><span>Neutral</span></button><button type="button" class="sent-btn" data-val="positive"><span>😄</span><span>Positive</span></button></div>`, 'Judge Vibe');
    bindCommon();
    el('game-stage').querySelectorAll('.sent-btn').forEach((btn) => {
      btn.onclick = () => { if (state.roundChecked) return; window.SFX.click(); state.selectedSentiment = btn.dataset.val; el('game-stage').querySelectorAll('.sent-btn').forEach((b) => b.classList.remove('selected')); btn.classList.add('selected'); };
    });
    el('btn-check').onclick = () => {
      if (!state.selectedSentiment) { window.App.toast('Pick a sentiment first!'); return; }
      const isOk = state.selectedSentiment === r.answer;
      el('game-stage').querySelectorAll('.sent-btn').forEach((b) => { b.disabled = true; if (b.dataset.val === r.answer) b.style.background = '#d1fae5'; else if (b.dataset.val === state.selectedSentiment) b.style.background = '#fee2e2'; });
      finishRound(isOk, isOk ? 'Outsmarted the trap!' : `True sentiment: ${r.answer.toUpperCase()}`, r.breakdown);
    };
  }

  function renderAttention(r) {
    el('game-stage').innerHTML = roundShell(r, `<div class="attention-svg-box"><svg id="attn-svg" viewBox="0 0 820 110" style="width:100%;height:110px;display:block;"></svg><div class="attn-word-row" id="attn-row">${r.tokens.map((t, i) => `<button type="button" class="attn-word ${i === r.queryIndex ? 'query' : ''}" data-i="${i}" ${i === r.queryIndex ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div></div><p style="text-align:center;font-size:0.86rem;color:var(--ink-muted);">Click <strong>1 or 2 clue words</strong> that <code style="background:var(--c-gold);">"${esc(r.tokens[r.queryIndex])}"</code> should attend to!</p><div id="attn-matrix-reveal" class="hidden" style="margin-top:16px;"></div>`, 'Fire Attention');
    bindCommon();
    function drawArcs(reveal = false) {
      const svg = el('attn-svg'), row = el('attn-row'), sRect = row.getBoundingClientRect(), qBtn = row.querySelector(`[data-i="${r.queryIndex}"]`);
      if (!qBtn || !sRect.width) return;
      const qRect = qBtn.getBoundingClientRect(), qx = ((qRect.left + qRect.width / 2 - sRect.left) / sRect.width) * 820;
      svg.innerHTML = (reveal ? r.answerIndices : [...state.attnPicked]).map((ti) => {
        const tBtn = row.querySelector(`[data-i="${ti}"]`); if (!tBtn) return '';
        const tRect = tBtn.getBoundingClientRect(), tx = ((tRect.left + tRect.width / 2 - sRect.left) / sRect.width) * 820;
        const h = Math.min(92, 28 + Math.abs(qx - tx) * 0.16);
        return `<path d="M ${qx} 106 Q ${(qx + tx) / 2} ${106 - h * 1.4} ${tx} 106" fill="none" stroke="${reveal ? '#10b981' : '#0891b2'}" stroke-width="${ti === r.primaryAnswer ? 5 : 3}" stroke-linecap="round" opacity="0.88" />`;
      }).join('');
    }
    el('game-stage').querySelectorAll('.attn-word:not(.query)').forEach((btn) => {
      btn.onclick = () => {
        if (state.roundChecked) return;
        window.SFX.click();
        const i = Number(btn.dataset.i);
        if (state.attnPicked.has(i)) { state.attnPicked.delete(i); btn.classList.remove('picked'); }
        else {
          if (state.attnPicked.size >= 2) { const first = state.attnPicked.values().next().value; state.attnPicked.delete(first); el('attn-row').querySelector(`[data-i="${first}"]`).classList.remove('picked'); }
          state.attnPicked.add(i); btn.classList.add('picked');
        }
        drawArcs(false);
      };
    });
    el('btn-check').onclick = () => {
      if (!state.attnPicked.size) { window.App.toast('Pick at least one word!'); return; }
      el('attn-row').querySelectorAll('.attn-word').forEach((b, i) => { if (r.answerIndices.includes(i)) b.classList.add('correct-pick'); });
      drawArcs(true);
      if (window.NLPCharts) {
        const rev = el('attn-matrix-reveal'); rev.classList.remove('hidden');
        rev.innerHTML = window.NLPCharts.attentionHeatmap(r.tokens[r.tokens.length - 1].includes('wide') ? 'wide' : 'tired');
      }
      finishRound(state.attnPicked.has(r.primaryAnswer), state.attnPicked.has(r.primaryAnswer) ? `Attention locked onto "${r.tokens[r.primaryAnswer]}"!` : `Strongest link: "${r.tokens[r.primaryAnswer]}"`, r.explain);
    };
  }

  function renderTemperature(r) {
    el('game-stage').innerHTML = roundShell(r, `<div class="review-card" style="font-family:var(--font-mono);">"${esc(r.prefix)} <span style="background:var(--c-gold);padding:2px 10px;border-radius:8px;border:2px solid var(--ink);">___</span>"</div><div class="temp-control"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>Sampling Temperature</strong><span class="hud-chip" id="temp-readout" style="background:var(--c-warn-bg);">0.90</span></div><input type="range" id="temp-slider" min="0" max="1.6" step="0.05" value="0.90" /><div class="temp-labels"><span>0.0 · Factual &amp; Greedy</span><span>0.8 · Balanced</span><span>1.6 · Creative &amp; Wild</span></div></div><div id="temp-bars" class="tfidf-bars"></div>`, 'Lock Temperature');
    bindCommon();
    function drawProbs() {
      const probs = softmax(r.candidates.map((c) => c.logit), state.tempValue);
      el('temp-readout').textContent = state.tempValue.toFixed(2);
      el('temp-bars').innerHTML = r.candidates.map((c, i) => `<div class="bar-row"><strong>"${esc(c.token)}"</strong><div class="bar-track"><div class="bar-fill" style="width:${(probs[i] * 100).toFixed(1)}%;background:${i === 0 ? '#0891b2' : '#e11d48'};"></div></div><span>${(probs[i] * 100).toFixed(1)}%</span></div>`).join('');
    }
    drawProbs();
    el('temp-slider').oninput = (e) => { state.tempValue = Number(e.target.value); drawProbs(); };
    el('btn-check').onclick = () => {
      const ok = state.tempValue >= r.targetMin && state.tempValue <= r.targetMax;
      finishRound(ok, ok ? 'Perfect temperature dial!' : `Aim for ${r.targetMin.toFixed(2)} – ${r.targetMax.toFixed(2)}!`, r.explain);
    };
  }

  function renderVictory() {
    const w = state.world;
    const nextWorld = window.NLP_DATA.worlds[window.NLP_DATA.worlds.findIndex((x) => x.id === w.id) + 1];
    window.App.recordWorldComplete(w.id);
    window.SFX.fanfare();
    if (window.launchConfetti) window.launchConfetti();
    el('game-stage').innerHTML = `
      <div class="victory-wrap">
        <span class="round-type-pill" style="background:${w.color};color:#fff;">${w.num} EXPLORED</span>
        <div class="victory-stars" aria-hidden="true">🎉</div>
        <h2>World Explored!</h2>
        <p class="briefing-lead">You worked through all <strong>${w.rounds.length} interactive activities</strong> in <strong>${esc(w.title)}</strong> (${esc(w.topic)}).</p>
        <div class="briefing-actions">
          ${nextWorld ? `<button class="btn btn-primary btn-lg btn-glow" id="btn-next-world">Explore ${esc(nextWorld.title)} →</button>` : ''}
          <button class="btn btn-secondary" id="btn-replay-world">Replay World</button>
          <button class="btn btn-ghost" id="btn-back-map">Quest Map</button>
        </div>
      </div>`;
    const nw = el('btn-next-world');
    if (nw && nextWorld) nw.onclick = () => startWorld(nextWorld.id);
    el('btn-replay-world').onclick = () => startWorld(w.id);
    el('btn-back-map').onclick = () => window.App.showView('quests');
  }

  return { startWorld, startConceptGame };
})();
