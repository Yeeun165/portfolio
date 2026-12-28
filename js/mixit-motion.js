// MIXIT 상세 화면(mixit.html)에서만 쓰는 움직임입니다. 이 파일이 없어도 내용은 모두 보입니다.
// 발표 웹에서 쓴 움직임을 이 화면에 이미 있는 요소로 옮겼습니다. 이야기: 조건 조각이 섞여 → 추천 한 장이 되고 → 에이전트가 만들고 검증합니다.
// 요소에 직접 스타일을 써넣지 않고, 클래스와 Web Animations API(element.animate)만 씁니다(js/motion.js 와 같은 방식).
// 원칙: 화면에 들어올 때 한 번만, 짧게. transform · opacity · clip-path 만 움직입니다.
// '움직임 줄이기'를 켠 사용자에게는 아무것도 움직이지 않습니다. 비교 표의 고리는 css/case.css 가 그리므로 그때도 그대로 보입니다.
// 짝이 되는 스타일: css/case.css 맨 아래의 'MIXIT 화면의 움직임' 묶음.
(() => {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in Element.prototype) || !('IntersectionObserver' in window)) return;

  const root = document.documentElement;
  const all = (sel, node = document) => [...node.querySelectorAll(sel)];
  const isWide = (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length > 1;

  // ── 값 ──
  // 이징 두 값은 css/case.css 에 한 번만 적어 두고 여기서 읽습니다. 읽지 못하면(스타일을 못 불러온 경우) 움직이지 않습니다.
  const tokens = getComputedStyle(document.body);
  const OUT = tokens.getPropertyValue('--mx-ease-out').trim();         // 빠르게 나와 부드럽게 멈춤
  const SPRING = tokens.getPropertyValue('--mx-ease-spring').trim();   // 살짝 지나쳤다가 돌아옴
  if (!OUT || !SPRING) return;

  // 길이(ms). 발표 웹의 길이를 따르되, 켜지기와 선 긋기는 글이 빨리 또렷해지게 줄였습니다.
  const T = {
    up: 800,       // 아래에서 올라오며 나타남
    pop: 700,      // 작게 있다가 튀어나옴
    wipe: 900,     // 한쪽부터 펼쳐짐
    fade: 600,     // 나타남
    on: 380,       // 흐린 상태에서 켜짐
    shake: 500,    // 한 번 흔들림
    stamp: 450,    // 도장처럼 찍힘
    mix: 1200,     // 표지: 음식 아이콘이 섞여 들어옴
    line: 800,     // 흐름: 선이 그어짐
    loop: 520,     // 흐름: 처음으로 돌아가는 고리가 펼쳐짐
    loopOn: 340,   // 흐름: 고리 안의 낱말이 켜짐
    sweep: 480,    // 에이전트: 선이 칸 위를 훑고 지나감
    pair: 500,     // 에이전트: '동시에' 묶음이 함께 올라옴
    mark: 500,     // 표: MIXIT 칸의 표시가 튀어나옴
    ring: 900,     // 표: 고리가 위에서 아래로 그려짐
    grow: 1200,    // 결과: 막대가 자라고 숫자가 올라감
    type: 22,      // 타이핑 한 단계
  };
  // 시작 시각(ms). 구역이 재생되기 시작한 때가 0 입니다. Gap 은 차례로 움직이는 것 사이의 간격입니다.
  // 흐름과 에이전트는 가장 늦은 글자도 0.9초 안에 또렷해지게 맞췄습니다.
  const AT = {
    causeGap: 140,                                          // 원인 세 가지: 항목 사이
    chip: 260, chipGap: 80,                                 // 원인: 조건 조각
    searchBar: 200, searchRow: 460, searchRowGap: 110,      // 원인: 검색창, 결과 줄
    card: 240, question: 540, questionGap: 160,             // 원인: 레시피 카드, 확인 질문
    stepGap: 80,                                            // 흐름: 단계 사이
    hotShake: 20,                                           // 흐름: '검증·수정'이 다 켜진 뒤 흔들리기까지
    loop: 360, loopItem: 440, loopItemGap: 40,              // 흐름: 고리, 고리 안의 낱말
    agentGap: 90,                                           // 에이전트(칸이 위아래로 쌓이는 폭): 칸 사이
    storyGap: 160, storyShake: 60, storyShakeNarrow: 200,   // 진행 화면 세 장: 화면 사이, 다 올라온 뒤 흔들리기까지
    stamp: 700,                                             // 수정 이유: 상태 줄이 찍히는 때
    typeStart: 100, typeHold: 600,                          // 타이핑: 시작 전, 다 친 뒤 커서가 남는 시간
    rowGap: 80, mark: 350, ring: 1000,                      // 표: 줄 사이, 표시, 고리
    barGap: 150, grow: 250,                                 // 결과: 줄 사이, 막대
  };
  const DIM = 0.45;   // 켜지기 전의 밝기. 글은 읽을 수 있는 정도로 둡니다
  // 거리(px) · 각도(deg) · 배율
  const MOVE = {
    up: 34, upSmall: 16, left: 28, pair: 14,
    popFrom: 0.6, chipFrom: 0.5,
    barSlack: 30, loopSlack: 40,                            // 펼칠 때 요소 밖으로 걸친 부분이 잘리지 않게 두는 여유
    stampTurn: -7, stampFrom: 1.8,
    mixTurn: -130, mixFar: 0.28, mixSpin: -150, mixFrom: 0.4, mixSteps: 18, mixFade: 6,
    mixDamp: 4.2, mixSwing: 4.4,                            // 표지: 지나쳤다가 돌아오는 정도(잦아드는 빠르기, 흔들리는 빠르기)
  };
  const SHAKE = [[0.2, -10, -1.2], [0.45, 9, 1], [0.7, -6, 0]];   // 흔들기: [진행도, 옆으로(px), 기울기(deg)]
  const AGENT_STARTS = [0, 1 / 7, 3 / 7, 4 / 7, 6 / 7];           // 에이전트(넓은 화면): 칸이 시작하는 위치 (1fr 2fr 1fr 2fr 1fr)
  const SWEEP_DRAWN = 0.78;                 // 에이전트의 선: 전체 길이 중 그리는 데 쓰는 몫. 나머지는 사라지는 데 씁니다
  const ARM_ZONE = '0px 0px 160% 0px';      // 화면 아래로 화면 1.6개 거리까지 다가오면 준비(숨김)해 둡니다
  const PLAY_LINE = '0px 0px -22% 0px';     // 화면 아래에서 22% 올라온 선을 넘으면 재생합니다
  const EDGE_WAIT = 500;                    // 화면에 걸친 채 이만큼 지나면, 선을 넘지 않았어도 재생합니다
  const RESIZE_WAIT = 150;                  // 창 너비가 바뀐 뒤 이만큼 기다렸다가, 준비해 둔 것을 새 크기로 다시 잽니다
  const SETTLE_LEFT = 60;                   // 표지: 기존 등장이 시작되기까지 이만큼은 남아 있어야 넘겨받습니다
  const STORY_SEEN = 0.6;                   // 진행 화면(옆으로 넘겨 보는 폭): 둘째 화면이 이만큼 보이면 흔들립니다
  const BOTTOM_SLACK = 4;                   // 페이지 맨 아래에 닿았다고 보는 여유(px)

  // 자주 쓰는 키프레임
  const shakeMove = ([, x, turn]) => `translateX(${x}px) rotate(${turn}deg)`;
  const F = {
    up: (y = MOVE.up) => [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
    left: [{ opacity: 0, transform: `translateX(${-MOVE.left}px)` }, { opacity: 1, transform: 'none' }],
    pop: [{ opacity: 0, transform: `scale(${MOVE.popFrom})` }, { opacity: 1, transform: 'none' }],
    fade: [{ opacity: 0 }, { opacity: 1 }],
    on: [{ opacity: DIM }, { opacity: 1 }],
    grow: [{ transform: 'scaleX(0)' }, { transform: 'none' }],
    shake: [
      { transform: 'none', easing: 'ease-in-out' },
      ...SHAKE.map((step) => ({ offset: step[0], transform: shakeMove(step), easing: 'ease-in-out' })),
      { transform: 'none' },
    ],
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
  const wait = (ms) => new Promise((done) => { window.setTimeout(done, ms); });

  // 켜진 뒤 한 번 흔들립니다. 한 요소를 애니메이션 하나만 움직이게, 한 타임라인에 담습니다.
  const litThenShake = (node, litAt, shakeAt) => {
    const total = shakeAt + T.shake;
    const at = (ms) => Number((ms / total).toFixed(4));
    return prep(node, [
      { offset: 0, opacity: DIM, transform: 'none' },
      { offset: at(litAt), opacity: DIM, easing: 'ease-out' },
      { offset: at(litAt + T.on), opacity: 1 },
      { offset: at(shakeAt), transform: 'none', easing: 'ease-in-out' },
      ...SHAKE.map((step) => ({ offset: at(shakeAt + T.shake * step[0]), transform: shakeMove(step), easing: 'ease-in-out' })),
      { offset: 1, opacity: 1, transform: 'none' },
    ], { duration: total, easing: 'linear' });
  };

  // ── 화면에 들어올 때 재생 ──
  // 화면 아래에서 다가오는 구역은 미리 준비(숨김)해 두었다가, 재생선을 넘으면 재생합니다.
  // 이미 화면 안이나 위에 있는 구역은 건드리지 않습니다. 처음 열었을 때도, 한 번에 멀리 건너뛰어 왔을 때도 그렇습니다
  // (끝 모습이 보였다가 숨겨지는 깜빡임을 막으려고. 그때는 움직임 없이 끝 모습 그대로입니다).
  const blockOf = new Map();        // 구역 → 그 구역의 움직임을 만드는 함수
  const groupOf = new Map();        // 구역 → 함께 들어오면 차례로 재생할 묶음
  const armed = new Map();          // 준비만 해 둔 구역 → 그 움직임
  const kits = new Set();           // 만든 움직임 모두(바꿔 둔 글자를 인쇄할 때 되돌리려고)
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
  // 창 너비가 바뀌면, 준비만 해 둔 것은 풀었다가 새 크기로 다시 준비합니다(출발 위치와 방향을 준비할 때 재기 때문에).
  let width = window.innerWidth;
  let resizing = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    window.clearTimeout(resizing);
    resizing = later(() => [...armed.keys()].forEach((node) => { disarm(node); arm(node); }), RESIZE_WAIT);
  });

  root.classList.add('mxm');   // css/case.css 가 이 표시를 보고, 여기서 맡는 곳의 기존 움직임을 끕니다

  // ── 1. 표지: 음식 아이콘 세 개가 휴대폰 둘레를 시계 방향으로 돌며 섞여 들어와, 살짝 지나쳤다가 제자리에 앉습니다 ──
  // 기존의 등장(settle: 아래에서 올라오며 나타남)을 넘겨받습니다. 기존 등장이 이미 시작됐으면 넘겨받지 않습니다.
  (() => {
    const art = document.querySelector('.mx-cover-art');
    if (!art) return;
    const floats = all('.mx-float', art);
    const waits = floats.map((img) => {
      const settle = img.getAnimations().find((a) => a.animationName === 'settle');
      if (!settle) return null;
      const left = settle.effect.getTiming().delay - (settle.currentTime || 0);
      return left > SETTLE_LEFT ? left : null;
    });
    if (!floats.length || waits.includes(null)) return;
    root.classList.add('mxm-cover');
    const box = art.getBoundingClientRect();   // 여기서 스타일이 다시 계산되어, 아이콘을 제자리에서 잽니다
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const spring = (t) => 1 - Math.exp(-MOVE.mixDamp * t) * Math.cos(MOVE.mixSwing * t);   // 지나쳤다가 돌아오는 진행도
    floats.forEach((img, i) => {
      const r = img.getBoundingClientRect();
      const vx = r.left + r.width / 2 - cx;
      const vy = r.top + r.height / 2 - cy;
      const frames = [];
      for (let k = 0; k <= MOVE.mixSteps; k += 1) {
        const t = k / MOVE.mixSteps;
        const p = k === MOVE.mixSteps ? 1 : spring(t);
        const turn = (1 - p) * MOVE.mixTurn * Math.PI / 180;
        const far = 1 + (1 - p) * MOVE.mixFar;
        const x = (vx * Math.cos(turn) - vy * Math.sin(turn)) * far - vx;
        const y = (vx * Math.sin(turn) + vy * Math.cos(turn)) * far - vy;
        frames.push({
          offset: t,
          opacity: Math.min(1, t * MOVE.mixFade),
          transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((1 - p) * MOVE.mixSpin).toFixed(1)}deg) scale(${(MOVE.mixFrom + (1 - MOVE.mixFrom) * p).toFixed(3)})`,
        });
      }
      prep(img, frames, { duration: T.mix, delay: waits[i], easing: 'linear' }).play();
    });
  })();

  // ── 2. 원인 세 가지: 차례로 올라오고, 위의 작은 그림이 그 원인을 한 번 보여 줍니다 ──
  watch(all('.mx-causes > li'), (li) => {
    const dg = li.querySelector('.mx-dg');
    const kit = [];
    if (dg && dg.classList.contains('dg-chips')) {
      // 여러 조건: 한 덩어리에서 제각각 흩어져 자리를 잡습니다
      const box = dg.getBoundingClientRect();
      all('span', dg).forEach((chip, i) => {
        const r = chip.getBoundingClientRect();
        const x = box.left + box.width / 2 - (r.left + r.width / 2);
        const y = box.top + box.height / 2 - (r.top + r.height / 2);
        kit.push(prep(chip, [{ opacity: 0, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${MOVE.chipFrom})` }, { opacity: 1, transform: 'none' }], { duration: T.pop, delay: AT.chip + i * AT.chipGap, easing: SPRING }));
      });
    } else if (dg && dg.classList.contains('dg-search')) {
      // 레시피 검색: 검색창이 열리고, 결과 줄이 줄줄이 나옵니다
      const bar = dg.querySelector('.dg-bar');
      const s = MOVE.barSlack;
      if (bar) kit.push(prep(bar, [{ clipPath: `inset(-${s}px 100% -${s}px -${s}px)` }, { clipPath: `inset(-${s}px -${s}px -${s}px -${s}px)` }], { duration: T.wipe, delay: AT.searchBar }));
      all('.dg-row', dg).forEach((row, i) => kit.push(prep(row, F.left, { duration: T.fade, delay: AT.searchRow + i * AT.searchRowGap })));
    } else if (dg && dg.classList.contains('dg-check')) {
      // 생성형 AI: 레시피가 튀어나오고, 확인할 질문이 뒤따라 붙습니다
      const card = dg.querySelector('.dg-card');
      if (card) kit.push(prep(card, F.pop, { duration: T.pop, delay: AT.card, easing: SPRING }));
      all('.dg-q', dg).forEach((q, i) => kit.push(prep(q, F.up(MOVE.upSmall), { duration: T.fade, delay: AT.question + i * AT.questionGap })));
    }
    kit.push(prep(li, F.up()));
    return kit;
  }, AT.causeGap);

  // ── 3-가. 서비스 흐름 여섯 단계: 선이 그어지며 한 단계씩 켜지고, '검증·수정'이 한 번 흔들리고, 처음으로 돌아가는 고리가 이어집니다 ──
  // js/motion.js 가 .flow 에 주는 등장을 넘겨받습니다(같은 표시 data-rv 를 먼저 붙여 두면 motion.js 가 건너뜁니다). 이미 맡았으면 그대로 둡니다.
  const flow = document.querySelector('.flow-box .flow');
  if (flow && !flow.dataset.rv) {
    flow.dataset.rv = 'mxm';
    watch([flow.closest('.flow-box')], (box) => {
      const wide = isWide(flow);
      const kit = [prep(flow, [{ transform: wide ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], { duration: T.line, pseudoElement: '::before' })];
      [...flow.children].forEach((li, i) => {
        const litAt = i * AT.stepGap;
        kit.push(li.classList.contains('hot') ? litThenShake(li, litAt, litAt + T.on + AT.hotShake) : prep(li, F.on, { duration: T.on, delay: litAt, easing: 'ease-out' }));
      });
      const loop = box.querySelector('.loop');
      if (loop) {
        // 마지막 단계에서 첫 단계 쪽으로 열립니다. 고리 밖으로 걸친 글자가 잘리지 않게 여유를 둡니다
        const s = MOVE.loopSlack;
        const from = wide ? `inset(-${s}px -${s}px -${s}px 100%)` : `inset(-${s}px -${s}px 100% -${s}px)`;
        kit.push(prep(loop, [{ clipPath: from }, { clipPath: `inset(-${s}px -${s}px -${s}px -${s}px)` }], { duration: T.loop, delay: AT.loop }));
        all('ol > li', loop).forEach((li, i) => kit.push(prep(li, F.on, { duration: T.loopOn, delay: AT.loopItem + i * AT.loopItemGap, easing: 'ease-out' })));
      }
      return kit;
    });
  }

  // ── 3-나. 에이전트 순서: 선이 왼쪽에서 오른쪽으로 훑고 지나가며 차례로 켜집니다. '동시에' 묶인 둘은 함께 켜집니다 ──
  watch(all('.mx-agents'), (list) => {
    const wide = isWide(list);
    const kit = [];
    [...list.children].forEach((li, i) => {
      const delay = wide ? Math.round((AGENT_STARTS[i] || 0) * T.sweep) : i * AT.agentGap;
      kit.push(prep(li, F.on, { duration: T.on, delay, easing: 'ease-out' }));
      if (!li.classList.contains('is-pair')) return;
      const tag = li.querySelector('em');
      if (tag) kit.push(prep(tag, F.pop, { duration: T.pair, delay, easing: SPRING }));
      all('ul > li', li).forEach((one) => kit.push(prep(one, [{ transform: `translateY(${MOVE.pair}px)` }, { transform: 'none' }], { duration: T.pair, delay })));
    });
    // 훑는 선(css/case.css 의 .mx-agents::before): 그려진 뒤 사라집니다. 선이 칸에 닿는 때와 그 칸이 켜지는 때를 맞추려고 일정한 속도로 그립니다
    if (wide) kit.push(prep(list, [{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none', offset: SWEEP_DRAWN }, { opacity: 0, transform: 'none' }], { duration: Math.round(T.sweep / SWEEP_DRAWN), easing: 'linear', pseudoElement: '::before' }));
    return kit;
  });

  // ── 4-가. 진행 화면 세 장: 차례로 올라오고, '지적을 받아 고침' 화면이 한 번 흔들립니다 ──
  const story = document.querySelector('.ax-story');
  if (story) {
    const cards = [...story.children];
    const rejected = cards[1] && cards[1].querySelector('.dv');
    watch([story], () => {
      if (getComputedStyle(story).display === 'grid') {
        const kit = cards.map((li, i) => prep(li, F.up(), { delay: i * AT.storyGap }));
        if (rejected) kit.push(prep(rejected, F.shake, { duration: T.shake, delay: AT.storyGap + T.up + AT.storyShake, easing: 'linear' }));
        return kit;
      }
      // 옆으로 넘겨 보는 폭: 옆에 걸친 화면을 숨기지 않습니다. 둘째 화면이 절반 넘게 보이면 흔들리기만 합니다
      if (rejected) new IntersectionObserver(([e], io) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!dead) prep(rejected, F.shake, { duration: T.shake, delay: AT.storyShakeNarrow, easing: 'linear' }).play();
      }, { threshold: STORY_SEEN }).observe(cards[1]);
      return null;
    });
  }

  // ── 4-나. '수정 1회' 뒤의 이유: 결과 화면이 올라온 뒤, 진행 화면의 상태 줄이 도장처럼 찍힙니다 ──
  watch(all('.mx-why-pic'), (pic) => {
    const strip = pic.querySelector('.mx-why-steps');
    const kit = [prep(pic, F.up())];
    if (strip) {
      // 오른쪽 끝을 붙잡고 커졌다 줄어듭니다(커진 순간에도 화면 오른쪽 밖으로 나가지 않게).
      // 기준점을 CSS 로 바꾸면 원래의 기울기(rotate: -2deg)까지 함께 움직이므로, 키프레임 안에서만 옮깁니다.
      const half = (strip.offsetWidth / 2).toFixed(1);
      kit.push(prep(strip, [
        { opacity: 0, transform: `translateX(${half}px) rotate(${MOVE.stampTurn}deg) scale(${MOVE.stampFrom}) translateX(-${half}px)` },
        { opacity: 1, transform: `translateX(${half}px) rotate(0deg) scale(1) translateX(-${half}px)` },
      ], { duration: T.stamp, delay: AT.stamp, easing: SPRING }));
    }
    return kit;
  });

  // ── 5. 핵심 화면의 첫 제목 한 줄: 한글을 자음 → 모음 → 받침 순서로 칩니다 ──
  // 치는 동안에도 원래 문장이 자리를 지키고(보이지 않게), 화면 낭독기는 온전한 문장을 읽습니다. 다 치면 원래 글자로 되돌립니다.
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const typingSteps = (ch) => {
    const code = ch.charCodeAt(0);
    if (code < 0xac00 || code > 0xd7a3) return [ch];
    const offset = code - 0xac00;
    const cho = Math.floor(offset / 588);
    const jung = Math.floor((offset % 588) / 28);
    const jong = offset % 28;
    const steps = [CHO[cho], String.fromCharCode(0xac00 + cho * 588 + jung * 28)];
    if (jong) steps.push(ch);
    return steps;
  };
  const line = document.querySelector('.mx-solve .screen-row .sr-copy h3');
  if (line && !line.children.length) {
    watch([line], () => {
      const full = line.textContent;
      const original = [...line.childNodes];
      const ghost = document.createElement('span');      // 원래 문장: 보이지 않게 자리만 지킵니다
      const live = document.createElement('span');       // 치는 글자
      const text = document.createTextNode('');
      const caret = document.createElement('i');
      ghost.className = 'mxm-ghost';
      live.className = 'mxm-live';
      caret.className = 'mxm-caret';
      ghost.setAttribute('aria-hidden', 'true');
      live.setAttribute('aria-hidden', 'true');
      ghost.append(...original);
      live.append(text, caret);
      line.setAttribute('aria-label', full);
      line.classList.add('mxm-type');
      line.replaceChildren(ghost, live);
      let restored = false;
      const undo = () => {
        if (restored) return;
        restored = true;
        line.replaceChildren(...original);
        line.classList.remove('mxm-type');
        line.removeAttribute('aria-label');
      };
      const start = async () => {
        await wait(AT.typeStart);
        let typed = '';
        for (const ch of full) {
          for (const step of typingSteps(ch)) {
            if (dead || restored) return;
            text.data = typed + step;
            await wait(ch === ' ' ? T.type / 2 : T.type);
          }
          typed += ch;
        }
        await wait(AT.typeHold);
        undo();
      };
      return { anims: [], start, undo };
    });
  }

  // ── 6. 비교 표: 줄이 차례로 나타나고, MIXIT 칸의 표시가 튀어나오고, 고리가 MIXIT 열을 따라 내려옵니다 ──
  watch(all('.table'), (table) => {
    const kit = [];
    all('tbody tr', table).forEach((tr, i) => {
      kit.push(prep(tr, F.fade, { duration: T.fade, delay: i * AT.rowGap, easing: 'ease-out' }));
      const mark = tr.querySelector('.us .mark.is-on');
      if (mark) kit.push(prep(mark, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: T.mark, delay: i * AT.rowGap + AT.mark, easing: SPRING }));
    });
    // 고리(css/case.css 의 .us::after)는 칸마다 나뉜 조각이라서, 위 칸부터 이어 그려 한 줄로 내려오게 합니다
    const cells = all('.us', table);
    const part = T.ring / Math.max(1, cells.length);
    cells.forEach((cell, i) => kit.push(prep(cell, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: part, delay: AT.ring + i * part, easing: 'linear', pseudoElement: '::after' })));
    return kit;
  });

  // ── 7. 결과: 막대가 자라는 만큼 숫자가 함께 올라갑니다(화면에 이미 있는 숫자만 씁니다) ──
  // 숫자는 막대 애니메이션의 진행도를 그대로 읽어 곱합니다. 그래서 자라는 도중에도 막대 길이 · 두 값 · 차이가 서로 맞습니다.
  const counter = (node) => {
    const found = node.textContent.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!found || node.children.length) return null;
    const [, head, digits, tail] = found;
    const places = (digits.split('.')[1] || '').length;
    const original = [...node.childNodes];
    const spoken = document.createElement('span');    // 화면 낭독기에는 처음부터 최종 값
    const shown = document.createElement('span');     // 눈에 보이는 올라가는 값
    spoken.className = 'sr';
    spoken.textContent = node.textContent;
    shown.setAttribute('aria-hidden', 'true');
    node.replaceChildren(spoken, shown);
    let restored = false;
    return {
      show: (p) => { if (!restored) shown.textContent = `${head}${(Number(digits) * p).toFixed(places)}${tail}`; },
      undo: () => { if (!restored) { restored = true; node.replaceChildren(...original); } },
    };
  };
  watch(all('.mx-bar'), (row) => {
    const grow = all('.t-fg', row).map((bar) => prep(bar, F.grow, { duration: T.grow, delay: AT.grow }));
    if (!grow.length) return [prep(row, F.up())];
    const nums = all('.mx-bar-row b, .mx-delta', row).map(counter).filter(Boolean);
    const undo = () => nums.forEach((n) => n.undo());
    nums.forEach((n) => n.show(0));
    const lead = grow[0];
    const start = () => {
      const tick = () => {
        const p = dead ? null : lead.effect.getComputedTiming().progress;
        if (p === null || lead.playState === 'idle') return undo();
        nums.forEach((n) => n.show(p));
        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    };
    return { anims: [prep(row, F.up()), ...grow], start, undo };
  }, AT.barGap);

  // 페이지 맨 아래에 닿으면, 준비만 해 둔 것이 남지 않게 모두 재생합니다.
  window.addEventListener('scroll', () => {
    if (armed.size && window.innerHeight + window.scrollY >= root.scrollHeight - BOTTOM_SLACK) [...armed.keys()].forEach((node) => playKit(node));
  }, { passive: true });

  // 인쇄(PDF 저장)할 때는 숨겨 둔 것 · 움직이던 것 · 바꿔 둔 글자를 모두 원래대로 돌려놓습니다. 내용이 빠진 채 인쇄되지 않게 합니다.
  window.addEventListener('beforeprint', () => {
    dead = true;
    armer.disconnect();
    player.disconnect();
    edge.disconnect();
    pending.forEach((a) => a.cancel());
    pending.clear();
    kits.forEach((kit) => { if (kit.undo) kit.undo(); });
    armed.clear();
  });
})();
