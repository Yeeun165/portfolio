// 사이트에 보이는 글·이미지 목록. 내용을 고칠 때는 이 파일만 고치면 됩니다.
// 슬로건, 강조 키워드, 대표작 순서, 마무리 문구는 js/company.js 에 있습니다.
// 비어 있는 항목('' 이거나 아예 없는 항목)은 화면에 그리지 않습니다. 없는 내용을 지어내지 않기 위해서입니다.
const range = (prefix, from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${prefix}-${String(from + i).padStart(2, '0')}`);

const cafe24 = (code) => `https://d.cafe24.com/sample?productCode=${code}&frame=P`;

// 혼자 한 작업의 인원·기여도 (MIXIT 만 팀 작업입니다)
const SOLO = { team: '1명 (개인 작업)', contribution: '100%' };

// 굿디몰디자인에서 만든 템플릿. 같은 유형은 역할과 도구가 같아서 한 번만 적고,
// 아래 template() 로 [id, 템플릿 이름] 목록을 낱개 작업으로 풀어 냅니다. id 는 이미지 이름과 같습니다.
// 템플릿이 여러 개인 유형은 낱개 작업에 카페24 주소를 붙이지 않습니다(어느 주소가 어느 템플릿인지 기록이 없습니다).
// 주소는 묶음 화면에 유형별로 모아 두고, 템플릿과 주소가 하나씩인 원페이지형만 낱개 작업에도 붙였습니다.
const GD = { cat: 'web', period: '2017–2021', status: '굿디몰디자인 재직 중 작업', parent: 'gd-templates', demo: true, theme: 'gd' };
const GD_ROLE = {
  full: '로고부터 버튼까지 디자인, 퍼블리싱, 상품 이미지·\u2060배너 작업',   // \u2060 = 줄이 바뀌지 않게 붙이는 표시(폭 0). 점 뒤에서 줄이 갈라지지 않게 합니다
  renewal: '기존 소스 리뉴얼, 레이아웃·퍼블리싱, 이미지 편집, 동적 UI',
  build: '레이아웃·기능 구현 (이미지·배너 디자인은 참여하지\u00a0않음)',   // \u00a0 은 줄이 나뉘지 않는 공백입니다. '않음)' 만 다음 줄로 떨어지지 않게 묶었습니다 (아래 세 곳도 같습니다)
};
const template = (common, list) => list.map(([id, title, more]) => ({ ...GD, ...common, id, title, cover: id, images: [id], ...more }));

// 상세 화면에서 이미지를 담는 틀
//   frame: 'browser' 긴 웹페이지 캡처 → 브라우저 창 / 'phone' 모바일 캡처 → 휴대폰
//          'long' 긴 상세페이지 → 세로 창 / 'sheet' 발표 자료·인쇄물 → 틀 없이 한 장씩
//   w, h : sheet 의 원본 크기(px). 자리를 미리 잡아 화면이 덜컹거리지 않게 합니다.
//   bar  : 캡처 위쪽에 같이 찍힌 카페24 미리보기 막대를 틀 안에서 가립니다.
//   short: 한 화면만 찍은 캡처(세로가 짧음)
// 작업마다 view(기본값)를 정하고, 이미지별로 다르면 views 에 따로 적습니다.
const PAGE = { frame: 'browser' };
const TEMPLATE = { frame: 'browser', bar: true };
const TEMPLATE_SHORT = { frame: 'browser', bar: true, short: true };
const SLIDE = { frame: 'sheet', w: 1200, h: 674 };

// 이미지 폴더
//   assets/img/      작업 원본 (상세 화면에서 씁니다)
//   assets/thumb/    목록용 작은 이미지. 표지(cover)와 같은 이름(폴더 이름은 뺍니다). 없으면 원본을 대신 씁니다.
//   assets/preview/  메인 목업용 가벼운 이미지. mock 에 적은 이름과 같은 이름. 없으면 원본을 대신 씁니다.

window.PORTFOLIO = {
  profile: {
    name: '정예은',
    title: 'UI/UX 디자이너',
    email: 'dpdms5173@naver.com',
    phone: '',   // 채우면 연락처에 표시됩니다
  },

  // 나를 소개하는 문장들. *별표* 사이의 말은 파랗게 강조합니다.
  // about 과 career 는 끊어 읽을 자리에 \n 을 넣습니다. 화면이 좁아도 그 자리에서 먼저 줄이 바뀝니다(없어도 됩니다).
  brand: {
    about: '필요한 것을 발견하면 배우고,\n직접 도전하며 영역을 넓혀왔습니다.',
    story: '화면을 만들다, 그 너머가 궁금해졌습니다.\n4년간 약 260건의 고객을 만난 웹디자이너.\n지금은 컴퓨터공학을 더해, 디자인과 개발을 잇습니다.',
    // 낱말 여덟 개: About 바닥에 쌓이는 낱말 조각. en 영문 · ko 한글이 화면에 나옵니다. 쌓는 자리는 css/style.css 의 .words 가 순서(몇 번째)로 정합니다.
    keywords: [
      { en: 'Curiosity', ko: '호기심' },
      { en: 'Deep Dive', ko: '깊이 파고들기' },
      { en: 'Connection', ko: '연결' },
      { en: 'Execution', ko: '실행력' },
      { en: 'Refinement', ko: '끊임없는 개선' },
      { en: 'Ownership', ko: '주도성과 책임감' },
      { en: 'Versatility', ko: '다재다능함' },
      { en: 'Growth', ko: '성장' },
    ],
    // About 에서 잠시 빼 둔 내용을 켜고 끄는 스위치입니다. true 로 바꾸면 다시 화면에 나옵니다(글은 지우지 않고 그대로 두었습니다).
    //   view      아래의 '좋은 UI/UX는 …' 한 문장
    //   strengths 강점 네 가지 (이 파일 아래쪽의 strengths 목록)
    show: { view: false, strengths: false },
    // 좋은 UI/UX에 대한 생각
    view: '좋은 UI/UX는 *최소한의 조작*으로 목적을 이루고, *한눈에* 이해되며, 다음 행동을 고민하거나 *헤매지 않게* 하는 디자인이라고 생각합니다.',
    career: '운영을 이해하는 디자이너에서, 직접 구현하는 디자이너로.',
    // 첫 화면의 렌즈: secret · line 은 렌즈가 쉬는 자리에 숨겨 둔 문구(영문 큰 글자 · 한글 두 줄), hint 는 첫 화면 아래의 안내 한 줄
    cover: {
      secret: ['NEXT.', 'AND BEYOND.'],
      line: ['익숙함에 안주하지 않고,', '새로운 가능성을 설계합니다.'],
      hint: '렌즈를 옮기면 이 화면의 설계도가 보입니다.',
    },
    contact: {
      lead: '지금까지의 경험을 바탕으로 새로운 도전을 이어갈 준비가 되어 있습니다.',
      note: '추가 자료나 면접 일정은 메일로 연락해 주세요.',
    },
  },

  facts: [
    { value: '5년+', label: '디자인·퍼블리싱 실무' },
    { value: '약 260건', label: '고객 관리' },
    { value: '3개 언어 템플릿', label: '영·중·일 글로벌 템플릿' },
  ],

  // 연혁: year 연도 · org 그때 있던 곳(작은 파란 글자) · title 한 줄 제목 · text 설명
  timeline: [
    { year: '2016', org: 'KHSM', title: '쇼핑몰을 운영하며', text: '상품 촬영과 보정, 상세페이지를 만들다가 디자인을 제대로 배우고 싶어졌습니다.' },
    { year: '2016–2017', org: '그린컴퓨터아카데미', title: '웹디자인을 배우고', text: '직접 홈페이지를 만들 수 있도록 UI/UX 웹디자인 과정을 수료했습니다.' },
    { year: '2017–2021', org: '굿디몰디자인', title: '실무에서 만들며', text: '웹에이전시에서 템플릿과 맞춤형 사이트를 기획·디자인·퍼블리싱했습니다.' },
    { year: '2024–현재', org: '가천대학교 컴퓨터공학과', title: '개발로 넓혔습니다', text: '화면 너머의 동작 원리를 이해하려고 컴퓨터공학과에 입학했습니다.' },
  ],

  strengths: [
    { title: '사용자 흐름 설계', text: '재료 사진을 올린 뒤 인식 결과를 확인하고 레시피를 추천받기까지, 각 단계에서 다음 행동을 알 수 있도록 화면을 설계했습니다.', proof: 'MIXIT · 사진 입력 → 검증 → 추천 → 후기' },
    { title: '디자인 시스템', text: '여러 화면에서 색상과 글자 크기, 간격을 일관되게 사용하고, 반복되는 UI는 공통 컴포넌트로 만들어 재사용했습니다.', proof: 'MIXIT · 스타일 가이드와 공통 컴포넌트 제작' },
    { title: '퍼블리싱과 프론트엔드 개발', text: '굿디몰디자인에서는 쇼핑몰 템플릿을 HTML·CSS·JavaScript로 퍼블리싱했고, MIXIT에서는 직접 설계한 화면을 React로 구현했습니다.', proof: '굿디몰디자인 템플릿 퍼블리싱 · MIXIT 화면 구현' },
    { title: '고객 소통과 일정 관리', text: '고객의 요청을 듣고 템플릿에서 수정할 부분을 정리했습니다. 맞춤 제작이 필요한 경우에는 작업 범위와 일정을 조율했습니다.', proof: '굿디몰디자인 4년 · 쇼핑몰·기업 홈페이지' },
  ],

  // 경력에는 일한 곳만 적습니다(학력·교육은 아래 education). intro 는 그 경력을 한 줄로 소개하는 글입니다(있는 줄에만 나옵니다).
  careers: [
    { period: '2023 – 2026', org: '프리랜서', role: '웹디자인 · 퍼블리싱 · 브랜드', tasks: ['기업·기관 홈페이지 신규 구축과 리뉴얼', '브랜드 아이덴티티 설계', '명함·카탈로그·회사소개서 인쇄물 디자인', '고객 요구사항 정리 및 메뉴·페이지 구성 제안'],
      // 함께한 곳: 프리랜서로 일한 고객사 이름 (작게 한 줄, 화면에서는 끝에 '등'이 붙습니다)
      clients: ['미소맘 산후케어', '세본앵글', '성남기독교총연합회', '프루브', '러브무브', '명문재가복지센터', 'OMG 제조', 'ANM테크'] },
    { period: '2021.09 – 2021.12', org: '아로마티카', role: '프리랜서 계약', tasks: ['PC·모바일 웹페이지 디자인 (Figma·Photoshop·PPT)', '이벤트 페이지 제작과 기능 구현', '브랜드 시안과 샘플 동작을 홈페이지에 반영'] },
    { period: '2017.07 – 2021.08', org: '굿디몰디자인', role: '디자인팀 대리 · 웹디자인', tasks: ['쇼핑몰·기업형 홈페이지 템플릿 개발', '템플릿 이용 고객 관리 (약 260건)', '영어·중국어·일본어 글로벌 템플릿 제작', '템플릿 시안·퍼블리싱·기능 구현 및 고객 맞춤 이미지·\u2060배너 제작'] },
    { period: '2016.02 – 2016.09', org: 'KHSM', role: '사원', tasks: ['상품 촬영·보정, 상세페이지·배너 제작', '쇼핑몰 운영 관리'] },
  ],

  // 스킬은 숫자 없이 단계로만 나눕니다. items 가 비어 있는 단계는 화면에 나오지 않습니다.
  // use(어디에 쓰는지)는 있는 것만 적습니다.
  skills: [
    { tier: '실무 주력', items: [
      { name: 'Photoshop', use: '웹디자인, 배너 제작, 이미지 합성·\u2060보정, 제품 목업' },
      { name: 'Illustrator', use: '명함·카탈로그 같은 인쇄물 작업' },
      { name: 'HTML', use: '웹페이지 구조 설계와 마크업' },
      { name: 'CSS', use: 'PC·모바일 반응형 레이아웃 구현 및 UI 스타일링' },
      { name: 'JavaScript', use: '동적 화면과 사용자 인터랙션 구현' },
      { name: 'jQuery', use: 'DOM 제어와 이벤트 처리' },
      { name: 'Cafe24', use: '쇼핑몰 구축, 디자인 스킨 수정, 상품 관리' },
      { name: '미리캔버스', use: '홍보 포스터, 발표 자료\u00a0디자인' },
    ] },
    { tier: '프로젝트에서 사용', items: [
      { name: 'Figma', use: '아로마티카 PC·모바일 화면, MIXIT 전체 화면 설계' },
      { name: 'React', use: 'MIXIT 화면 구현' },
      { name: 'TypeScript', use: 'MIXIT 코드베이스에서 사용' },
      { name: 'GitHub', use: 'MIXIT 팀 협업' },
      { name: 'Notion', use: '작업 일정 관리, 팀 문서 공유' },
      { name: 'PPT', use: '제안서·발표 자료 디자인' },
    ] },
    { tier: '배우는 중', items: [] },
  ],

  certs: [
    { name: 'ITQ', date: '2015.07' },
    { name: 'GTQ 그래픽기술자격 1급', date: '2016.12' },
    { name: 'GTQ 일러스트 1급', date: '2017.01' },
  ],

  // 학력·교육: 스킬 표 아래에 자격과 나란히 한 줄씩 나옵니다. note 는 그 줄 아래의 작은 덧붙임입니다(있는 줄에만).
  education: [
    { name: '가천대학교 컴퓨터공학과 재학', date: '2024.03 – (2027년 4학년 진급 예정)', note: '팀 프로젝트 MIXIT: UI/UX 설계와 반응형 프론트엔드' },
    { name: '그린컴퓨터아카데미 UI/UX 웹디자인 과정 수료', date: '2016.10 – 2017.03', note: 'NCS 기반 스마트기기 웹디자인' },
  ],

  categories: [
    { id: 'web', title: '웹디자인', desc: '쇼핑몰, 기업·기관 홈페이지' },
    { id: 'uiux', title: 'UI/UX', desc: '앱·서비스 기획과 화면 설계' },
    { id: 'etc', title: '기타 작업물', desc: '상세페이지, 편집물, 제안서' },
  ],

  // 템플릿 화면에 붙이는 안내 한 줄. 작업에 demo: true 를 적으면 그 상세 화면에 나옵니다(템플릿 낱개와 묶음).
  demoNote: '화면 속 브랜드 이름과 상품은 템플릿 데모용 예시입니다.',

  // 고객사가 지금 운영하는 사이트로 가는 링크 옆에 붙이는 안내 한 줄. 링크에 live: true 를 적으면 나옵니다.
  liveNote: '현재 화면은 작업 당시와 다를 수 있습니다.',

  // 예전 주소로 들어오면 새 작업으로 넘깁니다 (예전 id: 새 id)
  moved: { food: 'gd-templates', beauty: 'gd-templates', corp: 'gd-templates' },

  // 작업 한 개에 적는 항목
  //   period 기간 · status 구분 · team 인원 · role 내 역할 · contribution 기여도
  //   credit 역할 분담(함께한 사람의 몫) · award 수상 · collab 협업 방식 · teamNote, contributionNote, awardNote 작은 덧붙임
  //   tasks 내가 한 일(글만 적습니다) · taskLinks 같은 순서로 '#섹션'을 적은 줄은 그 섹션으로 가는 링크가 됩니다 · proposed 제안한 것
  //   links 바깥 링크 { label, url }. live: true 는 고객사가 지금 운영하는 사이트(위 liveNote 안내가 붙습니다)
  //   featTitle : 메인 대표 영역에서만 쓰는 큰 제목. 적으면 큰 제목 자리에 이 글이, 그 아래 줄에 작업 이름(title)이 나옵니다
  //   page : 전용 화면이 따로 있는 작업의 파일 이름
  //   parent : 이 작업이 속한 묶음의 id (상세 화면에 묶음으로 가는 링크가 생깁니다)
  //   groups : 묶음 작업의 유형별 목록. 이 항목이 있는 작업은 작업 목록(작업물)에는 나오지 않고 낱개 작업이 대신 나옵니다.
  //   작업 순서: 여기 적은 순서가 작업 목록의 순서입니다. '다음 작업'도 이 순서를 따르되(대표 작업 먼저), 템플릿 낱개는 건너뜁니다.
  //             템플릿 낱개 화면에서는 같은 묶음의 다음 템플릿으로 가고, 마지막 템플릿은 묶음으로 돌아갑니다.
  //   mock : 메인 대표 영역과 상세 첫 화면의 기기 목업에 넣는 이미지 (실제 파일만)
  //          desktop + phones(2) / desktop + before(리뉴얼 전) / desktop + mobile / fan(여러 화면을 겹쳐서)
  //          still: true 는 캡처가 창 높이와 같아 내려갈 것이 없는 화면입니다(마우스를 올려도 창 안이 움직이지 않습니다).
  //          alt 에는 이미지 설명을 적습니다 (화면을 못 보는 사람에게 읽어 주는 글).
  //   ai   : AI 활용 방식 { delegated 맡긴 일, discarded 버린 결과, verified 직접 확인한 것 }
  //   compare  : 리뉴얼 전·후 { before, after, note 무엇을 바꿨는지 한 줄 }
  //   rows     : 작업 화면을 줄 단위로 묶을 때 [[한 줄], [한 줄]]. 없으면 images 순서대로 놓입니다.
  //   captions : 화면 설명 { 이미지 이름: '설명' }. 적은 것만 화면에 나옵니다.
  projects: [
    {
      // 전용 화면(mixit.html)이 있는 작업입니다. project.html?id=mixit 으로 들어오면 전용 화면으로 넘어갑니다.
      // 문제·화면 설명 같은 본문은 mixit.html 에, 역할·한 일·AI 활용 방식은 여기에 적습니다.
      id: 'mixit', cat: 'uiux', page: 'mixit.html', title: 'MIXIT', kind: '재료 사진 기반 AI 레시피 추천 서비스',
      period: '2026', status: '서비스 공개', team: '5명',
      contribution: '디자인 100%', contributionNote: 'Figma로 전체 틀을 설계한 뒤 제작',
      credit: '프로젝트 관리, 멀티 에이전트 구조, 백엔드·\u2060데이터베이스는 팀원이 맡았고, 프론트엔드는 팀장과 함께 개발했습니다.',
      award: '가천대학교 P-실무프로젝트 우수상 (팀)', awardNote: 'AI 활용 프로젝트',
      collab: 'GitHub로 팀원과 협업',
      cover: 'mixit/desktop',
      summary: '있는 재료로 내 입맛에 맞는 한 끼를 찾도록, 멀티 에이전트가 레시피를 만들고 검증하는 서비스입니다.',
      role: '멀티 에이전트 사용자 경험 설계 · UI/UX 디자인 · 브랜드 · 반응형 프론트엔드',
      // 내가 한 일 · 제안한 것 (시연 영상은 형식만 제안했고, 제작하지는 않았습니다)
      tasks: [
        '사용자 흐름과 멀티 에이전트 단계 화면 설계·\u2060구현',
        '디자인 시스템·공통 컴포넌트 구축, 모바일·PC 반응형과 접근성 개선',
        '관리자 화면 디자인: 회원·게시글·문의·AI 사용량',
        '공공 데이터(식약처·HACCP) 활용 제안, API 조사·\u2060연결, 결과 검증',
        '브랜드, 발표 자료 디자인과 웹 발표 화면 제작, 도메인 연결',
      ],
      // tasks 와 같은 순서. 적은 줄은 mixit.html 의 그 섹션으로 가는 링크가 됩니다.
      taskLinks: ['#agent', '#system', '#admin'],
      proposed: ['프로젝트의 초기 서비스 아이디어', '쇼핑 에이전트 연결 기획', '광고 형식의 시연 영상 구성', 'PPT 발표 웹 형식 제작'],
      tools: ['Figma', 'React', 'TypeScript', 'CSS', 'GitHub'],
      links: [{ label: '서비스 보기', url: 'https://mixit.ai.kr' }],
      // 대표 화면(실제 서비스 화면). 본문은 mixit.html 에 따로 있습니다.
      images: ['mixit/desktop', 'mixit/agent-mid-parallel', 'mixit/ingredients'],
      mock: {
        desktop: 'mixit/desktop', phones: ['mixit/agent-mid-parallel', 'mixit/ingredients'], still: true,
        alt: { 'mixit/desktop': 'MIXIT PC 홈 화면', 'mixit/agent-mid-parallel': 'MIXIT 멀티 에이전트 진행 화면', 'mixit/ingredients': 'MIXIT 재료 확인 화면' },
      },
      ai: {
        delegated: ['아이디어가 실제로 구현 가능한지 검토', '연결할 수 있는 공공 데이터 API 조사', '디자인 수정 코드 작성과 커밋·PR 작성'],
        discarded: ['AI가 제안한 포인트 색상과 기초 기획안. AI가 만든 티가 나서 버리고 직접 다시 정했습니다.'],
        verified: ['AI가 알려 준 데이터 값이 실제 값과 맞는지 팀 회의와 원본 데이터로 대조', '공공 데이터(식약처·HACCP) 연결 결과 검증'],
      },
    },
    {
      // 굿디몰디자인에서 만든 템플릿 묶음입니다. 작업 목록에는 아래 낱개 작업이 나오고,
      // 이 묶음은 메인 대표 영역과 project.html?id=gd-templates 에서 보입니다.
      // 맡은 범위는 유형마다 달라서 한 줄로 적지 않고 groups 에 유형별로 적습니다(기여도는 템플릿 낱개 화면에 있습니다).
      id: 'gd-templates', cat: 'web', title: '업종별·유형별 쇼핑몰 템플릿 개발', kind: '굿디몰디자인 · 2017–2021', featTitle: '굿디몰디자인',
      period: '2017.07 – 2021.08', status: '굿디몰디자인 디자인팀 대리', demo: true, theme: 'gd',
      cover: 'gd-templates',
      summary: '웹에이전시 굿디몰디자인에서 업종과 유형이 다른 쇼핑몰·홈페이지 템플릿을 디자인하고 퍼블리싱했습니다.',
      // 상세 화면: 첫 화면의 제목·한 줄·숫자, 
      heading: '판매용 웹 템플릿 개발 및 브랜드 맞춤형 홈페이지 제작',
      lead: '원하는 디자인을 설명하기 어려운 고객에게, 선택할 수 있는 기준을 만들었습니다.',
      stats: [['12종', '웹 템플릿'], ['3개 언어', '영어·중국어·일본어'], ['약 260건', '템플릿 이용 고객 관리']],
      role: '템플릿 디자인 · 웹퍼블리싱 · 고객 맞춤형 설계와 일정 관리',
      tools: ['Photoshop', 'HTML', 'CSS', 'JavaScript', 'jQuery', 'Cafe24'],
      mock: {
        fan: ['food-1', 'beauty-1', 'corp-3', 'onepage-1'],
        alt: { 'food-1': '식품형 쇼핑몰 템플릿 MARKET.A', 'beauty-1': '뷰티 쇼핑몰 템플릿 LE MONDE', 'corp-3': '기업형 홈페이지 템플릿 NETWORK-PLUS', 'onepage-1': '원페이지형 템플릿 Begin' },
      },
      // 유형별: 영어 이름(en) · 설명(note) · 주요 담당 업무(duties) · 담당 범위(role) · 기술(skills) · 낱개 작업(items) · 카페24 샘플 주소(links)
      groups: [
        {
          title: '기업형 홈페이지 구축',
          note: '기업의 브랜드 아이덴티티와 서비스 특성을 효과적으로 전달하는 홈페이지입니다. 기존 소스를 리뉴얼해 페이지 레이아웃부터 퍼블리싱, 이미지 편집, 동적 UI까지 맡았습니다.',
          role: '제작·코딩, 이미지 작업·등록까지 전체 개발에 참여',
          duties: ['기존 홈페이지 소스 리뉴얼과 레이아웃 구현', 'HTML·CSS 퍼블리싱', 'JavaScript 동적 UI·슬라이드 추가', '홈페이지 이미지 편집과 시각 콘텐츠 제작', '카페24 디자인 스킨 커스터마이징과 콘텐츠 등록'],
          skills: 'HTML · CSS · JavaScript · Photoshop',
          items: ['corp-1', 'corp-2', 'corp-3'],
          links: ['https://ecudemo164187.cafe24.com/', cafe24('PTMD684073'), cafe24('PTMD877109')],
        },
        {
          title: '푸드·식품 전문 쇼핑몰', en: 'Food & Beverage E-Commerce',
          note: '식품의 신선함과 상품의 매력이 잘 보이게 만든 쇼핑몰입니다. 고객이 고르기 쉽도록 카테고리를 다양하게 나눴습니다.',
          role: '로고부터 버튼까지 디자인과 퍼블리싱 전체 · PC·\u2060모바일',   // \u2060 = 줄이 바뀌지 않게 붙이는 표시(폭 0). 'PC·' 뒤에서 줄이 갈라지지 않게 합니다
          duties: ['브랜드 콘셉트에 맞춘 로고·UI 디자인', '메인 페이지와 쇼핑몰 전체 레이아웃 구현', '버튼·아이콘 등 세부 UI 디자인', 'Photoshop 상품 이미지 보정·합성', '프로모션 배너와 메인 비주얼 제작', '상품 진열·슬라이드 UI 구현', '카페24 상품 등록과 화면 구성'],
          skills: 'HTML · CSS · JavaScript · Photoshop',
          items: ['food-1', 'food-2', 'food-3', 'food-4', 'food-5'],
          links: ['PTMD840868', 'PTMD871905', 'PTMD760961', 'PTMD815103', 'PTMD768190'].map(cafe24),
        },
        {
          title: '뷰티·코스메틱 쇼핑몰',
          note: '브랜드의 감성과 제품의 특성을 시각적으로 표현한 쇼핑몰입니다. 목업으로 제품 연출 이미지와 배너를 직접 만들어 브랜드 통일감을 맞췄습니다.',
          role: '로고부터 버튼까지 전체 개발, 상품 이미지 선정·\u2060등록 · PC·\u2060모바일',
          duties: ['브랜드를 반영한 로고·웹디자인', '메인 페이지와 쇼핑몰 전체 UI 구현', '목업으로 브랜드 통일감 연출', 'Photoshop 상품 이미지 합성·보정', '메인 비주얼·프로모션 배너 디자인', '콘셉트에 맞는 상품 이미지 선정·등록', '상품 진열 영역과 동적 UI 구현'],
          skills: 'HTML · CSS · JavaScript · Photoshop',
          items: ['beauty-1', 'beauty-2'],
          links: ['PTMD613016', 'PTMD559504'].map(cafe24),
        },
        {
          title: '원페이지형 웹사이트', en: 'One-Page Website Publishing',
          note: '한 페이지 안에서 콘텐츠가 자연스럽게 이어지도록 섹션별 레이아웃과 화면 기능을 구현했습니다.',
          role: '퍼블리싱·기능 구현 (이미지·배너 디자인은 참여하지\u00a0않음)',
          duties: ['원페이지형 레이아웃 구현', '섹션별 콘텐츠 구조와 스타일링', 'HTML·CSS 퍼블리싱', 'JavaScript 동적 UI 구현', '슬라이드와 화면 전환 기능 구현'],
          skills: 'HTML · CSS · JavaScript · jQuery · Photoshop',
          items: ['onepage'],
          links: [cafe24('PTMD842903')],
        },
        {
          title: '이커머스 퍼블리싱·UI 구현', en: 'E-Commerce Web Publishing',
          note: '카페24 쇼핑몰 솔루션 위에서 상품 탐색과 콘텐츠 노출에 필요한 화면 구조와 UI 기능을 구현했습니다.',
          role: '퍼블리싱·기능 구현 (이미지·배너 디자인은 참여하지\u00a0않음)',
          duties: ['쇼핑몰 메인과 콘텐츠 레이아웃 구현', '카페24 디자인 스킨 커스터마이징', '상품 리스트·진열 영역 스타일링', 'JavaScript 동적 UI 구현', '슬라이드 라이브러리를 활용한 콘텐츠 영역 구현'],
          skills: 'HTML · CSS · JavaScript · Photoshop',
          items: ['publishing'],
          links: ['PTMD791132', 'PTMD781587'].map(cafe24),
        },
      ],
    },
    {
      id: 'sebon', cat: 'web', title: '세본앵글', kind: '물류 랙 기업 홈페이지 리뉴얼', en: 'Website Renewal & UI Design',
      period: '2023–2025', status: '프리랜서', ...SOLO,
      cover: 'sebon-after',
      summary: '오래된 소스로 만든 홈페이지를 처음부터 새로 만들었습니다.',
      lead: '제품 목록뿐이던 오래된 홈페이지를, 믿고 문의할 수 있는 회사 홈페이지로 바꿨습니다.',
      problem: '제품 목록만 빽빽해 어떤 회사인지, 어떻게 문의하는지 알기 어려웠습니다.',
      intent: '회사의 신뢰, 사업, 제품, 문의 순서로 읽히게 다시 짰습니다.',
      method: ['기존 홈페이지 구조·디자인 분석', '브랜드 콘셉트에 맞는 이미지 선정', '웹페이지 레이아웃·UI 재구성', '홈페이지 디자인 리뉴얼과 웹퍼블리싱', '팝업 디자인'],
      // 핵심 장면: [제목, 설명, 이미지(assets/sebon/), 이미지 설명, 가로, 세로, 'narrow'(세로로 긴 이미지는 좁게)].
      points: [
        ['오래된 기업의 전통을 첫 화면에', '오랜 기간 운영해 온 기업이라는 점이 가장 큰 강점이라, 들어오자마자 보이게 했습니다.', 'tradition', '세본앵글 새 홈페이지 첫 화면', 830, 440],
        ['인증서와 등록증을 한 페이지에', '각종 인증서와 등록증, 나라장터(조달청) 등재 사실을 방문한 고객이 바로 확인할 수 있게 따로 페이지를 만들었습니다.', 'certs', '세본앵글 새 홈페이지의 인증서 및 등록증 페이지', 1200, 630],
        ['제품은 특징과 함께', '제품마다 소개, 배치도, 규격표, 조립 설명서 순서로 특징이 잘 보이게 상세페이지를 구성했습니다.', 'products', '세본앵글 새 홈페이지의 제품 상세페이지', 576, 640, 'narrow'],
        ['팝업 제작', '나라장터 등재 소식을 알리는 팝업을 직접 디자인했습니다.', 'popup', '세본앵글 홈페이지의 나라장터 등재 안내 팝업', 800, 804, 'narrow'],
      ],
      extras: [
        ['사진 선정', '제품 사진 말고는 이미지가 없어, 홈페이지에 필요한 사진을 직접 골랐습니다.'],
        ['상담 신청', '홈페이지에서 바로 상담과 견적을 신청할 수 있게 했습니다.'],
        ['전체 제작', '기획부터 모든 페이지의 디자인과 코딩까지 혼자 진행했습니다.'],
      ],
      role: '기획 · 디자인 · 웹퍼블리싱 (모든 페이지)',
      tools: ['Photoshop', 'HTML', 'CSS', 'JavaScript'],
      links: [{ label: '사이트 보기', url: 'https://sebon.co.kr/', live: true }],
      compare: { before: 'sebon-before', after: 'sebon-after', note: '제품 목록 나열에서 신뢰·\u2060사업·\u2060제품·\u2060문의 순서로 바꿨습니다.' },
      images: ['sebon-after'],
      view: PAGE,
      mock: { desktop: 'sebon-after', before: 'sebon-before' },
    },
    {
      id: 'aromatica', cat: 'web', title: '아로마티카', kind: '브랜드 스토리 · 캠페인 페이지',
      theme: 'aroma', tone: 'wash',
      period: '2021.09 – 2021.12', status: '프리랜서', ...SOLO,
      cover: 'aroma-desktop',
      summary: '비건 뷰티 브랜드의 이야기를 담은 웹페이지를 PC와 모바일 화면으로 담았습니다.',
      problem: '해외 기업의 샘플 주소처럼 동작하는 기능들을 구현해 달라는 요청을 받았습니다.',
      solved: '샘플의 동작 기능을 아로마티카 디자인에 맞춰 함께 구현했습니다.',
      method: ['고객사 요청에 맞춘 퍼블리싱', 'HTML·CSS와 인터랙션 구현'], methodLabel: '작업 방법',
      role: '웹디자인 · 퍼블리싱',
      tools: ['Figma', 'Photoshop', 'HTML', 'CSS', 'JavaScript'],
      links: [{ label: '브랜드 사이트 보기', url: 'https://aromatica.co', live: true }],
      images: ['aroma-desktop', 'aroma-mobile', 'aroma-campaign'],
      // PC 화면 한 줄 → 모바일 화면과 긴 캠페인 페이지를 같은 높이의 창으로 나란히
      rows: [['aroma-desktop'], ['aroma-mobile', 'aroma-campaign']],
      view: PAGE,
      views: { 'aroma-mobile': { frame: 'phone' }, 'aroma-campaign': { frame: 'long', w: 162 } },
      mock: { desktop: 'aroma-desktop', mobile: 'aroma-mobile' },
    },

    {
      id: 'fruve', cat: 'web', title: '프루브', kind: '브랜드 설계 · 홈페이지',
      period: '2023–2025', status: '프리랜서', ...SOLO, cover: 'fruve',
      summary: '브랜드 방향과 비주얼을 설계하고 과일 브랜드 홈페이지를 제작했습니다.',
      role: '브랜드 아이덴티티 · 웹디자인', tools: ['Photoshop', 'HTML', 'CSS'],
      links: [{ label: '사이트 보기', url: 'https://fruve.kr/', live: true }],
      images: ['fruve'],
      view: PAGE,
    },
    {
      id: 'fit', cat: 'uiux', title: '활동핏', kind: '대외활동 일정 비교 앱 기획',
      status: '디지털콘텐츠기획 과제', ...SOLO, cover: 'fit-10',
      summary: '대외활동에 지원하기 전에 내 학기 일정과 참여 조건을 비교해 보는 모바일\u00a0앱\u00a0기획안입니다.',   // \u00a0 은 줄이 나뉘지 않는 공백입니다. 끝줄에 두 낱말만 남지 않게 끝 세 낱말을 묶었습니다
      role: '기획 · 화면 설계', tools: ['Figma'],
      images: range('fit', 2, 21),
      view: SLIDE,
    },
    {
      id: 'nexa', cat: 'etc', title: 'NEXA AI', kind: 'AI 금융 플랫폼 IR 피칭',
      period: '2026', status: '인공지능개론', ...SOLO, cover: 'nexa-01',
      summary: '국가별 금융 절차를 AI 에이전트가 돕는 서비스를 기획하고 IR 자료를 디자인했습니다.',
      role: '서비스 기획 · 발표 자료 디자인', tools: ['PPT'],
      images: range('nexa', 1, 12),
      view: SLIDE,
    },
    // ── 굿디몰디자인 템플릿 낱개 (묶음: gd-templates) ──
    ...template({
      kind: '식품형 쇼핑몰 템플릿', ...SOLO, role: GD_ROLE.full, view: TEMPLATE,
      summary: '로고부터 버튼, 상품 이미지까지 만들고 PC와 모바일로 개발한 식품형 쇼핑몰 템플릿입니다.',
      tools: ['Photoshop', 'HTML', 'CSS', 'JavaScript', 'Cafe24'],
    }, [['food-1', 'MARKET.A'], ['food-2', 'O shopping'], ['food-3', 'FRESH'], ['food-4', '한우새움'], ['food-5', 'Pooring']]),
    ...template({
      kind: '뷰티 쇼핑몰 템플릿', ...SOLO, role: GD_ROLE.full, view: TEMPLATE,
      summary: '목업으로 배너 콘셉트 사진을 만들고, 로고부터 버튼까지 전체를 개발한 뷰티\u00a0쇼핑몰\u00a0템플릿입니다.',   // 위 활동핏 요약 글과 같은 이유로 묶었습니다
      tools: ['Photoshop', 'HTML', 'CSS', 'JavaScript'],
    }, [['beauty-1', 'LE MONDE'], ['beauty-2', 'ROSEE']]),
    ...template({
      kind: '기업형 홈페이지 템플릿', team: SOLO.team, contribution: '리뉴얼 작업 100%', role: GD_ROLE.renewal, view: TEMPLATE,
      summary: '기존 소스를 리뉴얼해 레이아웃, 퍼블리싱, 이미지 편집, 동적 UI를 작업한 기업형 홈페이지 템플릿입니다.',
      tools: ['Photoshop', 'HTML', 'CSS', 'JavaScript'],
    }, [['corp-1', 'iNNOCEAN', { view: PAGE }], ['corp-2', 'AROMA'], ['corp-3', 'NETWORK-PLUS']]),
    ...template({
      team: SOLO.team, contribution: '퍼블리싱·기능 구현 100% (디자인은 참여하지\u00a0않음)', role: GD_ROLE.build,
    }, [
      ['onepage', 'Begin', {
        kind: '원페이지형 템플릿 · 기능 구현', cover: 'onepage-1',
        summary: '한 페이지 안에서 섹션이 이어지는 화면 전환과 슬라이드를 구현했습니다.',
        tools: ['HTML', 'CSS', 'JavaScript', 'jQuery'],
        links: [{ label: '템플릿 보기', url: cafe24('PTMD842903') }],
        images: ['onepage-1', 'onepage-2', 'onepage-3', 'onepage-4', 'onepage-5'], view: TEMPLATE_SHORT,
      }],
      ['publishing', 'Serial', {
        kind: '이커머스 템플릿 · 기능 구현', cover: 'publishing-1',
        summary: '제공된 디자인으로 상품 탐색 화면과 동적 UI를 구현했습니다.',
        tools: ['HTML', 'CSS', 'JavaScript', 'Cafe24'],
        images: ['publishing-1'], view: TEMPLATE,
      }],
    ]),

    {
      id: 'detail-nut', cat: 'etc', title: '마카다미아 상세페이지', kind: '식품 상품 상세페이지', ...SOLO, cover: 'detail-nut',
      summary: '브랜드 소개, 원산지와 효능, 제품 사진 순서로 읽히게 구성한 상세페이지입니다.',
      role: '상세페이지 디자인',
      images: ['detail-nut'],
      view: { frame: 'long' },
    },
    {
      id: 'detail-anchovy', cat: 'etc', title: '멸치 상세페이지', kind: '식품 상품 상세페이지', ...SOLO, cover: 'detail-anchovy',
      summary: '산지와 품질, 종류별 용도, 보관과 배송 안내까지 담은 상세페이지입니다.',
      role: '상세페이지 디자인',
      images: ['detail-anchovy'],
      view: { frame: 'long' },
    },
    {
      id: 'omg', cat: 'etc', title: 'OMG 제품 카탈로그', kind: '자동차 부품 인쇄물',
      period: '2023–2025', status: '프리랜서', ...SOLO, cover: 'omg-01',
      summary: '냉간단조 부품 회사의 제품 카탈로그를 디자인·편집했습니다.',
      role: '편집 디자인', tools: ['Illustrator', 'Photoshop'],
      images: range('omg', 1, 16),
      noOriginal: true,   // 크게 보기(원본 크기) 링크를 달지 않습니다
      view: { frame: 'sheet', w: 450, h: 637 },
    },
    {
      id: 'proposal', cat: 'etc', title: '러브무브 제안서', kind: '마케팅 · 홈페이지 제안서',
      period: '2026', ...SOLO, cover: 'proposal-001',
      summary: '서비스 소개와 진행 과정을 정리한 제안서입니다. 일부 페이지만 담았습니다.',
      role: '제안서 디자인', tools: ['PPT'],
      images: ['proposal-001', 'proposal-002', 'proposal-003', 'proposal-004', 'proposal-005', 'proposal-025', 'proposal-045', 'proposal-050'],
      view: SLIDE,
    },
  ],
};
