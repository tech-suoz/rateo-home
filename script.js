/* Rate'O home page interactions */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  var FR = 'https://framerusercontent.com/images/';
  var svgUse = function (id, cls) { return '<svg class="i ' + (cls || '') + '"><use href="#' + id + '"/></svg>'; };

  /* ---------- theme ---------- */
  var tb = $('#themeBtn');
  function syncTheme() { var d = root.getAttribute('data-theme') === 'dark'; tb.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); tb.title = d ? 'Light mode' : 'Dark mode'; }
  syncTheme();
  tb.addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('rateo-theme', n); } catch (e) {}
    syncTheme();
  });

  /* ---------- header, progress, back-to-top, menu ---------- */
  var hdr = $('#hdr'), prog = $('#prog'), totop = $('#totop');
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    hdr.classList.toggle('scrolled', y > 24);
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    totop.hidden = y < 900;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  var burger = $('#burger'), menu = $('div#menu');
  function setMenu(open) {
    menu.hidden = !open; burger.setAttribute('aria-expanded', open);
    burger.innerHTML = svgUse(open ? 'x' : 'menu');
    hdr.classList.toggle('scrolled', open || (window.scrollY > 24));
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var helpDd = $('#helpDd'), helpBtn = $('#helpBtn'), helpMenu = $('#helpMenu');
  function setHelp(open) { helpMenu.hidden = !open; helpBtn.setAttribute('aria-expanded', open); helpDd.classList.toggle('open', open); }
  helpBtn.addEventListener('click', function (e) { e.stopPropagation(); setHelp(helpMenu.hidden); });
  helpDd.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) setHelp(true); });
  helpDd.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) setHelp(false); });
  document.addEventListener('click', function (e) { if (!helpDd.contains(e.target)) setHelp(false); });
  $$('a', helpMenu).forEach(function (a) { a.addEventListener('click', function () { setHelp(false); }); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setHelp(false); });

  var navLinks = $$('.links a[href^="#"]');
  var spyIds = ['home', 'features', 'faq', 'contact'], spyT = 0;
  function spyNav() {
    spyT = 0; var cur = 'home', line = window.innerHeight * 0.45;
    spyIds.forEach(function (id) { var s = document.getElementById(id); if (s && s.getBoundingClientRect().top <= line) cur = id; });
    navLinks.forEach(function (a) { var h = a.getAttribute('href'); a.classList.toggle('on', h === '#' + cur && !a.closest('.dd-m')); });
    helpBtn.classList.toggle('on', cur === 'faq' || cur === 'contact');
  }
  window.addEventListener('scroll', function () { if (!spyT) spyT = requestAnimationFrame(spyNav); }, { passive: true });
  window.addEventListener('resize', spyNav); spyNav();

  /* ---------- photos (real site assets, with initials fallback) ---------- */
  var PH = ['dnwJuU8LDtOoTX4DrVuPoBZVvg.jpg', '83PWDtpiQ4vhEVumyJ4AF9UzF8I.jpg', 'trWOLPHCiku59hmRtZXVezCo.jpg', '4Uvw3vM4y8XQJ0ZYVYCUfqmmHU.jpg', 'RaoEc7u0UdAPj6MsTknYutSTGiA.jpg', '59lyUmHEtvVk2oME8iGNa00ZUs.jpg', 'rC79AQJgp38MrAh71LClFOBLW4.jpg', '4MgdAXgnujtsWnX5B5lyz0a7Xc.jpg'];
  var INIT = ['TA', 'FA', 'KB', 'SO', 'CE', 'IY', 'NA', 'EN'];
  var BG = ['#123C38', '#F89C1C', '#2B6F68', '#141414'];
  function face(i, extra) {
    var el = document.createElement('i');
    el.textContent = INIT[i % INIT.length];
    el.style.background = BG[i % BG.length]; if (i % BG.length === 1) el.style.color = '#141414';
    var img = new Image(); img.alt = ''; img.loading = 'lazy';
    img.src = FR + PH[i % PH.length] + '?width=160&height=160';
    img.onload = function () { el.textContent = ''; el.appendChild(img); };
    if (extra) el.className = extra;
    return el;
  }
  var f1 = $('#faces1'); if (f1) for (var a = 0; a < 4; a++) f1.appendChild(face(a));
  var ring = $('#ring');
  if (ring) {
    [0, 1, 2].forEach(function (i) { ring.appendChild(face(i + 2)); });
    var you = document.createElement('i'); you.className = 'you'; you.textContent = 'YOU'; ring.appendChild(you);
    [3, 4, 5].forEach(function (i) { ring.appendChild(face(i + 2)); });
    var rb = ['#123C38', '#2B6F68', '#141414', '#123C38', '#2B6F68', '#141414'];
    $$('i:not(.you)', ring).forEach(function (el, k) { el.style.background = rb[k % rb.length]; el.style.color = '#fff'; });
  }

  /* ---------- hero word rotator ---------- */
  var rot = $('#rot');
  if (rot) {
    var items = $$('i', rot), ri = 0; items[0].classList.add('on');
    if (!reduce) setInterval(function () {
      var cur = items[ri]; cur.classList.remove('on'); cur.classList.add('out');
      ri = (ri + 1) % items.length;
      var nx = items[ri]; nx.classList.remove('out'); nx.style.transition = 'none'; nx.style.transform = 'translateY(100%)'; void nx.offsetWidth; nx.style.transition = ''; nx.style.transform = ''; nx.classList.add('on');
      setTimeout(function () { cur.classList.remove('out'); }, 600);
    }, 2400);
  }

  /* ---------- reveal + counters ---------- */
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-dec') || '0', 10), t0 = performance.now(), dur = 1400;
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    (function f(n) { var p = Math.min((n - t0) / dur, 1); el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  var revs = $$('.rev');
  function show(el) {
    el.classList.add('in');
    $$('.cnt', el).forEach(count);
    if (el.classList.contains('cnt')) count(el);
    setTimeout(function () { el.classList.add('settled'); }, 1500);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (e) { io.observe(e); });
  } else revs.forEach(show);

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.22) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px'; });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---------- 3D tilt + spotlight ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var max = el.classList.contains('bx') ? 5 : 8;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (px * 100) + '%'); el.style.setProperty('--my', (py * 100) + '%');
        el.style.transform = 'perspective(1000px) rotateX(' + ((0.5 - py) * max) + 'deg) rotateY(' + ((px - 0.5) * max * 1.4) + 'deg) translateZ(0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- audience tabs ---------- */
  var tabs = $$('.tabs button');
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selTab(i); });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = (i + 1) % tabs.length; selTab(n); tabs[n].focus(); } });
  });
  function selTab(n) {
    tabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = i !== n; });
  }

  /* ---------- how it works: scroll-driven onboarding journey ---------- */
  var screens = $$('.screen'), hcards = $$('.hs'), sgs = $$('.sg'), sats = $$('.sat'), cur = -1, run = 0;
  var ringp = $('.ringp'), ctlN = $('#ctlN'), ctlT = $('#ctlT'), story = $('#story'), stage = $('#stage');
  var TITLES = ['Sign up', 'Join a company', 'Swipe to find jobs', 'Give anonymous reviews'];
  var lockUntil = 0, isMobile = function () { return window.innerWidth <= 1020; };

  function go(n) {
    n = (n + 4) % 4; if (n === cur) return;
    cur = n; run++;
    screens.forEach(function (sc, i) { sc.classList.toggle('on', i === cur); });
    hcards.forEach(function (c, i) { c.classList.toggle('on', i === cur); c.classList.toggle('seen', i < cur); });
    sgs.forEach(function (g, i) { g.classList.remove('on'); g.classList.toggle('seen', i < cur); if (i === cur) { void g.offsetWidth; g.classList.add('on'); } });
    sats.forEach(function (t) { t.classList.toggle('on', +t.getAttribute('data-for') === cur); });
    if (ringp) ringp.style.setProperty('--p', (cur + 1) * 25);
    ctlN.textContent = 'Step ' + (cur + 1) + ' of 4'; ctlT.textContent = TITLES[cur];
    if (cur === 0) runSignup(); else resetSignup();
    if (cur === 1) { typeIt(); resetJoin(); }
    if (cur === 2) buildDeck();
    if (cur === 3) resetRate();
  }
  hcards.forEach(function (c, i) {
    function pick() { lockUntil = Date.now() + 1000; go(i); if (!isMobile()) c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
    c.addEventListener('click', pick);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  sgs.forEach(function (g, i) { g.addEventListener('click', function () { go(i); }); });
  $('#next').addEventListener('click', function () { go(cur + 1); pauseStory(9000); });
  $('#prev').addEventListener('click', function () { go(cur - 1); pauseStory(9000); });

  if ('IntersectionObserver' in window) {
    var sp = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && !isMobile() && Date.now() > lockUntil) go(hcards.indexOf(x.target)); });
    }, { rootMargin: '-44% 0px -44% 0px' });
    hcards.forEach(function (c) { sp.observe(c); });
    var vis = false;
    new IntersectionObserver(function (en) { vis = en[0].isIntersecting; story.classList.toggle('paused', !vis); }, { threshold: 0.2 }).observe($('#how-it-works'));
  }
  /* mobile "story" mode: auto-advance when the segment bar completes */
  var pTimer;
  function pauseStory(ms) { story.classList.add('paused'); clearTimeout(pTimer); pTimer = setTimeout(function () { story.classList.remove('paused'); }, ms); }
  sgs.forEach(function (g) { g.addEventListener('animationend', function () { if (g.classList.contains('on')) go(cur + 1); }); });
  stage.addEventListener('pointerdown', function () { pauseStory(12000); lockUntil = Date.now() + 2500; });

  /* phone tilts toward the cursor */
  if (fine && !reduce) {
    var wrap = $('.phone-wrap');
    var phoneEl = $('.phone', wrap);
    stage.addEventListener('pointermove', function (e) { var pr = phoneEl.getBoundingClientRect(); if (e.clientX > pr.left && e.clientX < pr.right && e.clientY > pr.top && e.clientY < pr.bottom) return; /* hold still while using the screen */ var r = wrap.getBoundingClientRect(); var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; wrap.style.setProperty('--ry', (-9 + px * 9) + 'deg'); wrap.style.setProperty('--rx', (3 - py * 7) + 'deg'); });
    stage.addEventListener('pointerleave', function (e) { var pr = phoneEl.getBoundingClientRect(); if (e.clientX > pr.left && e.clientX < pr.right && e.clientY > pr.top && e.clientY < pr.bottom) return; wrap.style.removeProperty('--ry'); wrap.style.removeProperty('--rx'); });
  }

  /* step 1: auto-typed sign-up, strength meter, success check */
  var sName = $('#sName'), sEmail = $('#sEmail'), sPass = $('#sPass'), meter = $$('#meter i'), okSign = $('#okSign');
  function typeInto(el, text, tok, cb) {
    var i = 0; el.value = '';
    if (reduce) { el.value = text; cb && cb(); return; }
    var t = setInterval(function () { if (tok !== run) { clearInterval(t); return; } el.value = text.slice(0, ++i); if (el === sPass) meter.forEach(function (m, k) { m.classList.toggle('on', i >= (k + 1) * 2); }); if (i >= text.length) { clearInterval(t); cb && cb(); } }, 62);
  }
  function resetSignup() { sName.value = sEmail.value = sPass.value = ''; meter.forEach(function (m) { m.classList.remove('on'); }); okSign.classList.remove('on'); }
  function runSignup() {
    resetSignup(); var tok = run;
    setTimeout(function () { if (tok !== run) return; typeInto(sName, 'Ada Obi', tok, function () { typeInto(sEmail, 'ada@example.com', tok, function () { typeInto(sPass, 'rateo2026', tok); }); }); }, 700);
  }
  $('#sReg').addEventListener('click', function () {
    okSign.classList.add('on'); pauseStory(9000);
    lockUntil = Date.now() + 2600;
    setTimeout(function () { if (cur === 0) go(1); }, 1500);
  });

  /* step 2: join company */
  var okJoin = $('#okJoin');
  function resetJoin() { okJoin.classList.remove('on'); }
  $('#cJoin').addEventListener('click', function () {
    var sel = $('#cList li.sel'); $('#okJoinT').textContent = 'You’re in at ' + (sel ? sel.getAttribute('data-c') : 'Greenfield Logistics');
    okJoin.classList.add('on'); pauseStory(9000);
    lockUntil = Date.now() + 2600;
    setTimeout(function () { if (cur === 1) go(2); }, 1600);
  });

  /* confetti burst */
  function burst(host) {
    if (reduce) return;
    var cols = ['#F89C1C', '#FCF4E4', '#2FA697', '#ffffff'];
    for (var k = 0; k < 34; k++) {
      var c = document.createElement('i'); c.className = 'cf'; c.style.background = cols[k % cols.length]; host.appendChild(c);
      var ang = (Math.random() * 1.1 + 0.2) * Math.PI, v = 140 + Math.random() * 190;
      c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + (Math.cos(ang) * v * (Math.random() < 0.5 ? -1 : 1)) + 'px,' + (-Math.sin(ang) * v) + 'px) rotate(' + (Math.random() * 720) + 'deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(' + (Math.cos(ang) * v * 1.1) + 'px,' + (120 + Math.random() * 120) + 'px) rotate(900deg)', opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function (e) { e.target.effect.target.remove(); };
    }
  }
  $('#replay').addEventListener('click', function () { go(0); });

  /* typed company search */
  var typedEl = $('#typed'), tTimer;
  function typeIt() {
    var full = 'Greenfield', i = 0; clearInterval(tTimer);
    $$('#cList li').forEach(function (l) { l.classList.remove('sel'); });
    if (reduce) { typedEl.textContent = full; return; }
    typedEl.textContent = '';
    tTimer = setInterval(function () { typedEl.textContent = full.slice(0, ++i); if (i >= full.length) clearInterval(tTimer); }, 90);
  }
  $$('#cList li').forEach(function (li) {
    li.addEventListener('click', function () { $$('#cList li').forEach(function (l) { l.classList.remove('sel'); }); li.classList.add('sel'); typedEl.textContent = li.getAttribute('data-c'); });
  });

  /* swipe deck */
  var JOBS = [
    { t: 'Software Engineer', c: 'Kora Technologies', l: 'Lagos', s: '₦600,000/month', tags: ['Full-time', 'Hybrid', '4.7 rated'], col: '#123C38', i: 'KT' },
    { t: 'Operations Lead', c: 'Greenfield Logistics', l: 'Abuja', s: '₦450,000/month', tags: ['Full-time', 'On-site', '4.8 rated'], col: '#F89C1C', i: 'GL', dark: true },
    { t: 'Product Designer', c: 'Nova Health', l: 'Remote', s: '₦520,000/month', tags: ['Contract', 'Remote', '4.6 rated'], col: '#2B6F68', i: 'NH' }
  ];
  var deck = $('#deck'), swCount = $('#swCount'), matches = 0;
  function buildDeck() {
    deck.innerHTML = ''; matches = 0;
    JOBS.slice().reverse().forEach(function (j) {
      var c = document.createElement('div'); c.className = 'jc';
      c.innerHTML = '<span class="lab y">MATCH</span><span class="lab n">SKIP</span><div class="lg" style="background:' + j.col + ';color:' + (j.dark ? '#141414' : '#fff') + '">' + j.i + '</div><h6>' + j.t + '</h6><div class="m">' + j.c + ' · ' + j.l + '</div><div>' + j.tags.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div><div class="sal">' + j.s + '</div>';
      deck.appendChild(c); bindCard(c);
    });
    stack(); count3();
  }
  function cards() { return $$('.jc', deck); }
  function count3() { var n = cards().length; swCount.textContent = n ? n + (n === 1 ? ' role left' : ' roles today') : matches + ' matched'; }
  function stack() {
    var cs = cards().reverse();
    cs.forEach(function (c, i) { c.style.zIndex = 10 - i; c.style.pointerEvents = i === 0 ? 'auto' : 'none'; if (!c.classList.contains('drag')) c.style.transform = i ? 'translateY(' + (i * 10) + 'px) scale(' + (1 - i * 0.05) + ')' : ''; });
  }
  function bindCard(c) {
    var sx = 0, dx = 0, on = false, y = $('.lab.y', c), n = $('.lab.n', c);
    c.addEventListener('pointerdown', function (e) { on = true; sx = e.clientX; c.classList.add('drag'); try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener('pointermove', function (e) {
      if (!on) return; dx = e.clientX - sx;
      c.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 14) + 'deg)';
      y.style.opacity = Math.max(0, Math.min(1, dx / 80)); n.style.opacity = Math.max(0, Math.min(1, -dx / 80));
    });
    function end() {
      if (!on) return; on = false; c.classList.remove('drag');
      if (Math.abs(dx) > 80) fly(dx > 0); else { c.style.transform = ''; y.style.opacity = 0; n.style.opacity = 0; stack(); }
      dx = 0;
    }
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }
  function fly(yes) {
    var cs = cards(); if (!cs.length) return;
    var c = cs[cs.length - 1];
    c.classList.remove('drag'); c.style.pointerEvents = 'none';
    $('.lab.' + (yes ? 'y' : 'n'), c).style.opacity = 1;
    c.style.transform = 'translateX(' + (yes ? 360 : -360) + 'px) rotate(' + (yes ? 24 : -24) + 'deg)'; c.style.opacity = 0;
    if (yes) matches++;
    setTimeout(function () {
      c.remove(); stack(); count3();
      if (!cards().length) {
        var d = document.createElement('div'); d.className = 'done';
        d.innerHTML = '<div style="font-size:34px">🎉</div><div>' + (matches ? 'You matched with ' + matches + (matches === 1 ? ' role' : ' roles') : 'All caught up') + '</div><button type="button">Swipe again</button>';
        $('button', d).addEventListener('click', buildDeck); deck.appendChild(d);
      }
    }, 320);
  }
  $('#swYes').addEventListener('click', function () { fly(true); });
  $('#swNo').addEventListener('click', function () { fly(false); });
  buildDeck();

  /* rating screen */
  var LBL = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'], rs = $('#rateStars'), val = 0;
  for (var s = 1; s <= 5; s++) (function (n) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n + ' star' + (n > 1 ? 's' : '')); b.innerHTML = svgUse('star');
    b.addEventListener('click', function () { val = n; paint(); });
    b.addEventListener('mouseenter', function () { paint(n); });
    b.addEventListener('mouseleave', function () { paint(); });
    rs.appendChild(b);
  })(s);
  function paint(h) { var v = h || val; $$('button', rs).forEach(function (b, i) { b.classList.toggle('on', i < v); b.setAttribute('aria-checked', i + 1 === val); }); $('#rateLbl').textContent = v ? LBL[v - 1] : 'Tap a star'; }
  function resetRate() { val = 0; paint(); $('#thanks').classList.remove('on'); }
  $('#rateSend').addEventListener('click', function () {
    if (!val) { $('#rateLbl').textContent = 'Pick a rating first'; return; }
    $('#thanks').classList.add('on'); burst($('#screens').parentNode); pauseStory(12000);
  });

  /* ---------- rating demo ---------- */
  var CATS = ['Culture', 'Pay and benefits', 'Career growth', 'Management', 'Work-life balance'], sl = $('#sliders'), vals = [4, 3, 4, 3, 4];
  CATS.forEach(function (c, i) {
    var d = document.createElement('div'); d.className = 'sl';
    d.innerHTML = '<label for="s' + i + '">' + c + '<output id="o' + i + '">' + vals[i] + '</output></label><input id="s' + i + '" type="range" min="1" max="5" step="0.5" value="' + vals[i] + '">';
    sl.appendChild(d);
    var inp = $('input', d); inp.addEventListener('input', function () { vals[i] = parseFloat(inp.value); update(); });
  });
  var shown = 0, dial = $('#dial'), dialN = $('#dialN'), dialL = $('#dialL'), dStars = $('#dialStars'), target = 0, raf = 0;
  function update() {
    CATS.forEach(function (c, i) { var inp = $('#s' + i), o = $('#o' + i); o.textContent = vals[i].toFixed(1); inp.style.setProperty('--v', ((vals[i] - 1) / 4 * 100) + '%'); });
    target = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    dialL.textContent = target < 2.5 ? 'Needs work' : target < 3.5 ? 'Fair' : target < 4.3 ? 'Good workplace' : 'Great place to work';
    var full = Math.round(target); dStars.innerHTML = ''; for (var k = 0; k < 5; k++) dStars.insertAdjacentHTML('beforeend', '<svg style="opacity:' + (k < full ? 1 : 0.25) + '"><use href="#star"/></svg>');
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    shown += (target - shown) * 0.14;
    if (Math.abs(target - shown) < 0.005) shown = target;
    dialN.textContent = shown.toFixed(1); dial.style.setProperty('--p', (shown / 5 * 100).toFixed(1));
    raf = shown === target ? 0 : requestAnimationFrame(tick);
  }
  update();

  /* ---------- reviews ---------- */
  var RV = [
    ['The management at Peak Ventures often prioritized profits over employee well-being. Late payments, long working hours, and a toxic culture made it tough to stay motivated.', 2, 'Former employee', 'Lagos'],
    ['My manager at Globus Dynamics lacked basic interpersonal skills. The lack of proper conflict resolution mechanisms also worsened the situation.', 2, 'Former employee', 'Abuja'],
    ['Great mentorship and clear career paths. I grew faster here in two years than anywhere else.', 5, 'Current employee', 'Lagos'],
    ['Salaries are paid on time and leadership communicates openly. It builds real trust.', 5, 'Current employee', 'Port Harcourt'],
    ['Flexible hours and a genuinely supportive team. Management listens when you raise concerns.', 4, 'Current employee', 'Ibadan'],
    ['The interview was transparent about pay and expectations. No surprises after joining.', 5, 'New hire', 'Lagos'],
    ['Decent pay but promotions are unclear. Good people, slow growth.', 3, 'Former employee', 'Abuja'],
    ['Reading reviews on Rate’O helped me avoid a bad offer. Worth every minute.', 5, 'Job seeker', 'Kano']
  ];
  function card(r) {
    var st = ''; for (var k = 0; k < 5; k++) st += '<svg style="opacity:' + (k < r[1] ? 1 : 0.25) + '"><use href="#star"/></svg>';
    return '<article class="rc"><span class="stars">' + st + '</span><p>“' + r[0] + '”</p><div class="who"><i>' + svgUse('eyeoff') + '</i><div>Anonymous<small>' + r[2] + ' · ' + r[3] + '</small></div></div></article>';
  }
  function fill(id, arr) { var h = arr.map(card).join(''); $(id).innerHTML = h + h; }
  fill('#rvA', RV.slice(0, 4)); fill('#rvB', RV.slice(4));

  /* ---------- screenshot gallery (real app screens) ---------- */
  var SHOTS = ['1HRglnV3DNGzEkn0bagGgDGtE.png', 'KFBt8e9u5VLvZdumz5lQsYQ8.png', '76vVJb68x4JA2wao4kWbzgNfU.png', 'Cu5hjKyGPDZf09Ed92BkiwobI.png', 'e0eTfgFjuGG98AJJvBMucWQAwQ.png', 'qmhoTXFML6tfJN17O3PFzlptDt0.png', 'eMptScTyq1I2iSyPILNoKFrbDxQ.png', 'YMqDHOpySKcP37fPWWk6l44kvTA.png', 'xbW8de4ZwfNmWPsWBhzSn1mHWo.png'];
  var gt = $('#galTrack'), loaded = [];
  SHOTS.forEach(function (n) {
    var im = new Image(); im.alt = 'Rate’O app screen'; im.loading = 'lazy'; im.decoding = 'async';
    im.onload = function () { loaded.push(im.src); if (loaded.length === 3) buildGal(); };
    im.src = FR + n + '?width=600';
  });
  function buildGal() {
    $('#gallery').hidden = false;
    var h = SHOTS.map(function (n) { return '<img src="' + FR + n + '?width=600" alt="Rate’O app screen" loading="lazy" onerror="this.remove()">'; }).join('');
    gt.innerHTML = h + h;
  }

  /* ---------- word-by-word headings ---------- */
  function split(el) {
    var i = 0, frag = document.createDocumentFragment();
    function wrap(node) { var w = document.createElement('span'), s = document.createElement('span'); w.className = 'wd'; s.style.setProperty('--i', i++); s.appendChild(node); w.appendChild(s); return w; }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(' ')); else frag.appendChild(wrap(document.createTextNode(t))); });
      else frag.appendChild(wrap(n.cloneNode(true)));
    });
    el.textContent = ''; el.appendChild(frag); el.classList.add('sp');
  }
  if (!reduce) $$('h2.rev').forEach(split);
  /* re-observe split headings (they are the same nodes, so nothing to do) */

  /* ---------- kinetic type band + scroll parallax ---------- */
  var kinRows = $$('.kin-row');
  kinRows.forEach(function (r) {
    var w = r.getAttribute('data-words').split('|'), h = '';
    for (var k = 0; k < 3; k++) w.forEach(function (x, j) { h += '<span' + (j % 2 ? ' class="o"' : '') + '>' + x + '</span><i>★</i>'; });
    r.innerHTML = h;
  });
  var ticking = false;
  function parallax() {
    ticking = false; if (reduce) return;
    var vh = window.innerHeight;
    kinRows.forEach(function (r) { var rc = r.parentNode.getBoundingClientRect(); if (rc.bottom < -100 || rc.top > vh + 100) return; var p = vh - rc.top; r.style.transform = 'translate3d(' + (-p * parseFloat(r.getAttribute('data-speed')) * 1.6) + 'px,0,0)'; });
    var bl = $$('.blob'); var y = window.scrollY; bl.forEach(function (b, i) { b.style.translate = '0 ' + (y * (i ? -0.08 : 0.12)) + 'px'; });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax();

  /* ---------- cursor glow ---------- */
  var glow = $('#glow');
  if (fine && !reduce && glow) {
    var gx = 0, gy = 0, tx = 0, ty = 0, gr = 0;
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); if (!gr) gr = requestAnimationFrame(gl); }, { passive: true });
    document.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
    function gl() { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; gr = (Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5) ? requestAnimationFrame(gl) : 0; }
  }

  go(0);

  /* ---------- contact form (opens the visitor's email app) ---------- */
  var form = $('#cform'), note = $('#formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('msg') || '').trim();
    note.className = 'form-note';
    if (!name || !msg || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { note.textContent = 'Please enter your name, a valid email and a message.'; note.classList.add('err'); return; }
    var body = msg + '\n\nFrom: ' + name + ' <' + email + '>';
    window.location.href = 'mailto:rateoofficial@gmail.com?subject=' + encodeURIComponent('Message from ' + name + ' via rateo.ng') + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app. If nothing opens, write to rateoofficial@gmail.com.'; note.classList.add('ok'); form.reset();
  });
})();

