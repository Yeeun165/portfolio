// 아로마티카 상세 화면(project.html?id=aromatica)에서만 쓰는 움직임입니다. project.html 이 js/motion.js 뒤에 불러옵니다.
// 이 파일이 없어도 내용은 모두 보입니다. 다른 작업(id)의 화면에서는 아무 일도 하지 않습니다.
// 이야기: 같은 동작에 다른 옷. 반복되는 것은 세 가지뿐입니다.
//   ① 옷 입히기: 글자 없는 회색 뼈대(동작만 있는 샘플) 위로, 왼쪽에서 오른쪽으로 아로마티카 디자인이 입혀집니다.
//   ② 같은 박자: PC · 휴대폰 · 긴 페이지가 같은 뼈대에서, 같은 순간에 같은 길이로 입혀집니다.
//   ③ 낱말 짚기: 화면에 이미 있는 글자에서 '동작'(문제) = '동작'(해결)을 함께 짚고, 이어서 '아로마티카 디자인'을 짚습니다.
// MIXIT · 세본앵글 움직임(js/mixit-motion.js · js/sebon-motion.js)과 같은 뼈대 · 같은 길이 · 같은 이징을 씁니다.
// 요소에 직접 스타일을 써넣지 않고, 클래스 · Web Animations API(element.animate) · 글자 범위 강조(CSS Custom Highlight API)만 씁니다.
// 원칙: 화면에 들어올 때 한 번만, 짧게. transform · opacity · clip-path 만 움직입니다.
// '움직임 줄이기'를 켠 사용자에게는 아무것도 움직이지 않습니다.
// 짝이 되는 스타일: css/aroma-motion.css
(() => {
  'use strict';

  if (document.body.dataset.page !== 'project' || new URLSearchParams(window.location.search).get('id') !== 'aromatica') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in Element.prototype) || !('IntersectionObserver' in window)) return;

  const root = document.querySelector('#project');
  if (!root || !root.querySelector('.p-open')) return;
  const page = document.documentElement;
  const all = (sel, node = root) => [...node.querySelectorAll(sel)];

  // ── 값 ──
  // 이징 두 값은 css/aroma-motion.css 에 한 번만 적어 두고 여기서 읽습니다. 읽지 못하면(스타일을 못 불러온 경우) 움직이지 않습니다.
  root.classList.add('arm');   // css/aroma-motion.css 가 이 표시를 보고 값과 뼈대 · 이음선을 준비합니다
  const tokens = getComputedStyle(root);
  const OUT = tokens.getPropertyValue('--ar-ease-out').trim();     // 빠르게 나와 부드럽게 멈춤
  const WIPE = tokens.getPropertyValue('--ar-ease-wipe').trim();   // 천천히 출발해 일정하게 지나가고 천천히 멈춤
  if (!OUT || !WIPE) { root.classList.remove('arm'); return; }

  // 길이(ms). up · fade 는 MIXIT · 세본앵글과 같은 값입니다.
  const T = {
    up: 800,      // 아래에서 올라오며 나타남
    fade: 600,    // 나타남
    dress: 900,   // 옷 입히기: 이음선이 화면 왼쪽 끝에서 오른쪽 끝까지 가는 시간. 화면 크기가 달라도 같습니다
    word: 450,    // 낱말을 한 번 짚는 박자
  };
  // 시작 시각(ms). 구역이 재생되기 시작한 때가 0 입니다. Gap 은 차례로 움직이는 것 사이의 간격입니다.
  const AT = {
    coverDress: 100,              // 표지: 먼저 들어오는 틀(PC)이 보이기 시작한 뒤, 옷을 입히기 시작하기까지
    rowGap: 70,                   // Overview: 줄 사이
    task: 50, taskGap: 35,        // Overview: '작업 방법'의 항목
    word: 380, wordHold: 300,     // 낱말 짚기: 글이 올라온 뒤 시작, 마지막 낱말이 더 켜져 있는 시간
    dress: 250,                   // Screens: 틀이 올라오기 시작한 뒤, 옷을 입히기 시작하기까지(뼈대가 먼저 보이는 시간)
  };
  // 거리(px)
  const MOVE = { up: 34, upSmall: 16 };
  // 짚는 차례. 한 차례는 [Overview 의 몇째 줄(0부터), 낱말]의 묶음이고, 한 차례 안의 낱말은 동시에 켜집니다.
  // 화면에 이미 있는 글자에서 찾기만 합니다(새 글자는 넣지 않습니다).
  const STEPS = [
    [[0, '동작'], [1, '동작']],       // 문제의 '동작' = 해결의 '동작'  → 같은 동작
    [[1, '아로마티카 디자인']],        // 해결의 '아로마티카 디자인'     → 다른 옷
  ];
  const MARK = 'arm-word';                  // css/aroma-motion.css 의 ::highlight(arm-word) 와 같은 이름
  const ARM_ZONE = '0px 0px 160% 0px';      // 화면 아래로 화면 1.6개 거리까지 다가오면 준비(숨김)해 둡니다
  const PLAY_LINE = '0px 0px -22% 0px';     // 화면 아래에서 22% 올라온 선을 넘으면 재생합니다
  const EDGE_WAIT = 500;                    // 화면에 걸친 채 이만큼 지나면, 선을 넘지 않았어도 재생합니다
  const RESIZE_WAIT = 150;                  // 창 너비가 바뀐 뒤 이만큼 기다렸다가, 준비해 둔 것을 새 크기로 다시 잽니다
  const SETTLE_LEFT = 60;                   // 표지: 기존 등장이 시작되기까지 이만큼은 남아 있어야 뼈대를 씌웁니다
  const BOTTOM_SLACK = 4;                   // 페이지 맨 아래에 닿았다고 보는 여유(px)

  // 자주 쓰는 키프레임
  const F = {
    up: (y = MOVE.up) => [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
    // 뼈대(::after): 화면을 다 덮고 있다가 왼쪽부터 걷힙니다(clip-path 의 왼쪽 값 0 → 100%).
    bare: [{ opacity: 1, clipPath: 'inset(0 0 0 0%)' }, { opacity: 1, clipPath: 'inset(0 0 0 100%)' }],
    // 이음선(::before): 뼈대가 걷히는 경계와 같은 자리를 지나갑니다.
    seam: [{ opacity: 1, transform: 'translateX(0%)' }, { opacity: 1, transform: 'translateX(100%)' }],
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
  // 한 화면에 옷을 입힙니다. 뼈대와 이음선을 같은 시각 · 같은 길이 · 같은 이징으로 움직입니다.
  // 뼈대는 시작 전부터 화면을 덮고(fill both), 이음선은 움직이는 동안에만 보입니다(fill forwards).
  const dress = (screen, delay) => [
    prep(screen, F.bare, { duration: T.dress, delay, easing: WIPE, pseudoElement: '::after' }),
    prep(screen, F.seam, { duration: T.dress, delay, easing: WIPE, fill: 'forwards', pseudoElement: '::before' }),
  ];
  // js/motion.js 가 처음 스크롤할 때 맡으려는 요소를 먼저 맡아 둡니다(한 요소를 두 애니메이션이 움직이지 않게).
  // 이미 js/motion.js 가 맡았으면 건드리지 않습니다.
  const claim = (node) => {
    if (node.dataset.rv) return false;
    node.dataset.rv = 'arm';
    return true;
  };

  // ── 낱말 짚기 ──
  // 글자를 감싸는 요소를 만들지 않고, 낱말의 범위만 브라우저에 알려 줍니다. 그래서 줄바꿈과 자리가 바뀌지 않습니다.
  // 지원하지 않는 브라우저에서는 짚지 않습니다(글은 그대로 보입니다).
  const marks = (typeof window.Highlight === 'function' && window.CSS && window.CSS.highlights) ? new window.Highlight() : null;
  if (marks) window.CSS.highlights.set(MARK, marks);
  const rangeOf = (node, word) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const parts = [];
    let text = '';
    while (walker.nextNode()) {
      parts.push({ node: walker.currentNode, at: text.length });
      text += walker.currentNode.data;
    }
    // 글자 위치 → [글자 노드, 그 안의 위치]. 낱말이 두 노드에 걸쳐 있어도 찾습니다.
    const spot = (index, isEnd) => {
      const part = parts.find((p) => (isEnd ? index > p.at && index <= p.at + p.node.data.length : index >= p.at && index < p.at + p.node.data.length));
      return part ? [part.node, index - part.at] : null;
    };
    const i = text.indexOf(word);
    const a = i < 0 ? null : spot(i, false);
    const b = i < 0 ? null : spot(i + word.length, true);
    if (!a || !b) return null;
    const range = new Range();
    range.setStart(a[0], a[1]);
    range.setEnd(b[0], b[1]);
    return range;
  };
  const inView = (node) => {
    const r = node.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  };
  // 차례대로 켰다가 끕니다. 한 차례 안의 낱말은 동시에 켜집니다. 끝나면 아무 표시도 남지 않습니다.
  // cells = 줄마다의 글. 낱말을 하나라도 찾지 못하면 아예 짚지 않습니다. 화면 밖에 있는 줄은 그 차례에 건너뜁니다.
  const pointer = (cells) => {
    if (!marks) return null;
    const steps = [];
    for (const step of STEPS) {
      const found = [];
      for (const [row, word] of step) {
        const range = cells[row] ? rangeOf(cells[row], word) : null;
        if (!range) return null;
        found.push({ node: cells[row], range });
      }
      steps.push(found);
    }
    let lit = [];
    const off = () => {
      lit.forEach((range) => marks.delete(range));
      lit = [];
    };
    const run = (at) => {
      steps.forEach((step, i) => later(() => {
        off();
        lit = step.filter((s) => inView(s.node)).map((s) => s.range);
        lit.forEach((range) => marks.add(range));
      }, at + i * T.word));
      later(off, at + steps.length * T.word + AT.wordHold);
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

  // ── 1. 표지: PC 와 휴대폰 틀은 기존대로 들어오고, 그 안의 화면만 뼈대에서 시작해 두 화면이 같은 순간에 입혀집니다 ──
  // 틀의 기존 등장(settle)은 그대로 둡니다. 틀이 아직 보이지 않을 때 뼈대를 씌워 두므로, 디자인이 먼저 보였다가 가려지는 일이 없습니다.
  // 기존 등장이 이미 시작됐으면 손대지 않습니다. 두 화면은 먼저 들어오는 틀(PC)이 보이기 시작한 바로 뒤에 함께 시작합니다.
  // 옷 입히기는 천천히 출발하므로, 조금 늦게 들어오는 휴대폰 틀이 보일 때도 뼈대가 거의 그대로 남아 있습니다.
  (() => {
    const frames = [root.querySelector('.p-hero .mk-a'), root.querySelector('.p-hero .mk-b')];
    const screens = frames.map((frame) => frame && frame.querySelector('.dv-screen'));
    if (!screens.every(Boolean)) return;
    const leftOf = (node) => {
      const settle = node.getAnimations().find((a) => a.animationName === 'settle');
      if (!settle) return null;
      const left = settle.effect.getTiming().delay - (settle.currentTime || 0);
      return left > SETTLE_LEFT ? left : null;
    };
    const waits = frames.map(leftOf);
    if (waits.includes(null)) return;
    const at = Math.min(...waits) + AT.coverDress;
    screens.forEach((screen) => dress(screen, at).forEach((a) => a.play()));
  })();

  // ── 2. Overview: 문제 → 해결 → 작업 방법 줄이 차례로 올라오고, 두 줄의 '동작'을 함께 짚은 뒤 '아로마티카 디자인'을 짚습니다 ──
  // 짚기는 짚을 낱말이 있는 마지막 줄(해결)이 올라올 때 한 번 시작합니다. 그 줄이 처음부터 화면 안에 있었으면 짚지 않습니다.
  const rows = all('.brief > div');
  const words = pointer(rows.map((row) => row.querySelector('dd')));
  const wordRow = rows[Math.max(...STEPS.flat().map(([row]) => row))];
  watch(rows, (row) => {
    const anims = [prep(row, F.up())];
    all('.tasks > li', row).forEach((li, i) => anims.push(prep(li, F.up(MOVE.upSmall), { duration: T.fade, delay: AT.task + i * AT.taskGap })));
    return words && row === wordRow ? { anims, start: () => words.run(AT.word), undo: words.off } : anims;
  }, AT.rowGap);

  // ── 3. Screens: 틀이 뼈대를 입은 채 올라온 뒤, 디자인이 입혀집니다 ──
  // 혼자 놓인 화면(PC)이 한 구역, 나란히 놓인 화면 묶음(.g-row: 휴대폰 + 긴 페이지)이 한 구역입니다.
  // 한 구역 안의 화면들은 차례 없이 함께 올라오고 함께 입혀집니다(같은 박자). 화면 아래 설명은 틀과 함께 올라옵니다.
  const figuresOf = (block) => (block.matches('.g-item') ? [block] : all(':scope > .g-item', block));
  watch(all('.gallery > .g-item, .gallery > .g-row').filter((block) => figuresOf(block).every(claim)), (block) => figuresOf(block).flatMap((figure) => {
    const screen = figure.querySelector('.dv-screen');
    return [prep(figure, F.up()), ...(screen ? dress(screen, AT.dress) : [])];
  }));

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
