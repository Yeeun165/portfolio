// 첫 화면의 렌즈 '화면 너머'를 움직이는 파일입니다. 렌즈 안에는 같은 화면의 설계도(파란 층 .bp)가 보입니다.
// 설계도의 층과 글자는 js/main.js 가 그려 두고, 이 파일은 자리와 치수를 재서 표시를 붙이고 렌즈를 움직입니다.
// 설계도에 적힌 숫자는 지어내지 않습니다. 모두 지금 그려진 화면에서 잰 값입니다.
// 요소에 직접 스타일을 써넣지 않고, 클래스와 Web Animations API(element.animate)만 씁니다.
// 이 파일이 없어도 첫 화면의 내용은 모두 보입니다(렌즈와 안내 한 줄만 나오지 않습니다).
(() => {
  'use strict';

  const hero = document.querySelector('.hero');
  const sheet = hero && hero.querySelector('.bp');
  const ring = hero && hero.querySelector('.lens-ring');
  if (!sheet || !ring || !('animate' in Element.prototype) || !window.KeyframeEffect || !('setKeyframes' in KeyframeEffect.prototype)) return;

  const face = hero.querySelector(':scope > .hero-in');   // 완성된 화면. 치수는 모두 여기서 잽니다.
  const marks = sheet.querySelector('.bp-marks');
  const xy = ring.querySelector('.lens-xy');
  const say = sheet.querySelector('.lens-say');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // 움직임 줄이기: 처음 훑기와 떠다니기를 하지 않습니다
  const coarse = window.matchMedia('(pointer: coarse)').matches;                 // 터치 화면

  const R = Math.round;
  const num = parseFloat;
  const px = (n) => `${Math.round(n * 10) / 10}px`;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const ease = (k) => 1 - (1 - k) ** 3;
  // 값을 붙여 둡니다: 시작과 끝이 같은 애니메이션을 끝난 채로 남겨서, style 속성 없이 자리와 크기를 정합니다.
  const pin = (node, frame) => node.animate([frame, frame], { duration: 1, fill: 'both' });

  // ── 재기 ──
  // 글자가 실제로 놓인 줄들(왼쪽·오른쪽·위·아래). 상자가 아니라 글자를 잽니다.
  const linesOf = (node) => {
    const range = document.createRange();
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const lines = [];
    while (walk.nextNode()) {
      if (!walk.currentNode.data.trim()) continue;
      range.selectNodeContents(walk.currentNode);
      for (const q of range.getClientRects()) {
        if (q.width < 1) continue;
        const same = lines.find((l) => Math.abs((l.top + l.bottom) - (q.top + q.bottom)) < q.height);
        if (same) { same.left = Math.min(same.left, q.left); same.right = Math.max(same.right, q.right); same.top = Math.min(same.top, q.top); same.bottom = Math.max(same.bottom, q.bottom); }
        else lines.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom });
      }
    }
    return lines.sort((a, b) => a.top - b.top);
  };
  // 글자 상자 안에서 기준선이 놓이는 높이의 비율 (글꼴에서 읽습니다)
  const pen = document.createElement('canvas').getContext('2d');
  const baselineOf = (style) => {
    if (!pen) return 0.8;
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = pen.measureText('가');
    return m.fontBoundingBoxAscent ? m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) : 0.8;
  };

  let W = 0, H = 0, ox = 0, oy = 0;   // 첫 화면의 크기와, 문서 안에서의 자리
  let r = 0, amp = 0;                 // 렌즈의 반지름, 쉬는 자리에서 떠다니는 폭
  let home = [0, 0], start = [0, 0], peek = [0, 0];   // 쉬는 자리 · 처음 훑기의 출발점 · 터치 화면에서 다녀오는 자리(제목 위)
  let sayPin = null;

  const measure = () => {
    const c = hero.getBoundingClientRect();
    const rel = (q) => ({ left: q.left - c.left, top: q.top - c.top, right: q.right - c.left, bottom: q.bottom - c.top, width: q.right - q.left, height: q.bottom - q.top });
    const box = (node) => rel(node.getBoundingClientRect());
    const cs = (node) => getComputedStyle(node);
    const $ = (sel) => face.querySelector(sel);
    const title = $('.hero-title'), lead = $('.hero-lead'), actions = $('.hero-actions'), btn = $('.hero-actions .btn'), mail = $('.hero-actions .tlink');
    const copy = $('.hero-copy'), foot = $('.hero-foot'), keys = $('.hero-keys'), hint = $('.hero-hint'), slot = $('.lens-home');
    const cols = sheet.querySelector('.bp-cols');

    // 1) 읽기: 화면에서 필요한 값을 모두 잰 다음에
    W = c.width; H = c.height; ox = c.left + window.scrollX; oy = c.top + window.scrollY;
    const narrow = cs(cols).gridTemplateColumns.split(' ').length < 12;
    const tb = box(title), ts = cs(title);
    const rows = [...title.children].map((ln) => linesOf(ln).map(rel));
    const tl = rows.flat(), nameLines = rows.length > 1 ? rows[rows.length - 1] : [];
    const wide = Math.max(...tl.map((l) => l.width));
    const lb = box(lead), ls = cs(lead), ll = linesOf(lead).map(rel), lh = num(ls.lineHeight);
    const ab = box(actions), bb = box(btn), bs = cs(btn), mb = box(mail), ms = cs(mail);
    const cb = box(copy), fb = foot && box(foot), sb = box(slot);
    const kb = keys && [...keys.children].map(box), ks = keys && cs(keys), hl = hint ? linesOf(hint).map(rel) : [];
    const gb = box(cols), gs = cs(cols), count = gs.gridTemplateColumns.split(' ').length;
    const base = baselineOf(ts);

    // 렌즈가 쉬는 자리: 글 옆에 놓일 때는 제목의 긴 줄 끝에 살짝 걸치되, 이름이 있는 마지막 줄 · 소개 글 · 버튼 · 키워드는 가리지 않는 자리입니다.
    // 글 아래에 따로 자리가 있을 때(좁은 화면)는 그 자리 그대로입니다.
    r = sb.width / 2;
    amp = still ? 0 : Math.min(W * 0.02, r * 0.04);
    let hx = sb.left + r, hy = sb.top + r;
    if (sb.top < cb.bottom && sb.bottom > cb.top) {
      const LAP = Math.min(r * 0.16, 40), GAP = 12, edge = 16;
      const chord = (q, cy) => { const dy = Math.max(q.top - cy, cy - q.bottom, 0); return dy < r ? Math.sqrt(r * r - dy * dy) : NaN; };   // 그 높이에서 렌즈의 반쪽 너비
      const open = tl.filter((q) => !nameLines.includes(q)), shut = [...nameLines, ...ll, bb, mb, ...(kb || []), ...hl];
      // 높이 cy 에 둘 때: 가릴 수 없는 것에서 GAP 만큼 떨어지고 긴 줄에는 LAP 까지만 걸치는 가장 왼쪽 자리(cx)와, 그때 제목에 걸치는 폭(lap)
      const place = (cy) => {
        const need = [...open.map((q) => q.right - LAP + chord(q, cy)), ...shut.map((q) => q.right + GAP + chord(q, cy))].filter(Number.isFinite);
        if (!need.length) return null;
        const cx = Math.max(...need) + amp;
        return { cx, cy, lap: Math.max(-Infinity, ...open.map((q) => q.right - (cx + amp - chord(q, cy))).filter(Number.isFinite)) };
      };
      // 가운데 높이에서 시작해 위로 올리며, 떠다닐 때도 제목 끝에 8px 이상 걸치는 첫 자리를 고릅니다. 없으면 가장 많이 걸치는 자리입니다.
      let best = null;
      for (let cy = clamp(hy, r + edge, H - r - edge); cy >= r + edge; cy -= 4) {
        const at = place(cy);
        if (at && (!best || at.lap > best.lap)) best = at;
        if (at && at.lap >= 8) break;
      }
      if (best) { hx = best.cx; hy = best.cy; }
    }
    home = [hx, hy];
    start = [tb.left + r * 0.7, tb.top + tb.height / 2];
    peek = [clamp(tb.left + wide - r * 0.4, r * 0.6, W - r * 0.6), tb.top + tb.height / 2];

    // 2) 쓰기: 표시를 새로 그립니다
    marks.replaceChildren();
    const add = (cls, q, label, more) => {
      const node = document.createElement('span');
      node.className = cls;
      if (label != null) { const note = document.createElement('span'); note.className = 'bp-note'; note.textContent = label; node.append(note); }
      pin(node, Object.assign({ left: px(q.left), top: px(q.top), width: px(q.width), height: px(q.height) }, more));
      marks.append(node);
      return node;
    };
    const handles = (node) => { for (let i = 0; i < 4; i += 1) node.append(document.createElement('i')); return node; };
    const ratio = (s) => num(s.lineHeight) / num(s.fontSize);
    const tag = (node) => `${node.localName}.${node.classList[0]}`;   // 이름표에 적는 이름: 실제 태그와 클래스

    // 기준 칸
    add('bp-cols-note', { left: gb.left, top: 0, width: 0, height: 0 }, `grid ${R(gb.width)} · ${count} col · gutter ${R(num(gs.columnGap))}`);
    // 제목: 줄마다 글자 상자와 기준선, 전체 너비·높이 치수선
    tl.forEach((l) => {
      add('bp-line', l);
      add('bp-base', { left: l.left - 10, top: l.top + l.height * base, width: l.width + 20, height: 1 });
    });
    add('bp-box bp-box--bare', { left: tb.left, top: tl[0].top, width: wide, height: tb.bottom - tl[0].top }, narrow ? `${title.localName} · ${R(num(ts.fontSize))}px` : `${tag(title)} · ${R(num(ts.fontSize))}/${ratio(ts).toFixed(2)} · ${ts.fontWeight}`);
    if (!narrow) add('bp-dim bp-dim--h', { left: tb.left, top: tl[0].top - 44, width: wide, height: 1 }, String(R(wide)));
    add('bp-dim bp-dim--v', { left: tb.left + wide + 22, top: tb.top, width: 1, height: tb.height }, String(R(tb.height)));
    // 소개 글: 줄 간격 선
    handles(add('bp-box bp-box--lines', lb, narrow ? `${lead.localName} · ${R(num(ls.fontSize))}/${ratio(ls).toFixed(2)}` : `${tag(lead)} · ${R(num(ls.fontSize))}/${ratio(ls).toFixed(2)} · ${ls.fontWeight}`, { backgroundSize: `100% ${px(lh)}` }));
    // 요소 사이 간격: 빗금 띠와 숫자
    const band = (a, b) => { const g = b.top - a.bottom; if (g >= 8) add('bp-band', { left: cb.left, top: a.bottom, width: Math.min(cb.width, 360), height: g }, String(R(g))); };
    band(tb, lb);
    band(lb, ab);
    if (fb && fb.top >= cb.bottom && fb.top < sb.top + r) band(cb, fb);
    // 버튼: 높이 · 모서리 · 안쪽 여백
    const pad = num(bs.paddingLeft), rad = bs.borderTopLeftRadius;
    handles(add('bp-box', bb, narrow ? `h${R(bb.height)} · r${R(num(rad))}` : `${tag(btn)} · h${R(bb.height)} · r${R(num(rad))} · pad ${R(pad)}`, { borderRadius: rad }));
    add('bp-pad', { left: bb.left, top: bb.top, width: pad, height: bb.height }, null, { borderRadius: `${rad} 0 0 ${rad}` });
    add('bp-pad', { left: bb.right - pad, top: bb.top, width: pad, height: bb.height }, null, { borderRadius: `0 ${rad} ${rad} 0` });
    // 메일 링크, 그리고 버튼과의 사이
    handles(add('bp-box bp-box--under', { left: mb.left - 4, top: mb.top, width: mb.width + 8, height: mb.height }, narrow ? `${mail.localName} · ${R(num(ms.fontSize))}` : `${tag(mail)} · ${R(num(ms.fontSize))} · ${ms.fontWeight}`));
    if (mb.left > bb.right && mb.top < bb.bottom) add('bp-dim bp-dim--h', { left: bb.right, top: bb.top + bb.height / 2, width: mb.left - bb.right, height: 1 }, String(R(mb.left - bb.right)));
    // 키워드
    if (kb && kb.length) {
      const q = { left: Math.min(...kb.map((k) => k.left)), top: Math.min(...kb.map((k) => k.top)), right: Math.max(...kb.map((k) => k.right)), bottom: Math.max(...kb.map((k) => k.bottom)) };
      handles(add('bp-box', { left: q.left - 6, top: q.top - 4, width: q.right - q.left + 12, height: q.bottom - q.top + 8 }, narrow ? `${keys.localName} · ${R(num(ks.fontSize))}` : `${tag(keys)} · ${R(num(ks.fontSize))} · ${ks.fontWeight} · gap ${R(num(ks.columnGap))}`));
    }
    // 숨겨 둔 문구는 렌즈가 쉬는 자리에 맞춥니다
    if (say) {
      if (sayPin) sayPin.cancel();
      sayPin = pin(say, { transform: `translate(${px(hx - (sb.left + r))}, ${px(hy - (sb.top + r))})` });
    }
  };

  // ── 렌즈 ──
  const clip = pin(sheet, { clipPath: 'circle(0px at 0px 0px)' });
  const move = pin(ring, { transform: 'translate(0px, 0px) scale(0)' });
  let x = 0, y = 0, s = 0, tx = 0, ty = 0;
  let drawn = '';
  const draw = () => {
    const key = `${px(r * s)} at ${px(x)} ${px(y)}`;
    if (key === drawn) return;
    drawn = key;
    const a = { clipPath: `circle(${key})` }, b = { transform: `translate(${px(x)}, ${px(y)}) scale(${Math.round(s * 1000) / 1000})` };
    clip.effect.setKeyframes([a, a]);
    move.effect.setKeyframes([b, b]);
    const label = `x ${R(x)} · y ${R(y)}`;
    if (xy && xy.textContent !== label) xy.textContent = label;
  };

  // 움직임: 처음 한 번 제목을 훑고 쉬는 자리로 → 마우스를 따라감 → 벗어나면 쉬는 자리로.
  // 터치 화면에서는 제목까지 천천히 다녀오고, 누른 자리로 옮겼다가 5초 뒤에 다시 다녀옵니다.
  const INTRO = 2800, WAIT = 500, RESUME = 5000, FOLLOW = 160;
  let phase = 'off';   // off 준비 전 · wait 처음 훑기 대기 · intro 훑는 중 · live 평소
  let auto = true, introAt = 0, t0 = 0, touched = 0, last = 0, raf = 0, onScreen = !('IntersectionObserver' in window);
  const request = () => { if (!raf && phase !== 'off' && onScreen && !document.hidden) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0;
    const dt = clamp(now - last, 0, 64);
    last = now;
    if (phase === 'wait') { phase = 'intro'; introAt = now + WAIT; }
    if (phase === 'intro') {
      const k = clamp((now - introAt) / INTRO, 0, 1), e = ease(k);
      x = tx = start[0] + (home[0] - start[0]) * e;
      y = ty = start[1] + (home[1] - start[1]) * e;
      s = ease(Math.min(1, k / 0.22));
      draw();
      if (k >= 1) { phase = 'live'; t0 = now; }
      return request();
    }
    if (!auto && touched && now - touched > RESUME) { auto = true; touched = 0; t0 = now; }
    if (auto) {
      const t = (now - t0) / 1000;
      if (still) [tx, ty] = home;
      else if (coarse) { const k = 0.5 - 0.5 * Math.cos(t * 0.5); tx = home[0] + (peek[0] - home[0]) * k; ty = home[1] + (peek[1] - home[1]) * k; }
      else { tx = home[0] + amp * Math.sin(t * 0.6); ty = home[1] + amp * Math.sin(t * 0.45 + 1); }
    }
    const k = still ? 1 : 1 - Math.exp(-dt / FOLLOW);
    x += (tx - x) * k; y += (ty - y) * k; s += (1 - s) * k;
    draw();
    // 따라가기가 끝나고 더 움직일 일이 없으면 다음 움직임까지 쉽니다
    if ((auto && !still) || touched || Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(1 - s) > 0.05) request();
  }
  const at = (e) => {
    if (phase === 'off') return;
    phase = 'live';
    auto = false;
    tx = e.pageX - ox; ty = e.pageY - oy;
    request();
  };
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { touched = 0; at(e); } });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && phase === 'live') { auto = true; t0 = performance.now(); request(); } });
  hero.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { at(e); touched = performance.now(); } });

  // 렌즈 아래에 있는 버튼·링크가 키보드로 선택되면, 렌즈 안의 같은 자리에도 테두리를 그립니다
  const twins = [['.hero-actions .btn', '.hero-actions .btn'], ['.hero-actions .tlink', '.hero-actions .tlink']]
    .map(([a, b]) => [face.querySelector(a), sheet.querySelector(b)]).filter(([a, b]) => a && b);
  hero.addEventListener('focusin', (e) => twins.forEach(([real, twin]) => twin.classList.toggle('is-focus', real === e.target && real.matches(':focus-visible'))));
  hero.addEventListener('focusout', () => twins.forEach(([, twin]) => twin.classList.remove('is-focus')));

  // 첫 화면이 보이고 탭이 켜져 있을 때만 움직입니다
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen) { last = performance.now(); request(); }
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); request(); });

  // 다시 재기: 창 크기가 바뀌거나 글꼴이 늦게 도착했을 때. 한 프레임에 한 번만 잽니다.
  let pending = 0;
  const remeasure = () => {
    if (pending || phase === 'off') return;
    pending = requestAnimationFrame(() => { pending = 0; measure(); drawn = ''; draw(); request(); });
  };
  window.addEventListener('resize', remeasure);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', remeasure);

  // 시작: 글꼴이 도착하고, 첫 화면의 등장 효과(글자가 올라오는 움직임)가 끝난 뒤에 잽니다. 움직이는 도중에 재면 자리가 어긋납니다.
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const settled = () => Promise.allSettled(face.getAnimations({ subtree: true }).map((a) => a.finished));
  fonts.then(settled).then(() => {
    measure();
    hero.classList.add('is-lens');
    [x, y] = still ? home : start;
    [tx, ty] = [x, y];
    s = still ? 1 : 0;
    phase = still ? 'live' : 'wait';
    last = performance.now();
    draw();
    request();
  });
})();
