/* =========================================================================
   LexiQuest — Interactive SVG Graphs, Diagrams & Visual Explainers
   Zero external charting libraries · Crisp Retina Vector Graphics
   ========================================================================= */

window.NLPCharts = (() => {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 1. Front Page Interactive 6-Stage NLP Architecture Flow */
  function pipelineStages() {
    return [
      { id: 'w1', num: '01', name: 'Preprocess', sub: 'Tokens & Clean', color: '#2563eb', note: 'Raw text is sliced into words/subwords, lowercased if helpful, stripped of noise stopwords (keeping "not"!), and reduced via stemming or lemmatization.' },
      { id: 'w2', num: '02', name: 'POS & Syntax', sub: 'Grammar Roles', color: '#059669', note: 'Neighboring context disambiguates words like "book" (VERB vs NOUN) and "flies" (VERB vs NOUN), feeding downstream parsers and lemmatizers.' },
      { id: 'w3', num: '03', name: 'Count Vectors', sub: 'BoW & TF-IDF', color: '#d97706', note: 'Documents become sparse numeric vectors. TF-IDF multiplies local frequency by rarity so filler words like "the" drop to zero.' },
      { id: 'w4', num: '04', name: 'Embeddings', sub: 'Dense Geometry', color: '#7c3aed', note: 'Words move into dense semantic coordinates where similar meanings cluster and directions encode analogies like King − Man + Woman ≈ Queen.' },
      { id: 'w5', num: '05', name: 'NER & Vibe', sub: 'Facts & Tone', color: '#e11d48', note: 'Extract structured entities (PERSON, ORG, LOC, DATE) and detect polarity while guarding against negation ("not bad") and sarcasm.' },
      { id: 'w6', num: '06', name: 'Attention', sub: 'Transformers', color: '#0891b2', note: 'Self-attention wires every token to every other token dynamically. Low temperature + RAG grounding keep fluent LLMs from hallucinating!' }
    ];
  }

  /* 2. Zipf's Law Word Frequency Curve SVG — computed directly from example text */
  function zipfCurve(customText) {
    const sampleText = customText ||
      'The model reads the text of the book, and the token of the text is split in the model. A clean token is the heart of NLP and of search, and neural attention finds meaning in the text.';
    const stopSet = (window.NLP_DATA && window.NLP_DATA.stopwords)
      ? window.NLP_DATA.stopwords
      : new Set(['a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of', 'for', 'with', 'and', 'or', 'but']);

    const rawTokens = sampleText.match(/[A-Za-z0-9]+|[^\sA-Za-z0-9]+/g) || [];
    const wordTokens = rawTokens.filter((t) => /^[A-Za-z0-9]+$/.test(t)).map((t) => t.toLowerCase());
    const counts = {};
    wordTokens.forEach((w) => { counts[w] = (counts[w] || 0) + 1; });

    const totalWords = wordTokens.length;
    const stopTotal = wordTokens.filter((w) => stopSet.has(w)).length;
    const stopPct = totalWords ? Math.round((stopTotal / totalWords) * 100) : 0;

    // Top 10 words sorted by exact count descending (stopwords first on ties, then alphabetical)
    const topWords = Object.entries(counts)
      .map(([w, c]) => ({ w, c, stop: stopSet.has(w) }))
      .sort((a, b) => (b.c - a.c) || ((b.stop ? 1 : 0) - (a.stop ? 1 : 0)) || a.w.localeCompare(b.w))
      .slice(0, 10);

    const maxC = Math.max(1, ...topWords.map((d) => d.c));

    // Render example passage with highlighted stopwords & repeated content words
    const highlightedPassage = rawTokens.map((tok) => {
      if (!/^[A-Za-z0-9]+$/.test(tok)) return esc(tok);
      const low = tok.toLowerCase();
      if (stopSet.has(low)) {
        return `<mark class="zipf-sw" title="Stopword · count: ${counts[low]}">${esc(tok)}</mark>`;
      }
      if (counts[low] >= 2) {
        return `<mark class="zipf-kw" title="Content keyword · count: ${counts[low]}">${esc(tok)}</mark>`;
      }
      return esc(tok);
    }).join(' ').replace(/\s+([,.!?;:])/g, '$1');

    // Highlighted exact count chips for every plotted word
    const countPills = topWords.map((d) => `
      <span class="zipf-pill ${d.stop ? 'stop' : 'kw'}">
        <span>${esc(d.w)}</span>
        <strong class="zipf-pill-num">${d.c}×</strong>
      </span>
    `).join('');

    const W = 540, H = 232, padL = 42, padR = 16, padT = 36, padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const slotW = plotW / topWords.length;
    const barW = slotW - 10;

    const bars = topWords.map((d, i) => {
      const x = padL + i * slotW + 5;
      const cx = x + barW / 2;
      const h = (d.c / maxC) * plotH;
      const y = padT + plotH - h;
      const fill = d.stop ? '#94a3b8' : '#2563eb';
      const badgeFill = d.stop ? '#fde047' : '#dbeafe';
      const badgeTxt = d.stop ? '#17171c' : '#1e3a8a';
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, h).toFixed(1)}" rx="5" fill="${fill}" stroke="#17171c" stroke-width="1.6" />
        <g>
          <rect x="${(cx - 14).toFixed(1)}" y="${(y - 23).toFixed(1)}" width="28" height="17" rx="6" fill="${badgeFill}" stroke="#17171c" stroke-width="1.5" />
          <text x="${cx.toFixed(1)}" y="${(y - 11).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800" fill="${badgeTxt}">${d.c}×</text>
        </g>
        <text x="${cx.toFixed(1)}" y="${H - 20}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#17171c">${esc(d.w)}</text>
      `;
    }).join('');

    const curvePts = topWords.map((d, i) => {
      const cx = padL + i * slotW + 5 + barW / 2;
      const y = padT + plotH - (d.c / maxC) * plotH;
      return `${cx.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const midTick = Math.ceil(maxC / 2);

    return `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>Zipf's Law — Why Stopwords Dominate Text</strong>
          <span class="chart-legend">
            <span><i style="background:#94a3b8"></i>Stopwords</span>
            <span><i style="background:#2563eb"></i>Content words</span>
          </span>
        </div>

        <div class="zipf-sample">
          <div class="zipf-sample-head">
            <span class="mini-label" style="margin:0;">EXAMPLE TEXT (SOURCE FOR GRAPH BELOW)</span>
            <span class="chart-pill" style="background:#fef08a;">${totalWords} words · ${stopTotal} stopwords (${stopPct}%)</span>
          </div>
          <p class="zipf-passage">"${highlightedPassage}"</p>
          <div class="zipf-counts">${countPills}</div>
        </div>

        <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Zipf's Law word frequency bar chart computed from example text">
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
          <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4 3" />
          <line x1="${padL}" y1="${padT + plotH - (midTick / maxC) * plotH}" x2="${W - padR}" y2="${padT + plotH - (midTick / maxC) * plotH}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4 3" />
          <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#17171c">${maxC}</text>
          <text x="${padL - 8}" y="${(padT + plotH - (midTick / maxC) * plotH + 4).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#4b4b58">${midTick}</text>
          <text x="${padL - 8}" y="${padT + plotH + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#4b4b58">0</text>
          ${bars}
          <polyline points="${curvePts}" fill="none" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="5 3" opacity="0.85" />
          <text x="${W - padR - 2}" y="${padT - 12}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#e11d48">exact count · freq ∝ 1 / rank</text>
        </svg>
        <figcaption class="chart-note">📝 <strong>Verify it yourself:</strong> Count <mark class="zipf-sw">the</mark> above — it appears <strong>${counts['the'] || 0}×</strong>! Fully <strong>${stopPct}%</strong> of this real passage is glue stopwords, forming the steep Zipf drop-off.</figcaption>
      </figure>
    `;
  }

  /* 3. POS Ambiguity Branching Diagram (World 2 & Doc 02) */
  function posAmbiguityDiagram() {
    return `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>Context Disambiguation Graph</strong>
          <span class="chart-pill">Same word, 2 tags</span>
        </div>
        <svg viewBox="0 0 540 165" class="chart-svg" role="img" aria-label="POS ambiguity context branching diagram">
          <defs>
            <marker id="arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#17171c" />
            </marker>
          </defs>
          <!-- Center ambiguous word -->
          <rect x="195" y="56" width="150" height="52" rx="14" fill="#facc15" stroke="#17171c" stroke-width="2.5" />
          <text x="270" y="80" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700" fill="#17171c">"book"</text>
          <text x="270" y="98" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="700" fill="#17171c">ambiguous token</text>

          <!-- Left branch: VERB -->
          <path d="M 195 72 L 152 44" stroke="#17171c" stroke-width="2" marker-end="url(#arr-ink)" />
          <rect x="10" y="14" width="138" height="54" rx="12" fill="#dcfce7" stroke="#17171c" stroke-width="2" />
          <text x="79" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#166534">left: "I" / "we"</text>
          <text x="79" y="54" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" fill="#166534">→ VERB (action)</text>

          <!-- Right branch: NOUN -->
          <path d="M 345 72 L 388 44" stroke="#17171c" stroke-width="2" marker-end="url(#arr-ink)" />
          <rect x="392" y="14" width="138" height="54" rx="12" fill="#dbeafe" stroke="#17171c" stroke-width="2" />
          <text x="461" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#1e40af">left: "a" / "the"</text>
          <text x="461" y="54" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700" fill="#1e40af">→ NOUN (object)</text>

          <!-- Bottom examples -->
          <rect x="10" y="114" width="235" height="36" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="1.5" stroke-dasharray="4 3" />
          <text x="127" y="136" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#17171c">"I [book] a flight"</text>

          <rect x="295" y="114" width="235" height="36" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="1.5" stroke-dasharray="4 3" />
          <text x="412" y="136" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#17171c">"read a [book] tonight"</text>
        </svg>
        <figcaption class="chart-note">💡 <strong>Why look left &amp; right?</strong> A static dictionary sees two meanings for "book" — HMMs, CRFs, and Transformers inspect neighboring tags to pick the right branch.</figcaption>
      </figure>
    `;
  }

  /* 4. IDF Logarithmic Decay Curve SVG (World 3 & Doc 03) */
  function idfDecayCurve() {
    const W = 520, H = 200, padL = 44, padR = 24, padT = 22, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const N = 100;
    const pts = [];
    for (let df = 1; df <= N; df += 2) {
      const x = padL + ((df - 1) / (N - 1)) * plotW;
      const idf = Math.log(N / df); // 0 to 4.6
      const y = padT + plotH - (idf / 4.8) * plotH;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const areaPts = `${padL},${padT + plotH} ${pts.join(' ')} ${padL + plotW},${padT + plotH}`;

    const markers = [
      { df: 2, label: '"attention"', col: '#059669', dy: -12 },
      { df: 35, label: '"model"', col: '#d97706', dy: -14 },
      { df: 98, label: '"the" (IDF≈0)', col: '#ef4444', dy: -14 }
    ].map((m) => {
      const x = padL + ((m.df - 1) / (N - 1)) * plotW;
      const idf = Math.log(N / m.df);
      const y = padT + plotH - (idf / 4.8) * plotH;
      const anchor = m.df > 70 ? 'end' : (m.df < 10 ? 'start' : 'middle');
      return `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${m.col}" stroke="#17171c" stroke-width="2" />
        <text x="${x.toFixed(1)}" y="${(y + m.dy).toFixed(1)}" text-anchor="${anchor}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${m.col}">${m.label}</text>
      `;
    }).join('');

    return `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>IDF Rarity Curve — log(N / df) for N = 100 docs</strong>
          <span class="chart-pill">Rare = High Weight</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="IDF logarithmic decay curve">
          <defs>
            <linearGradient id="idf-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.38" />
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          <polygon points="${areaPts}" fill="url(#idf-grad)" />
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
          <polyline points="${pts.join(' ')}" fill="none" stroke="#d97706" stroke-width="3" />
          ${markers}
          <text x="${padL - 8}" y="${padT + 8}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#4b4b58">4.6</text>
          <text x="${padL - 8}" y="${padT + plotH / 2}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#4b4b58">2.3</text>
          <text x="${padL - 8}" y="${padT + plotH}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#4b4b58">0.0</text>
          <text x="${padL + plotW / 2}" y="${H - 10}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" fill="#4b4b58">Document Frequency df(t) — # of docs containing the word</text>
        </svg>
        <figcaption class="chart-note">🎯 <strong>Key Takeaway:</strong> If a word appears in ALL 100 docs, <code>log(100/100) = 0</code>. Unique terms spike sharply, spotlighting what makes a document special.</figcaption>
      </figure>
    `;
  }

  /* 4b. Layman-Friendly Visual Trio for Vector Forge (BoW, N-grams, TF-IDF) */
  function vectorForgeVisuals() {
    const bowSvg = `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>1. Bag of Words — “Throw Words in a Paper Bag!”</strong>
          <span class="chart-pill">Counts only · No order</span>
        </div>
        <svg viewBox="0 0 540 165" class="chart-svg" role="img" aria-label="Bag of words paper bag visual analogy">
          <defs>
            <marker id="vf-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#17171c" /></marker>
          </defs>
          <!-- Input sentence -->
          <rect x="10" y="28" width="142" height="58" rx="12" fill="#fbf8f1" stroke="#17171c" stroke-width="2" />
          <text x="81" y="48" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800" fill="#727282">RAW SENTENCE</text>
          <text x="81" y="70" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#17171c">"cat loves cat"</text>

          <line x1="154" y1="57" x2="188" y2="57" stroke="#17171c" stroke-width="2.5" marker-end="url(#vf-arr)" />

          <!-- Paper bag -->
          <path d="M 196 32 L 210 18 L 288 18 L 302 32 L 308 102 L 190 102 Z" fill="#fde68a" stroke="#17171c" stroke-width="2.2" />
          <text x="249" y="40" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9" font-weight="800" fill="#92400e">SHAKE IT UP</text>
          <rect x="206" y="48" width="38" height="20" rx="5" fill="#fff" stroke="#17171c" stroke-width="1.4" transform="rotate(-8 225 58)" />
          <text x="225" y="61" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" transform="rotate(-8 225 58)">cat</text>
          <rect x="250" y="52" width="44" height="20" rx="5" fill="#fff" stroke="#17171c" stroke-width="1.4" transform="rotate(7 272 62)" />
          <text x="272" y="65" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" transform="rotate(7 272 62)">loves</text>
          <rect x="228" y="75" width="38" height="20" rx="5" fill="#fff" stroke="#17171c" stroke-width="1.4" transform="rotate(5 247 85)" />
          <text x="247" y="88" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" transform="rotate(5 247 85)">cat</text>

          <line x1="312" y1="57" x2="346" y2="57" stroke="#17171c" stroke-width="2.5" marker-end="url(#vf-arr)" />

          <!-- Tally vector -->
          <rect x="352" y="20" width="178" height="78" rx="12" fill="#dbeafe" stroke="#17171c" stroke-width="2" />
          <text x="441" y="38" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="9.5" font-weight="800" fill="#1e3a8a">COUNT VECTOR</text>
          <text x="441" y="60" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="#17171c">cat: 2   loves: 1</text>
          <rect x="392" y="69" width="98" height="20" rx="6" fill="#2563eb" />
          <text x="441" y="83" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fff">[ 2, 1 ]</text>

          <!-- Trap strip -->
          <rect x="10" y="118" width="520" height="36" rx="10" fill="#fff1f2" stroke="#e11d48" stroke-width="1.8" stroke-dasharray="5 3" />
          <text x="270" y="140" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#9f1239">⚠ Catch: "dog bites man" and "man bites dog" BOTH become [1, 1, 1]!</text>
        </svg>
        <figcaption class="chart-note"><strong>Plain English:</strong> A computer can't do math on words, so we count how many times each word shows up. Super fast — it just forgets <em>which word came first</em>.</figcaption>
      </figure>
    `;

    const ngramSvg = `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>2. N-grams — “Reading With 2-Word Glasses”</strong>
          <span class="chart-pill">Fixes local order!</span>
        </div>
        <svg viewBox="0 0 540 132" class="chart-svg" role="img" aria-label="Sliding window bigram diagram">
          <!-- Sentence tokens -->
          <rect x="64" y="18" width="76" height="34" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="2" />
          <text x="102" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">I</text>
          <rect x="158" y="18" width="76" height="34" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="2" />
          <text x="196" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">am</text>
          <rect x="252" y="18" width="76" height="34" rx="9" fill="#fee2e2" stroke="#e11d48" stroke-width="2" />
          <text x="290" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#9f1239">not</text>
          <rect x="346" y="18" width="90" height="34" rx="9" fill="#d1fae5" stroke="#059669" stroke-width="2" />
          <text x="391" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#065f46">happy</text>

          <!-- Bigram brackets -->
          <rect x="60" y="64" width="178" height="24" rx="8" fill="#dbeafe" stroke="#17171c" stroke-width="1.6" />
          <text x="149" y="80" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#1e3a8a">Bigram 1: "I am"</text>

          <rect x="154" y="94" width="178" height="24" rx="8" fill="#ede9fe" stroke="#17171c" stroke-width="1.6" />
          <text x="243" y="110" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#5b21b6">Bigram 2: "am not"</text>

          <rect x="248" y="64" width="192" height="24" rx="8" fill="#fde047" stroke="#17171c" stroke-width="2.2" />
          <text x="344" y="80" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="800" fill="#17171c">★ Bigram 3: "not happy"</text>
        </svg>
        <figcaption class="chart-note"><strong>Plain English:</strong> Instead of reading 1 word at a time (<em>unigram</em>), slide a 2-word frame (<em>bigram</em>) across the sentence. Now <code>"not"</code> stays glued to <code>"happy"</code> so the model knows it's negative!</figcaption>
      </figure>
    `;

    const tfidfStory = `
      <div class="chart-card">
        <div class="chart-head">
          <strong>3. TF-IDF — “The 100-Essay Classroom Test”</strong>
          <span class="chart-pill" style="background:#fde047;">Frequent here × Rare everywhere</span>
        </div>
        <p class="lab-hint" style="margin-bottom:10px;">
          Imagine you have <strong>100 student essays</strong> in a folder, and you want to guess what <strong>Essay #1</strong> is about using just ONE word:
        </p>
        <div class="tfidf-story-grid">
          <div class="tfidf-mini-box" style="background:#f1f5f9;">
            <strong>“the”</strong>
            <small>In Essay #1: <b>10 times</b> (high TF)</small>
            <small>In all essays: <b>100 / 100</b> (common!)</small>
            <div class="tfidf-score-tag" style="background:#94a3b8;color:#fff;">IDF = log(100/100) = <b>0.0</b></div>
            <span class="tfidf-verdict">Tells us nothing 🤷</span>
          </div>
          <div class="tfidf-mini-box" style="background:#fef3c7;">
            <strong>“model”</strong>
            <small>In Essay #1: <b>3 times</b> (medium TF)</small>
            <small>In all essays: <b>35 / 100</b> (somewhat common)</small>
            <div class="tfidf-score-tag" style="background:#d97706;color:#fff;">IDF = log(100/35) ≈ <b>1.05</b></div>
            <span class="tfidf-verdict">Helpful clue 👍</span>
          </div>
          <div class="tfidf-mini-box" style="background:#d1fae5;">
            <strong>“attention”</strong>
            <small>In Essay #1: <b>5 times</b> (high TF!)</small>
            <small>In all essays: <b>2 / 100</b> (super rare!)</small>
            <div class="tfidf-score-tag" style="background:#059669;color:#fff;">IDF = log(100/2) ≈ <b>3.91</b></div>
            <span class="tfidf-verdict">Signature keyword! 🎯</span>
          </div>
        </div>
        <div class="doc-formula" style="margin:10px 0 4px;font-size:0.84rem;text-align:center;">
          TF-IDF = (How often HERE?) × (How rare EVERYWHERE?)
        </div>
      </div>
    `;

    return `<div class="vf-stack">${bowSvg}${ngramSvg}${tfidfStory}${idfDecayCurve()}</div>`;
  }

  /* 5. Cosine Similarity Angle Gauge SVG (World 4, Lab & Doc 04) */
  function cosineAngleGauge(sim, wordA = 'A', wordB = 'B') {
    const clamped = Math.max(-1, Math.min(1, sim));
    const angleRad = Math.acos(clamped);
    const angleDeg = Math.round((angleRad * 180) / Math.PI);
    const cx = 135, cy = 118, r = 82;
    const bx = cx + r * Math.cos(angleRad);
    const by = cy - r * Math.sin(angleRad);
    const arcR = 34;
    const abx = cx + arcR * Math.cos(angleRad);
    const aby = cy - arcR * Math.sin(angleRad);
    const color = clamped > 0.7 ? '#10b981' : clamped > 0.25 ? '#7c3aed' : clamped < -0.2 ? '#ef4444' : '#f59e0b';

    return `
      <figure class="chart-card chart-compact">
        <div class="chart-head">
          <strong>Angle Gauge: ${esc(wordA)} vs ${esc(wordB)}</strong>
          <span class="chart-pill" style="background:${color};color:#fff;">cos(θ) = ${clamped.toFixed(2)}</span>
        </div>
        <svg viewBox="0 0 270 142" class="chart-svg" role="img" aria-label="Cosine similarity angle gauge">
          <!-- Baseline semicircle -->
          <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="#fbf8f1" stroke="#ddd5c5" stroke-width="2" stroke-dasharray="4 3" />
          <!-- Angle wedge -->
          <path d="M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${abx.toFixed(1)} ${aby.toFixed(1)} L ${cx} ${cy} Z" fill="${color}" fill-opacity="0.24" stroke="${color}" stroke-width="1.5" />
          <!-- Vector A (0 deg) -->
          <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#17171c" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="${cx + r}" cy="${cy}" r="5" fill="#17171c" />
          <text x="${cx + r - 2}" y="${cy + 16}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#17171c">${esc(wordA)}</text>
          <!-- Vector B (theta) -->
          <line x1="${cx}" y1="${cy}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${color}" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5" fill="${color}" stroke="#17171c" stroke-width="1.5" />
          <text x="${bx.toFixed(1)}" y="${(by - 9).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="${color}">${esc(wordB)}</text>
          <circle cx="${cx}" cy="${cy}" r="4" fill="#17171c" />
          <text x="${cx}" y="${cy + 17}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#4b4b58">θ = ${angleDeg}°</text>
        </svg>
      </figure>
    `;
  }

  /* 6. Sentiment Waterfall Chart SVG (Lab & World 5) */
  function sentimentWaterfall(details) {
    if (!details || !details.length) {
      return `<div class="empty-chart-note">📝 Add sentiment words (e.g., <code>amazing</code>, <code>fast</code>, <code>not bad</code>, <code>crash</code>) to plot the cumulative vibe curve!</div>`;
    }
    const W = 500, H = 165, padL = 40, padR = 16, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const steps = [{ label: 'start', cum: 0, delta: 0, negated: false }];
    let running = 0;
    details.forEach((d) => {
      running += d.score;
      steps.push({ label: d.word, cum: running, delta: d.score, negated: d.negated });
    });

    const maxAbs = Math.max(2.5, ...steps.map((s) => Math.abs(s.cum)));
    const yOf = (val) => padT + plotH / 2 - (val / maxAbs) * (plotH / 2 - 6);
    const stepW = plotW / Math.max(1, steps.length - 1);

    const pts = steps.map((s, i) => `${(padL + i * stepW).toFixed(1)},${yOf(s.cum).toFixed(1)}`).join(' ');
    const areaPts = `${padL},${yOf(0).toFixed(1)} ${pts} ${(padL + (steps.length - 1) * stepW).toFixed(1)},${yOf(0).toFixed(1)}`;

    const dots = steps.slice(1).map((s, idx) => {
      const i = idx + 1;
      const x = padL + i * stepW;
      const y = yOf(s.cum);
      const col = s.delta >= 0 ? '#10b981' : '#ef4444';
      return `
        <line x1="${x.toFixed(1)}" y1="${yOf(0).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.6" />
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${col}" stroke="#17171c" stroke-width="1.5" />
        <text x="${x.toFixed(1)}" y="${(y + (s.delta >= 0 ? -9 : 15)).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${col}">${s.delta >= 0 ? '+' : ''}${s.delta.toFixed(1)}</text>
        <text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#17171c">${esc(s.label.slice(0, 8))}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Cumulative sentiment polarity waterfall chart">
        <line x1="${padL}" y1="${yOf(0).toFixed(1)}" x2="${W - padR}" y2="${yOf(0).toFixed(1)}" stroke="#17171c" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.55" />
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
        <polygon points="${areaPts}" fill="#10b981" fill-opacity="0.14" />
        <polyline points="${pts}" fill="none" stroke="#17171c" stroke-width="2.5" stroke-linejoin="round" />
        ${dots}
        <text x="${padL - 6}" y="${padT + 8}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#059669">+${maxAbs.toFixed(1)}</text>
        <text x="${padL - 6}" y="${yOf(0) + 3}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#4b4b58">0</text>
        <text x="${padL - 6}" y="${padT + plotH}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#dc2626">-${maxAbs.toFixed(1)}</text>
      </svg>
    `;
  }

  /* 7. Token Length Histogram SVG (Lab) */
  function tokenLengthChart(tokens) {
    const words = tokens.filter((t) => /[A-Za-z0-9]/.test(t));
    if (!words.length) return `<div class="empty-chart-note">Type a sentence above to see token lengths!</div>`;
    const buckets = [0, 0, 0, 0, 0]; // 1-2, 3-4, 5-6, 7-8, 9+
    words.forEach((w) => {
      const l = w.length;
      if (l <= 2) buckets[0]++;
      else if (l <= 4) buckets[1]++;
      else if (l <= 6) buckets[2]++;
      else if (l <= 8) buckets[3]++;
      else buckets[4]++;
    });
    const labels = ['1–2 ch', '3–4 ch', '5–6 ch', '7–8 ch', '9+ ch'];
    const maxB = Math.max(1, ...buckets);
    const W = 440, H = 148, padL = 32, padB = 30, padT = 18;
    const plotW = W - padL - 16;
    const plotH = H - padT - padB;
    const bw = plotW / 5 - 14;

    const bars = buckets.map((cnt, i) => {
      const x = padL + i * (plotW / 5) + 7;
      const h = (cnt / maxB) * plotH;
      const y = padT + plotH - h;
      const colors = ['#38bdf8', '#2563eb', '#7c3aed', '#d97706', '#e11d48'];
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="6" fill="${colors[i]}" stroke="#17171c" stroke-width="1.5" />
        <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#17171c">${cnt}</text>
        <text x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#4b4b58">${labels[i]}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Token character length histogram">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - 12}" y2="${padT + plotH}" stroke="#17171c" stroke-width="2" />
        ${bars}
      </svg>
    `;
  }

  /* 8. Tokenization Strategy Comparison Bar Chart (Lab & Doc 01) */
  function tokenComparisonChart(wsCount, wpCount, subCount) {
    const data = [
      { label: 'Whitespace', val: wsCount, col: '#64748b' },
      { label: 'Word+Punct', val: wpCount, col: '#2563eb' },
      { label: 'Subword (BPE)', val: subCount, col: '#7c3aed' }
    ];
    const maxV = Math.max(1, wsCount, wpCount, subCount);
    return `
      <div class="mini-compare-bars">
        ${data.map((d) => `
          <div class="bar-row" style="grid-template-columns:112px 1fr 44px;font-size:0.78rem;">
            <strong>${d.label}</strong>
            <div class="bar-track" style="height:12px;"><div class="bar-fill" style="width:${Math.round((d.val / maxV) * 100)}%;background:${d.col};"></div></div>
            <span>${d.val}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* 9. Transformer Self-Attention Heatmap Matrix SVG (Doc 06 & World 6) */
  function attentionHeatmap(mode = 'tired') {
    const tokens = ['The', 'animal', "didn't", 'cross', 'street', 'it', mode];
    const rows = mode === 'tired'
      ? [
          [0.55, 0.30, 0.05, 0.03, 0.02, 0.03, 0.02],
          [0.18, 0.48, 0.08, 0.06, 0.04, 0.06, 0.10],
          [0.05, 0.12, 0.50, 0.22, 0.04, 0.03, 0.04],
          [0.04, 0.20, 0.14, 0.34, 0.20, 0.04, 0.04],
          [0.06, 0.06, 0.05, 0.24, 0.48, 0.06, 0.05],
          [0.03, 0.62, 0.02, 0.03, 0.05, 0.07, 0.18], // "it" -> animal!
          [0.02, 0.44, 0.04, 0.04, 0.03, 0.28, 0.15]
        ]
      : [
          [0.55, 0.30, 0.05, 0.03, 0.02, 0.03, 0.02],
          [0.18, 0.50, 0.08, 0.08, 0.05, 0.06, 0.05],
          [0.05, 0.12, 0.50, 0.22, 0.04, 0.03, 0.04],
          [0.04, 0.16, 0.12, 0.34, 0.24, 0.05, 0.05],
          [0.05, 0.05, 0.03, 0.18, 0.45, 0.08, 0.16],
          [0.02, 0.06, 0.02, 0.04, 0.64, 0.06, 0.16], // "it" -> street!
          [0.02, 0.04, 0.02, 0.04, 0.52, 0.24, 0.12]
        ];
    const cell = 36, padL = 56, padT = 30;
    const W = padL + tokens.length * cell + 16;
    const H = padT + tokens.length * cell + 12;

    const cells = rows.map((row, ri) =>
      row.map((val, ci) => {
        const x = padL + ci * cell;
        const y = padT + ri * cell;
        const highlightRow = ri === 5;
        const alpha = Math.min(1, 0.08 + val * 1.25);
        const col = highlightRow ? `rgba(8, 145, 178, ${alpha.toFixed(2)})` : `rgba(124, 58, 237, ${(alpha * 0.72).toFixed(2)})`;
        const txtCol = val > 0.38 ? '#ffffff' : '#17171c';
        return `
          <rect x="${x}" y="${y}" width="${cell - 3}" height="${cell - 3}" rx="5" fill="${col}" stroke="${highlightRow ? '#17171c' : 'rgba(23,23,28,0.2)'}" stroke-width="${highlightRow ? 1.6 : 1}" />
          <text x="${x + (cell - 3) / 2}" y="${y + (cell - 3) / 2 + 3.5}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${txtCol}">${val.toFixed(2)}</text>
        `;
      }).join('')
    ).join('');

    const headers = tokens.map((t, i) => `
      <text x="${padL + i * cell + (cell - 3) / 2}" y="${padT - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#17171c">${t}</text>
      <text x="${padL - 8}" y="${padT + i * cell + (cell - 3) / 2 + 3.5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="${i === 5 ? '700' : '500'}" fill="${i === 5 ? '#0891b2' : '#4b4b58'}">${t}</text>
    `).join('');

    return `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>Self-Attention Weight Matrix — ending in "${mode}"</strong>
          <span class="chart-pill" style="background:#0891b2;color:#fff;">Row "it" sums to 1.00</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="chart-svg" style="max-width:460px;margin:0 auto;display:block;" role="img" aria-label="Self-attention heatmap matrix">
          ${headers}
          ${cells}
        </svg>
        <figcaption class="chart-note">🔥 <strong>Look at row <code>it</code> (teal border):</strong> Changing just the last token flips the hottest attention cell from <strong>animal (0.62)</strong> to <strong>street (0.64)</strong>!</figcaption>
      </figure>
    `;
  }

  /* 10. Hallucination vs Grounded RAG Pipeline SVG (Doc 06) */
  function hallucinationFlow() {
    return `
      <figure class="chart-card">
        <div class="chart-head">
          <strong>Why LLMs Hallucinate — &amp; How Grounding Fixes It</strong>
          <span class="chart-pill">Please Don't Hallucinate!</span>
        </div>
        <svg viewBox="0 0 540 165" class="chart-svg" role="img" aria-label="Comparison of ungrounded LLM vs RAG-grounded pipeline">
          <defs>
            <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#dc2626" /></marker>
            <marker id="arr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#059669" /></marker>
          </defs>
          <!-- Row 1: Naive -->
          <text x="14" y="24" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#dc2626">NAIVE LLM (NO GROUNDING)</text>
          <rect x="14" y="34" width="120" height="36" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="2" />
          <text x="74" y="56" text-anchor="middle" font-size="11" font-weight="700">User Question</text>
          <line x1="134" y1="52" x2="180" y2="52" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)" />
          <rect x="184" y="34" width="150" height="36" rx="9" fill="#fee2e2" stroke="#dc2626" stroke-width="2" />
          <text x="259" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Next-Token Guessing</text>
          <line x1="334" y1="52" x2="380" y2="52" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr-red)" />
          <rect x="384" y="34" width="142" height="36" rx="9" fill="#fee2e2" stroke="#17171c" stroke-width="2" />
          <text x="455" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">⚠ Confident Fiction</text>

          <!-- Row 2: Grounded -->
          <text x="14" y="102" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#059669">GROUNDED AI (RAG + VERIFY)</text>
          <rect x="14" y="112" width="102" height="36" rx="9" fill="#fbf8f1" stroke="#17171c" stroke-width="2" />
          <text x="65" y="134" text-anchor="middle" font-size="11" font-weight="700">Question</text>
          <line x1="116" y1="130" x2="146" y2="130" stroke="#059669" stroke-width="2.5" marker-end="url(#arr-ok)" />
          <rect x="150" y="112" width="114" height="36" rx="9" fill="#dbeafe" stroke="#17171c" stroke-width="2" />
          <text x="207" y="134" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">Retrieve Docs</text>
          <line x1="264" y1="130" x2="294" y2="130" stroke="#059669" stroke-width="2.5" marker-end="url(#arr-ok)" />
          <rect x="298" y="112" width="106" height="36" rx="9" fill="#dcfce7" stroke="#17171c" stroke-width="2" />
          <text x="351" y="134" text-anchor="middle" font-size="11" font-weight="700" fill="#166534">Grounded LLM</text>
          <line x1="404" y1="130" x2="434" y2="130" stroke="#059669" stroke-width="2.5" marker-end="url(#arr-ok)" />
          <rect x="438" y="112" width="88" height="36" rx="9" fill="#10b981" stroke="#17171c" stroke-width="2" />
          <text x="482" y="134" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">✓ Cited</text>
        </svg>
        <figcaption class="chart-note">🛡️ <strong>Takeaway:</strong> Pair low temperature (0.0–0.3) with real retrieved context and source citations so fluent language models stay truthful.</figcaption>
      </figure>
    `;
  }

  return {
    pipelineStages,
    zipfCurve,
    posAmbiguityDiagram,
    idfDecayCurve,
    vectorForgeVisuals,
    cosineAngleGauge,
    sentimentWaterfall,
    tokenLengthChart,
    tokenComparisonChart,
    attentionHeatmap,
    hallucinationFlow
  };
})();