/* ===== APP RAIN ===== */
(function(){
  const plane=document.getElementById('rainPlane'); if(!plane) return;
  const st='<u>★</u>';
  const S=[
   ()=>'<small>Hello, John</small><h6>Discover workplaces</h6><div class="row"><i class="av">GL</i><div><b>Greenfield Logistics</b><span>Lagos</span></div><em class="rt">4.8</em></div><div class="row"><i class="av o">BF</i><div><b>Brightpath Finance</b><span>Abuja</span></div><em class="rt">4.7</em></div><div class="row"><i class="av">NH</i><div><b>Nova Health</b><span>Ibadan</span></div><em class="rt">4.6</em></div><div class="row"><i class="av o">KT</i><div><b>Kora Tech</b><span>Lagos</span></div><em class="rt">4.5</em></div>',
   ()=>'<small>Company score</small><div class="big">4.8</div><div class="st5">★★★★★</div><div class="bar"><i style="width:96%"></i></div><div class="bar"><i style="width:88%"></i></div><div class="bar"><i style="width:92%"></i></div><div class="bar"><i style="width:80%"></i></div><div class="btn9">Write a review</div>',
   ()=>'<h6>Swipe to find jobs</h6><div class="jc"><i class="av" style="width:34px;height:34px;font-size:11px;border-radius:11px">KT</i><b style="font-size:12px">Software Engineer</b><span style="opacity:.6">Kora Technologies · Lagos</span><div><span class="chip">Full-time</span><span class="chip">Hybrid</span><span class="chip">4.7 rated</span></div><b style="margin-top:auto;color:#B86200">₦600,000/month</b></div><div style="display:flex;gap:14px;justify-content:center"><span class="av" style="width:30px;height:30px;border-radius:50%;background:#fff;color:#141414">✕</span><span class="av o" style="width:30px;height:30px;border-radius:50%">✓</span></div>',
   ()=>'<small>Step 2 of 4</small><h6 style="font-size:13px">How would you rate Career Growth?</h6><div class="st5" style="margin:10px 0;font-size:22px">★★★★'+st+'</div><div class="bar"><i style="width:80%"></i></div><small style="text-align:center">Fully anonymous</small><div class="btn9 o">Submit anonymously</div>',
   ()=>'<h6>Latest reviews</h6><div class="bub"><em>★★★★★</em>Supportive team, clear goals and managers who listen.</div><div class="bub"><em>★★★★☆</em>Salaries on time, every time. Great culture.</div><div class="bub"><em>★★★★★</em>Real growth and mentorship from day one.</div><div class="bub"><em>★★★★☆</em>Flexible hours and honest leadership.</div>',
   ()=>'<div class="circ">⚡</div><h6 style="text-align:center;font-size:16px">It’s a match!</h6><small style="text-align:center">Operations Lead · Abuja</small><div class="row"><i class="av o">BF</i><div><b>Brightpath Finance</b><span>Rated 4.7 by staff</span></div></div><div class="btn9 o">View role</div>',
   ()=>'<h6>Sign up</h6><small>Create your account</small><div class="row"><div><span>First name</span><b>Ada</b></div></div><div class="row"><div><span>Email</span><b>ada@example.com</b></div></div><div class="row"><div><span>Password</span><b>••••••••</b></div></div><div class="bar"><i style="width:85%"></i></div><div class="btn9">Register</div>',
   ()=>'<small>Top candidate</small><div style="display:flex;gap:8px;align-items:center"><i class="av o" style="width:34px;height:34px;border-radius:50%;font-size:11px">AO</i><div><b style="font-size:11px">Adaeze O.</b><br><span style="opacity:.6">Product Manager</span></div></div><div class="st5" style="justify-content:flex-start">★★★★★</div><div class="bar"><i style="width:94%"></i></div><div class="bar"><i style="width:86%"></i></div><div><span class="chip">Verified</span><span class="chip">6 yrs</span></div><div class="btn9 o">Message</div>'
  ];
  const IMG=['KFBt8e9u5VLvZdumz5lQsYQ8','76vVJb68x4JA2wao4kWbzgNfU','e0eTfgFjuGG98AJJvBMucWQAwQ','1HRglnV3DNGzEkn0bagGgDGtE','Cu5hjKyGPDZf09Ed92BkiwobI'];
  const COLS=window.innerWidth<760?5:7, PER=6;
  const cols=[];
  for(let c=0;c<COLS;c++){
    const col=document.createElement('div'); col.className='rn-c';
    const tr=document.createElement('div'); tr.className='rn-t';
    let html='';
    for(let rep=0;rep<2;rep++) for(let k=0;k<PER;k++){
      const n=(c*3+k*5+(c%2?2:0))%S.length;
      const real=((c+k)%3===0)?IMG[(c+k)%IMG.length]:null;
      html+='<div class="rp"><div class="rp-s'+(n%2?' g':'')+'">'+S[n]()+(real?'<img alt="" loading="lazy" src="https://framerusercontent.com/images/'+real+'.png?width=440&height=956" onerror="this.remove()">':'')+'</div></div>';
    }
    tr.innerHTML=html; col.appendChild(tr); plane.appendChild(col);
    cols.push({tr,dir:c%2?1:-1,sp:22+((c*7)%5)*7,y:0,h:0});
  }
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function measure(){cols.forEach(o=>{o.h=o.tr.scrollHeight/2; if(o.dir>0&&!o.y)o.y=-o.h;});}
  measure(); addEventListener('resize',measure); addEventListener('load',measure);
  let vis=false,last=0,lastSY=scrollY,boost=0;
  new IntersectionObserver(e=>{vis=e[0].isIntersecting; if(vis){last=performance.now();loop();}},{rootMargin:'100px'}).observe(document.getElementById('rain'));
  function loop(t){
    if(!vis||reduce) return;
    t=t||performance.now(); const dt=Math.min(.05,(t-last)/1000); last=t;
    const v=scrollY-lastSY; lastSY=scrollY; boost+=(Math.min(Math.abs(v),60)*9-boost)*.08;
    cols.forEach(o=>{
      if(!o.h) return;
      o.y+=o.dir*(o.sp+boost)*dt;
      if(o.dir<0&&o.y<=-o.h) o.y+=o.h;
      if(o.dir>0&&o.y>=0) o.y-=o.h;
      o.tr.style.transform='translate3d(0,'+o.y.toFixed(1)+'px,0)';
    });
    requestAnimationFrame(loop);
  }
})();

