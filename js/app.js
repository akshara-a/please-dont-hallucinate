/* =========================================================================
   LexiQuest — App Shell (Score-Free Hands-On Learning Edition)
   ========================================================================= */

window.App = (() => {
  const STORAGE_KEY = 'lexiquest_state_v2';

  const defaultState = () => ({
    teacherMode: false,
    projectorMode: false,
    worldsDone: [],
    conceptsCleared: [],
    badges: [],
    activeDocId: 'doc-01'
  });

  let progress = loadState();
  let activeArchIdx = 0;
  let activeConceptFilter = 'all';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...defaultState(), ...JSON.parse(raw) };
    } catch (_) {}
    return defaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {}
  }

  function toast(msg) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.25s'; }, 2700);
    setTimeout(() => t.remove(), 3000);
  }

  function completedCount() { return (progress.worldsDone || []).length; }
  function isWorldDone(worldId) { return (progress.worldsDone || []).includes(worldId); }

  function isUnlocked(worldIndex) {
    if (progress.teacherMode || worldIndex === 0) return true;
    const prev = window.NLP_DATA.worlds[worldIndex - 1];
    return isWorldDone(prev.id);
  }

  function unlockBadge(badgeId) {
    if (progress.badges.includes(badgeId)) return;
    if (!window.NLP_DATA.badges.some((x) => x.id === badgeId)) return;
    progress.badges.push(badgeId);
    saveState();
    const b = window.NLP_DATA.badges.find((x) => x.id === badgeId);
    if (b) toast(`Badge Unlocked: ${b.icon} ${b.title}!`);
    renderAllHud();
    renderBadges();
  }

  function recordConceptCleared(worldId, roundIndex) {
    const key = `${worldId}:${roundIndex}`;
    if (!Array.isArray(progress.conceptsCleared)) progress.conceptsCleared = [];
    if (!progress.conceptsCleared.includes(key)) {
      progress.conceptsCleared.push(key);
      saveState();
      renderConceptArcade();
    }
  }

  function recordWorldComplete(worldId) {
    if (!Array.isArray(progress.worldsDone)) progress.worldsDone = [];
    if (!progress.worldsDone.includes(worldId)) progress.worldsDone.push(worldId);
    saveState();
    unlockBadge('first-steps');
    unlockBadge(`${worldId}-clear`);
    if (completedCount() === window.NLP_DATA.worlds.length) unlockBadge('grandmaster');
    renderAllHud();
    renderWorldGrids();
    renderBadges();
  }

  function showView(name) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${name}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.view === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openDoc(docId) {
    progress.activeDocId = docId;
    saveState();
    renderDocs();
    showView('docs');
  }

  function renderAllHud() {
    const done = completedCount();
    const totalW = window.NLP_DATA.worlds.length;
    const pct = Math.round((done / totalW) * 100);

    const homeExp = document.getElementById('home-explored');
    if (homeExp) homeExp.textContent = `${done} / ${totalW}`;
    document.getElementById('home-badges').textContent = `${progress.badges.length} / ${window.NLP_DATA.badges.length}`;

    const jt = document.getElementById('journey-progress-text');
    if (jt) jt.textContent = `${done} / ${totalW} Worlds Explored`;
    document.getElementById('overall-progress-fill').style.width = `${pct}%`;

    const arc = document.getElementById('mastery-ring-arc');
    const ringPct = document.getElementById('ring-pct');
    if (arc && ringPct) {
      const circ = 220;
      arc.setAttribute('stroke-dashoffset', String(Math.round(circ - (pct / 100) * circ)));
      ringPct.textContent = `${pct}%`;
    }

    const qExp = document.getElementById('quest-explored-total');
    if (qExp) qExp.textContent = `${done} / ${totalW}`;
    document.getElementById('quest-completed-total').textContent = `${done} of ${totalW} worlds explored`;
    document.getElementById('badges-count-big').textContent = `${progress.badges.length} / ${window.NLP_DATA.badges.length}`;

    const tBtn = document.getElementById('btn-teacher');
    const tBanner = document.getElementById('teacher-banner');
    tBtn.classList.toggle('active', progress.teacherMode);
    tBtn.setAttribute('aria-pressed', String(progress.teacherMode));
    tBanner.classList.toggle('hidden', !progress.teacherMode);
    document.body.classList.toggle('projector-mode', progress.projectorMode);
    document.getElementById('btn-sound').textContent = window.SFX.isEnabled() ? '🔊' : '🔇';
  }

  function renderArchMap() {
    if (!window.NLPCharts) return;
    const stages = window.NLPCharts.pipelineStages();
    const flow = document.getElementById('arch-flow');
    const note = document.getElementById('arch-note');
    if (!flow || !note) return;

    flow.innerHTML = stages.map((st, i) => `
      <button type="button" class="arch-node ${i === activeArchIdx ? 'active' : ''}" data-idx="${i}" style="--n-color:${st.color};">
        <span class="stage-num">${st.num}</span>
        <strong>${st.name}</strong>
        <small>${st.sub}</small>
      </button>
    `).join('');

    const cur = stages[activeArchIdx];
    note.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <span><strong>Stage ${cur.num} — ${cur.name}:</strong> ${cur.note}</span>
        <button class="btn btn-primary btn-sm" id="arch-jump-btn" style="background:${cur.color};">Play ${cur.name} →</button>
      </div>
    `;
    const jump = document.getElementById('arch-jump-btn');
    if (jump) jump.onclick = () => {
      if (!isUnlocked(activeArchIdx)) {
        toast('Turn on Teacher Mode or explore earlier worlds to jump ahead!');
        return;
      }
      window.GameEngine.startWorld(cur.id);
    };

    flow.querySelectorAll('.arch-node').forEach((b) => {
      b.onclick = () => { window.SFX.click(); activeArchIdx = Number(b.dataset.idx); renderArchMap(); };
    });
  }

  function renderHomeGraphs() {
    const grid = document.getElementById('home-graph-grid');
    if (!grid || !window.NLPCharts) return;
    grid.innerHTML = window.NLPCharts.zipfCurve() + window.NLPCharts.attentionHeatmap('tired');
  }

  function worldCardHtml(w, idx) {
    const unlocked = isUnlocked(idx);
    const done = isWorldDone(w.id);
    return `
      <article class="world-card ${unlocked ? '' : 'locked'}" style="--w-color:${w.color};">
        <div class="world-card-top">
          <span class="world-num">${w.num}</span>
          <span class="world-emoji" aria-hidden="true">${w.emoji}</span>
        </div>
        <div class="world-card-body">
          <span class="world-topic">${w.topic}</span>
          <h3>${w.title}</h3>
          <p class="world-desc">${w.description}</p>
          <div class="world-meta">
            <span>${done ? '✅ Explored' : (unlocked ? 'Ready to play' : '🔒 Locked')}</span>
            <span>${w.rounds.length} activities · ${w.time}</span>
          </div>
        </div>
        <div class="world-card-foot">
          <button class="btn ${unlocked ? 'btn-primary' : 'btn-secondary'}" data-play="${w.id}" ${unlocked ? '' : 'disabled'} style="${unlocked ? `background:${w.color};` : ''}">
            ${unlocked ? (done ? 'Replay' : 'Play World →') : '🔒 Explore prev'}
          </button>
          <button class="btn btn-secondary btn-sm" data-doc="${w.docId}" title="Read Learning Guide & Graphs">Doc</button>
        </div>
      </article>
    `;
  }

  function renderWorldGrids() {
    const html = window.NLP_DATA.worlds.map((w, i) => worldCardHtml(w, i)).join('');
    ['home-world-grid', 'quest-world-grid'].forEach((id) => {
      const container = document.getElementById(id);
      if (!container) return;
      container.innerHTML = html;
      container.querySelectorAll('[data-play]').forEach((btn) => {
        btn.onclick = () => { window.SFX.click(); window.GameEngine.startWorld(btn.dataset.play); };
      });
      container.querySelectorAll('[data-doc]').forEach((btn) => {
        btn.onclick = () => { window.SFX.click(); openDoc(btn.dataset.doc); };
      });
    });
  }

  function renderHeroDemo() {
    const input = document.getElementById('hero-input');
    if (!input) return;
    const text = input.value;
    const tokens = window.NLPTools.tokenize(text);
    const wordOnly = tokens.filter((t) => /[A-Za-z0-9]/.test(t));
    const kept = wordOnly.filter((t) => !window.NLPTools.isStopword(t, true));
    const reduction = wordOnly.length ? Math.round(((wordOnly.length - kept.length) / wordOnly.length) * 100) : 0;
    const sent = window.NLPTools.analyzeSentiment(tokens);
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    document.getElementById('hero-token-count').textContent = `${tokens.length} tokens`;
    document.getElementById('hero-tokens').innerHTML = tokens.slice(0, 14).map((t) =>
      `<span class="tok-chip ${/^[^A-Za-z0-9]+$/.test(t) ? 'punct' : ''}">${esc(t)}</span>`
    ).join('') + (tokens.length > 14 ? `<span class="tok-chip">+${tokens.length - 14}</span>` : '');

    document.getElementById('hero-reduction').textContent = `${reduction}% smaller`;
    document.getElementById('hero-clean').innerHTML = kept.slice(0, 10).map((t) => `<span class="tok-chip kept">${esc(t)}</span>`).join('');
    document.getElementById('hero-vibe-label').textContent = `${sent.label} (${sent.total >= 0 ? '+' : ''}${sent.total.toFixed(1)})`;

    const fill = document.getElementById('hero-vibe-fill');
    if (sent.pct >= 0) { fill.style.left = '50%'; fill.style.width = `${sent.pct / 2}%`; fill.style.background = '#10b981'; }
    else { fill.style.left = `${50 + sent.pct / 2}%`; fill.style.width = `${Math.abs(sent.pct) / 2}%`; fill.style.background = '#ef4444'; }

    const hasSarcasm = /oh great|oh fantastic/i.test(text) && /bad|delay|bug|crash/i.test(text);
    document.getElementById('hero-vibe-note').textContent = hasSarcasm
      ? 'Heads up! Lexicon scores can be fooled by sarcasm — explore World 5 to see why!'
      : (sent.details.some((d) => d.negated)
        ? 'Negation detected! "not" flipped a nearby word\'s polarity.'
        : 'Try "not bad" or click a preset above to test NLP edge cases!');
  }

  function docGraphsFor(docId) {
    if (!window.NLPCharts) return '';
    switch (docId) {
      case 'doc-01': return `<div style="margin:18px 0;">${window.NLPCharts.zipfCurve()}</div>`;
      case 'doc-02': return `<div style="margin:18px 0;">${window.NLPCharts.posAmbiguityDiagram()}</div>`;
      case 'doc-03': return `<div style="margin:18px 0;">${window.NLPCharts.vectorForgeVisuals()}</div>`;
      case 'doc-04': return `<div class="dual-graph-grid" style="margin:18px 0;">${window.NLPCharts.cosineAngleGauge(0.883, 'king', 'queen')}${window.NLPCharts.cosineAngleGauge(0.05, 'king', 'dog')}</div>`;
      case 'doc-05': return `<div style="margin:18px 0;"><figure class="chart-card"><div class="chart-head"><strong>Sentiment Polarity Walkthrough — "Great, not bad!"</strong><span class="chart-pill">Cumulative Score</span></div>${window.NLPCharts.sentimentWaterfall([{ word: 'great', score: 1.8, negated: false }, { word: 'not bad', score: 1.2, negated: true }, { word: 'delay', score: -1.5, negated: false }])}<figcaption class="chart-note">📝 Each word shifts the cumulative line up or down — notice how negation flips polarity before adding!</figcaption></figure></div>`;
      case 'doc-06': return `<div class="dual-graph-grid" style="margin:18px 0;">${window.NLPCharts.attentionHeatmap('tired')}${window.NLPCharts.attentionHeatmap('wide')}</div><div style="margin:18px 0;">${window.NLPCharts.hallucinationFlow()}</div>`;
      case 'doc-07': return `<div style="margin:18px 0;">${window.NLPCharts.hallucinationFlow()}</div>`;
      default: return '';
    }
  }

  function renderDocs(filter = '') {
    const q = filter.trim().toLowerCase();
    const list = window.NLP_DATA.docs.filter((d) => !q || d.title.toLowerCase().includes(q) || d.keywords.toLowerCase().includes(q));
    const nav = document.getElementById('docs-nav-list');
    nav.innerHTML = list.map((d) => `
      <button type="button" class="doc-nav-item ${d.id === progress.activeDocId ? 'active' : ''}" data-id="${d.id}">
        <span class="stage-num">${d.num}</span><span>${d.title}</span>
      </button>
    `).join('') || '<p class="lab-hint">No matching modules.</p>';

    nav.querySelectorAll('.doc-nav-item').forEach((btn) => {
      btn.onclick = () => {
        window.SFX.click();
        progress.activeDocId = btn.dataset.id;
        saveState();
        renderDocs(document.getElementById('docs-search').value);
      };
    });

    const active = window.NLP_DATA.docs.find((d) => d.id === progress.activeDocId) || window.NLP_DATA.docs[0];
    const encodedPath = active.file.split('/').map(encodeURIComponent).join('/');
    const article = document.getElementById('docs-article');
    article.innerHTML = `
      ${active.html}
      ${docGraphsFor(active.id)}
      <div class="doc-footer-actions">
        <a class="btn btn-secondary btn-sm" href="${encodedPath}" target="_blank" rel="noopener">Open Markdown File ↗</a>
        ${active.worldId
          ? `<button class="btn btn-primary btn-sm" id="doc-play-world">Play Related World →</button>`
          : `<button class="btn btn-primary btn-sm" data-view-jump="quests">Explore Quest Map →</button>`}
      </div>
    `;
    const playBtn = document.getElementById('doc-play-world');
    if (playBtn) playBtn.onclick = () => window.GameEngine.startWorld(active.worldId);
    const jumpBtn = article.querySelector('[data-view-jump]');
    if (jumpBtn) jumpBtn.onclick = () => showView(jumpBtn.dataset.viewJump);
  }

  function renderBadges() {
    const grid = document.getElementById('badges-grid');
    grid.innerHTML = window.NLP_DATA.badges.map((b) => {
      const earned = progress.badges.includes(b.id);
      return `
        <div class="badge-card ${earned ? '' : 'locked'}">
          <div class="badge-icon">${b.icon}</div>
          <h4>${b.title}</h4>
          <p>${b.desc}</p>
          <span class="badge-status">${earned ? 'UNLOCKED' : 'EXPLORE TO UNLOCK'}</span>
        </div>
      `;
    }).join('');
  }

  function renderGlossary(filter = '') {
    const q = filter.trim().toLowerCase();
    const items = window.NLP_DATA.glossary.filter((g) => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q));
    document.getElementById('glossary-grid').innerHTML = items.map((g) => `
      <div class="glossary-item"><strong>${g.term}</strong><span>${g.def}</span></div>
    `).join('');
  }

  function renderConceptArcade() {
    const grid = document.getElementById('concept-arcade-grid');
    if (!grid || !window.NLP_DATA.conceptGames) return;
    const clearedSet = new Set(progress.conceptsCleared || []);
    const list = window.NLP_DATA.conceptGames.filter((c) => activeConceptFilter === 'all' || c.worldId === activeConceptFilter);
    grid.innerHTML = list.map((cg) => {
      const done = clearedSet.has(`${cg.worldId}:${cg.roundIndex}`);
      return `
        <button type="button" class="concept-card ${done ? 'done' : ''}" data-wid="${cg.worldId}" data-ri="${cg.roundIndex}" style="--cg-col:${cg.color};">
          <div class="concept-card-top">
            <span class="concept-emoji">${cg.emoji}</span>
            <span class="concept-check">${done ? '✅' : '▶'}</span>
          </div>
          <strong>${cg.title}</strong>
          <small>${cg.concept}</small>
        </button>
      `;
    }).join('');
    grid.querySelectorAll('.concept-card').forEach((card) => {
      card.onclick = () => {
        window.SFX.click();
        window.GameEngine.startConceptGame(card.dataset.wid, Number(card.dataset.ri));
      };
    });
  }

  function launchRandomConcept() {
    const list = window.NLP_DATA.conceptGames;
    const pick = list[Math.floor(Math.random() * list.length)];
    window.SFX.click();
    toast(`🎲 Random Game: ${pick.emoji} ${pick.title}!`);
    window.GameEngine.startConceptGame(pick.worldId, pick.roundIndex);
  }

  function init() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => { window.SFX.click(); showView(btn.dataset.view); });
    });
    document.getElementById('btn-start-quest').addEventListener('click', () => {
      window.SFX.click();
      const next = window.NLP_DATA.worlds.find((w) => !isWorldDone(w.id)) || window.NLP_DATA.worlds[0];
      window.GameEngine.startWorld(next.id);
    });
    document.getElementById('btn-exit-game').addEventListener('click', () => { window.SFX.click(); showView('quests'); });
    document.getElementById('btn-sound').addEventListener('click', () => { window.SFX.toggle(); renderAllHud(); });

    document.getElementById('btn-teacher').addEventListener('click', () => {
      window.SFX.click();
      progress.teacherMode = !progress.teacherMode;
      saveState();
      renderAllHud();
      renderWorldGrids();
      renderArchMap();
      toast(progress.teacherMode ? 'Teacher Mode ON — all worlds unlocked!' : 'Teacher Mode OFF');
    });

    document.getElementById('btn-projector').addEventListener('click', () => {
      window.SFX.click();
      progress.projectorMode = !progress.projectorMode;
      saveState();
      renderAllHud();
    });

    document.getElementById('btn-open-guide').addEventListener('click', () => openDoc('doc-07'));
    document.getElementById('btn-home-teacher-guide').addEventListener('click', () => openDoc('doc-07'));

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (!confirm('Reset explored worlds, concept checkmarks, and badges?')) return;
      progress = defaultState();
      saveState();
      renderAllHud();
      renderWorldGrids();
      renderConceptArcade();
      renderBadges();
      toast('Progress reset cleanly.');
    });

    const heroIn = document.getElementById('hero-input');
    heroIn.addEventListener('input', renderHeroDemo);
    document.querySelectorAll('.hero-demo-card .chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => { window.SFX.click(); heroIn.value = btn.dataset.preset; renderHeroDemo(); });
    });

    document.getElementById('docs-search').addEventListener('input', (e) => renderDocs(e.target.value));
    document.getElementById('glossary-search').addEventListener('input', (e) => renderGlossary(e.target.value));

    const rh = document.getElementById('btn-random-home');
    if (rh) rh.addEventListener('click', launchRandomConcept);
    const rq = document.getElementById('btn-random-quest');
    if (rq) rq.addEventListener('click', launchRandomConcept);

    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        window.SFX.click();
        activeConceptFilter = pill.dataset.wf;
        document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        renderConceptArcade();
      });
    });

    renderAllHud();
    renderArchMap();
    renderHomeGraphs();
    renderWorldGrids();
    renderConceptArcade();
    renderHeroDemo();
    renderDocs();
    renderBadges();
    renderGlossary();
    window.NLPLab.init();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    showView,
    openDoc,
    toast,
    unlockBadge,
    recordConceptCleared,
    recordWorldComplete,
    isTeacherMode: () => progress.teacherMode
  };
})();
