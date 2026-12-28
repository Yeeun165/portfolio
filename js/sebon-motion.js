// 세본앵글 상세 화면(project.html?id=sebon)에서만 쓰는 움직임입니다. project.html 이 js/motion.js 뒤에 불러옵니다.
// 이 파일이 없어도 내용은 모두 보입니다. 다른 작업(id)의 화면에서는 아무 일도 하지 않습니다.
// 이야기: 빽빽한 한 덩어리였던 화면이 → 네 단으로 차곡차곡 정돈됩니다. 반복되는 것은 세 가지뿐입니다.
//   ① 네 단 쌓기: 새 홈페이지 화면이 위에서 아래로 네 단으로 놓입니다.
//   ② 네 낱말 짚기: 화면에 이미 있는 신뢰 → 사업 → 제품 → 문의를 같은 박자로 한 번씩 짚습니다.
//   ③ 바로 놓기: 살짝 비뚤게 들어와 바로 놓입니다.
// MIXIT 움직임(js/mixit-motion.js)과 같은 뼈대 · 같은 길이 · 같은 이징을 씁니다.
// 요소에 직접 스타일을 써넣지 않고, 클래스 · Web Animations API(element.animate) · 글자 범위 강조(CSS Custom Highlight API)만 씁니다.
// 원칙: 화면에 들어올 때 한 번만, 짧게. transform · opacity · clip-path 만 움직입니다.
// '움직임 줄이기'를 켠 사용자에게는 아무것도 움직이지 않습니다.
// 짝이 되는 스타일: css/sebon-motion.css
(() => {
  'use strict';

  if (document.body.dataset.page !== 'project' || new URLSearchParams(window.location.search).get('id') !== 'sebon') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in Element.prototype) || !('IntersectionObserver' in window)) return;

  const root = document.querySelector('#project');
  if (!root || !root.querySelector('.p-open')) return;
  const page = document.documentElement;
  const all = (sel, node = root) => [...node.querySelectorAll(sel)];
  const isWide = (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length > 1;

  // ── 값 ──
  // 이징 두 값은 sebon-motion.css 에 한 번만 적어 두고 여기서 읽습니다. 읽지 못하면(스타일을 못 불러온 경우) 움직이지 않습니다.
  root.classList.add('sbm');   // sebon-motion.css 가 이 표시를 보고 값과 네 칸 틀을 준비합니다
  const tokens = getComputedStyle(root);
  const OUT = tokens.getPropertyValue('--sb-ease-out').trim();         // 빠르게 나와 부드럽게 멈춤
  const SPRING = tokens.getPropertyValue('--sb-ease-spring').trim();   // 살짝 지나쳤다가 돌아옴
  if (!OUT || !SPRING) { root.classList.remove('sbm'); return; }

  // 길이(ms). up · pop · fade 는 MIXIT 과 같은 값입니다.
  const T = {
    up: 800,        // 아래에서 올라오며 나타남
    pop: 700,       // 비뚤게 들어와 바로 놓임
    fade: 600,      // 나타남
    tier: 240,      // 한 단이 놓이는 박자. 낱말 하나를 짚는 시간도 이 값입니다
    cellsOut: 350,  // 네 칸 틀이 사라짐
  };
  const TIERS = 4;  // 단의 수 = 짚는 낱말의 수
  // 시작 시각(ms). 구역이 재생되기 시작한 때가 0 입니다. Gap 은 차례로 움직이는 것 사이의 간격입니다.
  const AT = {
    coverStack: 250,              // 표지: 새 화면의 틀이 들어오기 시작한 뒤, 첫 단이 놓이기까지
    rowGap: 70,                   // Overview: 줄 사이
    task: 50, taskGap: 35,        // Overview: '디자인 방법'의 항목
    word: 380, wordHold: 300,     // 낱말 짚기: 글이 올라온 뒤 시작, 마지막 낱말이 켜져 있는 시간
    extraGap: 90,                 // Key Points 아래 세 항목 사이
    figGap: 150,                  // Before & After: 전 → 후
    stack: 160,                   // Before & After: 틀이 먼저 들어온 뒤, 첫 단이 놓이기까지
    cellsHold: 200,               // Before & After: 넷째 단이 놓인 뒤 네 칸 틀이 남는 시간
  };
  // 거리(px) · 각도(deg)
  const MOVE = { up: 34, upSmall: 16, tilt: 1.5 };
  const WORDS = ['신뢰', '사업', '제품', '문의'];   // 짚을 낱말. 화면에 이미 있는 글자에서 찾기만 합니다(새 글자는 넣지 않습니다)
  const MARK = 'sbm-word';                  // sebon-motion.css 의 ::highlight(sbm-word) 와 같은 이름
  const ARM_ZONE = '0px 0px 160% 0px';      // 화면 아래로 화면 1.6개 거리까지 다가오면 준비(숨김)해 둡니다
  const PLAY_LINE = '0px 0px -22% 0px';     // 화면 아래에서 22% 올라온 선을 넘으면 재생합니다
  const EDGE_WAIT = 500;                    // 화면에 걸친 채 이만큼 지나면, 선을 넘지 않았어도 재생합니다
  const RESIZE_WAIT = 150;                  // 창 너비가 바뀐 뒤 이만큼 기다렸다가, 준비해 둔 것을 새 크기로 다시 잽니다
  const SETTLE_LEFT = 60;                   // 표지: 기존 등장이 시작되기까지 이만큼은 남아 있어야 넘겨받습니다
  const BOTTOM_SLACK = 4;                   // 페이지 맨 아래에 닿았다고 보는 여유(px)

  // 자주 쓰는 키프레임
  const F = {
    up: (y = MOVE.up) => [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
    tilt: (turn) => [{ opacity: 0, transform: `translateY(${MOVE.up}px) rotate(${turn}deg)` }, { opacity: 1, transform: 'none' }],
    // 네 단 쌓기: 위에서부터 한 단씩 열립니다. 단마다 빠르게 나와 부드럽게 멈춥니다.
    tiers: Array.from({ length: TIERS + 1 }, (_, k) => ({ offset: k / TIERS, clipPath: `inset(0 0 ${100 - (100 / TIERS) * k}% 0)`, easing: OUT })),
  };

  // ── 공통 ──
  // 준비만 해 두고 멈춰 둔 애니메이션을 만듭니다. 끝나면 지워서 원래 모습으로 돌아갑니다(js/motion.js 의 prep 과 같은 방식).
  let dead = false;                 // 인쇄가 시작되면 더는 움직이지 않습니다
  const pending = new Set();        // 아직 끝나지 않은 애니메이션
  const prep = (node, frames, opt) => {
    const a = node.animate(frames, Object.assign({ duration: T.up, easing: OUT, fill: 'both' }, opt));
    a.pause();
    pending.add(a);
    a.onfinish = () => { pending.delete(a); a.cancel(); };
    return a;
  };
  const later = (fn, ms) => window.setTimeout(() => { if (!dead) fn(); }, ms);
  const stack = (screen, delay) => prep(screen, F.tiers, { duration: TIERS * T.tier, delay, easing: 'linear' });
  // js/motion.js 가 처음 스크롤할 때 맡으려는 요소를 먼저 맡아 둡니다(한 요소를 두 애니메이션이 움직이지 않게).
  // 이미 js/motion.js 가 맡았으면 건드리지 않습니다.
  const claim = (node) => {
    if (node.dataset.rv) return false;
    node.dataset.rv = 'sbm';
    return true;
  };

  // ── 낱말 짚기 ──
  // 글자를 감싸는 요소를 만들지 않고, 낱말의 범위만 브라우저에 알려 줍니다. 그래서 줄바꿈과 자리가 바뀌지 않습니다.
  // 지원하지 않는 브라우저에서는 짚지 않습니다(글은 그대로 보입니다).
  const marks = (typeof window.Highlight === 'function' && window.CSS && window.CSS.highlights) ? new window.Highlight() : null;
  if (marks) window.CSS.highlights.set(MARK, marks);
  const rangesOf = (node) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const parts = [];
    let text = '';
    while (walker.nextNode()) {
      parts.push({ node: walker.currentNode, at: text.length });
      text += walker.currentNode.data;
    }
    // 글자 위치 → [글자 노드, 그 안의 위치]. 낱말이 두 노드에 걸쳐 있어도(예: '신' + '뢰·') 찾습니다.
    const spot = (index, isEnd) => {
      const part = parts.find((p) => (isEnd ? index > p.at && index <= p.at + p.node.data.length : index >= p.at && index < p.at + p.node.data.length));
      return part ? [part.node, index - part.at] : null;
    };
    const ranges = [];
    let from = 0;
    for (const word of WORDS) {
      const i = text.indexOf(word, from);
      const a = i < 0 ? null : spot(i, false);
      const b = i < 0 ? null : spot(i + word.length, true);
      if (!a || !b) return null;   // 네 낱말이 차례로 다 있을 때만 짚습니다
      const range = new Range();
      range.setStart(a[0], a[1]);
      range.setEnd(b[0], b[1]);
      ranges.push(range);
      from = i + word.length;
    }
    return ranges;
  };
  const inView = (node) => {
    const r = node.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  };
  // 한 문장의 네 낱말을 차례로 하나씩 켰다가 끕니다. 끝나면 아무 표시도 남지 않습니다.
  const pointer = (node) => {
    const ranges = marks && node ? rangesOf(node) : null;
    if (!ranges) return null;
    let lit = null;
    const off = () => {
      if (lit) marks.delete(lit);
      lit = null;
    };
    const run = (at) => {
      ranges.forEach((range, i) => later(() => {
        off();
        if (!inView(node)) return;
        lit = range;
        marks.add(range);
      }, at + i * T.tier));
      later(off, at + ranges.length * T.tier + AT.wordHold);
    };
    return { run, off };
  };

  // ── 화면에 들어올 때 재생 ──
  // 화면 아래에서 다가오는 구역은 미리 준비(숨김)해 두었다가, 재생선을 넘으면 재생합니다.
  // 이미 화면 안이나 위에 있는 구역은 건드리지 않습니다. 처음 열었을 때도, 한 번에 멀리 건너뛰어 왔을 때도 그렇습니다
  // (끝 모습이 보였다가 숨겨지는 깜빡임을 막으려고. 그때는 움직임 없이 끝 모습 그대로입니다).
  const blockOf = new Map();        // 구역 → 그 구역의 움직임을 만드는 함수
  const groupOf = new Map();        // 구역 → 함께 들어오면 차례로 재생할 묶음
  const armed = new Map();          // 준비만 해 둔 구역 → 그 움직임
  const kits = new Set();           // 만든 움직임 모두(켜 둔 낱말을 인쇄할 때 끄려고)
  const arm = (node) => {
    const made = blockOf.get(node)(node);
    if (!made) return;
    const kit = Array.isArray(made) ? { anims: made } : made;
    armed.set(node, kit);
    kits.add(kit);
  };
  const disarm = (node) => {
    const kit = armed.get(node);
    kit.anims.forEach((a) => { pending.delete(a); a.cancel(); });
    if (kit.undo) kit.undo();
    kits.delete(kit);
    armed.delete(node);
  };
  const playKit = (node, delay = 0) => {
    const kit = armed.get(node);
    if (!kit) return;
    armed.delete(node);
    const go = () => { kit.anims.forEach((a) => a.play()); if (kit.start) kit.start(); };
    if (delay) later(go, delay); else go();
  };
  const player = new IntersectionObserver((entries, io) => {
    const seen = new Map();   // 같은 묶음이 한꺼번에 들어오면 차례로 재생합니다
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const group = groupOf.get(e.target);
      const n = group ? (seen.get(group) || 0) : 0;
      if (group) seen.set(group, n + 1);
      playKit(e.target, group ? n * group.gap : 0);
    }
  }, { rootMargin: PLAY_LINE });
  // 읽기 우선: 스크롤을 멈춘 자리에서 내용이 숨겨진 채 남지 않게, 화면에 걸친 채 잠시 지나면 재생합니다.
  const edge = new IntersectionObserver((entries, io) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      later(() => playKit(e.target), EDGE_WAIT);
    }
  });
  const armer = new IntersectionObserver((entries, io) => {
    for (const e of entries) {
      if (!e.isIntersecting || dead) continue;
      io.unobserve(e.target);
      if (e.boundingClientRect.top < window.innerHeight) continue;   // 이미 화면 안(또는 위): 건드리지 않습니다
      arm(e.target);
      if (!armed.has(e.target)) continue;
      player.observe(e.target);
      edge.observe(e.target);
    }
  }, { rootMargin: ARM_ZONE });
  const watch = (nodes, build, gap) => {
    const group = gap ? { gap } : null;
    nodes.forEach((node) => {
      blockOf.set(node, build);
      if (group) groupOf.set(node, group);
      armer.observe(node);
    });
  };
  // 창 너비가 바뀌면, 준비만 해 둔 것은 풀었다가 새 크기로 다시 준비합니다.
  let width = window.innerWidth;
  let resizing = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(resizing);
    resizing = later(() => [...armed.keys()].forEach((node) => { disarm(node); arm(node); }), RESIZE_WAIT);
  });

  // ── 1. 표지: 예전 화면이 먼저 비뚤게 들어와 놓이고, 새 화면은 틀이 들어온 뒤 네 단으로 놓입니다 ──
  // 기존의 등장(settle)과 겹치지 않게 맞춥니다. 예전 화면의 등장은 css/sebon-motion.css 가 넘겨받고(.sbm-cover),
  // 새 화면은 기존 등장을 그대로 둔 채 그 안의 화면(.dv-screen)만 엽니다. 기존 등장이 이미 시작됐으면 손대지 않습니다.
  (() => {
    const before = root.querySelector('.p-hero .mk-b');
    const after = root.querySelector('.p-hero .mk-a');
    const screen = after && after.querySelector('.dv-screen');
    if (!before || !screen) return;
    const leftOf = (node) => {
      const settle = node.getAnimations().find((a) => a.animationName === 'settle');
      if (!settle) return null;
      const left = settle.effect.getTiming().delay - (settle.currentTime || 0);
      return left > SETTLE_LEFT ? left : null;
    };
    const wait = leftOf(after);
    if (wait === null || leftOf(before) === null) return;
    root.classList.add('sbm-cover');
    stack(screen, wait + AT.coverStack).play();
  })();

  // ── 2. Overview: 문제 → 의도 → 디자인 방법 줄이 차례로 올라오고, '의도'의 네 낱말을 순서대로 짚습니다 ──
  const rows = all('.brief > div');
  const rowWords = new Map(rows.map((row) => [row, pointer(row.querySelector('dd'))]));
  watch(rows, (row) => {
    const anims = [prep(row, F.up())];
    all('.tasks > li', row).forEach((li, i) => anims.push(prep(li, F.up(MOVE.upSmall), { duration: T.fade, delay: AT.task + i * AT.taskGap })));
    const words = rowWords.get(row);
    return words ? { anims, start: () => words.run(AT.word), undo: words.off } : anims;
  }, AT.rowGap);

  // ── 3. Key Points: 화면 조각이 살짝 비뚤게(번갈아 ±1.5도) 들어와 바로 놓입니다. 글은 처음부터 보입니다 ──
  const pics = all('.points .pt-pic');
  watch(pics.filter(claim), (pic) => [prep(pic, F.tilt(pics.indexOf(pic) % 2 ? -MOVE.tilt : MOVE.tilt), { duration: T.pop, easing: SPRING })]);
  watch(all('.pt-extras > div'), (item) => [prep(item, F.up(MOVE.upSmall))], AT.extraGap);

  // ── 4. Before & After: 리뉴얼 전은 한 덩어리로 올라오고, 리뉴얼 후는 틀이 먼저 들어온 뒤 화면이 네 단으로 놓입니다 ──
  // 단이 놓일 때마다 네 칸 틀이 한 칸씩 드러났다가, 넷째 단이 놓이면 사라집니다(sebon-motion.css 의 ::after).
  // 같은 박자로 위 문장의 신뢰 → 사업 → 제품 → 문의를 짚습니다. 두 화면이 위아래로 쌓이는 폭에서는 문장이 화면 밖에 있을 수 있어,
  // 문장이 올라온 때에 짚습니다(박자는 같습니다).
  const compare = root.querySelector('.compare');
  if (compare) {
    const state = compare.parentElement.querySelector('.state');
    const words = state ? pointer(state) : null;
    const undo = () => { if (words) words.off(); };
    if (state && claim(state)) {
      watch([state], (node) => ({
        anims: [prep(node, F.up())],
        start: () => { if (words && !isWide(compare)) words.run(AT.word); },
        undo,
      }));
    }
    const figures = all(':scope > figure', compare);
    const after = figures.length > 1 ? figures[figures.length - 1] : null;
    watch(figures.filter(claim), (figure) => {
      const rise = prep(figure, F.up());
      const screen = figure === after ? figure.querySelector('.dv-screen') : null;
      if (!screen) return [rise];
      const total = AT.stack + TIERS * T.tier + AT.cellsHold + T.cellsOut;
      const cells = prep(screen, [{ opacity: 1 }, { opacity: 1, offset: 1 - T.cellsOut / total }, { opacity: 0 }], { duration: total, easing: 'linear', pseudoElement: '::after' });
      return {
        anims: [rise, stack(screen, AT.stack), cells],
        start: () => { if (words && isWide(compare)) words.run(AT.stack); },
        undo,
      };
    }, AT.figGap);
  }

  // 페이지 맨 아래에 닿으면, 준비만 해 둔 것이 남지 않게 모두 재생합니다.
  window.addEventListener('scroll', () => {
    if (armed.size && window.innerHeight + window.scrollY >= page.scrollHeight - BOTTOM_SLACK) [...armed.keys()].forEach((node) => playKit(node));
  }, { passive: true });

  // 인쇄(PDF 저장)할 때는 숨겨 둔 것 · 움직이던 것 · 켜 둔 낱말을 모두 원래대로 돌려놓습니다. 내용이 빠진 채 인쇄되지 않게 합니다.
  window.addEventListener('beforeprint', () => {
    dead = true;
    armer.disconnect();
    player.disconnect();
    edge.disconnect();
    pending.forEach((a) => a.cancel());
    pending.clear();
    kits.forEach((kit) => { if (kit.undo) kit.undo(); });
    armed.clear();
    if (marks) { marks.clear(); window.CSS.highlights.delete(MARK); }
  });
})();
