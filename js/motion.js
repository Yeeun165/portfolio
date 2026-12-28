// 움직임을 맡는 파일입니다. 이 파일이 없어도 내용은 모두 보입니다.
// 요소에 직접 스타일을 써넣지 않고, 클래스와 Web Animations API(element.animate)만 씁니다.
// 원칙: 한 번만, 짧게, 부드럽게. 포인트가 되는 몇 곳만 움직입니다.
// '움직임 줄이기'를 켠 사용자에게는 아무것도 움직이지 않습니다.
(() => {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in Element.prototype) || !('IntersectionObserver' in window)) return;

  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  // 준비만 해 두고 멈춰 둔 애니메이션을 만듭니다. 끝나면 지워서 원래 모습으로 돌아갑니다.
  // 아직 끝나지 않은 것은 pending 에 모아 둡니다(인쇄할 때 한꺼번에 풀기 위해).
  const pending = new Set();
  const prep = (node, frames, opt) => {
    const a = node.animate(frames, Object.assign({ duration: 750, easing: EASE, fill: 'both' }, opt));
    a.pause();
    pending.add(a);
    a.onfinish = () => { pending.delete(a); a.cancel(); };
    return a;
  };
  const up = (node, delay = 0, y = 28) => prep(node, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { delay });

  // ── 스크롤 등장 ── 제목과 작업 화면만 올라오고, 나머지는 아래 세 가지 포인트뿐입니다.
  const KINDS = {
    // 글·이미지: 살짝 올라오며 나타남
    up: (node) => [up(node)],
    // 연혁·사용자 흐름: 선이 먼저 그어지고 점이 차례로
    line: (node) => {
      const wide = getComputedStyle(node).gridTemplateColumns.split(' ').length > 1;
      return [
        prep(node, [{ transform: wide ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], { duration: 1100, pseudoElement: '::before' }),
        ...[...node.children].map((kid, i) => up(kid, 150 + i * 110, 20)),
      ];
    },
    // 스킬: 키가 하나씩 자리에 놓임
    keys: (node) => all('.key', node).map((key, i) =>
      prep(key, [{ opacity: 0, transform: 'translateY(14px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 45 })),
    // About 의 낱말 조각: 위에서 하나씩 떨어져, 살짝 튀었다가 제자리에 쌓임 (아래에 놓인 조각부터)
    pile: (node) => [...node.children]
      .sort((a, b) => (b.offsetTop - a.offsetTop) || (a.offsetLeft - b.offsetLeft))
      .map((chip, i) => prep(chip, [
        { opacity: 0, transform: `translateY(-220px) rotate(${i % 2 ? 14 : -12}deg)`, easing: 'cubic-bezier(.5, 0, 1, .6)' },
        { opacity: 1, offset: 0.14 },
        { transform: 'translateY(0) rotate(0deg)', offset: 0.6, easing: 'cubic-bezier(.2, .7, .4, 1)' },
        { transform: `translateY(-12px) rotate(${i % 2 ? -2 : 2}deg)`, offset: 0.8, easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 900, delay: i * 120, easing: 'linear' })),
    // 메인의 첫 대표 작업 블록(.feat--blue. 어느 작업인지는 js/company.js 의 featured 순서가 정합니다): 원이 커지며 열림
    band: (node) => [prep(node, [{ clipPath: 'circle(0% at 72% 0%)' }, { clipPath: 'circle(150% at 72% 0%)' }], { duration: 1300, easing: 'cubic-bezier(.3, .6, .2, 1)' })],
  };
  const TARGETS = [
    ['band', '.feat--blue'],
    ['line', '.timeline, .flow'],
    ['keys', '.tier'],
    ['pile', '.words'],
    ['up', '.sec-h, .state, .credo, .closing, .g-item, .compare figure, .pt-pic'],
  ];

  const armed = new Map();
  const play = (node) => { (armed.get(node) || []).forEach((a) => a.play()); armed.delete(node); };
  const makePlayer = (margin) => new IntersectionObserver((entries, io) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); play(e.target); }
  }, { rootMargin: margin });
  const players = { band: makePlayer('0px'), other: makePlayer('0px 0px -12% 0px') };
  // 화면에 들어오기 조금 전에 준비(숨김)해 두었다가, 들어오면 재생합니다.
  const armer = new IntersectionObserver((entries, io) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const kind = e.target.dataset.rv;
      armed.set(e.target, KINDS[kind](e.target));
      players[kind === 'band' ? 'band' : 'other'].observe(e.target);
    }
  }, { rootMargin: '0px 0px 35% 0px' });

  // 처음 스크롤할 때 시작합니다. 그때 이미 보이는 것은 건드리지 않습니다(깜빡임 방지).
  const startReveals = () => {
    const vh = window.innerHeight;
    for (const [kind, sel] of TARGETS) {
      for (const node of all(sel)) {
        if (node.dataset.rv || node.closest('.hero')) continue;
        node.dataset.rv = kind;
        if (node.getBoundingClientRect().top >= vh) armer.observe(node);
      }
    }
  };
  window.addEventListener('scroll', startReveals, { once: true, passive: true });
  // 페이지 맨 아래에 닿으면, 준비만 해 둔 것이 남지 않게 모두 재생합니다.
  window.addEventListener('scroll', () => {
    if (armed.size && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) [...armed.keys()].forEach(play);
  }, { passive: true });
  // 인쇄(PDF 저장)할 때는 숨겨 둔 것과 움직이던 것을 모두 원래 모습으로 돌려놓습니다. 내용이 빠진 채 인쇄되지 않게 합니다.
  window.addEventListener('beforeprint', () => {
    armer.disconnect();
    pending.forEach((a) => a.cancel());
    pending.clear();
    armed.clear();
  });

  // ── 숫자 카운트 ── About 의 큰 숫자(.fact-v)가 화면에 들어오면 0부터 한 번 올라갑니다.
  // 화면에 가까워지면 0으로 준비하고, 보이면 셉니다. 인쇄할 때는 원래 값으로 돌려놓습니다.
  const COUNT_MS = 1200;
  all('.fact-v').forEach((node) => {
    const text = node.textContent;
    const found = text.match(/^(\D*)(\d+)(.*)$/);
    if (!found) return;
    const [, head, digits, tail] = found;
    const show = (n) => { node.textContent = `${head}${n}${tail}`; };
    let done = false;
    const finish = () => { done = true; node.textContent = text; };
    const count = () => {
      const start = performance.now();
      const step = (now) => {
        if (done) return;
        const t = clamp((now - start) / COUNT_MS, 0, 1);
        if (t === 1) return finish();
        show(Math.round(Number(digits) * (1 - (1 - t) ** 3)));
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const near = new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!done) show(0);
    }, { rootMargin: '0px 0px 35% 0px' });
    const seen = new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!done) count();
    }, { rootMargin: '0px 0px -12% 0px' });
    near.observe(node);
    seen.observe(node);
    window.addEventListener('beforeprint', finish);
  });

  // ── 탭: 밑줄이 미끄러지고 목록이 바뀜 ──
  document.addEventListener('pf:tabchange', (e) => {
    const { fromRect, bar, items, first } = e.detail;
    if (first) return;
    if (fromRect && bar) {
      const to = bar.getBoundingClientRect();
      if (to.width) bar.animate([{ transform: `translateX(${fromRect.left - to.left}px) scaleX(${fromRect.width / to.width})` }, { transform: 'none' }], { duration: 420, easing: EASE });
    }
    items.forEach((item) => item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE }));
  });

  // ── 긴 화면 캡처: 창 안에서 천천히 내려감 ──
  const pans = new WeakMap();
  const pan = (screen, duration) => {
    const image = screen.querySelector('img');
    if (!image || !image.complete || !image.naturalWidth) return null;
    const height = image.offsetHeight;
    const extra = height + parseFloat(getComputedStyle(image).marginTop) - screen.clientHeight;
    const cached = pans.get(screen);
    if (cached && cached.height === height) return cached.anim;
    if (cached) cached.anim.cancel();
    if (extra < 12) return null;
    const anim = image.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-(extra / height) * 100}%)` }],
      { duration: duration || clamp(extra * 8, 2400, 14000), easing: duration ? 'linear' : 'cubic-bezier(.4, 0, .6, 1)', fill: 'both' });
    anim.pause();
    pans.set(screen, { anim, height });
    return anim;
  };

  // (1) 메인의 목업: 마우스를 올리거나 키보드로 고르면 내려가고, 벗어나면 돌아옴
  const run = (host, rate) => all('.dv-screen[data-pan="hover"]', host).forEach((screen) => {
    const anim = pan(screen);
    if (!anim) return;
    anim.playbackRate = rate;
    anim.play();
  });
  all('.feat, .p-hero').forEach((host) => {
    host.addEventListener('pointerenter', () => run(host, 1));
    host.addEventListener('pointerleave', () => run(host, -4));
    host.addEventListener('focusin', () => run(host, 1));
    host.addEventListener('focusout', () => run(host, -4));
  });

  // 메인 대표 작업의 겹친 화면: 마우스가 없는 기기에서는 그림이 화면에 충분히 들어오면 펼치고, 거의 벗어나면 다시 모읍니다.
  // (마우스와 키보드는 css/style.css 의 :hover · :focus-within 이 맡습니다)
  if (!window.matchMedia('(hover: hover)').matches) {
    const spread = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const block = e.target.closest('.feat');
        if (e.intersectionRatio >= 0.6) block.classList.add('is-spread');
        else if (e.intersectionRatio < 0.2) block.classList.remove('is-spread');
      }
    }, { threshold: [0.2, 0.6] });
    all('.feat-art .mock--trio, .feat-art .mock--fan').forEach((mockup) => spread.observe(mockup));
  }

  // (2) 상세 화면: 창이 화면에 다 들어온 뒤부터, 페이지를 스크롤하는 만큼 창 안의 화면도 함께 내려감
  //     (다 보이는 순간에는 캡처의 맨 위가 보입니다)
  const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) || 0;
  const live = new Set();
  let ticking = false;
  const scrub = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const screen of live) {
      const anim = pan(screen, 1000);
      if (!anim) continue;
      const r = screen.getBoundingClientRect();
      anim.currentTime = clamp((vh - r.bottom) / (Math.max(vh - head - r.height, 0) + r.height * 0.5), 0, 1) * 1000;
    }
  };
  const requestScrub = () => { if (!ticking) { ticking = true; requestAnimationFrame(scrub); } };
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) live.add(e.target); else live.delete(e.target);
    }
    requestScrub();
  }, { rootMargin: '10% 0px' });
  const scrubbed = all('.dv-screen[data-pan="scroll"]');
  if (scrubbed.length) {
    scrubbed.forEach((screen) => {
      near.observe(screen);
      const image = screen.querySelector('img');
      if (image && !image.complete) image.addEventListener('load', requestScrub, { once: true });
    });
    window.addEventListener('scroll', requestScrub, { passive: true });
    window.addEventListener('resize', requestScrub);
  }

})();
