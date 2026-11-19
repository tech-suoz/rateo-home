/* Rate'O hero: real-time 3D phone with orbiting stars (Three.js r128).
   If WebGL or Three.js is unavailable, the CSS phone fallback stays visible. */
(function () {
  var host = document.getElementById('heroVisual');
  var canvas = document.getElementById('hero3d');
  if (!host || !canvas) return;

  function fail() { document.documentElement.classList.remove('has3d'); }
  function start() { try { init(); } catch (e) { fail(); if (window.console) console.warn('Rate\u2019O 3D hero unavailable, showing fallback.', e); } }
  function init() {
    if (!window.THREE) return;
    var THREE = window.THREE, renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return; }

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var small = window.innerWidth < 700;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 11);

    /* lights */
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    var key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(3, 5, 6); scene.add(key);
    var warm = new THREE.PointLight(0xF89C1C, 1.6, 26); warm.position.set(-4, -2, 5); scene.add(warm);
    var cool = new THREE.PointLight(0x2FA697, 1.2, 26); cool.position.set(5, 3, 3); scene.add(cool);

    var rig = new THREE.Group(); scene.add(rig);
    var phone = new THREE.Group(); rig.add(phone);

    function roundRect(w, h, r) {
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    /* body */
    var PW = 1.9, PH = 3.9, depth = 0.16, bevel = 0.07;
    var bodyGeo = new THREE.ExtrudeGeometry(roundRect(PW, PH, 0.34), { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 18 });
    bodyGeo.center();
    var body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x0d0d0d, metalness: 0.75, roughness: 0.28 }));
    phone.add(body);
    var frontZ = (depth + bevel * 2) / 2 + 0.003;

    /* screen texture drawn on a 2D canvas */
    var CW = 540, CH = 1110;
    var cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    var g = cv.getContext('2d');
    function rr(x, y, w, h, r, fill) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); }
    function star(cx, cy, R, fill) { g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fillStyle = fill; g.fill(); }
    var FONT = '"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif';
    function drawScreen() {
      g.clearRect(0, 0, CW, CH);
      rr(0, 0, CW, CH, 0, '#F3F3F0');
      g.fillStyle = '#123C38'; g.fillRect(0, 0, CW, 360);
      g.fillStyle = 'rgba(252,244,228,.7)'; g.font = '500 26px ' + FONT; g.fillText('Hello, John', 44, 150);
      g.fillStyle = '#FCF4E4'; g.font = '800 46px ' + FONT; g.fillText('Discover workplaces', 44, 212);
      rr(44, 252, CW - 88, 66, 22, 'rgba(255,255,255,.16)');
      g.fillStyle = 'rgba(252,244,228,.8)'; g.font = '500 25px ' + FONT; g.fillText('Search companies', 108, 295);
      g.strokeStyle = 'rgba(252,244,228,.8)'; g.lineWidth = 3.5; g.beginPath(); g.arc(78, 284, 10, 0, 7); g.moveTo(86, 292); g.lineTo(96, 302); g.stroke();
      g.fillStyle = '#141414'; g.font = '800 28px ' + FONT; g.fillText('Top rated workplaces', 44, 420);
      var rows = [['GL', 'Greenfield Logistics', 'Lagos', '4.8', '#123C38', '#fff'], ['BF', 'Brightpath Finance', 'Abuja', '4.7', '#F89C1C', '#141414'], ['NH', 'Nova Health', 'Ibadan', '4.6', '#2B6F68', '#fff'], ['KT', 'Kora Technologies', 'Lagos', '4.5', '#141414', '#fff']];
      rows.forEach(function (r, i) {
        var y = 448 + i * 126;
        rr(36, y, CW - 72, 108, 28, '#fff');
        g.beginPath(); g.arc(94, y + 54, 33, 0, 7); g.fillStyle = r[4]; g.fill();
        g.fillStyle = r[5]; g.font = '800 23px ' + FONT; g.textAlign = 'center'; g.fillText(r[0], 94, y + 63); g.textAlign = 'left';
        g.fillStyle = '#141414'; g.font = '800 26px ' + FONT; g.fillText(r[1], 148, y + 48);
        g.fillStyle = '#777'; g.font = '500 22px ' + FONT; g.fillText(r[2], 148, y + 82);
        star(CW - 138, y + 55, 18, '#F89C1C');
        g.fillStyle = '#123C38'; g.font = '800 27px ' + FONT; g.fillText(r[3], CW - 108, y + 65);
      });
      rr(0, CH - 110, CW, 110, 0, '#fff');
      ['#F89C1C', '#bbb', '#bbb', '#bbb'].forEach(function (c, i) { g.beginPath(); g.arc(88 + i * 121, CH - 54, 17, 0, 7); g.fillStyle = c; g.fill(); });
    }
    drawScreen();
    var tex = new THREE.CanvasTexture(cv);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    var SW = PW - 0.2, SH = PH - 0.2;
    var scrGeo = new THREE.ShapeGeometry(roundRect(SW, SH, 0.27), 16);
    var pos = scrGeo.attributes.position, uv = new Float32Array(pos.count * 2);
    for (var i = 0; i < pos.count; i++) { uv[i * 2] = (pos.getX(i) + SW / 2) / SW; uv[i * 2 + 1] = (pos.getY(i) + SH / 2) / SH; }
    scrGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    var screen = new THREE.Mesh(scrGeo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    screen.position.z = frontZ; phone.add(screen);
    /* notch */
    var notch = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(0.62, 0.17, 0.085), 8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    notch.position.set(0, PH / 2 - 0.3, frontZ + 0.002); phone.add(notch);
    /* subtle glass sheen */
    var sheen = new THREE.Mesh(new THREE.PlaneGeometry(SW * 0.9, SH * 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.045, depthWrite: false }));
    sheen.position.set(-0.1, 0.6, frontZ + 0.004); sheen.rotation.z = -0.35; phone.add(sheen);

    /* stars */
    function starShape(R, r) { var s = new THREE.Shape(); for (var i = 0; i < 10; i++) { var a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R, x = Math.cos(a) * rad, y = Math.sin(a) * rad; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
    function makeStar(size, color) {
      var geo = new THREE.ExtrudeGeometry(starShape(size, size * 0.46), { depth: size * 0.3, bevelEnabled: true, bevelThickness: size * 0.12, bevelSize: size * 0.1, bevelSegments: 4 });
      geo.center();
      return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: color, metalness: 0.35, roughness: 0.25, emissive: color, emissiveIntensity: 0.18 }));
    }
    var orbiters = [];
    var starDefs = small ? 5 : 8;
    for (var k = 0; k < starDefs; k++) {
      var size = 0.2 + (k % 3) * 0.1;
      var m = makeStar(size, k % 4 === 3 ? 0xFCF4E4 : 0xF89C1C);
      rig.add(m);
      orbiters.push({ m: m, r: 2.15 + (k % 4) * 0.42, a: (k / starDefs) * Math.PI * 2, s: 0.18 + (k % 3) * 0.07, y: (k - starDefs / 2) * 0.45, p: k * 1.7, sp: 0.8 + (k % 3) * 0.5 });
    }
    /* spheres + torus rings */
    var sphMat = new THREE.MeshStandardMaterial({ color: 0x1C6F66, metalness: 0.2, roughness: 0.2 });
    for (var j = 0; j < 4; j++) {
      var sp = new THREE.Mesh(new THREE.SphereGeometry(0.1 + j * 0.035, 24, 24), sphMat);
      rig.add(sp);
      orbiters.push({ m: sp, r: 2.5 + j * 0.3, a: j * 1.6, s: -0.22 - j * 0.04, y: (j - 1.5) * 0.9, p: j * 2.3, sp: 1, sphere: true });
    }
    var ringA = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.014, 12, 140), new THREE.MeshBasicMaterial({ color: 0xF89C1C, transparent: true, opacity: 0.55 }));
    ringA.rotation.x = 1.25; rig.add(ringA);
    var ringB = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.01, 12, 140), new THREE.MeshBasicMaterial({ color: 0x2FA697, transparent: true, opacity: 0.4 }));
    ringB.rotation.set(1.0, 0.5, 0.3); rig.add(ringB);

    /* dust */
    var N = small ? 70 : 150, pa = new Float32Array(N * 3);
    for (var d = 0; d < N; d++) { pa[d * 3] = (Math.random() - 0.5) * 11; pa[d * 3 + 1] = (Math.random() - 0.5) * 9; pa[d * 3 + 2] = (Math.random() - 0.5) * 6 - 1; }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
    var dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xF89C1C, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
    scene.add(dust);

    /* sizing */
    function resize() {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var scale = Math.min(1, w / 560);
      camera.position.z = 11 / Math.max(scale, 0.7);
      camera.updateProjectionMatrix();
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener('resize', resize);

    /* interaction */
    var tx = 0, ty = 0, cx = 0, cy = 0, dragX = 0, dragging = false, lastX = 0, vel = 0;
    window.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tx = Math.max(-1.4, Math.min(1.4, tx)); ty = Math.max(-1.4, Math.min(1.4, ty));
      if (dragging) { vel = (e.clientX - lastX) * 0.012; dragX += vel; lastX = e.clientX; }
    }, { passive: true });
    canvas.addEventListener('pointerdown', function (e) { dragging = true; lastX = e.clientX; });
    window.addEventListener('pointerup', function () { dragging = false; });
    var glass = host.querySelectorAll('.glass');

    var visible = true, t0 = performance.now(), raf = 0;
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !raf && !reduce) loop(); }, { threshold: 0.01 }).observe(host);

    function frame(now) {
      var t = (now - t0) / 1000;
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      if (!dragging) { dragX *= 0.95; }
      var sc = Math.min(1, (window.scrollY || 0) / 700);
      phone.rotation.y = cx * 0.55 + Math.sin(t * 0.5) * 0.16 + dragX - 0.22;
      phone.rotation.x = cy * 0.22 + Math.cos(t * 0.4) * 0.04;
      phone.rotation.z = -0.06 + sc * 0.3;
      phone.position.y = Math.sin(t * 0.9) * 0.1;
      rig.rotation.y = cx * 0.12;
      for (var i = 0; i < orbiters.length; i++) {
        var o = orbiters[i], a = o.a + t * o.s;
        o.m.position.set(Math.cos(a) * o.r, o.y * 0.55 + Math.sin(t * o.sp + o.p) * 0.22, Math.sin(a) * o.r * 0.55 + 0.4);
        if (!o.sphere) { o.m.rotation.y = t * 0.9 + o.p; o.m.rotation.x = Math.sin(t * 0.6 + o.p) * 0.4; }
      }
      ringA.rotation.z = t * 0.12; ringB.rotation.z = -t * 0.09;
      dust.rotation.y = t * 0.025; dust.position.y = Math.sin(t * 0.3) * 0.15;
      warm.position.x = -4 + Math.sin(t * 0.7) * 2;
      for (var q = 0; q < glass.length; q++) {
        var dp = parseFloat(glass[q].getAttribute('data-depth')) || 20;
        glass[q].style.translate = (-cx * dp) + 'px ' + (-cy * dp * 0.6) + 'px';
      }
      renderer.render(scene, camera);
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      try { frame(now || performance.now()); } catch (e) { fail(); return; }
      raf = requestAnimationFrame(loop);
    }
    document.documentElement.classList.add('has3d');
    if (reduce) { try { frame(performance.now()); } catch (e) { fail(); } } else { loop(); }
    window.addEventListener('beforeunload', function () { renderer.dispose(); });
  }

  /* wait for the (deferred) Three.js script */
  if (window.THREE) start();
  else {
    var tries = 0, iv = setInterval(function () {
      if (window.THREE) { clearInterval(iv); start(); }
      else if (++tries > 80) clearInterval(iv);
    }, 100);
  }
})();