/* ===== NEW SECTIONS ===== */
(function(){
  const $=s=>document.querySelector(s);
  /* ROI calculator */
  const sal=$('#rSal'); if(sal){
    const hir=$('#rHir'),bad=$('#rBad'),cst=$('#rCst');
    const fmt=n=>'₦'+Math.round(n).toLocaleString('en-NG');
    const short=n=>n>=1e9?'₦'+(n/1e9).toFixed(2)+'B':fmt(n);
    let shownT=0,shownS=0,raf;
    function fill(el){el.style.setProperty('--v',((el.value-el.min)/(el.max-el.min)*100)+'%')}
    function calc(){
      [sal,hir,bad,cst].forEach(fill);
      $('#oSal').textContent=fmt(+sal.value);$('#oHir').textContent=hir.value;
      $('#oBad').textContent=bad.value+'%';$('#oCst').textContent=cst.value+'%';
      const tot=hir.value*(bad.value/100)*sal.value*(cst.value/100), save=tot*.25;
      $('#roiBar').style.width=Math.min(100,(bad.value/100*cst.value/100)/.3*100)+'%';
      cancelAnimationFrame(raf);
      const t0=performance.now(),a=shownT,b=shownS;
      (function step(t){const k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);
        shownT=a+(tot-a)*e;shownS=b+(save-b)*e;
        $('#roiTot').textContent=short(shownT);$('#roiSave').textContent=short(shownS)+' a year';
        if(k<1)raf=requestAnimationFrame(step)})(t0);
    }
    [sal,hir,bad,cst].forEach(e=>e.addEventListener('input',calc));calc();
  }
  /* sticky mobile bar */
  const mb=$('#mbar'); if(mb){
    const dl=$('#download'),hero=$('#home');let dlVis=false;
    if(dl)new IntersectionObserver(e=>{dlVis=e[0].isIntersecting;upd()}).observe(dl);
    function upd(){const on=innerWidth<=760&&scrollY>innerHeight*.9&&!dlVis;mb.classList.toggle('on',on);mb.setAttribute('aria-hidden',on?'false':'true');mb.querySelector('a').tabIndex=on?0:-1}
    addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  }
})();
