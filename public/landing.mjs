import { TEMPLATES, renderResumeHtml } from './templates.mjs';
import { DEMO_RESUME_DATA, DEMO_RESUME_DATA_EN } from './demoData.mjs';

const TEMPLATE_POINTS = {
  '01_modern_blue': {
    zh: [
      '低饱和海军蓝（#1E3A8A）视觉锚点，兼顾大厂 HR 审阅习惯与高信息密度',
      '经典「综述 → 学历 → 核心履历 → 双栏 8 项目矩阵 → 技术栈」黄金动线',
      '早期次要经历自动收纳为双栏紧凑卡，把黄金版面留给核心战绩'
    ],
    en: [
      'Subtle executive navy (#1E3A8A) accents tailored for Big Tech & general engineering roles',
      'Balanced top-down hierarchy: Summary → Education → Experience → 2×4 Project Matrix → Skills',
      'Auto-compacts early internships into 2-column mini cards to maximize core impact density'
    ]
  },
  '02_swiss_mono': {
    zh: [
      '复刻瑞士国际主义网格：宋体/衬线报头 + 左侧 01–04 编号索引导轨',
      '零彩色块干扰，纯黑白 0.6px–2.5px 极细分割线，黑白激光打印质感极佳',
      '非常适合研究机构、技术媒体、设计工程与极简主义审美团队'
    ],
    en: [
      'Authentic Swiss editorial grid featuring a serif masthead and 01–04 left index rail',
      '100% pure monochrome hairline rules — razor-sharp on laser printouts and e-ink readers',
      'Ideal for research labs, editorial engineering, and design-conscious tech teams'
    ]
  },
  '03_split_sidebar': {
    zh: [
      '左侧 54mm 全出血深石板蓝侧栏（收纳联系方式、本硕学历、专利荣誉与技术栈）',
      '右侧 156mm 宽幅白底主舞台 100% 聚焦核心工作履历与自研 AI 项目矩阵',
      '左右双栏独立自适应满版，面试官 3 秒即可完成背景与实战能力交叉核验'
    ],
    en: [
      'Full-bleed 54mm midnight-slate sidebar housing contact info, degrees, honors, and tech stack',
      'Wide 156mm main stage dedicated exclusively to career impact and shipped AI systems',
      'Clear spatial separation lets hiring managers scan credentials and execution in 3 seconds'
    ]
  },
  '04_silicon_bento': {
    zh: [
      'Linear / Vercel 暖砂色画布（#F8F8F5）配极客祖母绿状态胶囊与 Bento 模块卡片',
      '顶部内置 4 维核心战绩指标条（KPI Strip），并将「自研项目矩阵」直接提至第一视觉重心',
      '专为 AI Startup、独立开发者（Indie Hacker）、Agent 工程师与硅谷远程岗位打造'
    ],
    en: [
      'Linear/Vercel-inspired warm stone canvas (#F8F8F5) with emerald status pills & Bento cards',
      'Features a 4-KPI impact strip and places Shipped AI Projects front-and-center above work history',
      'Purpose-built for AI startups, founding engineers, indie builders, and global remote roles'
    ]
  },
  '05_latex_academic': {
    zh: [
      '纯正复刻 TeX / Computer Modern + 宋体学术论文排印规范（居中 \\maketitle + Small-Caps 章节线）',
      '零圆角装饰、零多余底色，双栏学术表格级项目排布，严谨克制',
      '非常适合算法研发、大模型研究（Research Engineer）、量化金融与海外硕博/教研投递'
    ],
    en: [
      'Authentic TeX / Computer Modern academic serif typesetting (\\maketitle + Small-Caps rules)',
      'Zero decorative clutter — high-density 2-column academic project ledger with italic stack metadata',
      'The gold standard for ML Research Engineers, quantitative developers, and academic CVs'
    ]
  }
};

