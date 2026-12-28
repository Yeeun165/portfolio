// 화면을 그리는 파일입니다.
// 글과 이미지 목록은 js/data.js 와 js/company.js(첫 화면 문구 · 대표 작업 순서)에서 읽어 옵니다.
// 글자는 모두 textContent 로만 넣습니다. 글자가 코드로 실행되는 일을 막기 위해서입니다.
(() => {
  'use strict';

  const D = window.PORTFOLIO;
  if (!D) return;
  const C = window.COMPANY || {};
  const page = document.body.dataset.page;
  const $ = (sel, root = document) => root.querySelector(sel);

  // 가운뎃점(·)이 줄 맨 앞에 오지 않게 합니다. 띄어 쓴 점(' · ')은 앞의 빈칸을 줄이 바뀌지 않는 빈칸으로 바꾸고,
  // 붙여 쓴 점('쇼핑몰·홈페이지')은 앞 글자와 한 덩어리(.nb)로 묶습니다. 글자 내용은 그대로입니다.
  const glue = (value) => {
    if (typeof value !== 'string' || !value.includes('·')) return [value];
    return value.replace(/ · /g, '\u00a0· ').split(/(\S·)/u).map((part, i) => {
      if (!(i % 2)) return part;
      const nb = document.createElement('span');
      nb.className = 'nb';
      nb.textContent = part;
      return nb;
    }).filter(Boolean);
  };

  // 요소 만들기: el('p', { class: 'a', text: '글' }, 자식...)
  const el = (tag, attrs, ...kids) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value == null || value === false || value === '') continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.append(...glue(value));
      else node.setAttribute(key, value);
    }
    for (const kid of kids.flat(Infinity)) {
      if (!kid) continue;
      const parts = glue(kid);
      // 글자와 아이콘을 나란히 놓는 상자(flex)에서 글이 여러 칸으로 갈라지지 않게, 묶음이 생긴 글은 한 덩어리(.run)로 감쌉니다.
      if (parts.length > 1) node.append(el('span', { class: 'run' }, parts));
      else node.append(...parts);
    }
    return node;
  };

  // 아이콘은 각 HTML 아래쪽 <template id="icons"> 에 그려 둔 것을 복사해 씁니다.
  const icon = (name) => {
    const store = $('#icons');
    const found = store && store.content.querySelector(`[data-ic="${name}"]`);
    return found ? found.cloneNode(true) : null;
  };
  const newTab = { target: '_blank', rel: 'noopener noreferrer' };
  const newTabNote = () => el('span', { class: 'sr', text: ' (새 창)' });

  // ── 이미지 ──
  const fileOf = (name) => name.split('/').pop();
  const full = (name) => (name.includes('/') ? `assets/${name}.jpg` : `assets/img/${name}.jpg`);
  const img = (src, alt, opt = {}) => {
    const node = el('img', { src, alt: '', loading: opt.eager ? null : 'lazy', decoding: 'async', width: opt.w, height: opt.h });
    node.alt = alt || '';
    if (opt.fallback) node.addEventListener('error', () => { node.src = opt.fallback; }, { once: true });
    return node;
  };
  const thumbFile = (p) => `assets/thumb/${p.cover}.jpg`;
  const thumb = (p) => img(thumbFile(p), '', { w: 800, h: 500, fallback: full(p.cover) });
  const preview = (name, alt) => img(`assets/preview/${fileOf(name)}.jpg`, alt, { fallback: full(name) });

  // ── 기기 목업 ──
  const screen = (image, o = {}) =>
    el('div', { class: `dv-screen${o.bar ? ' has-bar' : ''}${o.short ? ' is-short' : ''}`, 'data-pan': o.pan }, image);
  const browser = (image, o) =>
    el('div', { class: 'dv dv-browser' }, el('div', { class: 'dv-shell' },
      el('div', { class: 'dv-bar', 'aria-hidden': 'true' },
        el('span', { class: 'dv-dot' }), el('span', { class: 'dv-dot' }), el('span', { class: 'dv-dot' }), el('span', { class: 'dv-url' })),
      screen(image, o)));
  const framed = (kind) => (image, o) => el('div', { class: `dv dv-${kind}` }, el('div', { class: 'dv-shell' }, screen(image, o)));
  const phone = framed('phone');
  const longPage = framed('long');

  // 작업이 가진 화면 종류에 맞춰 목업을 묶습니다 (PC+휴대폰 2대 / 전·후 / PC+모바일 / 여러 화면 겹치기)
  const mock = (p) => {
    const m = p.mock;
    if (!m || !(m.desktop || m.fan)) return null;
    const alt = (name, fallback) => (m.alt && m.alt[name]) || `${p.title} ${fallback}`;
    const part = (cls, device, tag) =>
      el('div', { class: `mk ${cls}` }, el('div', { class: 'float' }, device, tag && el('span', { class: 'mk-tag', text: tag })));
    if (m.fan) {
      return el('div', { class: 'mock mock--fan' }, m.fan.map((name, i) => part(`mk-${'abcd'[i]}`, browser(preview(name, alt(name, '화면'))))));
    }
    // 긴 캡처는 마우스를 올리면 창 안에서 내려갑니다(js/motion.js). 창 높이와 같은 캡처(still)는 내려갈 것이 없어 표시를 붙이지 않습니다.
    const desktop = browser(preview(m.desktop, alt(m.desktop, 'PC 화면')), { pan: m.still ? null : 'hover' });
    let kind = 'solo';
    let parts = [part('mk-a', desktop)];
    if (m.phones && m.phones.length > 1) {
      kind = 'trio';
      parts.push(part('mk-b', phone(preview(m.phones[0], alt(m.phones[0], '모바일 화면')))));
      parts.push(part('mk-c', phone(preview(m.phones[1], alt(m.phones[1], '모바일 화면')))));
    } else if (m.before) {
      kind = 'compare';
      parts = [part('mk-a', desktop, 'After'), part('mk-b', browser(preview(m.before, alt(m.before, '리뉴얼 전 화면'))), 'Before')];
    } else if (m.mobile) {
      kind = 'resp';
      parts.push(part('mk-b', phone(preview(m.mobile, alt(m.mobile, '모바일 화면')), { pan: 'hover' })));
    }
    return el('div', { class: `mock mock--${kind}` }, parts);
  };

  const byId = (id) => D.projects.find((p) => p.id === id);
  const hrefOf = (p) => p.page || `project.html?id=${encodeURIComponent(p.id)}`;
  const isTeam = (p) => p.team && !/개인/.test(p.team);
  const fitOf = (p) => C.fit && C.fit[p.id];   // 지원 직무와 닿는 점
  const isFeatured = (p) => (C.featured || []).includes(p.id);   // 메인 Projects 에 크게 나오는 대표 작업
  // 작업을 보여 주는 순서: 대표 작업 먼저, 그다음 나머지
  const ordered = () => {
    const first = (C.featured || []).map(byId).filter(Boolean);
    return first.concat(D.projects.filter((p) => !first.includes(p)));
  };
  // 다음 작업: 위 순서에서 템플릿 낱개(parent 가 있는 작업)는 건너뜁니다.
  // 템플릿 낱개 화면에서는 같은 묶음의 다음 템플릿으로 가고, 마지막 템플릿은 묶음으로 돌아갑니다.
  const nextOf = (p) => {
    const parent = p.parent && byId(p.parent);
    if (parent) {
      const siblings = (parent.groups || []).flatMap((g) => g.items).map(byId).filter(Boolean);
      return siblings[siblings.indexOf(p) + 1] || parent;
    }
    const list = ordered().filter((x) => !x.parent);
    return list[(list.indexOf(p) + 1) % list.length];
  };
  // '작업 목록으로': 대표 작업은 메인의 Projects 로, 나머지는 그 아래 작업물 목록(Works)으로 돌아갑니다.
  const backHref = (p) => (isFeatured(p) ? 'index.html#work' : 'index.html#works');
  const tasks = (items) => el('ul', { class: 'tasks' }, items.map((t) => el('li', { text: t })));
  // 작업 목록에 나오는 작업: 묶음(groups 가 있는 작업)은 빼고 낱개만
  const works = () => D.projects.filter((p) => !p.groups);
  // *별표* 사이의 말을 강조(em)로 바꿉니다
  const marked = (text) => text.split('*').map((part, i) => (i % 2 ? el('em', { text: part }) : part));
  // 글 안의 줄바꿈(\n)은 '여기서 끊어 읽는다'는 표시입니다. 덩어리마다 묶어(.phrase), 좁은 화면에서도 덩어리 사이에서 먼저 줄이 바뀌게 합니다.
  const phrases = (text) => {
    const parts = (text || '').split('\n').filter(Boolean);
    return parts.length < 2 ? parts : parts.flatMap((part, i) => [i ? ' ' : null, el('span', { class: 'phrase', text: part })]).filter(Boolean);
  };
  // 자리에 내용을 넣습니다. 내용이 없으면 자리를 지웁니다.
  const put = (sel, ...kids) => {
    const at = $(sel);
    const list = kids.flat().filter(Boolean);
    if (!at) return;
    if (list.length) at.replaceChildren(...list); else at.remove();
  };
  const workCard = (p, cls) => el('li', { class: `work${cls ? ` ${cls}` : ''}` }, el('a', { href: hrefOf(p) },
    el('span', { class: 'work-thumb' }, thumb(p)),
    el('span', { class: 'work-title', text: p.title }),
    el('span', { class: 'work-kind', text: p.kind })));

  // ── 작업 목록 (탭) ── 메인의 '작업물'과 전체 작업물 화면이 함께 씁니다.
  function gallery(root, list, opt = {}) {
    const cats = D.categories.filter((c) => list.some((p) => p.cat === c.id));
    const groups = (opt.all ? [{ id: 'all', title: '전체' }] : []).concat(cats);
    if (!groups.length) { root.remove(); return; }
    const inGroup = (id) => (id === 'all' ? list : list.filter((p) => p.cat === id));
    let active = groups.some((g) => g.id === opt.start) ? opt.start : groups[0].id;

    const grid = el('ul', { class: `grid${opt.cols ? ` grid--${opt.cols}` : ''}`, id: 'grid' });
    const panel = el('div', { id: 'panel', role: 'tabpanel' }, grid);
    const tabs = groups.map((g) =>
      el('button', { class: 'tab', type: 'button', role: 'tab', id: `tab-${g.id}`, 'aria-controls': 'panel' },
        g.title, ' ', el('span', { class: 'tab-n' }, String(inGroup(g.id).length), el('span', { class: 'sr', text: '개' })), el('span', { class: 'tab-bar' })));
    const tablist = el('div', { class: 'tabs', id: 'tabs', role: 'tablist', 'aria-label': '작업 분류' }, tabs);

    const select = (id, move) => {
      const before = tablist.querySelector('[aria-selected="true"] .tab-bar');
      const fromRect = before && before.getBoundingClientRect();
      active = id;
      tabs.forEach((tab, i) => {
        const on = groups[i].id === id;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on) {
          panel.setAttribute('aria-labelledby', tab.id);
          if (move) { tab.focus(); tab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        }
      });
      grid.replaceChildren(...inGroup(id).map((p) => workCard(p)));
      if (opt.onChange) opt.onChange(id);
      const bar = tablist.querySelector('[aria-selected="true"] .tab-bar');
      root.dispatchEvent(new CustomEvent('pf:tabchange', { bubbles: true, detail: { fromRect, bar, items: [...grid.children], first: !before } }));
    };

    tabs.forEach((tab, i) => tab.addEventListener('click', () => select(groups[i].id)));
    tablist.addEventListener('keydown', (e) => {
      const at = groups.findIndex((g) => g.id === active);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: groups.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      select(groups[(to + groups.length) % groups.length].id, true);
    });
    root.append(tablist, panel);
    select(active);
  }

  // ── 메인 ──
  function renderHome() {
    // 첫 화면: 슬로건. *별표* 사이의 말은 파랗게 강조합니다.
    const title = $('#hero-title');
    if (title && C.slogan && C.slogan.length) {
      const lines = C.slogan.map((line) =>
        el('span', { class: 'ln' }, el('span', null, marked(line))));
      title.replaceChildren(...lines.flatMap((line, i) => (i ? [' ', line] : [line])));
    }
    const lead = [].concat(C.lead || []).filter(Boolean);
    if (lead.length) $('#hero-lead').replaceChildren(...lead.flatMap((line, i) => [i ? ' ' : null, el('span', { class: 'ln', text: line })]).filter(Boolean));
    const mail = $('#hero-mail');
    mail.href = `mailto:${D.profile.email}`;
    mail.textContent = D.profile.email;
    const keys = $('#hero-keys');
    if (C.keywords && C.keywords.length) keys.replaceChildren(...C.keywords.map((k) => el('li', { text: k })));
    else keys.remove();

    // 첫 화면의 렌즈: 위에서 그린 내용을 파란 '설계도' 층(.bp)에 한 번 더 그립니다. 렌즈를 움직이는 일은 js/lens.js 가 맡습니다.
    // 설계도는 꾸밈이라 화면 읽기 프로그램과 키보드에는 잡히지 않습니다(aria-hidden · inert). 그래서 제목은 h1 이 아니고, 버튼과 메일도 링크가 아닙니다.
    // 렌즈 속 문구는 완성된 화면 쪽(#lens-say)에 글로 한 번 적어 둡니다.
    const B = D.brand || {};
    const say = B.cover || {};
    const secret = [].concat(say.secret || []).filter(Boolean);
    const line = [].concat(say.line || []).filter(Boolean);
    put('#lens-say', secret.length && el('span', { lang: 'en', text: secret.join(' ') }), line.length && ` ${line.join(' ')}`);
    put('#hero-hint', say.hint);
    const hero = $('.hero');
    if (hero && title && secret.length) {
      const copyOf = (sel) => { const from = $(sel); return from ? [...from.childNodes].map((n) => n.cloneNode(true)) : []; };
      hero.append(
        el('div', { class: 'bp', 'aria-hidden': 'true', inert: 'inert' },
          el('div', { class: 'wrap bp-cols' }, Array.from({ length: 12 }, () => el('span'))),
          el('div', { class: 'wrap hero-in' },
            el('div', { class: 'hero-copy' },
              el('p', { class: 'hero-title' }, copyOf('#hero-title')),
              el('p', { class: 'hero-lead' }, copyOf('#hero-lead')),
              el('div', { class: 'hero-actions' },
                el('span', { class: 'btn' }, copyOf('.hero-actions .btn')),
                el('span', { class: 'tlink en', text: D.profile.email }))),
            el('div', { class: 'lens-home' },
              el('p', { class: 'lens-say' }, el('strong', null, secret.map((t) => el('span', { text: t }))), line.map((t) => el('span', { text: t })))),
            el('div', { class: 'hero-foot' },
              $('#hero-keys') && el('ul', { class: 'hero-keys' }, copyOf('#hero-keys')),
              say.hint && el('p', { class: 'hero-hint', text: say.hint }))),
          el('div', { class: 'bp-marks' })),
        el('div', { class: 'lens-ring', 'aria-hidden': 'true' }, el('span', { class: 'lens-xy' })));
    }

    // About: 소개 문장과 이야기, 연혁, 숫자, 바닥에 쌓이는 다섯 가지 낱말.
    // 좋은 UI/UX에 대한 생각(view)과 강점(strengths)은 js/data.js 의 brand.show 스위치가 켜져 있을 때만 그립니다.
    const show = B.show || {};
    put('#about-state', phrases(B.about));
    put('#about-story', phrases(B.story));
    put('#words', (B.keywords || []).map((k) => el('li', { class: 'key key--word' }, el('span', { lang: 'en', text: k.en }), ' ', el('span', { class: 'key-ko', text: k.ko }))));
    put('#credo', show.view && B.view && marked(B.view));
    $('#timeline').append(...D.timeline.map((t) =>
      el('li', null, el('span', { class: 'tl-year', text: t.year }), t.org && el('span', { class: 'tl-org', text: t.org }), el('h3', { text: t.title }), el('p', { text: t.text }))));
    $('#facts').append(...D.facts.map((f) =>
      el('li', null, el('span', { class: 'fact-v', text: f.value }), el('span', { class: 'fact-l', text: f.label }))));
    put('#strengths', show.strengths && D.strengths.map((s) =>
      el('li', null, el('h3', { text: s.title }), el('p', { text: s.text }), el('p', { class: 'proof', text: s.proof }))));

    // Career · Skills
    put('#career-state', phrases(B.career));
    $('#careers').append(...D.careers.map((c) =>
      el('li', null,
        el('p', { class: 'cr-period', text: c.period }),
        el('div', null, el('h3', { text: c.org }), el('p', { class: 'cr-role', text: c.role }), c.intro && el('p', { class: 'cr-intro', text: c.intro })),
        el('div', null, tasks(c.tasks),
          c.clients && el('p', { class: 'cr-clients' }, el('span', { class: 'cr-clients-h', text: '함께한 곳' }), `${c.clients.join(' · ')} 등`)))));
    $('#skills').append(...D.skills.filter((t) => t.items.length).map((t) =>
      el('div', { class: `tier${t.items.some((s) => s.use) ? '' : ' tier--plain'}` },
        el('h3', { text: t.tier }),
        el('ul', { class: 'keys' }, t.items.map((s) =>
          el('li', null, el('span', { class: 'key', text: s.name }), s.use && el('span', { class: 'key-u', text: s.use })))))));
    // 자격 · 학력·교육: 스킬 표 아래에 한 줄씩. 내용이 없는 줄은 지웁니다.
    const creds = (sel, label, items) => {
      const at = $(sel);
      if (!at) return;
      if (!items || !items.length) { at.remove(); return; }
      at.append(el('dt', { text: label }), ...items.map((c) =>
        el('dd', null, c.name, el('span', { class: 'cert-d', text: c.date }), c.note && el('small', { text: c.note }))));
    };
    creds('#certs', '자격', D.certs);
    creds('#edu', '학력·교육', D.education);

    // Projects: 대표 작업은 정해 둔 순서대로 보여 줍니다. 작업에 featTitle 이 있으면 그 글을 큰 제목으로, 작업 이름을 그 아래 줄로 씁니다. 파란 자리는 .on-blue 를 함께 달아 글자색 · 글자 선택 · 포커스 색을 다른 파란 바탕과 똑같이 물려받습니다.
    const order = (C.featured && C.featured.length ? C.featured : D.projects.filter((p) => p.mock).map((p) => p.id))
      .map(byId).filter(Boolean);
    const layouts = ['feat--blue on-blue', 'feat--left', 'feat--split', 'feat--center'];
    $('#featured').append(...order.map((p, i) => {
      const meta = [p.period, p.status, isTeam(p) && `팀 ${p.team}`].filter(Boolean);
      return el('article', { class: `feat ${layouts[i % layouts.length]} feat-${p.id}` },
        el('div', { class: 'wrap feat-in' },
          el('div', { class: 'feat-copy' },
            el('h3', { class: 'feat-title' }, el('a', { href: hrefOf(p), text: p.featTitle || p.title })),
            el('p', { class: 'feat-kind', text: p.featTitle ? p.title : p.kind }),
            el('p', { class: 'feat-sum', text: fitOf(p) || p.summary }),
            meta.length && el('p', { class: 'feat-meta' }, meta.map((t) => el('span', { text: t }))),
            p.award && el('p', { class: 'feat-meta' }, [p.award, p.awardNote].filter(Boolean).map((t) => el('span', { text: t }))),
            el('p', { class: 'feat-more', 'aria-hidden': 'true' }, '자세히 보기', icon('arrow'))),
          el('div', { class: 'feat-art' }, mock(p))));
    }));

    // 작업물: 대표 작업을 포함해 모든 작업을 탭으로 보여 줍니다.
    gallery($('#gallery'), works(), { all: true, cols: 4 });

    // 지원 직무와 닿는 점 · 마무리. 근거 화면 주소(to)를 적은 근거는 그 화면으로 가는 링크가 됩니다.
    const match = (C.match || []).filter((m) => m.need && m.proof && m.proof.length);
    if (match.length) {
      $('#match').append(...match.map((m) => el('div', null, el('dt', { text: m.need }),
        m.proof.map((t, i) => el('dd', null, m.to && m.to[i] ? el('a', { class: 'tlink', href: m.to[i] }, t, icon('arrow')) : t)))));
    } else $('#fit-rail').remove();
    if (C.closing) $('#closing').textContent = C.closing;
    else $('#closing').remove();
    if (!match.length && !C.closing) $('#fit').remove();

    // Contact
    const ct = B.contact || {};
    put('#contact-lead', ct.lead);
    put('#contact-note', ct.note);
    const contacts = $('#contacts');
    contacts.replaceChildren(el('li', null, el('a', { class: 'mail', href: `mailto:${D.profile.email}`, text: D.profile.email })));
    if (D.profile.phone) {
      contacts.append(el('li', null, el('a', { class: 'phone-no', href: `tel:${D.profile.phone.replace(/[^+\d]/g, '')}`, text: D.profile.phone })));
    }
  }

  // ── 전체 작업물 ──
  function renderWorks() {
    const start = new URLSearchParams(location.search).get('cat');
    gallery($('#gallery'), works(), {
      all: true,
      cols: 4,
      start,
      onChange: (id) => {
        try { history.replaceState(null, '', id === 'all' ? location.pathname : `?cat=${id}`); } catch (err) { /* 파일로 열면 주소를 못 바꾸는 브라우저가 있습니다. 화면은 그대로 동작합니다. */ }
      },
    });
  }

  // ── 작업 상세 ──
  // 표지 바탕: 대표 작업만 파란 바탕, 나머지는 연한 바탕 (작업 순서가 바뀌어도 색이 바뀌지 않습니다)
  // 표지 바탕. 작업에 tone 이 있으면 그 값을 먼저 씁니다 (아로마티카는 대표 작업이지만 밝은 바탕)
  const toneOf = (p) => (p.tone ? `tone-${p.tone}` : isFeatured(p) ? 'on-blue' : 'tone-wash');
  const viewOf = (p, name) => (p.views && p.views[name]) || p.view || { frame: 'sheet' };
  const original = (name, label) =>
    el('a', Object.assign({ href: full(name) }, newTab), label || '원본 크기로 보기', newTabNote(), icon('out'));

  // 화면 한 장. 설명은 data.js 의 captions 에 적은 것만 보여 줍니다.
  function shot(p, name, n) {
    const v = viewOf(p, name);
    const alt = `${p.title} 화면 ${n}`;
    const note = p.captions && p.captions[name];
    // noOriginal 인 작업은 원본 크기로 여는 링크를 달지 않습니다.
    const cap = (label) => (p.noOriginal
      ? note && el('figcaption', { class: 'g-cap' }, el('span', { text: note }))
      : el('figcaption', { class: 'g-cap' }, note && el('span', { text: note }), original(name, label)));
    if (v.frame === 'sheet') {
      const tall = v.w && v.h > v.w;
      return el('figure', { class: `g-item g-sheet sheet${tall ? (v.w < 300 ? ' is-tiny' : ' is-tall') : ''}` },
        img(full(name), alt, { w: v.w, h: v.h }), cap('크게 보기'));
    }
    const o = { bar: v.bar, short: v.short, pan: v.short ? null : 'scroll' };
    const device = v.frame === 'phone' ? phone(img(full(name), alt), o)
      : v.frame === 'long' ? longPage(img(full(name), alt), o)
      : browser(img(full(name), alt), o);
    // 원본이 좁은 긴 캡처(w < 300)는 늘리지 않고 원본 폭으로 보여 줍니다.
    return el('figure', { class: `g-item g-${v.frame}${v.frame === 'long' && v.w && v.w < 300 ? ' is-tiny' : ''}` }, device, cap());
  }

  // 섹션 뼈대: 왼쪽에 영문 제목(h2), 오른쪽에 내용
  const rail = (id, heading, body) =>
    el('div', { class: 'rail' }, el('h2', { class: 'sec-h', id, text: heading }), el('div', null, body));
  const sectionOf = (cls, labelId, ...rails) =>
    el('section', { class: `sec${cls ? ` ${cls}` : ''}`, 'aria-labelledby': labelId }, el('div', { class: 'wrap' }, rails));
  const section = (id, heading, body, cls) => sectionOf(cls, id, rail(id, heading, body));

  // ── 상세 화면 묶음 ── 작업 상세(project.html)와 MIXIT 전용 화면(mixit.html)이 함께 씁니다.
  const linkButton = (l, cls) => el('a', Object.assign({ class: cls, href: l.url }, newTab), l.label, newTabNote(), icon('out'));
  const hostOf = (url) => { try { return new URL(url).host; } catch (err) { return url; } };

  // 역할 블록: 있는 항목만 보여 줍니다.
  // 바깥 링크는 글자 링크로 넣습니다. 하나면 표 아래에, 여럿이면(또는 linkRow 를 켜면) 표 안의 한 줄로 넣습니다.
  // 고객사가 지금 운영하는 사이트(live)로 가는 링크 옆에는 안내 한 줄(js/data.js 의 liveNote)을 붙입니다.
  function roleSection(p, opt = {}) {
    const links = p.links || [];
    const asRow = links.length && (opt.linkRow || links.length > 1);
    const outLink = (l, label) => el('a', Object.assign({ class: 'tlink', href: l.url }, newTab), label, newTabNote(), icon('out'));
    const liveNote = links.some((l) => l.live) && D.liveNote && el('span', { class: 'link-note', text: D.liveNote });
    const textLinks = asRow && el('span', { class: 'role-links' }, links.map((l) => outLink(l, opt.linkRow ? hostOf(l.url) : l.label)), liveNote);
    // 낱개 작업은 자기가 속한 묶음으로 가는 링크를 보여 줍니다.
    const parent = p.parent && byId(p.parent);
    const parentLink = parent && el('a', { class: 'tlink', href: hrefOf(parent) }, parent.title, icon('arrow'));
    // [이름, 내용, 폭('full' 한 줄 전체 · 'half' 절반 · 'short' 짧은 칸), 작은 덧붙임]
    const rows = [
      ['내 역할', p.role, 'full'],
      // 기간은 '2021.09 –' 에서 줄이 나뉘지 않게 한 덩어리(.nb)로 묶습니다. 글자 내용은 그대로입니다.
      ['기여도', p.contribution, 'short', p.contributionNote], ['인원', p.team, 'short', p.teamNote], ['기간', p.period && el('span', { class: 'nb', text: p.period }), 'short'], ['구분', p.status, 'short'],
      ['도구', p.tools && p.tools.join(' · '), 'full'],
      ['협업 방식', p.collab, 'half'], ['팀원이 맡은 일', p.credit, 'half'], ['수상', p.award, 'half', p.awardNote],
      [opt.linkRow ? '서비스' : '링크', textLinks, opt.linkRow ? 'half' : 'full'],
      ['묶음', parentLink, 'full'],
    ].filter((r) => r[1]);
    // 칸 나눔(12칸 격자): 짧은 칸은 이어진 수만큼 한 줄을 고르게 나눠 가집니다(4개면 3칸씩, 3개면 4칸씩, 2개면 절반씩, 1개면 전체).
    // 절반 칸은 둘씩 짝을 짓고, 짝이 없으면 한 줄 전체로 넓힙니다. 그래서 줄 끝에 빈칸이 남지 않습니다.
    // 좁은 화면에서는 짧은 칸만 둘씩 놓이고(짝 없는 마지막은 전체), 나머지는 한 줄 전체를 씁니다(m-full).
    const cells = rows.map(([k, val, kind, note], i) => {
      let at = 0;
      for (let j = i - 1; j >= 0 && rows[j][2] === kind; j--) at++;
      let count = at + 1;
      for (let j = i + 1; j < rows.length && rows[j][2] === kind; j++) count++;
      const lastOdd = count % 2 === 1 && at === count - 1;
      const span = kind === 'short' ? 12 / Math.min(count, 4) : kind === 'half' && !lastOdd ? 6 : 12;
      const narrow = kind !== 'short' || lastOdd;
      return el('div', { class: `span-${span}${narrow ? ' m-full' : ''}` }, el('dt', { text: k }), el('dd', null, val, note && el('small', { text: note })));
    });
    const list = el('dl', { class: 'role' }, cells);
    // 지원 직무와 닿는 점은 이 블록의 결론이라 맨 아래에 크게 둡니다.
    const fit = fitOf(p) && el('div', { class: 'span-12 m-full role-fit' }, el('dt', { text: '지원 직무와 닿는 점' }), el('dd', { text: fitOf(p) }));
    if (fit) list.append(fit);
    const single = !asRow && links.length && el('p', { class: 'links role-after' }, outLink(links[0], links[0].label), liveNote);
    // 내가 한 일: taskLinks 의 같은 순서에 '#섹션'을 적은 줄은 그 섹션으로 가는 링크가 됩니다. 제안한 것은 마지막 한 줄로 붙입니다.
    const to = p.taskLinks || [];
    const did = p.tasks && p.tasks.length && rail('did-h', 'What I Did', [
      el('ul', { class: 'did' },
        p.tasks.map((t, i) => el('li', null, to[i] ? el('a', { href: to[i] }, el('span', { text: t }), icon('arrow')) : t)),
        p.proposed && p.proposed.length && el('li', { class: 'did-idea' }, el('b', { text: '제안한 것' }), el('span', { text: p.proposed.join(' · ') }))),
    ]);
    return sectionOf(null, 'role-h', rail('role-h', 'Role', [list, single]), did);
  }

  // AI 활용 방식: 맡긴 일 · 버린 결과 · 직접 확인한 것을 세 칸으로 나눠 적습니다.
  function aiSection(p, cls) {
    const ai = p.ai && [['give', '맡긴 일', p.ai.delegated], ['drop', '버린 결과', p.ai.discarded], ['check', '직접 확인한 것', p.ai.verified]]
      .filter((r) => r[2] && r[2].length);
    return ai && ai.length && section('ai-h', 'AI Workflow', [
      el('p', { class: 'state', text: 'AI에 맡긴 일과 직접 확인한 일을 나눴습니다' }),
      el('div', { class: 'ai' }, ai.map(([name, label, items]) =>
        el('div', { class: `ai-${name}` }, el('h3', null, icon(name), label), tasks(items)))),
    ], cls);
  }

  // 다음 작업: 썸네일과 제목을 한 링크로 묶습니다.
  function nextSection(p, cls) {
    const next = nextOf(p);
    return el('section', { class: `sec p-next${cls ? ` ${cls}` : ''}`, 'aria-labelledby': 'next-h' },
      el('div', { class: 'wrap' },
        el('h2', { class: 'sr', id: 'next-h', text: '다음 작업' }),
        el('a', { class: 'p-next-link', href: hrefOf(next) },
          el('span', { class: 'p-next-copy' },
            el('span', { class: 'p-next-title', text: next.title }),
            el('span', { class: 'p-next-kind', text: next.kind }),
            el('span', { class: 'p-next-go' }, next.groups && p.parent === next.id ? '템플릿 묶음으로 돌아가기' : '다음 작업 보기', icon('arrow'))),
          el('span', { class: 'work-thumb' }, thumb(next))),
        el('p', { class: 'p-next-list' }, el('a', { class: 'tlink', href: 'works.html' }, '전체 작업물 보기'))));
  }

  function renderProject() {
    const root = $('#project');
    const id = new URLSearchParams(location.search).get('id');
    // 예전 주소(식품·뷰티·기업형 묶음)는 새 묶음 화면으로 넘깁니다.
    const movedTo = D.moved && Object.prototype.hasOwnProperty.call(D.moved, id) && byId(D.moved[id]);
    if (movedTo) { location.replace(hrefOf(movedTo)); return; }
    const index = D.projects.findIndex((p) => p.id === id);
    if (index < 0) {
      root.append(el('section', { class: 'wrap lost' },
        el('h1', { text: '작업물을 찾지 못했습니다' }),
        el('p', { text: '주소가 바뀌었거나 없는 작업입니다.' }),
        el('a', { class: 'btn', href: 'index.html#work' }, '작업 목록으로')));
      return;
    }
    const p = D.projects[index];
    // 전용 화면이 있는 작업은 그 화면으로 넘깁니다 (같은 작업의 상세가 두 개가 되지 않게).
    if (p.page) { location.replace(p.page); return; }
    document.title = `${p.title} · ${D.profile.name}`;
    // 작업에 theme 가 있으면 이 화면의 포인트 색을 그 색으로 바꿉니다 (css/style.css).
    if (p.theme) document.body.dataset.theme = p.theme;

    // 첫 화면: 제목, 한 줄 설명, 대표 화면
    const v = p.view || {};
    const hero = mock(p)
      || (v.frame === 'sheet'
        ? el('div', { class: `sheet${v.h > v.w ? ' is-tall' : ''}` }, img(full(p.cover), `${p.title} 대표 화면`, { w: v.w, h: v.h, eager: true }))
        : el('div', { class: 'mock mock--solo' }, el('div', { class: 'mk' }, el('div', { class: 'float' },
          browser(img(thumbFile(p), `${p.title} 대표 화면`, { w: 800, h: 500, eager: true, fallback: full(p.cover) }))))));
    const opening = el('section', { class: `p-open ${toneOf(p)}${p.groups ? ' p-open--bundle' : ''}` },
      el('div', { class: 'wrap' },
        el('a', { class: 'back', href: backHref(p) }, icon('back'), '작업 목록으로'),
        el('div', { class: 'p-open-in' },
          el('div', null,
            el('h1', { class: p.heading ? 'p-title p-title--long' : 'p-title', text: p.heading || p.title }),
            el('p', { class: 'p-kind', text: p.kind }),
            p.en && el('p', { class: 'p-en', text: p.en }),
            el('p', { class: p.lead ? 'p-sum p-lead' : 'p-sum', text: p.lead || p.summary }),
            p.stats && el('ul', { class: 'hero-stats' }, p.stats.map(([v, l]) => el('li', null, el('b', { text: v }), el('span', { text: l })))),
            // 템플릿 낱개: 화면 속 이름이 실제 회사로 읽히지 않게 한 줄 붙입니다 (묶음은 Templates 제목 아래에 붙습니다).
            p.demo && !p.groups && D.demoNote && el('p', { class: 'demo-note', text: D.demoNote })),
          el('div', { class: 'p-hero' }, hero))));

    const role = roleSection(p);
    if (p.groups) { renderBundle(p, root, opening, role); return; }

    // 문제 · 의도 · 디자인 방법
    const brief = [['문제', p.problem], ['의도', p.intent], ['해결', p.solved], [p.methodLabel || '디자인 방법', p.method && p.method.length && tasks(p.method)]].filter((r) => r[1]);
    const overview = brief.length && section('overview-h', 'Overview',
      el('dl', { class: 'brief' }, brief.map(([k, val]) => el('div', null, el('dt', { text: k }), el('dd', null, val)))));

    const aiBlock = aiSection(p);

    // 핵심 장면: 무엇을 왜 그렇게 만들었는지, 화면 조각과 함께 한 줄씩
    const points = p.points && section('points-h', 'Key Points', [
      el('ol', { class: 'points' }, p.points.map(([title, text, name, alt, w, h, fit]) =>
        el('li', null,
          el('div', { class: 'pt-copy' }, el('h3', { text: title }), el('p', { text })),
          el('figure', { class: fit ? `pt-pic pt-pic--${fit}` : 'pt-pic' }, img(`assets/${p.id}/${name}.jpg`, alt, { w, h }))))),
      p.extras && el('dl', { class: 'pt-extras' }, p.extras.map(([k, val]) => el('div', null, el('dt', { text: k }), el('dd', { text: val })))),
    ]);

    // 리뉴얼 전 · 후: 두 화면 모두 맨 위부터 보여 줍니다.
    const cmp = p.compare && section('compare-h', 'Before & After', [
      p.compare.note && el('p', { class: 'state', text: p.compare.note }),
      el('div', { class: 'compare' }, [['before', '리뉴얼 전'], ['after', '리뉴얼 후']].map(([key, label]) =>
        el('figure', null,
          browser(img(full(p.compare[key]), `${p.title} ${label} 화면`)),
          el('figcaption', { class: 'g-cap' }, el('b', { text: label }), original(p.compare[key]))))),
    ]);

    // 작업 화면: 전·후 비교에 이미 쓴 이미지는 다시 보여 주지 않습니다.
    const used = p.compare ? [p.compare.before, p.compare.after] : [];
    const shots = p.images.filter((name) => !used.includes(name));
    const onlySheets = shots.every((name) => viewOf(p, name).frame === 'sheet');
    // rows 가 있으면 그 줄 구성대로, 없으면 한 장씩 차례로 놓습니다. 한 줄에 둘 이상이면 같은 높이로 나란히 둡니다.
    const rows = (p.rows || shots.map((name) => [name])).map((row) => row.filter((name) => shots.includes(name))).filter((row) => row.length);
    let count = 0;
    const figures = rows.flatMap((row) => {
      const items = row.map((name) => shot(p, name, ++count));
      return row.length > 1 ? [el('div', { class: 'g-row' }, items)] : items;
    });
    const screens = shots.length && section('screens-h', 'Screens',
      el('div', { class: `gallery${onlySheets ? ' gallery--sheets' : ''}${shots.length === 1 ? ' is-single' : ''}` }, figures));

    // 흰 바탕과 연한 바탕을 번갈아 씁니다.
    const body = [role, overview, points, aiBlock, cmp, screens].filter(Boolean);
    body.forEach((sec, i) => sec.classList.toggle('sec--wash', i % 2 === 1));
    root.append(opening, ...body, nextSection(p, body.length % 2 ? 'sec--wash' : null));
  }

  // ── 묶음 작업 상세 ── 유형별로 맡은 범위와 낱개 작업을 모아 보여 줍니다.
  function renderBundle(p, root, opening, role) {
    const group = (g, i) => {
      const items = g.items.map(byId).filter(Boolean);
      const hid = `group-${i + 1}`;
      return el('section', { class: 'bundle-group', 'aria-labelledby': hid },
        el('div', { class: 'bg-info' },
          el('p', { class: 'bg-no', text: String(i + 1).padStart(2, '0') }),
          el('h3', { id: hid }, g.title),
          g.en && el('p', { class: 'bg-en', text: g.en }),
          g.note && el('p', { class: 'bg-note', text: g.note }),
          el('dl', { class: 'bg-meta' },
            el('div', null, el('dt', { text: '담당 범위' }), el('dd', { text: g.role })),
            g.duties && el('div', null, el('dt', { text: '주요 담당 업무' }), el('dd', null, tasks(g.duties))),
            g.skills && el('div', null, el('dt', { text: '도구' }), el('dd', { text: g.skills }))),
          g.links && g.links.length && el('p', { class: 'bg-links' },
            el('span', { class: 'bg-links-h', text: '카페24 데모' }),
            g.links.map((url, n) => el('a', Object.assign({ class: 'tlink', href: url }, newTab),
              el('span', { class: 'sr', text: `${g.title} ` }), `데모 ${n + 1}`, newTabNote(), icon('out'))))),
        el('div', { class: 'bg-body' },
          el('ul', { class: `grid bg-grid${items.length === 1 ? ' is-one' : ''}` }, items.map((item) => workCard(item, 'g-item')))));
    };
    const templates = el('section', { class: 'sec', 'aria-labelledby': 'screens-h' },
      el('div', { class: 'wrap' },
        el('h2', { class: 'sr', id: 'screens-h', text: '유형별 작업' }),
        el('div', { class: 'bundle gallery' }, p.groups.map(group)),
        p.demo && D.demoNote && el('p', { class: 'demo-note', text: D.demoNote })));
    const body = [role, templates].filter(Boolean);
    body.forEach((sec, i) => sec.classList.toggle('sec--wash', i % 2 === 1));
    root.append(opening, ...body, nextSection(p, body.length % 2 ? 'sec--wash' : null));
  }

  // ── MIXIT 전용 화면 ── 본문은 mixit.html 에 있고, 역할·AI 활용 방식·다음 작업은 여기서 채웁니다.
  // mixit.html 의 data-slot 자리를 실제 내용으로 바꿉니다. 내용이 없으면 자리를 지웁니다.
  function renderCase() {
    const index = D.projects.findIndex((p) => p.id === document.body.dataset.project);
    if (index < 0) return;
    const p = D.projects[index];
    const slot = (name, node) => {
      const at = $(`[data-slot="${name}"]`);
      if (!at) return;
      if (node) at.replaceWith(node); else at.remove();
    };
    const meta = [p.period, p.status, isTeam(p) && `팀 ${p.team}`].filter(Boolean);
    slot('meta', meta.length && el('p', { class: 'feat-meta' }, meta.map((t) => el('span', { text: t }))));
    slot('cta', p.links && p.links.length && el('div', { class: 'links' }, p.links.map((l) => linkButton(l, 'btn light'))));
    slot('role', roleSection(p, { linkRow: true }));
    slot('ai', aiSection(p, 'sec--wash'));
    slot('next', nextSection(p));
    const back = $('.p-open .back');
    if (back) back.setAttribute('href', backHref(p));
  }

  // ── 모든 화면 공통 ──
  const footMail = $('#foot-mail');
  if (footMail) { footMail.href = `mailto:${D.profile.email}`; footMail.textContent = D.profile.email; }
  const year = $('#foot-year');
  if (year) year.textContent = String(new Date().getFullYear());
  const top = $('.top');
  if (top) {
    const onScroll = () => top.classList.toggle('is-stuck', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (page === 'home') renderHome();
  if (page === 'works') renderWorks();
  if (page === 'project') renderProject();
  if (page === 'case') renderCase();
})();
