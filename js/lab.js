/* =========================================================================
   LexiQuest — Live Interactive NLP Lab (v2 + SVG Graphs & Angle Gauge)
   ========================================================================= */

window.NLPTools = (() => {
  const { stopwords, negations, sentimentLexicon } = window.NLP_DATA;

  function tokenize(text, lowercase = false) {
    const raw = (lowercase ? text.toLowerCase() : text).trim();
    if (!raw) return [];
    return raw.match(/[A-Za-z0-9]+(?:'[A-Za-z]+)?|[^\sA-Za-z0-9]/g) || [];
  }

  function subwordChunk(tokens) {
    const out = [];
    const suffixes = ['ing', 'tion', 'ment', 'ness', 'able', 'ible', 'ed', 'er', 'ly', 'es'];
    tokens.forEach((tok) => {
      if (tok.length <= 5 || /^[^A-Za-z0-9]+$/.test(tok)) { out.push(tok); return; }
      const match = suffixes.find((s) => tok.toLowerCase().endsWith(s) && tok.length - s.length >= 3);
      if (match) {
        out.push(tok.slice(0, tok.length - match.length));
        out.push('##' + tok.slice(tok.length - match.length));
      } else {
        const mid = Math.ceil(tok.length / 2);
        out.push(tok.slice(0, mid));
        out.push('##' + tok.slice(mid));
      }
    });
    return out;
  }

  function simpleStem(word) {
    const w = word.toLowerCase();
    if (w.length <= 3) return w;
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'i';
    if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
    if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('ly') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
    return w;
  }

  function analyzeSentiment(tokens) {
    let total = 0;
    const details = [];
    for (let i = 0; i < tokens.length; i++) {
      const w = tokens[i].toLowerCase();
      if (sentimentLexicon[w] !== undefined) {
        let score = sentimentLexicon[w];
        const prev1 = tokens[i - 1] ? tokens[i - 1].toLowerCase() : '';
        const prev2 = tokens[i - 2] ? tokens[i - 2].toLowerCase() : '';
        const negated = negations.has(prev1) || negations.has(prev2);
        if (negated) score = -score * 0.75;
        total += score;
        details.push({ word: tokens[i], score, negated });
      }
    }
    const label = total > 0.6 ? 'Positive' : total < -0.6 ? 'Negative' : 'Neutral';
    const pct = Math.max(-100, Math.min(100, (total / 4) * 100));
    return { total, label, pct, details };
  }

  function isStopword(tok, keepNegations = true) {
    const low = tok.toLowerCase();
    if (keepNegations && negations.has(low)) return false;
    return stopwords.has(low);
  }

  function countNgrams(tokens, n) {
    const words = tokens.filter((t) => /[A-Za-z0-9]/.test(t)).map((t) => t.toLowerCase());
    const map = {};
    for (let i = 0; i <= words.length - n; i++) {
      const gram = words.slice(i, i + n).join(' ');
      map[gram] = (map[gram] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 7);
  }

  function cosine(a, b) {
    let dot = 0, ma = 0, mb = 0;
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; ma += a[i] * a[i]; mb += b[i] * b[i]; }
    return (!ma || !mb) ? 0 : dot / (Math.sqrt(ma) * Math.sqrt(mb));
  }

  return { tokenize, subwordChunk, simpleStem, analyzeSentiment, isStopword, countNgrams, cosine };
})();

window.NLPLab = (() => {
  let activeN = 1;
  let badgeEarnedOnce = false;
  let selectedSimWord = 'queen';

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function render() {
    const area = document.getElementById('lab-textarea');
    if (!area) return;
    const text = area.value;
    const lower = document.getElementById('lab-lowercase').checked;
    const hiStop = document.getElementById('lab-stopwords').checked;
    const keepNot = document.getElementById('lab-keep-not').checked;

    const wsTokens = text.trim() ? text.trim().split(/\s+/) : [];
    const tokens = window.NLPTools.tokenize(text, lower);
    const subwords = window.NLPTools.subwordChunk(tokens);

    // 1. Tokens + comparison bar chart
    document.getElementById('lab-tok-stats').textContent = `${tokens.length} word · ${subwords.length} subwords`;
    const cmp = document.getElementById('lab-tok-compare');
    if (cmp && window.NLPCharts) cmp.innerHTML = window.NLPCharts.tokenComparisonChart(wsTokens.length, tokens.length, subwords.length);

    document.getElementById('lab-word-tokens').innerHTML = tokens.length
      ? tokens.map((t) => `<span class="tok-chip ${/^[^A-Za-z0-9]+$/.test(t) ? 'punct' : ''}">${esc(t)}</span>`).join('')
      : '<span class="lab-hint">Type above to tokenize...</span>';
    document.getElementById('lab-subword-tokens').innerHTML = subwords.map((t) =>
      `<span class="tok-chip subword">${esc(t)}</span>`
    ).join('');

    // 2. Stopwords, Stemmer & Token Length Histogram
    const wordOnly = tokens.filter((t) => /[A-Za-z0-9]/.test(t));
    let keptCount = 0;
    document.getElementById('lab-clean-tokens').innerHTML = wordOnly.map((t) => {
      const stop = window.NLPTools.isStopword(t, keepNot);
      if (stop && hiStop) return `<span class="tok-chip stop">${esc(t)}</span>`;
      if (!stop) keptCount++;
      const stem = window.NLPTools.simpleStem(t);
      const arrow = stem !== t.toLowerCase() ? ` → ${esc(stem)}` : '';
      return `<span class="tok-chip ${stop ? '' : 'kept'}">${esc(t)}${arrow}</span>`;
    }).join('');
    document.getElementById('lab-clean-stats').textContent = `${keptCount} / ${wordOnly.length} kept`;
    const lenEl = document.getElementById('lab-len-chart');
    if (lenEl && window.NLPCharts) lenEl.innerHTML = window.NLPCharts.tokenLengthChart(tokens);

    // 3. Sentiment + Waterfall Chart
    const sent = window.NLPTools.analyzeSentiment(tokens);
    document.getElementById('lab-sent-badge').textContent = `${sent.label} (${sent.total >= 0 ? '+' : ''}${sent.total.toFixed(1)})`;
    const fill = document.getElementById('lab-vibe-fill');
    if (sent.pct >= 0) {
      fill.style.left = '50%';
      fill.style.width = `${sent.pct / 2}%`;
      fill.style.background = '#10b981';
    } else {
      fill.style.left = `${50 + sent.pct / 2}%`;
      fill.style.width = `${Math.abs(sent.pct) / 2}%`;
      fill.style.background = '#ef4444';
    }
    const wf = document.getElementById('lab-sent-waterfall');
    if (wf && window.NLPCharts) wf.innerHTML = window.NLPCharts.sentimentWaterfall(sent.details);

    document.getElementById('lab-sent-summary').textContent = sent.details.length
      ? `Detected ${sent.details.length} sentiment signal(s). Cumulative polarity updates left-to-right above.`
      : 'No lexicon keywords found yet — try adding words like "great", "slow", "not bad", or "amazing".';
    document.getElementById('lab-sent-chips').innerHTML = sent.details.map((d) =>
      `<span class="tok-chip ${d.score >= 0 ? 'pos' : 'neg'}">${esc(d.word)} ${d.negated ? '(flipped!)' : ''} ${d.score >= 0 ? '+' : ''}${d.score.toFixed(1)}</span>`
    ).join('');

    // 4. N-grams
    const grams = window.NLPTools.countNgrams(tokens, activeN);
    const maxG = grams.length ? grams[0][1] : 1;
    document.getElementById('lab-ngram-bars').innerHTML = grams.length
      ? grams.map(([g, c]) => `
        <div class="bar-row">
          <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(g)}</strong>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c / maxG) * 100)}%;background:#2563eb;"></div></div>
          <span>${c}×</span>
        </div>
      `).join('')
      : '<span class="lab-hint">Enter a few words to compute N-grams.</span>';
  }

  function renderSimilarity() {
    const sel = document.getElementById('lab-sim-select');
    const out = document.getElementById('lab-sim-results');
    const gauge = document.getElementById('lab-sim-gauge');
    if (!sel || !out) return;
    const anchor = sel.value;
    const words = window.NLP_DATA.wordVectors;
    const ranked = Object.entries(words)
      .filter(([k]) => k !== anchor)
      .map(([k, info]) => ({ word: k, group: info.group, sim: window.NLPTools.cosine(words[anchor].vec, info.vec) }))
      .sort((a, b) => b.sim - a.sim)
      .slice(0, 8);

    if (!ranked.some((r) => r.word === selectedSimWord)) selectedSimWord = ranked[0].word;
    const activeItem = ranked.find((r) => r.word === selectedSimWord) || ranked[0];
    if (gauge && window.NLPCharts) {
      gauge.innerHTML = window.NLPCharts.cosineAngleGauge(activeItem.sim, anchor, activeItem.word);
    }

    out.innerHTML = ranked.map((r) => {
      const pct = Math.max(0, Math.round(r.sim * 100));
      const col = r.sim > 0.7 ? '#10b981' : r.sim > 0.25 ? '#7c3aed' : '#9ca3af';
      return `
        <button type="button" class="sim-card ${r.word === selectedSimWord ? 'active' : ''}" data-word="${esc(r.word)}" style="text-align:left;">
          <div class="sim-card-top">
            <span>${esc(r.word)}</span>
            <span>${r.sim.toFixed(2)}</span>
          </div>
          <div class="bar-track" style="height:10px;"><div class="bar-fill" style="width:${pct}%;background:${col};"></div></div>
          <div style="font-size:0.7rem;color:var(--ink-muted);margin-top:4px;font-weight:700;">${esc(r.group)}</div>
        </button>
      `;
    }).join('');

    out.querySelectorAll('.sim-card').forEach((card) => {
      card.onclick = () => {
        window.SFX.click();
        selectedSimWord = card.dataset.word;
        renderSimilarity();
      };
    });
  }

  function init() {
    const area = document.getElementById('lab-textarea');
    if (!area) return;
    const triggerBadge = () => {
      if (!badgeEarnedOnce) {
        badgeEarnedOnce = true;
        if (window.App) window.App.unlockBadge('lab-scientist');
      }
    };
    area.addEventListener('input', () => { render(); triggerBadge(); });
    ['lab-lowercase', 'lab-stopwords', 'lab-keep-not'].forEach((id) => {
      document.getElementById(id).addEventListener('change', render);
    });
    document.querySelectorAll('.lab-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SFX.click();
        area.value = btn.dataset.text;
        render();
        triggerBadge();
      });
    });
    document.querySelectorAll('.mini-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        window.SFX.click();
        activeN = Number(tab.dataset.n);
        document.querySelectorAll('.mini-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        render();
      });
    });
    const sel = document.getElementById('lab-sim-select');
    if (sel) {
      sel.innerHTML = Object.keys(window.NLP_DATA.wordVectors).map((w) => `<option value="${w}">${w}</option>`).join('');
      sel.addEventListener('change', () => { window.SFX.click(); renderSimilarity(); });
    }
    render();
    renderSimilarity();
  }

  return { init, render };
})();