const PAGE_I18N = {
  zh: {
    navPipeline: '工作原理',
    navTemplates: '5 套旗舰 A4',
    navSecurity: '零密钥安全舱',
    navCli: '免 Key & CLI',
    navLaunch: '进入 A4 工作台',
    heroBadge: 'SANNYII.COM OFFICIAL SUB-SITE · 100% MIT OPEN SOURCE',
    h1Line1A: 'YOUR',
    h1Line1B: 'Projects',
    h1Line2: 'FOLDER IS YOUR',
    h1Line3A: 'Living A4',
    h1Line3B: '活简历。',
    heroDesc:
      '在 <strong>Vibe Coding</strong> 时代，你两个月就能在本地搓出十几个真实产品，但简历还停留在一年前。别再手填 30 个表单框——指向本地 <code>~/Projects</code> 目录 + 丢入旧简历，物理级隔离 <code>.env</code> 与私钥，30 秒生成<strong>严锁单页、满版自适应的矢量 A4 简历</strong>。',
    heroPrimaryCta: '立即启动 A4 工作台',
    heroSecondaryCta: '浏览 5 套满版模板 ↘',
    stat1: '旗舰单页 A4 模板',
    stat2: '.env / 私钥读取率',
    stat3: 'fitA4 双向满版锁死',
    stat4: '硅谷/学术英文秒切',
    deckHint: '悬停抽卡检视 · 点击任意模板直接进入工作台 →',
    pipeSans: 'CODEBASE TO',
    pipeSerif: 'Vector A4.',
    pipeLead:
      '传统简历工具逼着你手填 30 个零散输入框，多写两行掉到第 2 页留大片空白，少写两行底部又空出一截。<strong>VibeResume</strong> 把「本地代码目录 + 旧简历底座」直接编译为严丝合缝的 1 页 A4 印刷级作品。',
    s1Title: '只读扫描本地 ~/Projects',
    s1Body:
      '自动识别一级工程与二级分类目录（Web、Agent、插件、小程序、iOS <code>.xcodeproj</code>），仅提取 <code>README</code> 与包配置架构元数据；通过 <code>git remote</code> 自动识别并剔除第三方克隆仓库与空目录。',
    s2Title: '免 Key 合成 × AI 双语重塑',
    s2Body:
      '丢入旧版 PDF / Word <code>.docx</code> / Markdown 简历保留真实学历与过往履历。既支持<strong>零 API Key 毫秒级合成</strong>，也支持接入 Gemini / DeepSeek / OpenAI / 本地免费 Ollama 深度提炼量化话术并一键转化为地道硅谷英文版。',
    s3Title: '双向满版锁死 1 页矢量 PDF',
    s3Body:
      '每套模板内置 <code>fitA4()</code> 双向几何自校准脚本：内容偏少时自动舒展模块呼吸感，内容增多时平滑微调行距与字号系数，配合无头 Chromium 直出 100% 矢量可复制、ATS 零乱码的单页 A4 PDF。',
    galSans: 'FIVE DISTINCT',
    galSerif: 'Typographic Souls.',
    secTitleA: '物理级零密钥隔离',
    secDesc:
      '放心把整个 <code>~/Projects</code> 交给探针：文件系统边界处硬编码双重黑名单，任何敏感配置与私钥<strong>在目录遍历阶段直接跳过，绝不打开、绝不读入内存</strong>。',
    cliTitle: '免 API 本地底座 + 极客命令行',
    amFreeHead: '⚡ 100% 免 API Key 离线可用',
    amFreeList: '本地/浏览器目录扫描 · PDF/DOCX 解析 · 免 Key 极速合成 · 示例中英秒切 · 可视化精修 · 5 套模板矢量 PDF 导出',
    amAiHead: '✨ 可选自带模型 / 本地免费 Ollama',
    amAiList: '跨项目架构深度提炼重塑 · 自定义中文简历全文转化为地道硅谷/学术英文（支持 Gemini / DeepSeek / OpenAI / Ollama）',
    footLine1: '保持好奇',
    footLine3: '目录即活简历。',
    footCta: '进入 A4 实时工作台 (Page 2)'
  },
  en: {
    navPipeline: 'Workflow',
    navTemplates: '5 A4 Styles',
    navSecurity: 'Zero-Secret',
    navCli: 'Zero-Key & CLI',
    navLaunch: 'Launch Studio',
    heroBadge: 'SANNYII.COM OFFICIAL SUB-SITE · 100% MIT OPEN SOURCE',
    h1Line1A: 'YOUR',
    h1Line1B: 'Projects',
    h1Line2: 'FOLDER IS YOUR',
    h1Line3A: 'Living A4',
    h1Line3B: 'RESUME.',
    heroDesc:
      'In the <strong>Vibe Coding</strong> era, you ship 10+ real apps and agents in local <code>~/Projects</code> within months while your resume stays frozen a year behind. Stop filling out 30 form boxes—point at your codebase, fuse your old CV, and export a <strong>strictly single-page vector A4 PDF</strong> in 30s.',
    heroPrimaryCta: 'Launch Live A4 Studio',
    heroSecondaryCta: 'Explore 5 Flagship Styles ↘',
    stat1: 'Free Single-Page Styles',
    stat2: '.env / Secret Exposure',
    stat3: 'Bidirectional 1-Page Lock',
    stat4: '1-Click Bilingual Engine',
    deckHint: 'Hover any sheet to inspect · Click to open directly in Studio →',
    pipeSans: 'CODEBASE TO',
    pipeSerif: 'Vector A4.',
    pipeLead:
      'Traditional resume builders trap you in 30 form fields and either spill 3 lines onto Page 2 or leave awkward bottom whitespace. <strong>VibeResume</strong> compiles your real local projects + base resume into a full-bleed 1-page A4 print master.',
    s1Title: 'Read-Only ~/Projects Probe',
    s1Body:
      'Traverses 1-level & 2-level workspace folders (Web, Agents, MV3 Extensions, iOS <code>.xcodeproj</code>), reading only safe architectural docs while auto-unchecking third-party cloned GitHub repos.',
    s2Title: 'Zero-Key Merge × AI Reshape',
    s2Body:
      'Drop your existing PDF / Word <code>.docx</code> / Markdown resume to preserve degrees & work history. Merge <strong>100% offline with zero API key</strong>, or connect Gemini / DeepSeek / OpenAI / local Ollama.',
    s3Title: 'Bidirectional fitA4 Vector PDF',
    s3Body:
      'Every template embeds <code>fitA4()</code> proportional scaling—breathing naturally when concise and tightening rhythm when dense—exporting 100% selectable, ATS-clean 1-page vector PDFs.',
    galSans: 'FIVE DISTINCT',
    galSerif: 'Typographic Souls.',
    secTitleA: 'Physical Key Isolation',
    secDesc:
      'Point at your entire <code>~/Projects</code> directory with confidence: sensitive dotfiles and credentials are <strong>blocked at the filesystem boundary and never opened into memory</strong>.',
    cliTitle: 'Zero-API Core + Headless CLI',
    amFreeHead: '⚡ 100% Free Without Any API Key',
    amFreeList: 'Local/Browser folder scan · PDF/DOCX parsing · Instant Zero-Key merge · Demo ZH⇄EN · Live editor · Vector PDF export',
    amAiHead: '✨ Optional BYOK / Free Local Ollama',
    amAiList: 'Cross-project narrative synthesis & full custom Silicon Valley English localization (Gemini / DeepSeek / OpenAI / Ollama)',
    footLine1: 'STAY CURIOUS',
    footLine3: 'SHIP LIVING A4.',
    footCta: 'Launch Fullscreen A4 Studio'
  }
};

