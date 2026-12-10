/* 27考研政治 · 分析题必背素材 —— 静态站点交互 */
(function () {
  'use strict';

  var D = window.DATA;
  if (!D) { return; }

  var LS_DONE = 'zz_fenxi_v1';
  var LS_MODE = 'zz_fenxi_mode_v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  var done = {};
  try { done = JSON.parse(load(LS_DONE) || '{}') || {}; } catch (e) { done = {}; }

  /* ---------------- 渲染 ---------------- */
  function segsHtml(segs) {
    return segs.map(function (s) {
      var cls = '';
      if (s.r) { cls = 'r'; }
      else if (s.b) { cls = 'b'; }
      var style = s.c ? ' style="color:#' + s.c + '"' : '';
      var inner = esc(s.t);
      return cls ? '<span class="' + cls + '"' + style + '>' + inner + '</span>' : inner;
    }).join('');
  }

  function renderCard(item, id) {
    var trigger = '', memo = '', body = '';
    (item.blocks || []).forEach(function (b) {
      if (b.type === 'trigger') { trigger = b.text; return; }
      if (b.type === 'memo') { memo = b.text; return; }
      if (b.type === 'label') { body += '<div class="lab' + (b.tone === 'orange' ? ' orange' : '') + '">' + esc(b.text) + '</div>'; return; }
      if (b.type === 'key') { body += '<div class="keyline"><span class="kk">' + esc(b.k) + '</span><span class="kt">' + esc(b.text) + '</span></div>'; return; }
      body += '<p class="pt">' + segsHtml(b.segs) + '</p>';
    });

    var isDone = !!done[id];
    var tag = item.tag ? '<span class="badge">' + esc(item.tag) + '</span>' : '';

    var noteHtml = '';
    if (item.notes && item.notes.length) {
      noteHtml = '<div class="note"><div class="note-h">✍ 手写批注</div><ul>' +
        item.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') +
        '</ul></div>';
    }

    return '<article class="card' + (isDone ? ' is-done' : '') + '" id="' + id + '" data-id="' + id + '">' +
      '<header class="card-head">' +
        '<span class="num">' + esc(item.no) + '</span>' +
        '<h3>' + esc(item.name) + '</h3>' + tag +
        '<label class="done-check"><input type="checkbox" data-id="' + id + '"' + (isDone ? ' checked' : '') + '><span>已背</span></label>' +
      '</header>' +
      (trigger ? '<div class="trigger"><span class="tk">触发</span><span class="tv">' + esc(trigger) + '</span></div>' : '') +
      '<div class="body">' + body + '</div>' +
      (memo ? '<div class="memo"><span class="mk">▸ 速记</span>' + esc(memo) + '</div>' : '') +
      noteHtml +
      '</article>';
  }

  var navHtml = '', contentHtml = '';

  if (D.guide && D.guide.steps && D.guide.steps.length) {
    contentHtml += '<section class="guide" id="guide"><h2 class="sec-title">' + esc(D.guide.title) + '</h2>' +
      '<p class="guide-sub">' + esc(D.guide.sub || '') + '</p>' +
      (D.guide.pre ? '<p class="guide-pre">' + D.guide.pre + '</p>' : '') +
      '<ol class="guide-list">' +
      D.guide.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') +
      '</ol></section>';
    navHtml += '<div class="group"><a class="gtitle" href="#guide">' + esc(D.guide.short || '答题模板') + '</a></div>';
  }

  D.sections.forEach(function (sec) {
    navHtml += '<div class="group"><a class="gtitle" href="#' + sec.id + '">' + esc(sec.title) + '</a>';
    contentHtml += '<section class="sec" id="' + sec.id + '"><h2 class="sec-title">' + esc(sec.title) + '</h2>';
    sec.items.forEach(function (item) {
      var id = 'c-' + sec.id + '-' + item.no;
      navHtml += '<a class="nav-item" href="#' + id + '" data-target="' + id + '">' +
        '<span class="n">' + esc(item.no) + '</span><span class="t">' + esc(item.name) + '</span></a>';
      contentHtml += renderCard(item, id);
    });
    contentHtml += '</section>';
    navHtml += '</div>';
  });

  var A = D.appendix || {};
  if (A.rows && A.rows.length) {
    var rows = A.rows.map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>';
    }).join('');
    contentHtml += '<section class="quiz" id="quiz">' +
      '<h2>附录 ｜ 自测清单</h2>' +
      '<p class="qintro">' + esc(A.intro || '遮住右栏，只看材料词，说出对应考点和第一句话。') + '</p>' +
      '<table class="quiz-table"><thead><tr><th>材料里出现这些词</th><th>对应考点</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      (A.outro ? '<p class="qoutro">' + esc(A.outro) + '</p>' : '') +
      '</section>';
    navHtml += '<div class="group"><a class="gtitle" href="#quiz">附录 ｜ 自测清单</a></div>';
  }

  $('#nav').innerHTML = navHtml;
  $('#content').innerHTML = contentHtml;

  var cards = $$('.card');
  var navItems = $$('.nav-item');
  var total = cards.length;
  $('#totalCount').textContent = total;

  /* ---------------- 进度 ---------------- */
  function updateProgress() {
    var n = $$('.card.is-done').length;
    $('#doneCount').textContent = n;
    $('#progressBar').style.width = (total ? (n / total * 100) : 0) + '%';
    navItems.forEach(function (a) {
      a.classList.toggle('done', !!done[a.getAttribute('data-target')]);
    });
  }

  $('#content').addEventListener('change', function (e) {
    var cb = e.target;
    if (!cb.matches('.done-check input')) { return; }
    var id = cb.getAttribute('data-id');
    var card = document.getElementById(id);
    if (cb.checked) { done[id] = 1; card.classList.add('is-done'); }
    else { delete done[id]; card.classList.remove('is-done'); }
    store(LS_DONE, JSON.stringify(done));
    updateProgress();
  });

  $('#resetBtn').addEventListener('click', function () {
    if (!window.confirm('清除全部“已背”记录？')) { return; }
    done = {};
    store(LS_DONE, '{}');
    cards.forEach(function (c) {
      c.classList.remove('is-done');
      var cb = $('.done-check input', c);
      if (cb) { cb.checked = false; }
    });
    updateProgress();
  });

  /* ---------------- 模式 ---------------- */
  var mode = load(LS_MODE) || 'normal';
  var hintTimer = null;

  function showHint(text) {
    var h = $('#hint');
    if (!text) { h.classList.remove('show'); return; }
    h.textContent = text;
    h.classList.add('show');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { h.classList.remove('show'); }, 2800);
  }

  function setMode(m) {
    mode = m;
    document.body.setAttribute('data-mode', m);
    $$('#modes button, #mobileBar button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-mode') === m);
    });
    store(LS_MODE, m);
    $$('.card.open').forEach(function (c) { c.classList.remove('open'); });
    $$('.r.shown').forEach(function (s) { s.classList.remove('shown'); });
    $$('.quiz-table td.revealed').forEach(function (td) { td.classList.remove('revealed'); });

    var bulk = $('#bulkBtn');
    if (m === 'normal') {
      bulk.hidden = true;
    } else {
      bulk.hidden = false;
      bulk.textContent = '全部显示';
    }
    showHint(m === 'recite' ? '背诵模式：点卡片显示答案'
      : m === 'blank' ? '挖空模式：点空白处显示原文'
      : '');
  }

  $$('#modes button, #mobileBar button').forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
  });

  $('#bulkBtn').addEventListener('click', function () {
    var btn = $('#bulkBtn');
    if (mode === 'recite') {
      var hidden = cards.some(function (c) { return !c.classList.contains('open'); });
      cards.forEach(function (c) { c.classList.toggle('open', hidden); });
      btn.textContent = hidden ? '全部遮住' : '全部显示';
    } else if (mode === 'blank') {
      var spans = $$('.r');
      var hidden2 = spans.some(function (s) { return !s.classList.contains('shown'); });
      spans.forEach(function (s) { s.classList.toggle('shown', hidden2); });
      $$('.quiz-table td:last-child').forEach(function (td) { td.classList.toggle('revealed', hidden2); });
      btn.textContent = hidden2 ? '全部遮住' : '全部显示';
    }
  });

  /* ---------------- 点击交互 ---------------- */
  $('#content').addEventListener('click', function (e) {
    if (e.target.closest('.done-check')) { return; }

    var red = e.target.closest('.r');
    if (mode === 'blank') {
      if (red) {
        red.classList.toggle('shown');
        return;
      }
      var cardInBlank = e.target.closest('.card');
      if (cardInBlank) {
        var spans = $$('.r', cardInBlank);
        var anyHidden = spans.some(function (s) { return !s.classList.contains('shown'); });
        spans.forEach(function (s) { s.classList.toggle('shown', anyHidden); });
        return;
      }
    }

    var td = e.target.closest('.quiz-table td:last-child');
    if (td && (mode === 'blank' || mode === 'recite')) {
      td.classList.toggle('revealed');
      return;
    }

    if (mode === 'recite') {
      var card = e.target.closest('.card');
      if (card) { card.classList.toggle('open'); }
    }
  });

  /* ---------------- 搜索 ---------------- */
  var searchInput = $('#search');
  var searchTimer = null;

  searchInput.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var q = searchInput.value.trim().toLowerCase();
      var count = 0;
      cards.forEach(function (c) {
        if (!c.dataset.search) { c.dataset.search = (c.textContent || '').toLowerCase(); }
        var hit = !q || c.dataset.search.indexOf(q) >= 0;
        c.hidden = !hit;
        if (hit) { count++; }
      });
      $$('.sec').forEach(function (s) {
        var any = $$('.card', s).some(function (c) { return !c.hidden; });
        s.hidden = !any;
      });
      $('#searchInfo').textContent = q ? ('命中 ' + count + ' 个考点') : '';
    }, 90);
  });

  /* ---------------- 滚动高亮 ---------------- */
  var positions = [];
  var ticking = false;

  function measure() {
    positions = cards.map(function (c) {
      return { id: c.id, top: c.getBoundingClientRect().top + window.scrollY };
    });
  }

  function spy() {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY + 100;
      var cur = null;
      for (var i = 0; i < positions.length; i++) {
        if (positions[i].top <= y) { cur = positions[i].id; } else { break; }
      }
      navItems.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('data-target') === cur);
      });
    });
  }

  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', function () { measure(); spy(); });
  window.addEventListener('load', function () { measure(); spy(); });

  /* ---------------- 移动端菜单 ---------------- */
  var sidebar = $('#sidebar'), overlay = $('#overlay'), menuBtn = $('#menuBtn');

  function openMenu() {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', function () {
    sidebar.classList.contains('open') ? closeMenu() : openMenu();
  });
  overlay.addEventListener('click', closeMenu);
  $('#nav').addEventListener('click', function (e) {
    if (e.target.closest('a') && window.innerWidth <= 1000) { closeMenu(); }
  });

  /* ---------------- 快捷键 ---------------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape') {
      if (document.activeElement === searchInput) {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
        searchInput.blur();
      }
      closeMenu();
    }
  });

  /* ---------------- 初始化 ---------------- */
  try {
    var qm = new URLSearchParams(window.location.search).get('mode');
    if (qm === 'recite' || qm === 'blank' || qm === 'normal') { mode = qm; }
  } catch (e) {}
  setMode(mode === 'recite' || mode === 'blank' ? mode : 'normal');
  updateProgress();
  measure();
  spy();
})();
