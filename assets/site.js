(function () {
document.documentElement.classList.add('js');
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// hero background
function startBg(cv, sec) {
    if (!cv || !sec) return;
    var ctx = cv.getContext('2d'), G = 28, W = 0, H = 0, dpr = 1;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var m = { x: -999, y: -999, tx: -999, ty: -999, active: false }, pulses = [];
    function size() { var r = sec.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function move(e) { var r = sec.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (!m.active) { m.x = m.tx; m.y = m.ty; } m.active = true; }
    function leave() { m.active = false; }
    function spawn(x, y) {
      var gx = Math.round((x == null ? Math.random() * W : x) / G) * G, gy = Math.round((y == null ? Math.random() * H : y) / G) * G, pts = [[gx, gy]], d = Math.floor(Math.random() * 4);
      for (var i = 0; i < 4; i++) { var len = (2 + Math.floor(Math.random() * 6)) * G, l = pts[pts.length - 1], dx = [1, 0, -1, 0][d], dy = [0, 1, 0, -1][d]; pts.push([l[0] + dx * len, l[1] + dy * len]); d = (d + (Math.random() < .5 ? 1 : 3)) % 4; }
      var tot = 0; for (var k = 1; k < pts.length; k++) tot += Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
      pulses.push({ pts: pts, tot: tot, t: 0, sp: 1.6 + Math.random() * 1.4 });
    }
    function fade(x) { return Math.max(0, Math.min(1, (x / W - .25) / .5)) * .85 + .15; }
    function frame() {
      if (!W || !H) { size(); requestAnimationFrame(frame); return; }
      ctx.clearRect(0, 0, W, H);
      if (!m.active) { var t = performance.now() / 1000; m.tx = W * (.72 + .12 * Math.sin(t * .4)); m.ty = H * (.45 + .2 * Math.cos(t * .5)); }
      m.x += (m.tx - m.x) * .08; m.y += (m.ty - m.y) * .08;
      var R2 = 180;
      for (var x = G / 2; x < W; x += G) for (var y = G / 2; y < H; y += G) {
        var dd = Math.hypot(x - m.x, y - m.y), k = Math.max(0, 1 - dd / R2), f = fade(x);
        ctx.fillStyle = 'rgba(' + Math.round(120 + 100 * k) + ',' + Math.round(160 + 70 * k) + ',255,' + ((.16 + .7 * k) * f) + ')';
        var s = 1.2 + 1.6 * k; ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      if (!reduce && Math.random() < .035 && pulses.length < 9) spawn();
      if (m.active && Math.random() < .08 && pulses.length < 14) spawn(m.x, m.y);
      for (var i = pulses.length - 1; i >= 0; i--) {
        var p = pulses[i]; p.t += p.sp * (reduce ? 0 : 1); var head = p.t, tail = p.t - 90, acc = 0;
        ctx.lineWidth = 1.5; ctx.lineCap = 'square';
        for (var j = 1; j < p.pts.length; j++) {
          var a = p.pts[j - 1], b = p.pts[j], L = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
          var s0 = Math.max(tail, acc), s1 = Math.min(head, acc + L);
          ctx.strokeStyle = 'rgba(76,134,240,' + (.18 * fade(a[0])) + ')'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          if (s1 > s0) { var u0 = (s0 - acc) / L, u1 = (s1 - acc) / L; ctx.strokeStyle = 'rgba(140,190,255,' + (.9 * fade(a[0])) + ')'; ctx.beginPath(); ctx.moveTo(a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0); ctx.lineTo(a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1); ctx.stroke(); }
          acc += L;
        }
        var e = p.pts[p.pts.length - 1]; if (head >= p.tot) { ctx.fillStyle = 'rgba(140,190,255,' + (.8 * fade(e[0])) + ')'; ctx.beginPath(); ctx.arc(e[0], e[1], 3, 0, 6.3); ctx.fill(); }
        if (tail > p.tot + 40) pulses.splice(i, 1);
      }
      var lg = ctx.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(11,37,69,.85)'); lg.addColorStop(.45, 'rgba(11,37,69,.35)'); lg.addColorStop(1, 'rgba(11,37,69,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      if (!reduce) requestAnimationFrame(frame);
    }
    size(); for (var n = 0; n < 5; n++) spawn();
    if (!reduce) { sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave); } window.addEventListener('resize', size);
    var ro = window.ResizeObserver ? new ResizeObserver(function () { size(); if (reduce) frame(); }) : null; if (ro) ro.observe(sec);
    frame();
  }
var cv = document.getElementById('hero-bg');
if (cv) startBg(cv, cv.parentNode);

// photos and videos open large on click; without dialog support the link opens the file
document.querySelectorAll('[data-zoom]').forEach(function (a) {
  if (!window.HTMLDialogElement) return;
  a.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var d = document.createElement('dialog'), set = [].slice.call(a.parentNode.querySelectorAll('[data-zoom]')), at = set.indexOf(a), m;
    function button(name, text, cls, act) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = text; b.setAttribute('aria-label', name);
      b.addEventListener('click', function (e) { e.stopPropagation(); act(); }); d.append(b);
    }
    function show() {
      var link = set[at], alt = link.querySelector('img').alt, film = /\.mp4$/.test(link.href), old = m;
      m = document.createElement(film ? 'video' : 'img');
      if (film) { m.muted = m.controls = m.autoplay = m.playsInline = true; m.width = m.height = 720; } else m.alt = alt;
      m.src = link.href; d.setAttribute('aria-label', alt);
      if (old) { if (old.pause) old.pause(); old.replaceWith(m); } else d.prepend(m);
    }
    function next() { at = (at + 1) % set.length; show(); }
    d.className = 'zoom'; show();
    button('Close', '×', '', function () { d.close(); });
    if (set.length > 1) {
      button('Next', '›', 'zoom-next', next);
      d.addEventListener('keydown', function (e) { if (/^Arrow(Left|Right)$/.test(e.key) && e.target !== m) next(); });
    }
    document.body.append(d);
    d.addEventListener('click', function (e) { if (e.target.tagName !== 'VIDEO') d.close(); });
    d.addEventListener('close', function () { d.remove(); a.focus({ preventScroll: true }); });
    d.showModal();
  });
});

// career timeline
var tl = document.getElementById('timeline');
if (!tl) return;
var rows = [].slice.call(tl.querySelectorAll('.tl-row')), all = document.getElementById('toggle-all');
var axis = tl.querySelector('.tl-axis'), fill = axis.firstElementChild, active = 0, hover = null, mouse = null, pct = 0;
function set(row, open) {
  row.classList.toggle('closed', !open);
  var b = row.querySelector('[data-toggle]');
  b.setAttribute('aria-expanded', open); b.textContent = open ? 'Hide details ↑' : 'Show details ↓';
}
function label() {
  var open = rows.every(function (r) { return !r.classList.contains('closed'); });
  all.textContent = open ? 'Collapse all' : 'Expand all'; all.setAttribute('aria-expanded', open); return open;
}
function paint() {
  var a = hover == null ? active : hover;
  rows.forEach(function (r, i) { r.classList.toggle('on', i === a); r.classList.toggle('past', i <= active); });
  fill.style.height = ((mouse == null ? pct : mouse) * 100).toFixed(2) + '%';
}
function scroll() {
  var vh = innerHeight, r = tl.getBoundingClientRect();
  pct = Math.max(0, Math.min(1, (vh * .9 - r.top) / Math.max(1, r.height - vh * .1))); active = 0;
  rows.forEach(function (row, i) {
    var t = row.getBoundingClientRect().top;
    if (t < vh * .55) active = i;
    if (t < vh * .92) row.classList.remove('wait');
  });
  paint();
}
rows.forEach(function (row, i) {
  set(row, i < 1);
  if (!still && row.getBoundingClientRect().top > innerHeight) row.classList.add('wait');
  row.querySelector('[data-toggle]').addEventListener('click', function () { set(row, row.classList.contains('closed')); label(); scroll(); });
  row.addEventListener('mouseenter', function () { hover = i; paint(); });
  row.addEventListener('mouseleave', function () { hover = null; paint(); });
});
all.addEventListener('click', function () { var open = label(); rows.forEach(function (r) { set(r, !open); }); label(); });
tl.addEventListener('mousemove', function (e) { var r = axis.getBoundingClientRect(); mouse = Math.max(0, Math.min(1, (r.bottom - e.clientY) / r.height)); paint(); });
tl.addEventListener('mouseleave', function () { mouse = null; paint(); });
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll);
addEventListener('beforeprint', function () { rows.forEach(function (r) { r.classList.remove('wait'); }); });
label(); scroll();
})();

// portfolio feed: side arrows
(function () {
var rail = document.querySelector('.rail'); if (!rail) return;
var prev = document.querySelector('.rail-prev'), next = document.querySelector('.rail-next');
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function show() {
  var max = rail.scrollWidth - rail.clientWidth;
  prev.hidden = rail.scrollLeft < 8; next.hidden = rail.scrollLeft > max - 8;
}
function go(dir) {
  var step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  rail.scrollBy({ left: dir * step * Math.max(1, Math.floor(rail.clientWidth / step)), behavior: still ? 'auto' : 'smooth' });
}
prev.addEventListener('click', function () { go(-1); });
next.addEventListener('click', function () { go(1); });
rail.addEventListener('scroll', show, { passive: true }); addEventListener('resize', show);
show();
})();