const state = {
  pageLang: 'zh',
  resumeLang: 'zh',
  activeTpl: '01_modern_blue'
};

// Balanced 5-card fan order: 02 (far-left), 03 (mid-left), 01 (front-center), 04 (mid-right), 05 (far-right)
const FAN_LAYOUT = [
  { tplIdx: 1, tx: -186, ty: 32, rot: -12, scale: 0.88, z: 2 },
  { tplIdx: 2, tx: -98, ty: 11, rot: -6, scale: 0.94, z: 4 },
  { tplIdx: 0, tx: 0, ty: -4, rot: 0, scale: 1.01, z: 9 },
  { tplIdx: 3, tx: 98, ty: 11, rot: 6, scale: 0.94, z: 5 },
  { tplIdx: 4, tx: 186, ty: 32, rot: 12, scale: 0.88, z: 3 }
];

function getDemoData() {
  return state.resumeLang === 'en' ? DEMO_RESUME_DATA_EN : DEMO_RESUME_DATA;
}

function navigateToStudio(url) {
  const curtain = document.getElementById('sannyii-curtain');
  if (curtain) {
    curtain.classList.remove('is-done');
    curtain.classList.add('is-leaving');
    setTimeout(() => {
      window.location.href = url;
    }, 280);
  } else {
    window.location.href = url;
  }
}

