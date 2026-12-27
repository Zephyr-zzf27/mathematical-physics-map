(() => {
  const DATA = window.MATHPHYS_DATA;
  const notesById = new Map(DATA.notes.map(n => [n.id, n]));
  const aliasMap = new Map();
  DATA.notes.forEach(n => {
    aliasMap.set(n.id, n.id);
    (n.aliases || []).forEach(a => aliasMap.set(a, n.id));
  });

  const _urlLang = new URLSearchParams(window.location.search).get('lang');
  let lang = (_urlLang === 'en' || _urlLang === 'zh') ? _urlLang : (localStorage.getItem('mpm_lang') || 'zh');
  const I18N = {
    zh: {
      author: '张泽峰',
      title: '复变函数与数理方程',
      tab_dag: '依赖图谱',
      tab_domain: '复变域着色',
      tab_laplace: 's-平面与传递函数',
      tab_reader: '笔记与图集',
      f_all: '全部 (44)',
      f_complex: '复变八章 (28)',
      f_thread: '主线与复习 (6)',
      f_nuclear: '核物理数理方程 (10)',
      lg_complex: '复变函数',
      lg_thread: '主线',
      lg_nuclear: '核工程数理',
      open_reader: '全文',
      dc_heading: '复变函数域着色',
      dc_preset: '函数',
      dc_fn_rational: '有理函数 (N=4, P=2)',
      dc_fn_essential: '本性奇点 exp(a/z)',
      dc_fn_joukowsky: '茹科夫斯基 z+a²/z',
      dc_fn_sinz: '复正弦 sin(a·z)',
      dc_fn_mobius: '莫比乌斯变换',
      dc_fn_reactor: '反应堆 G₀(s)',
      dc_zoom: '半径 R',
      dc_contours: '等模线与等相线',
      lp_heading: '拉普拉斯 s-平面',
      lp_preset: '极点配置',
      lp_m_underdamped: '欠阻尼共轭',
      lp_m_critical: '临界阻尼',
      lp_m_sub: '亚临界 (ρ < 0)',
      lp_m_sup: '缓发超临界 (ρ > 0)',
      lp_status: '稳定性',
      lp_splane: '复 s-平面极点 (可拖动 ×)',
      lp_time: '时域响应 y(t) = ℒ⁻¹[H(s)]',
      lp_bode: '幅频响应 |H(iω)| 与 ²³⁵U 零功率反应堆传递函数 G₀(iω)',
      fig_gallery: '矢量图集 (NumPy / SciPy)',
      search_ph: '筛选 44 个概念节点...'
    },
    en: {
      author: 'Zefeng Zhang',
      title: 'Complex Analysis & Nuclear PDEs',
      tab_dag: 'Dependency DAG',
      tab_domain: 'Domain Coloring',
      tab_laplace: 'Laplace s-Plane',
      tab_reader: 'Notes & Figures',
      f_all: 'All (44)',
      f_complex: 'Complex Ch.1–8 (28)',
      f_thread: 'Threads (6)',
      f_nuclear: 'Nuclear PDEs (10)',
      lg_complex: 'Complex Analysis',
      lg_thread: 'Threads',
      lg_nuclear: 'Nuclear PDEs',
      open_reader: 'Full',
      dc_heading: 'Domain Coloring',
      dc_preset: 'Function',
      dc_fn_rational: 'Rational (N=4, P=2)',
      dc_fn_essential: 'Essential exp(a/z)',
      dc_fn_joukowsky: 'Joukowsky z+a²/z',
      dc_fn_sinz: 'sin(a·z)',
      dc_fn_mobius: 'Möbius (z-a)/(1-āz)',
      dc_fn_reactor: 'G₀(s) Reactor',
      dc_zoom: 'Radius R',
      dc_contours: 'Modulus & Phase Contours',
      lp_heading: 'Laplace s-Plane',
      lp_preset: 'Poles',
      lp_m_underdamped: 'Underdamped',
      lp_m_critical: 'Critical Damping',
      lp_m_sub: 'Subcritical (ρ < 0)',
      lp_m_sup: 'Delayed Supercritical (ρ > 0)',
      lp_status: 'Stability',
      lp_splane: 'Complex s-Plane (Drag ×)',
      lp_time: 'Time Response y(t) = ℒ⁻¹[H(s)]',
      lp_bode: 'Magnitude |H(iω)| & ²³⁵U Zero-Power Reactor G₀(iω)',
      fig_gallery: 'Vector Figures (NumPy / SciPy)',
      search_ph: 'Filter 44 concept nodes...'
    }
  };

  function nodeTitle(n) { return (lang === 'en' && n.titleEn) ? n.titleEn : n.title; }
  function nodeShort(n) {
    if (lang === 'en') { const s = n.shortEn || n.titleEn || n.id; return s.length > 17 ? s.slice(0, 16) + '…' : s; }
    return n.id.length > 10 ? n.id.slice(0, 10) + '…' : n.id;
  }
  function nodeCat(n) { return (lang === 'en' && n.categoryEn) ? n.categoryEn : n.category; }
  function nodeMd(n) { return (lang === 'en' && n.markdownEn) ? n.markdownEn : n.markdown; }

  function renderFigures() {
    const figGrid = document.getElementById('fig-grid');
    if (!figGrid) return;
    figGrid.innerHTML = '';
    (DATA.figures || []).forEach(f => {
      const capObj = (DATA.figCaptions && DATA.figCaptions[f]) || {};
      const cap = (lang === 'en' ? capObj.en : capObj.zh) || f;
      const fig = document.createElement('figure'); fig.className = 'fig-card';
      fig.innerHTML = `<img src="./figures/${f}" alt="${cap}" loading="lazy" /><figcaption>${cap}</figcaption>`;
      figGrid.appendChild(fig);
    });
  }

  function applyI18n() {
    try { localStorage.setItem('mpm_lang', lang); } catch {}
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (I18N[lang][k]) el.setAttribute('placeholder', I18N[lang][k]);
    });
    const homeEl = document.getElementById('home-link');
    if (homeEl) homeEl.href = `https://zephyr-zzf27.github.io/?lang=${lang}`;
    document.getElementById('stat-pill').textContent = lang === 'zh'
      ? `${DATA.stats.totalNotes} 节点 · ${DATA.stats.totalEdges} 依赖边`
      : `${DATA.stats.totalNotes} Nodes · ${DATA.stats.totalEdges} Edges`;
    document.getElementById('lang-toggle').textContent = lang === 'zh' ? 'EN' : '中文';
    renderFigures();
    buildSidebar(document.getElementById('note-search')?.value || '');
    if (typeof selectNote === 'function' && selectedId) selectNote(selectedId);
    if (activeTab === 'laplace') drawLaplace();
  }

  document.getElementById('lang-toggle').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    applyI18n();
  });
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    drawDAG();
    drawLaplace();
  });

  let activeTab = 'dag';
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === `panel-${activeTab}`));
      if (activeTab === 'dag') { resizeDAG(); drawDAG(); }
      if (activeTab === 'domain') renderDomainColoring();
      if (activeTab === 'laplace') drawLaplace();
    });
  });

  function renderMarkdownInto(container, markdownText) {
    const mathStore = [];
    let safe = markdownText.replace(/\$\$([\s\S]+?)\$\$/g, m => `@@MATHBLOCK_${mathStore.push(m) - 1}@@`);
    safe = safe.replace(/\$([^\$\n]+?)\$/g, m => `@@MATHINLINE_${mathStore.push(m) - 1}@@`);
    safe = safe.replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, (_, target, alias) => {
      const id = aliasMap.get(target.trim());
      const linked = id ? notesById.get(id) : null;
      const label = (alias || (linked ? nodeTitle(linked) : target)).trim();
      return id ? `<a class="wikilink" data-note-id="${id}">${label}</a>` : `<span class="wikilink">${label}</span>`;
    });

    let html = window.marked.parse(safe);
    html = html.replace(/@@MATH(?:BLOCK|INLINE)_(\d+)@@/g, (_, i) => mathStore[Number(i)]);
    container.innerHTML = html;

    container.querySelectorAll('blockquote').forEach(bq => {
      const txt = bq.innerHTML;
      if (txt.includes('[!warning]')) {
        bq.classList.add('callout-warning');
        bq.innerHTML = txt.replace(/\[!warning\]\s*/, lang === 'en' ? '<strong>Note · </strong>' : '<strong>注 · </strong>');
      } else if (txt.includes('[!essence]')) {
        bq.innerHTML = txt.replace(/\[!essence\]\s*/, lang === 'en' ? '<strong>Essence · </strong>' : '<strong>本质 · </strong>');
      } else if (txt.includes('[!link]')) {
        bq.innerHTML = txt.replace(/\[!link\]\s*/, lang === 'en' ? '<strong>Bridge · </strong>' : '<strong>连线 · </strong>');
      }
    });

    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
      });
    }

    container.querySelectorAll('.wikilink[data-note-id]').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); selectNote(el.dataset.noteId); });
    });
  }

  // ==================== TAB 1: DAG ====================
  const dagCanvas = document.getElementById('dag-canvas');
  const dagCtx = dagCanvas.getContext('2d');
  let dagFilter = 'all';
  let selectedId = '拉普拉斯变换与反应堆传递函数';
  if (!notesById.has(selectedId)) selectedId = DATA.notes[0].id;
  let hoveredId = null;

  const nodePos = new Map();
  function computeLayout() {
    const groups = {
      'Ch.1 复数与复平面': 0,
      'Ch.2 解析函数': 1,
      'Ch.3 复积分': 2,
      'Ch.4 级数与奇点': 3,
      'Ch.5 留数与拓扑': 4,
      'Ch.6 共形映射': 5,
      'Ch.7 傅里叶变换': 6,
      'Ch.8 拉普拉斯变换': 7,
      '跨章思想主线': 2.6,
      '复习与错题': 3.6,
      '核工程数理方程': 8,
    };
    const buckets = new Map();
    DATA.notes.forEach(n => {
      const col = groups[n.category] ?? 3;
      const key = n.group === 'thread' ? 'thread' : String(col);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(n);
    });
    DATA.notes.forEach(n => {
      const col = groups[n.category] ?? 3;
      if (n.group === 'thread') {
        const arr = buckets.get('thread');
        nodePos.set(n.id, { x: 160 + arr.indexOf(n) * 235, y: 62 });
      } else if (n.group === 'nuclear') {
        const arr = buckets.get(String(col));
        const idx = arr.indexOf(n);
        nodePos.set(n.id, { x: 1290 + (idx < 5 ? 0 : 1) * 190, y: 165 + (idx % 5) * 108 });
      } else {
        const arr = buckets.get(String(col));
        const spacingY = Math.min(115, 490 / Math.max(1, arr.length));
        const startY = 175 + (470 - (arr.length - 1) * spacingY) * 0.5;
        nodePos.set(n.id, { x: 95 + col * 148, y: startY + arr.indexOf(n) * spacingY });
      }
    });
  }
  computeLayout();

  let cam = { x: 0, y: 0, scale: 0.62 };
  let dragging = false, dragStart = { x: 0, y: 0 };

  function resizeDAG() {
    const rect = dagCanvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    dagCanvas.width = Math.max(300, rect.width) * dpr;
    dagCanvas.height = Math.max(300, rect.height - 48) * dpr;
    dagCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!dagCanvas.dataset.fitted) {
      cam.scale = Math.max(0.50, Math.min(0.92, Math.min((rect.width - 36) / 1560, (rect.height - 80) / 690)));
      cam.x = (rect.width - 1560 * cam.scale) * 0.5 + 12;
      cam.y = 24;
      dagCanvas.dataset.fitted = '1';
    }
  }

  function screenToWorld(sx, sy) { return { x: (sx - cam.x) / cam.scale, y: (sy - cam.y) / cam.scale }; }
  function isVisible(n) { return dagFilter === 'all' || n.group === dagFilter; }

  function nodeColor(n, isDark) {
    if (n.group === 'nuclear') return isDark ? '#D98A54' : '#9A3412';
    if (n.group === 'thread') return isDark ? '#A597D1' : '#5B4B8A';
    return isDark ? '#7DA6D6' : '#123B5D';
  }

  function drawDAG() {
    const dpr = window.devicePixelRatio || 1;
    const W = dagCanvas.width / dpr, H = dagCanvas.height / dpr;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    dagCtx.clearRect(0, 0, W, H);
    dagCtx.save();
    dagCtx.translate(cam.x, cam.y);
    dagCtx.scale(cam.scale, cam.scale);

    // Subtle archival drafting grid
    dagCtx.strokeStyle = isDark ? 'rgba(148,163,184,0.05)' : 'rgba(22,24,29,0.045)';
    dagCtx.lineWidth = 1;
    for (let gx = 0; gx <= 1560; gx += 75) { dagCtx.beginPath(); dagCtx.moveTo(gx, 0); dagCtx.lineTo(gx, 720); dagCtx.stroke(); }
    for (let gy = 0; gy <= 720; gy += 75) { dagCtx.beginPath(); dagCtx.moveTo(0, gy); dagCtx.lineTo(1560, gy); dagCtx.stroke(); }

    const focusId = hoveredId || selectedId;
    const outSet = new Set(), inSet = new Set();
    DATA.edges.forEach(e => {
      if (e.source === focusId) outSet.add(e.target);
      if (e.target === focusId) inSet.add(e.source);
    });

    DATA.edges.forEach(e => {
      const ns = notesById.get(e.source), nt = notesById.get(e.target);
      if (!isVisible(ns) || !isVisible(nt)) return;
      const p1 = nodePos.get(e.source), p2 = nodePos.get(e.target);
      dagCtx.beginPath();
      dagCtx.moveTo(p1.x, p1.y);
      dagCtx.quadraticCurveTo((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5 - 14, p2.x, p2.y);
      if (e.source === focusId) {
        dagCtx.strokeStyle = isDark ? '#7DA6D6' : '#123B5D';
        dagCtx.lineWidth = 2.0;
      } else if (e.target === focusId) {
        dagCtx.strokeStyle = isDark ? '#D98A54' : '#9A3412';
        dagCtx.lineWidth = 2.0;
      } else {
        dagCtx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(107,114,128,0.18)';
        dagCtx.lineWidth = 0.9;
      }
      dagCtx.stroke();
    });

    DATA.notes.forEach(n => {
      if (!isVisible(n)) return;
      const p = nodePos.get(n.id);
      const col = nodeColor(n, isDark);
      const isSel = n.id === selectedId, isHov = n.id === hoveredId;
      const isRel = outSet.has(n.id) || inSet.has(n.id);
      const rad = isSel ? 11.5 : isHov ? 10 : 7.5;

      dagCtx.beginPath();
      dagCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      dagCtx.fillStyle = isSel ? col : (isDark ? '#171A21' : '#FFFFFF');
      dagCtx.fill();
      dagCtx.lineWidth = isSel || isHov || isRel ? 2.4 : 1.5;
      dagCtx.strokeStyle = col;
      dagCtx.stroke();

      const shortLbl = nodeShort(n);
      dagCtx.font = `${isSel || isHov ? '700 11.5px' : '500 10.5px'} Inter, "Microsoft YaHei", sans-serif`;
      dagCtx.textAlign = 'center';
      dagCtx.fillStyle = isSel || isHov ? (isDark ? '#FFFFFF' : '#16181D') : (isRel ? col : (isDark ? '#A3ABB8' : '#4B5563'));
      dagCtx.fillText(shortLbl, p.x, p.y + rad + 15);
    });

    dagCtx.restore();
  }

  function findNodeAt(sx, sy) {
    const w = screenToWorld(sx, sy);
    let best = null, bestD = 24;
    DATA.notes.forEach(n => {
      if (!isVisible(n)) return;
      const p = nodePos.get(n.id);
      const d = Math.hypot(w.x - p.x, w.y - p.y);
      if (d < bestD) { bestD = d; best = n.id; }
    });
    return best;
  }

  dagCanvas.addEventListener('mousedown', e => {
    const rect = dagCanvas.getBoundingClientRect();
    const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) selectNote(hit);
    else { dragging = true; dragStart = { x: e.clientX - cam.x, y: e.clientY - cam.y }; }
  });
  window.addEventListener('mousemove', e => {
    if (dragging) { cam.x = e.clientX - dragStart.x; cam.y = e.clientY - dragStart.y; drawDAG(); return; }
    if (activeTab !== 'dag') return;
    const rect = dagCanvas.getBoundingClientRect();
    if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
      const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
      if (hit !== hoveredId) { hoveredId = hit; dagCanvas.style.cursor = hit ? 'pointer' : 'grab'; drawDAG(); }
    }
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  dagCanvas.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = dagCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const nextScale = Math.max(0.42, Math.min(2.2, cam.scale * (e.deltaY < 0 ? 1.1 : 0.91)));
    cam.x = mx - (mx - cam.x) * (nextScale / cam.scale);
    cam.y = my - (my - cam.y) * (nextScale / cam.scale);
    cam.scale = nextScale;
    drawDAG();
  }, { passive: false });

  document.querySelectorAll('#dag-filters .pill').forEach(p => {
    p.addEventListener('click', () => {
      dagFilter = p.dataset.filter;
      document.querySelectorAll('#dag-filters .pill').forEach(x => x.classList.toggle('active', x === p));
      drawDAG();
    });
  });

  function selectNote(id) {
    const n = notesById.get(id);
    if (!n) return;
    selectedId = id;
    document.getElementById('drawer-cat').textContent = nodeCat(n);
    document.getElementById('drawer-title').textContent = nodeTitle(n);
    const linksEl = document.getElementById('drawer-links');
    const pre = DATA.edges.filter(e => e.target === id).map(e => e.source);
    const post = DATA.edges.filter(e => e.source === id).map(e => e.target);
    linksEl.innerHTML = '';
    pre.slice(0, 6).forEach(pid => {
      const pn = notesById.get(pid);
      const b = document.createElement('button');
      b.className = 'link-chip pre'; b.textContent = `← ${pn ? nodeShort(pn) : pid}`; b.onclick = () => selectNote(pid);
      linksEl.appendChild(b);
    });
    post.slice(0, 6).forEach(cid => {
      const cn = notesById.get(cid);
      const b = document.createElement('button');
      b.className = 'link-chip'; b.textContent = `→ ${cn ? nodeShort(cn) : cid}`; b.onclick = () => selectNote(cid);
      linksEl.appendChild(b);
    });
    const md = nodeMd(n);
    renderMarkdownInto(document.getElementById('drawer-body'), md);

    document.getElementById('reader-meta').innerHTML =
      `<span class="meta-tag">${nodeCat(n)}</span>` + (lang === 'zh' ? (n.tags || []).map(t => `<span class="meta-tag">#${t}</span>`).join('') : '');
    renderMarkdownInto(document.getElementById('reader-body'), md);
    document.querySelectorAll('.note-item').forEach(el => el.classList.toggle('active', el.dataset.noteId === id));
    drawDAG();
  }

  document.getElementById('open-full-reader').addEventListener('click', () => {
    document.querySelector('.tab-btn[data-tab="reader"]').click();
  });

  // ==================== TAB 2: DOMAIN COLORING ====================
  const dcCanvas = document.getElementById('dc-canvas');
  const dcCtx = dcCanvas.getContext('2d');
  let dcMode = 'rational';
  const DC_FORMULAS = {
    rational: 'f(z) = \\frac{(z^2 - a^2)(z - 2 - i)^2}{z^2 + 2 + 2i}',
    essential: 'f(z) = \\exp(a/z)',
    joukowsky: 'w(z) = z + a^2/z',
    sinz: 'f(z) = \\sin(a \\cdot z)',
    mobius: 'f(z) = \\frac{z - a}{1 - \\bar{a} z}',
    reactor: 'G_0(s) = \\left[s\\left(\\Lambda + \\sum_{i=1}^6 \\frac{\\beta_i}{s + \\lambda_i}\\right)\\right]^{-1}'
  };
  function cMul(ar, ai, br, bi) { return [ar * br - ai * bi, ar * bi + ai * br]; }
  function cDiv(ar, ai, br, bi) { const d = br * br + bi * bi + 1e-18; return [(ar * br + ai * bi) / d, (ai * br - ar * bi) / d]; }
  function cExp(r, i) { const er = Math.exp(Math.max(-40, Math.min(40, r))); return [er * Math.cos(i), er * Math.sin(i)]; }
  const BETA_6 = [0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273];
  const LAM_6 = [0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01];

  function evalComplex(x, y, ar, ai) {
    if (dcMode === 'rational') {
      const [z2r, z2i] = cMul(x, y, x, y);
      const [a2r, a2i] = cMul(ar, ai, ar, ai);
      const [p2r, p2i] = cMul(x - 2, y - 1, x - 2, y - 1);
      const [nr, ni] = cMul(z2r - a2r, z2i - a2i, p2r, p2i);
      return cDiv(nr, ni, z2r + 2, z2i + 2);
    }
    if (dcMode === 'essential') { const [qr, qi] = cDiv(ar, ai, x, y); return cExp(qr, qi); }
    if (dcMode === 'joukowsky') { const [a2r, a2i] = cMul(ar, ai, ar, ai); const [qr, qi] = cDiv(a2r, a2i, x, y); return [x + qr, y + qi]; }
    if (dcMode === 'sinz') { const [ur, ui] = cMul(ar, ai, x, y); return [Math.sin(ur) * Math.cosh(ui), Math.cos(ur) * Math.sinh(ui)]; }
    if (dcMode === 'mobius') { const [abr, abi] = cMul(ar, -ai, x, y); return cDiv(x - ar, y - ai, 1 - abr, -abi); }
    let sumR = 0.002, sumI = 0;
    const scale = Math.max(0.2, Math.abs(ar));
    for (let k = 0; k < 6; k++) { const [tr, ti] = cDiv(BETA_6[k] * 120, 0, x + LAM_6[k] * scale, y); sumR += tr; sumI += ti; }
    const [denR, denI] = cMul(x, y, sumR, sumI);
    return cDiv(1, 0, denR, denI);
  }
  function hsvToRgb(h, s, v) {
    const h6 = ((h % 1) + 1) % 1 * 6, i = Math.floor(h6), f = h6 - i;
    const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    return [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i % 6];
  }
  function renderDomainColoring() {
    const wrap = dcCanvas.parentElement;
    const rw = Math.min(720, Math.max(320, Math.floor(wrap.clientWidth - 28)));
    const rh = Math.min(540, Math.max(320, Math.floor(wrap.clientHeight - 28)));
    dcCanvas.width = rw; dcCanvas.height = rh;
    const ar = parseFloat(document.getElementById('dc-a').value);
    const ai = parseFloat(document.getElementById('dc-b').value);
    const R = parseFloat(document.getElementById('dc-zoom').value);
    const showContours = document.getElementById('dc-contours').checked;
    document.getElementById('dc-a-val').textContent = ar.toFixed(2);
    document.getElementById('dc-b-val').textContent = ai.toFixed(2);
    document.getElementById('dc-zoom-val').textContent = R.toFixed(1);
    if (window.katex) window.katex.render(DC_FORMULAS[dcMode], document.getElementById('dc-formula-box'), { displayMode: true, throwOnError: false });

    const img = dcCtx.createImageData(rw, rh), d = img.data, aspect = rw / rh;
    for (let py = 0; py < rh; py++) {
      const y = (1 - 2 * py / rh) * R;
      for (let px = 0; px < rw; px++) {
        const x = (2 * px / rw - 1) * R * aspect;
        const [fr, fi] = evalComplex(x, y, ar, ai);
        const mag = Math.hypot(fr, fi), arg = Math.atan2(fi, fr);
        const hue = (arg + Math.PI) / (2 * Math.PI);
        let val = 0.88;
        if (showContours) {
          const lm = Math.log2(mag + 1e-12), frac = lm - Math.floor(lm);
          val = (0.76 + 0.24 * (1 - Math.pow(Math.abs(2 * frac - 1), 3))) * (0.86 + 0.14 * Math.pow(Math.abs(Math.sin(6 * arg)), 0.14));
        }
        const sat = Math.max(0.28, Math.min(0.74, 0.70 - 0.14 * Math.exp(-mag * 1.4)));
        const [r, g, b] = hsvToRgb(hue, sat, Math.max(0.16, Math.min(1, val)));
        const idx = (py * rw + px) * 4;
        d[idx] = r * 255; d[idx + 1] = g * 255; d[idx + 2] = b * 255; d[idx + 3] = 255;
      }
    }
    dcCtx.putImageData(img, 0, 0);
    dcCtx.strokeStyle = 'rgba(22,24,29,0.35)'; dcCtx.lineWidth = 1;
    dcCtx.beginPath(); dcCtx.moveTo(0, rh / 2); dcCtx.lineTo(rw, rh / 2); dcCtx.moveTo(rw / 2, 0); dcCtx.lineTo(rw / 2, rh); dcCtx.stroke();
  }

  document.querySelectorAll('#dc-presets .preset-btn').forEach(b => {
    b.addEventListener('click', () => {
      dcMode = b.dataset.fn;
      document.querySelectorAll('#dc-presets .preset-btn').forEach(x => x.classList.toggle('active', x === b));
      renderDomainColoring();
    });
  });
  ['dc-a', 'dc-b', 'dc-zoom', 'dc-contours'].forEach(id => document.getElementById(id).addEventListener('input', renderDomainColoring));
  dcCanvas.addEventListener('mousemove', e => {
    const rect = dcCanvas.getBoundingClientRect();
    const R = parseFloat(document.getElementById('dc-zoom').value);
    const ar = parseFloat(document.getElementById('dc-a').value), ai = parseFloat(document.getElementById('dc-b').value);
    const x = (2 * (e.clientX - rect.left) / rect.width - 1) * R * (rect.width / rect.height);
    const y = (1 - 2 * (e.clientY - rect.top) / rect.height) * R;
    const [fr, fi] = evalComplex(x, y, ar, ai);
    document.getElementById('probe-z').textContent = `${x.toFixed(2)} ${y >= 0 ? '+' : '-'} ${Math.abs(y).toFixed(2)}i`;
    document.getElementById('probe-fz').textContent = `${fr.toFixed(2)} ${fi >= 0 ? '+' : '-'} ${Math.abs(fi).toFixed(2)}i`;
    document.getElementById('probe-mag').textContent = Math.hypot(fr, fi).toExponential(2);
    document.getElementById('probe-arg').textContent = `${(Math.atan2(fi, fr) * 180 / Math.PI).toFixed(1)}°`;
  });

  // ==================== TAB 3: LAPLACE S-PLANE ====================
  const spCanvas = document.getElementById('splane-canvas');
  const tmCanvas = document.getElementById('time-canvas');
  const bdCanvas = document.getElementById('bode-canvas');
  let lpSigma = -0.60, lpOmega = 2.40, draggingPole = false;

  function setupCanvas(c) {
    const rect = c.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(240, rect.width), h = Math.max(150, rect.height - 34);
    c.width = w * dpr; c.height = h * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawLaplace() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textCol = isDark ? '#9CA3AF' : '#4B5563';
    const gridCol = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(22,24,29,0.10)';
    const primary = isDark ? '#7DA6D6' : '#123B5D';
    const secondary = isDark ? '#D98A54' : '#9A3412';

    document.getElementById('lp-sigma-val').textContent = lpSigma.toFixed(2);
    document.getElementById('lp-omega-val').textContent = lpOmega.toFixed(2);
    const wn = Math.hypot(lpSigma, lpOmega), zeta = wn > 1e-6 ? -lpSigma / wn : 0;
    document.getElementById('lp-wn').textContent = wn.toFixed(2);
    document.getElementById('lp-zeta').textContent = zeta.toFixed(3);
    document.getElementById('lp-period').textContent = lpOmega > 0.05 ? (2 * Math.PI / lpOmega).toFixed(2) : '∞';
    const badge = document.getElementById('lp-status-badge');
    if (lpSigma < -0.02) { badge.textContent = lang === 'zh' ? '左半平面稳定' : 'LHP Stable'; badge.className = 'status-ok'; }
    else if (Math.abs(lpSigma) <= 0.02) { badge.textContent = lang === 'zh' ? '临界稳定' : 'Marginal'; badge.className = 'status-warn'; }
    else { badge.textContent = lang === 'zh' ? '右半平面失稳' : 'RHP Unstable'; badge.className = 'status-bad'; }

    const sp = setupCanvas(spCanvas);
    sp.ctx.clearRect(0, 0, sp.w, sp.h);
    const sMin = -3.4, sMax = 1.1, wMax = 6.5;
    const sx = v => ((v - sMin) / (sMax - sMin)) * sp.w;
    const sy = v => (0.5 - v / (2 * wMax)) * sp.h;
    sp.ctx.fillStyle = isDark ? 'rgba(223,107,107,0.08)' : 'rgba(185,28,28,0.05)';
    sp.ctx.fillRect(sx(0), 0, sp.w - sx(0), sp.h);
    sp.ctx.fillStyle = isDark ? 'rgba(125,166,214,0.05)' : 'rgba(18,59,93,0.04)';
    sp.ctx.fillRect(0, 0, sx(0), sp.h);
    sp.ctx.strokeStyle = gridCol; sp.ctx.lineWidth = 1.1;
    sp.ctx.beginPath(); sp.ctx.moveTo(0, sy(0)); sp.ctx.lineTo(sp.w, sy(0)); sp.ctx.moveTo(sx(0), 0); sp.ctx.lineTo(sx(0), sp.h); sp.ctx.stroke();

    const poles = lpOmega > 0.05 ? [[lpSigma, lpOmega], [lpSigma, -lpOmega]] : [[lpSigma, 0]];
    poles.forEach(([pr, pi]) => {
      const px = sx(pr), py = sy(pi);
      sp.ctx.strokeStyle = lpSigma > 0.02 ? '#B91C1C' : primary;
      sp.ctx.lineWidth = 2.6;
      sp.ctx.beginPath(); sp.ctx.moveTo(px - 7, py - 7); sp.ctx.lineTo(px + 7, py + 7); sp.ctx.moveTo(px + 7, py - 7); sp.ctx.lineTo(px - 7, py + 7); sp.ctx.stroke();
    });
    sp.ctx.fillStyle = textCol; sp.ctx.font = '10.5px JetBrains Mono, monospace';
    sp.ctx.fillText('Re(s) < 0', 10, 16); sp.ctx.fillText('RHP', sx(0) + 7, 16);

    const tm = setupCanvas(tmCanvas);
    tm.ctx.clearRect(0, 0, tm.w, tm.h);
    const Tmax = 10.0, N = 260, ysStep = [], ysImp = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Tmax, env = Math.exp(Math.min(4.5, lpSigma * t));
      const imp = lpOmega > 0.05 ? (wn * wn / lpOmega) * env * Math.sin(lpOmega * t) : wn * wn * t * env;
      const step = lpOmega > 0.05 ? 1 - env * (Math.cos(lpOmega * t) - (lpSigma / lpOmega) * Math.sin(lpOmega * t)) : 1 - env * (1 - lpSigma * t);
      ysImp.push(Math.max(-3.5, Math.min(3.5, imp)));
      ysStep.push(Math.max(-3.5, Math.min(3.5, step)));
    }
    const tx = i => 36 + (i / N) * (tm.w - 50), ty = v => tm.h - 24 - ((v + 1.6) / 4.2) * (tm.h - 40);
    tm.ctx.strokeStyle = gridCol;
    tm.ctx.beginPath(); tm.ctx.moveTo(36, ty(0)); tm.ctx.lineTo(tm.w - 14, ty(0)); tm.ctx.stroke();
    tm.ctx.setLineDash([4, 4]);
    tm.ctx.beginPath(); tm.ctx.moveTo(36, ty(1)); tm.ctx.lineTo(tm.w - 14, ty(1)); tm.ctx.stroke();
    tm.ctx.setLineDash([]);
    tm.ctx.strokeStyle = primary; tm.ctx.lineWidth = 2.2;
    tm.ctx.beginPath(); ysStep.forEach((v, i) => i === 0 ? tm.ctx.moveTo(tx(i), ty(v)) : tm.ctx.lineTo(tx(i), ty(v))); tm.ctx.stroke();
    tm.ctx.strokeStyle = secondary; tm.ctx.lineWidth = 1.6;
    tm.ctx.beginPath(); ysImp.forEach((v, i) => i === 0 ? tm.ctx.moveTo(tx(i), ty(v)) : tm.ctx.lineTo(tx(i), ty(v))); tm.ctx.stroke();
    tm.ctx.fillStyle = primary; tm.ctx.font = '10.5px JetBrains Mono, monospace'; tm.ctx.fillText(lang === 'zh' ? '— 阶跃响应' : '— Step', 42, 16);
    tm.ctx.fillStyle = secondary; tm.ctx.fillText(lang === 'zh' ? '— 冲激响应' : '— Impulse', 118, 16);

    const bd = setupCanvas(bdCanvas);
    bd.ctx.clearRect(0, 0, bd.w, bd.h);
    const M = 240, dbPts = [], rxPts = [];
    for (let i = 0; i <= M; i++) {
      const w = Math.pow(10, -2 + (i / M) * 4.5);
      dbPts.push(20 * Math.log10(Math.max(1e-4, (wn * wn) / (Math.hypot(wn * wn - w * w, -2 * lpSigma * w) + 1e-6))));
      let sr = 5e-5, si = 0;
      for (let k = 0; k < 6; k++) { const [tr, ti] = cDiv(BETA_6[k], 0, LAM_6[k], w); sr += tr; si += ti; }
      rxPts.push(20 * Math.log10(1 / (w * Math.hypot(sr, si) + 1e-9)) - 43.7);
    }
    const bx = i => 44 + (i / M) * (bd.w - 64), by = db => bd.h - 24 - ((Math.max(-45, Math.min(35, db)) + 45) / 80) * (bd.h - 38);
    bd.ctx.strokeStyle = gridCol; bd.ctx.beginPath(); bd.ctx.moveTo(44, by(0)); bd.ctx.lineTo(bd.w - 20, by(0)); bd.ctx.stroke();
    bd.ctx.strokeStyle = primary; bd.ctx.lineWidth = 2.2;
    bd.ctx.beginPath(); dbPts.forEach((v, i) => i === 0 ? bd.ctx.moveTo(bx(i), by(v)) : bd.ctx.lineTo(bx(i), by(v))); bd.ctx.stroke();
    bd.ctx.strokeStyle = secondary; bd.ctx.lineWidth = 1.7; bd.ctx.setLineDash([5, 4]);
    bd.ctx.beginPath(); rxPts.forEach((v, i) => i === 0 ? bd.ctx.moveTo(bx(i), by(v)) : bd.ctx.lineTo(bx(i), by(v))); bd.ctx.stroke();
    bd.ctx.setLineDash([]);
    bd.ctx.fillStyle = primary; bd.ctx.font = '10.5px JetBrains Mono, monospace'; bd.ctx.fillText('— |H(iω)| (dB)', 52, 16);
    bd.ctx.fillStyle = secondary; bd.ctx.fillText(lang === 'zh' ? '-- ²³⁵U G₀(iω) (1/β 归一化)' : '-- ²³⁵U G₀(iω) (norm. 1/β)', 185, 16);
  }

  function updatePole(e) {
    const rect = spCanvas.getBoundingClientRect();
    lpSigma = Math.max(-3.0, Math.min(0.6, -3.4 + ((e.clientX - rect.left) / rect.width) * 4.5));
    lpOmega = Math.max(0.0, Math.min(6.0, Math.abs((0.5 - (e.clientY - rect.top) / rect.height) * 13.0)));
    document.getElementById('lp-sigma').value = lpSigma.toFixed(2);
    document.getElementById('lp-omega').value = lpOmega.toFixed(2);
    drawLaplace();
  }
  spCanvas.addEventListener('mousedown', e => { draggingPole = true; updatePole(e); });
  window.addEventListener('mousemove', e => { if (draggingPole) updatePole(e); });
  window.addEventListener('mouseup', () => { draggingPole = false; });
  document.getElementById('lp-sigma').addEventListener('input', e => { lpSigma = parseFloat(e.target.value); drawLaplace(); });
  document.getElementById('lp-omega').addEventListener('input', e => { lpOmega = parseFloat(e.target.value); drawLaplace(); });
  document.querySelectorAll('#lp-presets .preset-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#lp-presets .preset-btn').forEach(x => x.classList.toggle('active', x === b));
      const m = b.dataset.mode;
      if (m === 'underdamped') { lpSigma = -0.60; lpOmega = 2.40; }
      if (m === 'critical') { lpSigma = -1.60; lpOmega = 0.00; }
      if (m === 'reactor_sub') { lpSigma = -0.15; lpOmega = 0.00; }
      if (m === 'reactor_sup') { lpSigma = 0.25; lpOmega = 0.00; }
      document.getElementById('lp-sigma').value = lpSigma;
      document.getElementById('lp-omega').value = lpOmega;
      drawLaplace();
    });
  });

  function buildSidebar(query = '') {
    const list = document.getElementById('sidebar-list');
    list.innerHTML = '';
    const q = query.trim().toLowerCase(), byCat = new Map();
    DATA.notes.forEach(n => {
      if (q && !(n.title.toLowerCase().includes(q) || n.id.toLowerCase().includes(q) || (n.titleEn || '').toLowerCase().includes(q) || n.markdown.toLowerCase().includes(q) || (n.markdownEn || '').toLowerCase().includes(q))) return;
      const cat = nodeCat(n);
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(n);
    });
    byCat.forEach((items, cat) => {
      const h = document.createElement('div'); h.className = 'cat-heading'; h.textContent = `${cat} (${items.length})`;
      list.appendChild(h);
      items.forEach(n => {
        const b = document.createElement('button');
        b.className = 'note-item' + (n.id === selectedId ? ' active' : '');
        b.dataset.noteId = n.id; b.textContent = nodeTitle(n); b.onclick = () => selectNote(n.id);
        list.appendChild(b);
      });
    });
  }
  document.getElementById('note-search').addEventListener('input', e => buildSidebar(e.target.value));

  resizeDAG(); applyI18n();
  window.addEventListener('resize', () => {
    if (activeTab === 'dag') { resizeDAG(); drawDAG(); }
    if (activeTab === 'domain') renderDomainColoring();
    if (activeTab === 'laplace') drawLaplace();
  });
})();