/* ==========================================================================
   Hero 5-Sheet Fanned Live A4 Deck
   ========================================================================== */
function renderFannedDeck() {
  const deck = document.getElementById('fanned-deck');
  if (!deck) return;
  const data = getDemoData();

  deck.innerHTML = FAN_LAYOUT.map((slot) => {
    const tpl = TEMPLATES[slot.tplIdx];
    const label = state.pageLang === 'zh' ? `${tpl.num} · ${tpl.nameZh}` : `${tpl.num} · ${tpl.nameEn}`;
    const targetUrl = `./studio.html?tpl=${tpl.id}&lang=${state.resumeLang}`;
    return `
      <a href="${targetUrl}"
         class="deck-card"
         data-deck-tpl="${tpl.id}"
         data-studio-card="${targetUrl}"
         style="--tx:${slot.tx}px; transform: translate(${slot.tx}px, ${slot.ty}px) rotate(${slot.rot}deg) scale(${slot.scale}); z-index:${slot.z};"
         title="${label}">
        <div class="deck-card-scaler">
          <iframe tabindex="-1" aria-hidden="true"></iframe>
        </div>
        <span class="deck-card-pill">${label} →</span>
      </a>
    `;
  }).join('');

  deck.querySelectorAll('.deck-card').forEach((card) => {
    const tplId = card.dataset.deckTpl;
    const iframe = card.querySelector('iframe');
    if (iframe) {
      iframe.srcdoc = renderResumeHtml(data, tplId);
    }
    card.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      navigateToStudio(card.dataset.studioCard);
    });
  });
}

/* ==========================================================================
   Act 3: Interactive 5-Template Full-Sheet Showcase
   ========================================================================== */
function fitShowcaseA4() {
  const stage = document.getElementById('gal-a4-stage');
  const box = document.getElementById('gal-a4-box');
  const scaler = document.getElementById('gal-a4-scaler');
  if (!stage || !box || !scaler) return;

  const baseW = scaler.offsetWidth || 794;
  const baseH = scaler.offsetHeight || 1122;
  const availW = Math.max(240, stage.clientWidth - 44);
  const availH = Math.max(280, stage.clientHeight - 44);
  const scale = Math.min(availW / baseW, availH / baseH, 1.05);

  box.style.width = `${Math.round(baseW * scale)}px`;
  box.style.height = `${Math.round(baseH * scale)}px`;
  scaler.style.transform = `scale(${scale.toFixed(4)})`;
}

function renderGalleryTabs() {
  const wrap = document.getElementById('gal-tabs');
  if (!wrap) return;

  wrap.innerHTML = TEMPLATES.map((t) => {
    const isAct = t.id === state.activeTpl;
    const title = state.pageLang === 'zh' ? t.nameZh : t.nameEn;
    const badge = state.pageLang === 'zh' ? t.badgeZh : t.badgeEn;
    return `
      <button type="button" class="gal-tab-btn ${isAct ? 'active' : ''}" data-gtpl="${t.id}">
        <div class="gtb-top"><span>STYLE ${t.num}</span><span>${badge}</span></div>
        <div class="gtb-name">${title}</div>
      </button>
    `;
  }).join('');

  wrap.querySelectorAll('.gal-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTpl = btn.dataset.gtpl;
      renderGalleryTabs();
      renderGalleryInspector();
    });
  });
}

function renderGalleryInspector() {
  const tpl = TEMPLATES.find((t) => t.id === state.activeTpl) || TEMPLATES[0];
  const pts = (TEMPLATE_POINTS[tpl.id] || TEMPLATE_POINTS['01_modern_blue'])[state.pageLang];

  document.getElementById('gsc-num').textContent = tpl.num;
  document.getElementById('gsc-badge').textContent = `${tpl.badgeZh} · ${tpl.badgeEn.toUpperCase()}`;
  document.getElementById('gsc-name').textContent = state.pageLang === 'zh' ? tpl.nameZh : tpl.nameEn;
  document.getElementById('gsc-name-en').textContent = state.pageLang === 'zh' ? tpl.nameEn : tpl.nameZh;
  document.getElementById('gsc-desc').textContent = state.pageLang === 'zh' ? tpl.descZh : tpl.descEn;
  document.getElementById('gsc-points').innerHTML = pts.map((p) => `<li>${p}</li>`).join('');

  const targetUrl = `./studio.html?tpl=${tpl.id}&lang=${state.resumeLang}`;
  const useBtn = document.getElementById('gsc-use-btn');
  useBtn.href = targetUrl;
  useBtn.dataset.studioLink = targetUrl;
  document.getElementById('gsc-use-label').textContent =
    state.pageLang === 'zh'
      ? `用「${tpl.num} ${tpl.nameZh}」进入工作台`
      : `Open "${tpl.num} ${tpl.nameEn}" in Studio`;

  const iframe = document.getElementById('gal-a4-iframe');
  iframe.srcdoc = renderResumeHtml(getDemoData(), tpl.id);
  fitShowcaseA4();
}

function syncResumeLangToggles() {
  document.querySelectorAll('[data-r-lang]').forEach((b) => {
    b.classList.toggle('active', b.dataset.rLang === state.resumeLang);
  });
  document.querySelectorAll('[data-g-lang]').forEach((b) => {
    b.classList.toggle('active', b.dataset.gLang === state.resumeLang);
  });

  // Also append current resumeLang to generic studio launch buttons
  document.querySelectorAll('[data-studio-link]').forEach((a) => {
    if (a.id === 'gsc-use-btn') return;
    a.href = `./studio.html?lang=${state.resumeLang}`;
    a.dataset.studioLink = a.href;
  });
}

function setResumePreviewLang(lang) {
  state.resumeLang = lang === 'en' ? 'en' : 'zh';
  syncResumeLangToggles();
  renderFannedDeck();
  renderGalleryInspector();
}

function applyPageLanguage() {
  const dict = PAGE_I18N[state.pageLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.innerHTML = dict[k];
  });
  renderFannedDeck();
  renderGalleryTabs();
  renderGalleryInspector();
}

/* ==========================================================================
   Init
   ========================================================================== */
function init() {
  const curtain = document.getElementById('sannyii-curtain');
  if (curtain) {
    setTimeout(() => curtain.classList.add('is-done'), 260);
  }

  renderFannedDeck();
  renderGalleryTabs();
  renderGalleryInspector();
  syncResumeLangToggles();

  // Bilingual preview toggles (Hero Deck + Showcase Gallery synced)
  document.querySelectorAll('[data-r-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setResumePreviewLang(btn.dataset.rLang));
  });
  document.querySelectorAll('[data-g-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setResumePreviewLang(btn.dataset.gLang));
  });

  // Page copy language toggle
  document.getElementById('btn-page-lang')?.addEventListener('click', () => {
    state.pageLang = state.pageLang === 'zh' ? 'en' : 'zh';
    setResumePreviewLang(state.pageLang);
    applyPageLanguage();
  });

  // Smooth Neon-Lime Curtain transition into Page 2 Studio
  document.querySelectorAll('[data-studio-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      navigateToStudio(link.getAttribute('href') || './studio.html');
    });
  });

  // CLI Copy button
  const copyBtn = document.getElementById('btn-copy-cli');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const txt = document.getElementById('cli-code-block')?.textContent || '';
      navigator.clipboard.writeText(txt);
      const old = copyBtn.textContent;
      copyBtn.textContent = '✓ 已复制';
      setTimeout(() => { copyBtn.textContent = old; }, 1800);
    });
  }

  // Keep Act 3 Full-Sheet A4 fitted cleanly
  const stageEl = document.getElementById('gal-a4-stage');
  if (stageEl && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => fitShowcaseA4());
    ro.observe(stageEl);
  }
  window.addEventListener('resize', fitShowcaseA4);
}

init();
