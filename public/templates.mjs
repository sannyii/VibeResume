/**
 * VibeResume — Isomorphic 5-Template Single-Page Adaptive A4 Rendering Engine
 * Shared by Browser Live Preview, Pure-Web Export, Node.js Headless Chrome PDF Exporter, and CLI.
 * 100% Open-Source (MIT) — All 5 Flagship Styles Free & Unlocked.
 */

export const TEMPLATES = [
  {
    id: '01_modern_blue',
    num: '01',
    nameZh: '现代极简深蓝',
    nameEn: 'Modern Executive Blue',
    badgeZh: '大厂通投',
    badgeEn: 'Standard',
    descZh: '经典海军蓝低饱和点缀 + 均衡单页满版结构（学历→履历→项目→技能），适合互联网大厂与综合技术岗位。',
    descEn: 'Balanced executive hierarchy with subtle navy accents — ideal for big tech & general roles.'
  },
  {
    id: '02_swiss_mono',
    num: '02',
    nameZh: '瑞士黑白排印',
    nameEn: 'Swiss Editorial Mono',
    badgeZh: '杂志/研究',
    badgeEn: 'Editorial',
    descZh: '宋体衬线报头 + 左侧 01–04 编号索引导轨 + 纯黑白细线网格，零色块干扰，黑白激光打印极具质感。',
    descEn: 'Serif masthead, 01–04 left index rail, and pure monochrome hairlines for print & editorial roles.'
  },
  {
    id: '03_split_sidebar',
    num: '03',
    nameZh: '精英深色侧栏',
    nameEn: 'Midnight Split Sidebar',
    badgeZh: '双栏管理',
    badgeEn: 'Executive',
    descZh: '左侧 54mm 全出血深石板蓝侧栏（收纳信息、学历、荣誉与技术栈）+ 右侧宽幅主舞台聚焦核心履历与项目。',
    descEn: 'Full-bleed dark slate sidebar paired with a wide main stage for experience and shipped systems.'
  },
  {
    id: '04_silicon_bento',
    num: '04',
    nameZh: '硅谷创客 Bento',
    nameEn: 'Silicon Valley Bento',
    badgeZh: 'AI Startup',
    badgeEn: 'Builder',
    descZh: 'Linear/Vercel 暖砂极客绿 Bento 卡片风，顶部 4 维战绩指标卡 + 自研 AI 项目矩阵前置至第一视觉重心。',
    descEn: 'Warm stone Bento grid with 4-KPI strip and Shipped Projects front-and-center for AI startups.'
  },
  {
    id: '05_latex_academic',
    num: '05',
    nameZh: '经典硬核 LaTeX',
    nameEn: 'Classic LaTeX Academic',
    badgeZh: '学术/算法',
    badgeEn: 'LaTeX Serif',
    descZh: '复刻 Computer Modern / 宋体经典学术论文排印，居中标题、Small-Caps 章节横线与高密度严谨学术质感。',
    descEn: 'Authentic TeX / Computer Modern academic serif typography for researchers & hardcore engineers.'
  }
];

export function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Safely renders inline **bold** and `code` markdown markers while escaping raw HTML.
 */
export function richText(str = '') {
  const escaped = escapeHtml(str);
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

/**
 * Auto-detects whether a resume payload should use pure English A4 typography & section labels.
 */
export function isEnglishResume(d = {}) {
  if (d?.lang === 'en') return true;
  if (d?.lang === 'zh') return false;
  const sample = [
    d?.basics?.tagline || '',
    d?.basics?.summary || '',
    d?.projects?.[0]?.description || '',
    d?.experience?.[0]?.bullets?.[0] || ''
  ].join(' ');
  const cjkCount = (sample.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinCount = (sample.match(/[A-Za-z]/g) || []).length;
  return cjkCount < 6 && latinCount > 25;
}

function resolveDisplayName(b = {}, isEn = false) {
  if (isEn && /[\u4e00-\u9fff]/.test(b.name || '') && b.nameEn) {
    return b.nameEn;
  }
  return b.name || b.nameEn || 'Resume';
}

const FIT_A4_SCRIPT = `
<script>
  (function fitA4() {
    const root = document.documentElement;
    const page = document.getElementById('a4-page');
    if (!page) return;
    root.style.setProperty('--font-scale', '1');
    root.style.setProperty('--space-scale', '1');
    const targetH = page.clientHeight;
    if (page.scrollHeight <= targetH) return;
    for (let s = 0.95; s >= 0.52; s -= 0.05) {
      root.style.setProperty('--space-scale', s.toFixed(2));
      if (page.scrollHeight <= targetH) return;
    }
    for (let f = 0.98; f >= 0.80; f -= 0.01) {
      root.style.setProperty('--font-scale', f.toFixed(2));
      if (page.scrollHeight <= targetH) return;
    }
  })();
</script>`;

function splitWork(experience = []) {
  const mainWork = [];
  const compactWork = [];
  experience.forEach((item, idx) => {
    if (item.compact || (idx >= 2 && (item.bullets?.length || 0) <= 1)) {
      compactWork.push(item);
    } else {
      mainWork.push(item);
    }
  });
  return { mainWork, compactWork };
}

export function renderResumeHtml(data, templateId = '01_modern_blue') {
  switch (templateId) {
    case '02_swiss_mono':
      return render02SwissMono(data);
    case '03_split_sidebar':
      return render03SplitSidebar(data);
    case '04_silicon_bento':
      return render04SiliconBento(data);
    case '05_latex_academic':
      return render05LatexAcademic(data);
    case '01_modern_blue':
    default:
      return render01ModernBlue(data);
  }
}

/* ==========================================================================
   01 · Modern Executive Blue (现代极简深蓝)
   ========================================================================== */
function render01ModernBlue(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const displayName = resolveDisplayName(b, isEn);
  const { mainWork, compactWork } = splitWork(d.experience || []);
  const eduList = d.education || [];
  const projects = d.projects || [];
  const skills = d.skills || [];
  const colon = isEn ? ': ' : '：';

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(displayName)} - ${isEn ? 'Modern Executive Blue' : '现代极简深蓝'}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  :root {
    --ink: #0f172a; --ink-body: #1e293b; --ink-muted: #475569; --ink-subtle: #64748b;
    --accent: #1e3a8a; --accent-bg: #eff6ff; --accent-border: #bfdbfe;
    --line: #cbd5e1; --card-border: #e2e8f0; --card-bg: #f8fafc;
    --font-scale: 1; --space-scale: 1;
  }
  html, body {
    width: 210mm; background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
    color: var(--ink-body); font-size: calc(8.3pt * var(--font-scale)); line-height: 1.44;
  }
  @media print { html, body { width: 210mm; height: 296.8mm; overflow: hidden; } }
  .page {
    width: 210mm; height: 296.8mm; padding: 9.5mm 10.8mm; background: #ffffff;
    display: flex; flex-direction: column; justify-content: space-between; gap: calc(6px * var(--space-scale));
  }
  .header { display: flex; justify-content: space-between; align-items: center; padding-bottom: calc(5.5px * var(--space-scale)); border-bottom: 1.8px solid var(--ink); gap: 12px; }
  .header-left { display: flex; align-items: baseline; flex-wrap: wrap; gap: 3px 11px; min-width: 0; }
  .name { font-size: calc(${isEn ? '19.5pt' : '21pt'} * var(--font-scale)); font-weight: 700; color: var(--ink); letter-spacing: ${isEn ? '0.02em' : '0.06em'}; line-height: 1.05; white-space: nowrap; }
  .role-tagline { font-size: calc(${isEn ? '8.65pt' : '9.1pt'} * var(--font-scale)); font-weight: 600; color: var(--accent); }
  .header-right { text-align: right; font-size: calc(8pt * var(--font-scale)); color: var(--ink-muted); line-height: 1.42; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .sep { margin: 0 5px; color: #94a3b8; }
  .summary { padding: calc(5.5px * var(--space-scale)) 8px; background: var(--card-bg); border-left: 2.8px solid var(--accent); border-radius: 0 3.5px 3.5px 0; font-size: calc(8.05pt * var(--font-scale)); line-height: 1.45; }
  .summary strong { color: var(--ink); font-weight: 600; }
  .page > * { flex-shrink: 0; }
  .section { display: flex; flex-direction: column; flex-shrink: 0; }
  .section-title { display: flex; align-items: baseline; justify-content: space-between; font-size: calc(9.3pt * var(--font-scale)); font-weight: 700; color: var(--ink); padding-bottom: calc(2.5px * var(--space-scale)); margin-bottom: calc(4.8px * var(--space-scale)); border-bottom: 1px solid var(--line); }
  .sub-note { font-size: calc(7.4pt * var(--font-scale)); font-weight: 500; color: var(--ink-subtle); }
  .edu-list { display: flex; flex-direction: column; gap: calc(3.5px * var(--space-scale)); padding: calc(4.5px * var(--space-scale)) 8px; background: #fcfdff; border: 0.85px solid var(--card-border); border-radius: 3.5px; }
  .edu-row { display: flex; justify-content: space-between; align-items: baseline; font-size: calc(8.15pt * var(--font-scale)); }
  .edu-school { font-weight: 700; color: var(--ink); font-size: calc(8.45pt * var(--font-scale)); }
  .edu-badge { display: inline-block; font-size: calc(7pt * var(--font-scale)); font-weight: 600; color: var(--accent); background: var(--accent-bg); border: 0.5px solid var(--accent-border); padding: 0 4.5px; border-radius: 2px; margin: 0 6px; }
  .edu-date { font-size: calc(7.8pt * var(--font-scale)); color: var(--ink-subtle); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .work-list { display: flex; flex-direction: column; gap: calc(5px * var(--space-scale)); }
  .work-item { display: flex; flex-direction: column; gap: calc(2px * var(--space-scale)); }
  .work-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .work-company { font-size: calc(8.65pt * var(--font-scale)); font-weight: 700; color: var(--ink); }
  .work-role { font-size: calc(8pt * var(--font-scale)); font-weight: 600; color: var(--accent); margin-left: 6px; }
  .work-date { font-size: calc(7.8pt * var(--font-scale)); color: var(--ink-subtle); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .bullets { list-style: none; display: flex; flex-direction: column; gap: calc(2px * var(--space-scale)); }
  .bullets li { position: relative; padding-left: 9px; font-size: calc(8pt * var(--font-scale)); line-height: 1.43; }
  .bullets li::before { content: "•"; position: absolute; left: 0; top: 0; color: var(--accent); font-weight: 700; }
  .bullets strong { color: var(--ink); font-weight: 600; }
  .work-compact-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 7px; }
  .work-compact-card { min-width: 0; padding: calc(4.2px * var(--space-scale)) 7px; border: 0.85px solid var(--card-border); border-radius: 3.5px; background: #fcfdff; }
  .work-compact-card p { margin-top: 1.5px; font-size: calc(7.75pt * var(--font-scale)); line-height: 1.4; }
  .proj-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: calc(5.2px * var(--space-scale)) 7px; }
  .proj-card { min-width: 0; padding: calc(4.8px * var(--space-scale)) 7px; border: 0.85px solid var(--card-border); border-radius: 4px; background: #ffffff; display: flex; flex-direction: column; gap: calc(1.8px * var(--space-scale)); }
  .proj-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; min-width: 0; }
  .proj-title { font-size: calc(8.1pt * var(--font-scale)); font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .proj-tag { font-size: calc(6.85pt * var(--font-scale)); font-weight: 600; color: var(--accent); background: var(--accent-bg); border: 0.5px solid var(--accent-border); padding: 0.5px 4px; border-radius: 2px; white-space: nowrap; flex-shrink: 0; }
  .proj-stack { font-size: calc(7.15pt * var(--font-scale)); color: var(--ink-subtle); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .proj-desc { font-size: calc(7.7pt * var(--font-scale)); line-height: 1.42; color: var(--ink-body); }
  .proj-desc strong { color: var(--ink); font-weight: 600; }
  .skills-box { display: flex; flex-direction: column; gap: calc(2.6px * var(--space-scale)); padding: calc(5px * var(--space-scale)) 8px; background: var(--card-bg); border: 0.85px solid var(--card-border); border-radius: 3.5px; }
  .skill-row { font-size: calc(7.8pt * var(--font-scale)); line-height: 1.42; }
  .skill-row strong { color: var(--ink); font-weight: 700; }
</style>
</head>
<body>
<div class="page" id="a4-page">
  <header class="header">
    <div class="header-left">
      <h1 class="name">${escapeHtml(displayName)}</h1>
      <span class="role-tagline">${escapeHtml(b.tagline)}</span>
    </div>
    <div class="header-right">
      <div>${escapeHtml(b.location)}<span class="sep">|</span>${escapeHtml(b.phone)}</div>
      <div>${escapeHtml(b.email)}${b.github ? `<span class="sep">|</span>${escapeHtml(b.github)}` : ''}</div>
    </div>
  </header>

  ${b.summary ? `<div class="summary">${richText(b.summary)}</div>` : ''}

  ${eduList.length ? `
  <section class="section">
    <div class="section-title"><span>${isEn ? 'EDUCATION' : '教育经历'}</span><span class="sub-note">${isEn ? 'ACADEMIC BACKGROUND' : 'EDUCATION'}</span></div>
    <div class="edu-list">
      ${eduList.map((e) => `
      <div class="edu-row">
        <div><span class="edu-school">${escapeHtml(e.school)}</span>${e.badge ? `<span class="edu-badge">${escapeHtml(e.badge)}</span>` : ''}<span>${escapeHtml(e.department)}${e.department && e.major ? ' · ' : ''}<strong>${escapeHtml(e.major)}</strong></span></div>
        <div class="edu-date">${escapeHtml(e.date)}</div>
      </div>`).join('')}
    </div>
  </section>` : ''}

  ${(mainWork.length || compactWork.length) ? `
  <section class="section">
    <div class="section-title"><span>${isEn ? 'WORK EXPERIENCE' : '工作经验'}</span><span class="sub-note">${isEn ? 'PROFESSIONAL HISTORY' : 'WORK EXPERIENCE'}</span></div>
    <div class="work-list">
      ${mainWork.map((w) => `
      <div class="work-item">
        <div class="work-head">
          <div><span class="work-company">${escapeHtml(w.company)}</span><span class="work-role">${escapeHtml(w.role)}</span></div>
          <div class="work-date">${escapeHtml(w.date)}</div>
        </div>
        <ul class="bullets">${(w.bullets || []).map((li) => `<li>${richText(li)}</li>`).join('')}</ul>
      </div>`).join('')}
      ${compactWork.length ? `
      <div class="work-compact-grid">
        ${compactWork.map((cw) => `
        <div class="work-compact-card">
          <div class="work-head">
            <div><span class="work-company" style="font-size:8.1pt;">${escapeHtml(cw.company)}</span><span class="work-role" style="font-size:7.65pt;">${escapeHtml(cw.role)}</span></div>
            <div class="work-date">${escapeHtml(cw.date)}</div>
          </div>
          <p>${richText((cw.bullets || [])[0] || '')}</p>
        </div>`).join('')}
      </div>` : ''}
    </div>
  </section>` : ''}

  ${projects.length ? `
  <section class="section">
    <div class="section-title"><span>${isEn ? 'SELECTED AI-NATIVE &amp; ENGINEERING PROJECTS' : '近期 AI 原生产品与独立工程实践（Projects 实时矩阵）'}</span><span class="sub-note">${isEn ? 'SHIPPED PORTFOLIO' : 'SELECTED PROJECTS'}</span></div>
    <div class="proj-grid">
      ${projects.map((p) => `
      <div class="proj-card">
        <div class="proj-head"><span class="proj-title">${escapeHtml(p.name)}</span><span class="proj-tag">${escapeHtml(p.badge)}</span></div>
        <div class="proj-stack">${escapeHtml(p.stack)}</div>
        <p class="proj-desc">${richText(p.description)}</p>
      </div>`).join('')}
    </div>
  </section>` : ''}

  ${skills.length ? `
  <section class="section">
    <div class="section-title"><span>${isEn ? 'TECHNICAL SKILLS &amp; HONORS' : '技术栈与综合能力'}</span><span class="sub-note">${isEn ? 'SKILLS &amp; CREDENTIALS' : 'SKILLS &amp; CREDENTIALS'}</span></div>
    <div class="skills-box">
      ${skills.map((s) => `<div class="skill-row"><strong>• ${escapeHtml(s.category)}${colon}</strong>${richText(s.items)}</div>`).join('')}
    </div>
  </section>` : ''}
</div>
${FIT_A4_SCRIPT}
</body>
</html>`;
}

/* ==========================================================================
   02 · Swiss Editorial Mono (瑞士黑白排印)
   ========================================================================== */
function render02SwissMono(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const displayName = resolveDisplayName(b, isEn);
  const showNameEn = !isEn && b.nameEn && b.nameEn.toLowerCase() !== displayName.toLowerCase();
  const { mainWork, compactWork } = splitWork(d.experience || []);
  const eduList = d.education || [];
  const projects = d.projects || [];
  const skills = d.skills || [];
  const colon = isEn ? ': ' : '：';

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(displayName)} - ${isEn ? 'Swiss Editorial Mono' : '瑞士黑白排印'}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  :root {
    --black: #09090b; --ink: #18181b; --muted: #52525b; --subtle: #71717a; --hairline: #d4d4d8;
    --font-scale: 1; --space-scale: 1;
  }
  html, body {
    width: 210mm; background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif;
    color: var(--ink); font-size: calc(8.25pt * var(--font-scale)); line-height: 1.46;
  }
  @media print { html, body { width: 210mm; height: 296.8mm; overflow: hidden; } }
  .page {
    width: 210mm; height: 296.8mm; padding: 9.2mm 10.8mm; background: #ffffff;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .page > * { flex-shrink: 0; }
  .masthead { border-top: 2.5px solid var(--black); padding: calc(5.2px * var(--space-scale)) 0; border-bottom: 1px solid var(--black); display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
  .mast-name-row { display: flex; align-items: baseline; gap: 10px; }
  .name { font-family: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif CJK SC", serif; font-size: calc(${isEn ? '20.5pt' : '22pt'} * var(--font-scale)); font-weight: 700; color: var(--black); letter-spacing: ${isEn ? '0.03em' : '0.1em'}; line-height: 1; white-space: nowrap; }
  .name-en { font-family: "Helvetica Neue", Arial, sans-serif; font-size: calc(8pt * var(--font-scale)); font-weight: 600; letter-spacing: 0.2em; color: var(--subtle); text-transform: uppercase; }
  .role-line { font-size: calc(8.5pt * var(--font-scale)); font-weight: 600; color: var(--ink); margin-top: 2.5px; }
  .mast-right { text-align: right; font-size: calc(7.85pt * var(--font-scale)); color: var(--muted); line-height: 1.46; white-space: nowrap; }
  .lead { padding: calc(4.8px * var(--space-scale)) 0; border-bottom: 0.9px solid var(--hairline); font-size: calc(8pt * var(--font-scale)); line-height: 1.46; }
  .lead strong { color: var(--black); font-weight: 700; }
  .rail-sec { display: grid; grid-template-columns: 19.5mm minmax(0, 1fr); gap: 4.5mm; padding: calc(4.8px * var(--space-scale)) 0; border-bottom: 0.9px solid var(--hairline); }
  .rail-sec:last-child { border-bottom: 2px solid var(--black); }
  .rail-num { font-family: Georgia, serif; font-size: calc(7.8pt * var(--font-scale)); font-weight: 700; color: var(--subtle); }
  .rail-zh { font-family: Georgia, "Songti SC", "STSong", "Noto Serif CJK SC", serif; font-size: calc(${isEn ? '8.6pt' : '9.5pt'} * var(--font-scale)); font-weight: 700; color: var(--black); display: block; }
  .rail-en { font-size: calc(6.1pt * var(--font-scale)); font-weight: 600; letter-spacing: 0.14em; color: var(--subtle); text-transform: uppercase; }
  .edu-rows { display: flex; flex-direction: column; gap: calc(2.8px * var(--space-scale)); }
  .edu-row { display: flex; justify-content: space-between; align-items: baseline; font-size: calc(8.1pt * var(--font-scale)); }
  .mono-pill { display: inline-block; font-size: calc(6.8pt * var(--font-scale)); font-weight: 600; border: 0.8px solid var(--black); padding: 0 4px; margin: 0 5px; line-height: 1.3; }
  .date-mono { font-size: calc(7.65pt * var(--font-scale)); color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .work-stack { display: flex; flex-direction: column; gap: calc(4.8px * var(--space-scale)); }
  .work-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .work-org { font-size: calc(8.5pt * var(--font-scale)); font-weight: 700; color: var(--black); }
  .work-pos { font-size: calc(7.8pt * var(--font-scale)); font-weight: 600; color: var(--muted); margin-left: 6px; }
  .swiss-list { list-style: none; display: flex; flex-direction: column; gap: calc(1.8px * var(--space-scale)); margin-top: 1.5px; }
  .swiss-list li { position: relative; padding-left: 9px; font-size: calc(7.85pt * var(--font-scale)); line-height: 1.45; }
  .swiss-list li::before { content: "—"; position: absolute; left: 0; top: 0; color: var(--subtle); font-size: 7pt; }
  .early-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; padding-top: calc(3.5px * var(--space-scale)); border-top: 0.6px dashed var(--hairline); }
  .early-grid p { margin-top: 1.5px; font-size: calc(7.65pt * var(--font-scale)); line-height: 1.42; }
  .swiss-proj-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: calc(4.2px * var(--space-scale)) 10px; }
  .swiss-proj { min-width: 0; display: flex; flex-direction: column; gap: 1.5px; padding-bottom: calc(3.8px * var(--space-scale)); border-bottom: 0.6px solid #e4e4e7; }
  .swiss-proj:nth-last-child(-n+2) { border-bottom: none; padding-bottom: 0; }
  .sp-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
  .sp-title { font-size: calc(8pt * var(--font-scale)); font-weight: 700; color: var(--black); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sp-cat { font-size: calc(6.6pt * var(--font-scale)); font-weight: 600; background: #f4f4f5; border: 0.6px solid #a1a1aa; padding: 0 3.5px; white-space: nowrap; flex-shrink: 0; }
  .sp-stack { font-size: calc(6.95pt * var(--font-scale)); color: var(--subtle); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sp-desc { font-size: calc(7.65pt * var(--font-scale)); line-height: 1.44; }
  .cap-rows { display: flex; flex-direction: column; gap: calc(2.4px * var(--space-scale)); font-size: calc(7.75pt * var(--font-scale)); line-height: 1.44; }
</style>
</head>
<body>
<div class="page" id="a4-page">
  <header class="masthead">
    <div>
      <div class="mast-name-row"><h1 class="name">${escapeHtml(displayName)}</h1>${showNameEn ? `<span class="name-en">${escapeHtml(b.nameEn)}</span>` : ''}</div>
      <div class="role-line">${escapeHtml(b.tagline)}</div>
    </div>
    <div class="mast-right">
      <div>${escapeHtml(b.location)} · ${escapeHtml(b.phone)}</div>
      <div>${escapeHtml(b.email)}${b.github ? ` · ${escapeHtml(b.github)}` : ''}</div>
    </div>
  </header>

  ${b.summary ? `<div class="lead">${richText(b.summary)}</div>` : ''}

  <section class="rail-sec">
    <div><span class="rail-num">01</span><span class="rail-zh">${isEn ? 'Education' : '教育经历'}</span><span class="rail-en">${isEn ? 'Academic' : 'Education'}</span></div>
    <div class="edu-rows">
      ${eduList.map((e) => `<div class="edu-row"><div><strong>${escapeHtml(e.school)}</strong>${e.badge ? `<span class="mono-pill">${escapeHtml(e.badge)}</span>` : ''}${escapeHtml(e.department)}${e.department && e.major ? ' · ' : ''}<strong>${escapeHtml(e.major)}</strong></div><span class="date-mono">${escapeHtml(e.date)}</span></div>`).join('')}
    </div>
  </section>

  <section class="rail-sec">
    <div><span class="rail-num">02</span><span class="rail-zh">${isEn ? 'Experience' : '工作经验'}</span><span class="rail-en">${isEn ? 'Career' : 'Experience'}</span></div>
    <div class="work-stack">
      ${mainWork.map((w) => `
      <div>
        <div class="work-top"><div><span class="work-org">${escapeHtml(w.company)}</span><span class="work-pos">${escapeHtml(w.role)}</span></div><span class="date-mono">${escapeHtml(w.date)}</span></div>
        <ul class="swiss-list">${(w.bullets || []).map((li) => `<li>${richText(li)}</li>`).join('')}</ul>
      </div>`).join('')}
      ${compactWork.length ? `
      <div class="early-grid">
        ${compactWork.map((cw) => `<div><div class="work-top"><div><span class="work-org" style="font-size:8pt;">${escapeHtml(cw.company)}</span><span class="work-pos" style="font-size:7.4pt;">${escapeHtml(cw.role)}</span></div><span class="date-mono">${escapeHtml(cw.date)}</span></div><p>${richText((cw.bullets || [])[0] || '')}</p></div>`).join('')}
      </div>` : ''}
    </div>
  </section>

  <section class="rail-sec">
    <div><span class="rail-num">03</span><span class="rail-zh">${isEn ? 'Projects' : '独立项目'}</span><span class="rail-en">${isEn ? 'Selected' : 'Projects'}</span></div>
    <div class="swiss-proj-grid">
      ${projects.map((p) => `
      <div class="swiss-proj">
        <div class="sp-head"><span class="sp-title">${escapeHtml(p.name)}</span><span class="sp-cat">${escapeHtml(p.badge)}</span></div>
        <div class="sp-stack">${escapeHtml(p.stack)}</div>
        <p class="sp-desc">${richText(p.description)}</p>
      </div>`).join('')}
    </div>
  </section>

  <section class="rail-sec">
    <div><span class="rail-num">04</span><span class="rail-zh">${isEn ? 'Skills' : '技术能力'}</span><span class="rail-en">${isEn ? 'Capabilities' : 'Capabilities'}</span></div>
    <div class="cap-rows">
      ${skills.map((s) => `<div><strong>${escapeHtml(s.category)}${colon}</strong>${richText(s.items)}</div>`).join('')}
    </div>
  </section>
</div>
${FIT_A4_SCRIPT}
</body>
</html>`;
}

/* ==========================================================================
   03 · Midnight Split Sidebar (精英深色侧栏)
   ========================================================================== */
function render03SplitSidebar(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const displayName = resolveDisplayName(b, isEn);
  const { mainWork, compactWork } = splitWork(d.experience || []);
  const eduList = d.education || [];
  const projects = d.projects || [];
  const skills = d.skills || [];
  const honors = d.honors || [];
  const roleChips = (b.tagline || '').split(/[·/|]/).map((s) => s.trim()).filter(Boolean);

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(displayName)} - ${isEn ? 'Midnight Split Sidebar' : '精英深色侧栏'}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  :root {
    --side-bg: #0f172a; --side-card: #1e293b; --side-border: #334155; --side-muted: #cbd5e1; --side-subtle: #94a3b8;
    --cyan: #38bdf8; --cyan-soft: rgba(56, 189, 248, 0.14);
    --ink: #0f172a; --body: #1e293b; --subtle: #64748b; --accent: #0369a1; --accent-bg: #f0f9ff; --accent-border: #bae6fd;
    --font-scale: 1; --space-scale: 1;
  }
  html, body {
    width: 210mm; background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif;
    color: var(--body); font-size: calc(8.2pt * var(--font-scale)); line-height: 1.46;
  }
  @media print { html, body { width: 210mm; height: 296.8mm; overflow: hidden; } }
  .page { width: 210mm; height: 296.8mm; background: #ffffff; display: grid; grid-template-columns: 54mm minmax(0, 1fr); }
  .sidebar { background: var(--side-bg); color: #f8fafc; padding: 9.2mm 5.8mm; display: flex; flex-direction: column; justify-content: space-between; gap: calc(7px * var(--space-scale)); min-width: 0; }
  .sidebar > *, .main > * { flex-shrink: 0; }
  .brand-box { border-bottom: 1px solid var(--side-border); padding-bottom: calc(7px * var(--space-scale)); }
  .name { font-size: calc(${isEn ? '17.5pt' : '22pt'} * var(--font-scale)); font-weight: 700; letter-spacing: ${isEn ? '0.02em' : '0.08em'}; color: #fff; line-height: 1.12; word-break: break-word; }
  .role-stack { margin-top: 6px; display: flex; flex-direction: column; gap: 3.5px; }
  .role-chip { font-size: calc(7.45pt * var(--font-scale)); font-weight: 600; color: var(--cyan); background: var(--cyan-soft); border-left: 2.2px solid var(--cyan); padding: 2px 6px; border-radius: 0 3px 3px 0; }
  .side-sec { display: flex; flex-direction: column; gap: calc(4.5px * var(--space-scale)); }
  .side-title { font-size: calc(8.2pt * var(--font-scale)); font-weight: 700; color: #fff; padding-bottom: 2.5px; border-bottom: 1px solid var(--side-border); display: flex; justify-content: space-between; align-items: baseline; }
  .side-title span.en { font-size: calc(6pt * var(--font-scale)); color: var(--cyan); letter-spacing: 0.1em; }
  .contact-list { list-style: none; display: flex; flex-direction: column; gap: 3px; font-size: calc(7.45pt * var(--font-scale)); color: var(--side-muted); word-break: break-all; }
  .side-edu-card { background: var(--side-card); border: 0.8px solid var(--side-border); border-radius: 4px; padding: calc(5px * var(--space-scale)) 6.5px; display: flex; flex-direction: column; gap: 1.5px; }
  .se-top { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
  .se-school { font-size: calc(7.85pt * var(--font-scale)); font-weight: 700; color: #fff; }
  .se-badge { font-size: calc(6.1pt * var(--font-scale)); font-weight: 700; color: var(--side-bg); background: var(--cyan); padding: 0.5px 3.5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0; }
  .se-major { font-size: calc(7.55pt * var(--font-scale)); font-weight: 600; color: #e2e8f0; }
  .se-dept { font-size: calc(7pt * var(--font-scale)); color: var(--side-subtle); }
  .se-date { font-size: calc(7pt * var(--font-scale)); color: var(--cyan); }
  .award-list { list-style: none; display: flex; flex-direction: column; gap: 3px; font-size: calc(7.4pt * var(--font-scale)); color: var(--side-muted); }
  .award-list li { padding-left: 10px; position: relative; line-height: 1.42; }
  .award-list li::before { content: "◆"; position: absolute; left: 0; top: 0; font-size: 6.5pt; color: var(--cyan); }
  .award-list strong { color: #fff; }
  .sg-name { font-size: calc(7.35pt * var(--font-scale)); font-weight: 700; color: var(--cyan); }
  .sg-items { font-size: calc(7.2pt * var(--font-scale)); line-height: 1.45; color: var(--side-muted); }
  .main { padding: 9mm 9.2mm 9mm 8.2mm; display: flex; flex-direction: column; justify-content: space-between; gap: calc(6.5px * var(--space-scale)); min-width: 0; }
  .hero-summary { padding: calc(5.5px * var(--space-scale)) 8.5px; background: var(--accent-bg); border-left: 3px solid var(--accent); border-radius: 0 4px 4px 0; font-size: calc(7.9pt * var(--font-scale)); line-height: 1.46; }
  .main-title { display: flex; justify-content: space-between; align-items: baseline; font-size: calc(9.2pt * var(--font-scale)); font-weight: 700; color: var(--ink); padding-bottom: 2.5px; margin-bottom: calc(4.8px * var(--space-scale)); border-bottom: 1.4px solid var(--ink); }
  .main-title span.sub { font-size: calc(7.1pt * var(--font-scale)); font-weight: 500; color: var(--subtle); }
  .exp-list { display: flex; flex-direction: column; gap: calc(5.5px * var(--space-scale)); }
  .exp-head { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
  .exp-org { font-size: calc(8.4pt * var(--font-scale)); font-weight: 700; color: var(--ink); }
  .exp-role { font-size: calc(7.2pt * var(--font-scale)); font-weight: 600; color: var(--accent); margin-left: 5px; }
  .exp-date { font-size: calc(7.35pt * var(--font-scale)); color: var(--subtle); white-space: nowrap; }
  .exp-bullets { list-style: none; display: flex; flex-direction: column; gap: 2.2px; margin-top: 2px; }
  .exp-bullets li { position: relative; padding-left: 8.5px; font-size: calc(7.8pt * var(--font-scale)); line-height: 1.48; }
  .exp-bullets li::before { content: "•"; position: absolute; left: 0; top: 0; color: var(--accent); font-weight: 700; }
  .exp-early-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px; }
  .exp-early-box { min-width: 0; padding: 4px 6px; background: #f8fafc; border: 0.8px solid #e2e8f0; border-radius: 3.5px; }
  .exp-early-box p { margin-top: 1.5px; font-size: calc(7.45pt * var(--font-scale)); line-height: 1.42; }
  .p-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: calc(5.5px * var(--space-scale)) 6.5px; }
  .p-card { min-width: 0; padding: calc(5px * var(--space-scale)) 6.5px; border: 0.85px solid #e2e8f0; border-top: 2px solid var(--ink); border-radius: 3.5px; display: flex; flex-direction: column; gap: 2px; }
  .p-top { display: flex; justify-content: space-between; align-items: center; gap: 3px; }
  .p-name { font-size: calc(${isEn ? '7.45pt' : '7.8pt'} * var(--font-scale)); font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .p-badge { font-size: calc(6.35pt * var(--font-scale)); font-weight: 600; color: var(--accent); background: var(--accent-bg); border: 0.5px solid var(--accent-border); padding: 0 3.5px; border-radius: 2px; white-space: nowrap; flex-shrink: 0; }
  .p-tech { font-size: calc(6.75pt * var(--font-scale)); color: var(--subtle); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .p-body { font-size: calc(7.52pt * var(--font-scale)); line-height: 1.46; }
</style>
</head>
<body>
<div class="page" id="a4-page">
  <aside class="sidebar">
    <div class="brand-box">
      <h1 class="name">${escapeHtml(displayName)}</h1>
      <div class="role-stack">${roleChips.map((c) => `<span class="role-chip">${escapeHtml(c)}</span>`).join('')}</div>
    </div>
    <div class="side-sec">
      <div class="side-title"><span>${isEn ? 'CONTACT' : '联系方式'}</span><span class="en">${isEn ? 'INFO' : 'CONTACT'}</span></div>
      <ul class="contact-list">
        <li>${isEn ? 'Loc: ' : '城市：'}${escapeHtml(b.location)}</li>
        <li>${isEn ? 'Tel: ' : '电话：'}${escapeHtml(b.phone)}</li>
        <li>${isEn ? 'Mail: ' : '邮箱：'}${escapeHtml(b.email)}</li>
        ${b.github ? `<li>${isEn ? 'Git: ' : '代码：'}${escapeHtml(b.github)}</li>` : ''}
      </ul>
    </div>
    ${eduList.length ? `
    <div class="side-sec">
      <div class="side-title"><span>${isEn ? 'EDUCATION' : '教育经历'}</span><span class="en">${isEn ? 'DEGREE' : 'EDUCATION'}</span></div>
      ${eduList.map((e) => `
      <div class="side-edu-card">
        <div class="se-top"><span class="se-school">${escapeHtml(e.school)}</span>${e.badge ? `<span class="se-badge">${escapeHtml(e.badge.slice(0, isEn ? 14 : 10))}</span>` : ''}</div>
        <div class="se-major">${escapeHtml(e.major)}</div>
        <div class="se-dept">${escapeHtml(e.department)}</div>
        <div class="se-date">${escapeHtml(e.date)}</div>
      </div>`).join('')}
    </div>` : ''}
    ${honors.length ? `
    <div class="side-sec">
      <div class="side-title"><span>${isEn ? 'HONORS' : '荣誉与认证'}</span><span class="en">${isEn ? 'AWARDS' : 'HONORS'}</span></div>
      <ul class="award-list">${honors.map((h) => `<li>${richText(h)}</li>`).join('')}</ul>
    </div>` : ''}
    <div class="side-sec">
      <div class="side-title"><span>${isEn ? 'TECH STACK' : '技术与工程栈'}</span><span class="en">${isEn ? 'SKILLS' : 'TECH STACK'}</span></div>
      ${skills.map((s) => `<div><div class="sg-name">${escapeHtml(s.category)}</div><div class="sg-items">${richText(s.items)}</div></div>`).join('')}
    </div>
  </aside>

  <main class="main">
    ${b.summary ? `<div class="hero-summary">${richText(b.summary)}</div>` : ''}
    <section>
      <div class="main-title"><span>${isEn ? 'WORK EXPERIENCE' : '工作经验'}</span><span class="sub">${isEn ? 'CAREER &amp; IMPACT' : 'WORK EXPERIENCE'}</span></div>
      <div class="exp-list">
        ${mainWork.map((w) => `
        <div>
          <div class="exp-head"><div><span class="exp-org">${escapeHtml(w.company)}</span><span class="exp-role">${escapeHtml(w.role)}</span></div><span class="exp-date">${escapeHtml(w.date)}</span></div>
          <ul class="exp-bullets">${(w.bullets || []).map((li) => `<li>${richText(li)}</li>`).join('')}</ul>
        </div>`).join('')}
        ${compactWork.length ? `
        <div class="exp-early-row">
          ${compactWork.map((cw) => `
          <div class="exp-early-box">
            <div class="exp-head" style="${isEn ? 'flex-wrap:wrap;row-gap:1px;' : 'white-space:nowrap;'}"><div><span class="exp-org" style="font-size:7.15pt;">${escapeHtml(cw.company)}</span><span class="exp-role" style="font-size:6.75pt;">${escapeHtml(cw.role)}</span></div><span class="exp-date" style="font-size:6.7pt;">${escapeHtml(isEn ? cw.date : cw.date.replace(/\s+/g, ''))}</span></div>
            <p>${richText((cw.bullets || [])[0] || '')}</p>
          </div>`).join('')}
        </div>` : ''}
      </div>
    </section>

    <section>
      <div class="main-title"><span>${isEn ? 'SELECTED AI &amp; ENGINEERING PROJECTS' : '近期 AI 原生产品与独立工程矩阵（Projects）'}</span><span class="sub">${isEn ? 'SHIPPED SYSTEMS' : 'SELECTED PROJECTS'}</span></div>
      <div class="p-grid">
        ${projects.map((p) => `
        <div class="p-card">
          <div class="p-top"><span class="p-name">${escapeHtml(p.name)}</span><span class="p-badge">${escapeHtml(p.badge)}</span></div>
          <div class="p-tech">${escapeHtml(p.stack)}</div>
          <p class="p-body">${richText(p.description)}</p>
        </div>`).join('')}
      </div>
    </section>
  </main>
</div>
${FIT_A4_SCRIPT}
</body>
</html>`;
}

/* ==========================================================================
   04 · Silicon Valley Bento (硅谷创客 Bento)
   ========================================================================== */
function render04SiliconBento(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const displayName = resolveDisplayName(b, isEn);
  const { mainWork, compactWork } = splitWork(d.experience || []);
  const eduList = d.education || [];
  const projects = d.projects || [];
  const skills = d.skills || [];
  const colon = isEn ? ': ' : '：';
  const kpis = (d.kpis && d.kpis.length >= 2) ? d.kpis.slice(0, 4) : (isEn ? [
    { num: `${projects.length}+ Shipped AI Systems`, label: 'End-to-end architecture & deployment' },
    { num: 'Full-Stack Delivery', label: 'Agents · Web · Extensions · Mobile' },
    { num: 'AI-Native Workflow', label: 'Multi-model routing & automation' },
    { num: 'Product Engineering', label: 'Systems rigor + commercial loop' }
  ] : [
    { num: `${projects.length}+ 自研 AI 系统`, label: '独立完成架构、研发与闭环部署' },
    { num: '全栈产品交付', label: '覆盖 Agent / Web / 插件 / 小程序' },
    { num: '高密度 Vibe Coding', label: '多模型编排与自动化工程流' },
    { num: '复合业务视野', label: '兼具技术落地与前沿产品洞察' }
  ]);

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(displayName)} - ${isEn ? 'Silicon Valley Bento' : '硅谷创客 Bento'}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  :root {
    --canvas: #f8f8f5; --card: #ffffff; --stone: #f1f1eb; --ink: #111827; --body: #27272a; --muted: #52525b; --subtle: #71717a;
    --emerald: #047857; --emerald-dot: #10b981; --emerald-bg: #ecfdf5; --emerald-border: #a7f3d0; --border: #dfdfd9;
    --font-scale: 1; --space-scale: 1;
  }
  html, body {
    width: 210mm; background: var(--canvas);
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif;
    color: var(--body); font-size: calc(8.15pt * var(--font-scale)); line-height: 1.45;
  }
  @media print { html, body { width: 210mm; height: 296.8mm; overflow: hidden; } }
  .page { width: 210mm; height: 296.8mm; padding: 8.8mm 10.5mm; background: var(--canvas); display: flex; flex-direction: column; justify-content: space-between; gap: calc(5px * var(--space-scale)); }
  .page > * { flex-shrink: 0; }
  .hero-bento { display: grid; grid-template-columns: minmax(0, ${isEn ? '1.44fr' : '1.55fr'}) minmax(0, ${isEn ? '0.96fr' : '0.85fr'}); gap: 5.5px; }
  .hero-main { min-width: 0; background: var(--card); border: 0.9px solid var(--border); border-radius: 5.5px; padding: calc(6.5px * var(--space-scale)) 9.5px; display: flex; flex-direction: column; gap: 3.5px; }
  .hm-top { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; min-width: 0; }
  .name { font-size: calc(${isEn ? '18.5pt' : '20.5pt'} * var(--font-scale)); font-weight: 800; color: var(--ink); letter-spacing: ${isEn ? '0.02em' : '0.06em'}; line-height: 1; white-space: nowrap; }
  .builder-pill { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; font-size: calc(7.25pt * var(--font-scale)); font-weight: 700; color: var(--emerald); background: var(--emerald-bg); border: 0.7px solid var(--emerald-border); padding: 1.5px 7px; border-radius: 999px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dot { width: 5.5px; height: 5.5px; background: var(--emerald-dot); border-radius: 50%; display: inline-block; flex-shrink: 0; }
  .hm-bio { font-size: calc(7.85pt * var(--font-scale)); line-height: 1.45; }
  .hero-meta { min-width: 0; background: var(--stone); border: 0.9px solid var(--border); border-radius: 5.5px; padding: calc(6px * var(--space-scale)) 9px; display: flex; flex-direction: column; justify-content: space-between; font-size: calc(7.4pt * var(--font-scale)); }
  .meta-row { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; white-space: nowrap; overflow: hidden; }
  .meta-row span:last-child { overflow: hidden; text-overflow: ellipsis; }
  .meta-key { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: calc(6.7pt * var(--font-scale)); font-weight: 600; color: var(--subtle); }
  .kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5.5px; }
  .kpi-card { background: var(--card); border: 0.85px solid var(--border); border-radius: 5px; padding: calc(4.5px * var(--space-scale)) 7.5px; }
  .kpi-num { font-size: calc(8.45pt * var(--font-scale)); font-weight: 800; color: var(--emerald); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .kpi-label { font-size: calc(${isEn ? '6.65pt' : '6.9pt'} * var(--font-scale)); color: var(--muted); margin-top: 1.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sec-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: calc(3.5px * var(--space-scale)); }
  .sec-tag { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: calc(6.85pt * var(--font-scale)); font-weight: 700; color: var(--emerald); margin-right: 6px; }
  .sec-heading { font-size: calc(9pt * var(--font-scale)); font-weight: 800; color: var(--ink); }
  .sec-hint { font-size: calc(7.1pt * var(--font-scale)); color: var(--subtle); }
  .bento-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: calc(4.8px * var(--space-scale)) 5.8px; }
  .b-card { min-width: 0; background: var(--card); border: 0.85px solid var(--border); border-radius: 5px; padding: calc(4.8px * var(--space-scale)) 7.2px; display: flex; flex-direction: column; gap: 1.8px; }
  .bc-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
  .bc-title { font-size: calc(8pt * var(--font-scale)); font-weight: 700; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bc-pill { font-size: calc(6.55pt * var(--font-scale)); font-weight: 700; color: var(--emerald); background: var(--emerald-bg); border: 0.5px solid var(--emerald-border); padding: 0.5px 4.5px; border-radius: 99px; white-space: nowrap; flex-shrink: 0; }
  .bc-stack { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: calc(6.7pt * var(--font-scale)); color: var(--subtle); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bc-desc { font-size: calc(7.6pt * var(--font-scale)); line-height: 1.43; }
  .career-box { background: var(--card); border: 0.85px solid var(--border); border-radius: 5.5px; padding: calc(5.2px * var(--space-scale)) 8.5px; display: flex; flex-direction: column; gap: calc(4.5px * var(--space-scale)); }
  .c-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .c-org { font-size: calc(8.4pt * var(--font-scale)); font-weight: 700; color: var(--ink); }
  .c-role { font-size: calc(7.75pt * var(--font-scale)); font-weight: 600; color: var(--emerald); margin-left: 6px; }
  .c-date { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: calc(7.2pt * var(--font-scale)); color: var(--subtle); white-space: nowrap; }
  .c-list { list-style: none; display: flex; flex-direction: column; gap: 1.8px; margin-top: 1.5px; }
  .c-list li { position: relative; padding-left: 9px; font-size: calc(7.78pt * var(--font-scale)); line-height: 1.44; }
  .c-list li::before { content: "▸"; position: absolute; left: 0; top: 0; color: var(--emerald); font-size: 7pt; }
  .c-early { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; padding-top: 3.5px; border-top: 0.8px dashed var(--border); font-size: calc(7.55pt * var(--font-scale)); line-height: 1.4; }
  .bottom-bento { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: 5.8px; }
  .bot-card { min-width: 0; background: var(--card); border: 0.85px solid var(--border); border-radius: 5px; padding: calc(4.8px * var(--space-scale)) 8px; display: flex; flex-direction: column; justify-content: space-between; gap: 2px; }
  .bot-title { font-size: calc(7.85pt * var(--font-scale)); font-weight: 800; color: var(--ink); display: flex; justify-content: space-between; border-bottom: 0.8px solid var(--border); padding-bottom: 2px; }
  .bot-edu-row { display: flex; justify-content: space-between; gap: 6px; font-size: calc(7.5pt * var(--font-scale)); white-space: nowrap; }
  .bot-edu-row > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .bot-stack-line { font-size: calc(7.45pt * var(--font-scale)); line-height: 1.4; }
</style>
</head>
<body>
<div class="page" id="a4-page">
  <header class="hero-bento">
    <div class="hero-main">
      <div class="hm-top"><h1 class="name">${escapeHtml(displayName)}</h1><span class="builder-pill"><span class="dot"></span>${escapeHtml(b.tagline)}</span></div>
      <p class="hm-bio">${richText(b.summary)}</p>
    </div>
    <div class="hero-meta">
      <div class="meta-row"><span class="meta-key">LOC / TEL</span><span>${escapeHtml(b.location)} · ${escapeHtml(b.phone)}</span></div>
      <div class="meta-row"><span class="meta-key">EMAIL</span><span>${escapeHtml(b.email)}</span></div>
      ${b.github ? `<div class="meta-row"><span class="meta-key">GITHUB</span><span>${escapeHtml(b.github)}</span></div>` : ''}
      ${eduList[0] ? `<div class="meta-row"><span class="meta-key">DEGREE</span><span>${escapeHtml(eduList[0].school)} · ${escapeHtml(eduList[0].major)}</span></div>` : ''}
    </div>
  </header>

  <div class="kpi-strip">
    ${kpis.map((k) => `<div class="kpi-card"><div class="kpi-num">${escapeHtml(k.num)}</div><div class="kpi-label">${escapeHtml(k.label)}</div></div>`).join('')}
  </div>

  <section>
    <div class="sec-bar"><div><span class="sec-tag">// 01_SHIPPED_PROJECTS</span><span class="sec-heading">${isEn ? 'SELECTED AI &amp; FULL-STACK PROJECTS' : '近期 AI 原生产品与独立工程矩阵（Projects）'}</span></div><span class="sec-hint">${isEn ? 'Architecture · Full-Stack · Production' : '独立架构 · 全栈研发 · 商业闭环'}</span></div>
    <div class="bento-grid">
      ${projects.map((p) => `
      <div class="b-card">
        <div class="bc-head"><span class="bc-title">${escapeHtml(p.name)}</span><span class="bc-pill">${escapeHtml(p.badge)}</span></div>
        <div class="bc-stack">${escapeHtml(p.stack)}</div>
        <p class="bc-desc">${richText(p.description)}</p>
      </div>`).join('')}
    </div>
  </section>

  <section>
    <div class="sec-bar"><div><span class="sec-tag">// 02_EXPERIENCE</span><span class="sec-heading">${isEn ? 'WORK EXPERIENCE' : '工作经验'}</span></div><span class="sec-hint">CAREER TIMELINE</span></div>
    <div class="career-box">
      ${mainWork.map((w) => `
      <div>
        <div class="c-head"><div><span class="c-org">${escapeHtml(w.company)}</span><span class="c-role">${escapeHtml(w.role)}</span></div><span class="c-date">${escapeHtml(w.date)}</span></div>
        <ul class="c-list">${(w.bullets || []).map((li) => `<li>${richText(li)}</li>`).join('')}</ul>
      </div>`).join('')}
      ${compactWork.length ? `
      <div class="c-early">
        ${compactWork.map((cw) => `<div><div class="c-head"><div><strong>${escapeHtml(cw.company)}</strong> <span class="c-role" style="font-size:7.25pt;">${escapeHtml(cw.role)}</span></div><span class="c-date">${escapeHtml(cw.date)}</span></div><div>${richText((cw.bullets || [])[0] || '')}</div></div>`).join('')}
      </div>` : ''}
    </div>
  </section>

  <footer class="bottom-bento">
    <div class="bot-card">
      <div class="bot-title"><span>${isEn ? 'EDUCATION' : '教育经历'}</span><span style="color:var(--emerald);font-size:6.5pt;">${isEn ? 'ACADEMIC' : 'EDUCATION'}</span></div>
      ${eduList.map((e) => `<div class="bot-edu-row"><span><strong>${escapeHtml(e.school)}</strong> · ${escapeHtml(e.department ? `${e.department} · ` : '')}<strong>${escapeHtml(e.major)}</strong></span><span class="c-date">${escapeHtml(e.date)}</span></div>`).join('')}
      ${(d.honors && d.honors[0]) ? `<div class="bot-stack-line" style="color:var(--muted);font-size:7.2pt;">${richText(d.honors.slice(0, 2).join(' · '))}</div>` : ''}
    </div>
    <div class="bot-card">
      <div class="bot-title"><span>${isEn ? 'TECH STACK &amp; CAPABILITIES' : '技术栈与综合能力'}</span><span style="color:var(--emerald);font-size:6.5pt;">STACK &amp; INFRA</span></div>
      ${skills.slice(0, 3).map((s) => `<div class="bot-stack-line"><strong>${escapeHtml(s.category)}${colon}</strong>${richText(s.items)}</div>`).join('')}
    </div>
  </footer>
</div>
${FIT_A4_SCRIPT}
</body>
</html>`;
}

/* ==========================================================================
   05 · Classic LaTeX Academic (经典硬核 LaTeX 学术/研发风 — NEW!)
   ========================================================================== */
function render05LatexAcademic(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const displayName = resolveDisplayName(b, isEn);
  const showNameEn = !isEn && b.nameEn && b.nameEn.toLowerCase() !== displayName.toLowerCase();
  const { mainWork, compactWork } = splitWork(d.experience || []);
  const eduList = d.education || [];
  const projects = d.projects || [];
  const skills = d.skills || [];
  const colon = isEn ? ': ' : '：';

  return `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'zh-CN'}">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(displayName)} - ${isEn ? 'Classic LaTeX Academic' : '经典硬核 LaTeX'}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  :root {
    --font-scale: 1;
    --space-scale: 1;
  }
  html, body {
    width: 210mm;
    background: #ffffff;
    font-family: "Latin Modern Roman", "CMU Serif", "Times New Roman", "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif;
    color: #000000;
    font-size: calc(8.4pt * var(--font-scale));
    line-height: 1.45;
  }
  @media print { html, body { width: 210mm; height: 296.8mm; overflow: hidden; } }
  .page {
    width: 210mm;
    height: 296.8mm;
    padding: 9.5mm 11.5mm;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: calc(5.5px * var(--space-scale));
  }

  /* LaTeX \\maketitle Centered Block */
  .page > * { flex-shrink: 0; }
  .tex-header {
    text-align: center;
    padding-bottom: calc(4px * var(--space-scale));
    border-bottom: 1.2pt solid #000000;
  }
  .tex-name {
    font-size: calc(21pt * var(--font-scale));
    font-weight: 700;
    letter-spacing: ${isEn ? '0.05em' : '0.14em'};
    line-height: 1.1;
  }
  .tex-tagline {
    margin-top: 2.5px;
    font-size: calc(8.8pt * var(--font-scale));
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .tex-contact {
    margin-top: 2px;
    font-size: calc(8.1pt * var(--font-scale));
    font-variant-numeric: tabular-nums;
  }
  .tex-contact span.dot {
    margin: 0 7px;
  }

  /* Abstract / Summary */
  .tex-abstract {
    font-size: calc(8.1pt * var(--font-scale));
    line-height: 1.46;
    text-align: justify;
  }

  /* LaTeX \\section*{...} + \\titlerule */
  .tex-sec {
    display: flex;
    flex-direction: column;
  }
  .tex-sec-title {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: calc(9.6pt * var(--font-scale));
    font-weight: 700;
    letter-spacing: 0.05em;
    border-bottom: 0.85pt solid #000000;
    padding-bottom: 1.5px;
    margin-bottom: calc(4.5px * var(--space-scale));
  }
  .tex-sc {
    font-variant: small-caps;
    font-size: calc(8.6pt * var(--font-scale));
    letter-spacing: 0.09em;
    font-weight: 700;
  }

  /* Education */
  .tex-edu-list {
    display: flex;
    flex-direction: column;
    gap: calc(2.5px * var(--space-scale));
  }
  .tex-edu-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: calc(8.3pt * var(--font-scale));
  }
  .tex-italic {
    font-style: italic;
  }
  .tex-date {
    font-size: calc(8.05pt * var(--font-scale));
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  /* Experience */
  .tex-work-list {
    display: flex;
    flex-direction: column;
    gap: calc(5px * var(--space-scale));
  }
  .tex-work-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: calc(8.65pt * var(--font-scale));
  }
  .tex-bullets {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: calc(1.8px * var(--space-scale));
    margin-top: 1.5px;
  }
  .tex-bullets li {
    position: relative;
    padding-left: 10px;
    font-size: calc(8.05pt * var(--font-scale));
    line-height: 1.44;
  }
  .tex-bullets li::before {
    content: "•";
    position: absolute;
    left: 1px;
    top: 0;
    font-weight: 700;
  }
  .tex-early-two {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
    padding-top: calc(3px * var(--space-scale));
    border-top: 0.5pt dotted #555555;
  }
  .tex-early-two p {
    font-size: calc(7.85pt * var(--font-scale));
    line-height: 1.42;
    margin-top: 1px;
  }

  /* Projects 2-Column Academic Tabular Grid */
  .tex-proj-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: calc(4.8px * var(--space-scale)) 12px;
  }
  .tex-proj-item {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding-bottom: calc(3.5px * var(--space-scale));
    border-bottom: 0.45pt solid #cccccc;
  }
  .tex-proj-item:nth-last-child(-n+2) {
    border-bottom: none;
    padding-bottom: 0;
  }
  .tp-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 4px;
  }
  .tp-title {
    font-size: calc(8.2pt * var(--font-scale));
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tp-tag {
    font-size: calc(7.2pt * var(--font-scale));
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .tp-stack {
    font-size: calc(7.3pt * var(--font-scale));
    font-style: italic;
    color: #222222;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tp-desc {
    font-size: calc(7.8pt * var(--font-scale));
    line-height: 1.43;
  }

  /* Skills */
  .tex-skills {
    display: flex;
    flex-direction: column;
    gap: calc(2.4px * var(--space-scale));
    font-size: calc(7.95pt * var(--font-scale));
    line-height: 1.43;
  }
  code {
    font-family: "Latin Modern Mono", "CMU Typewriter Text", ui-monospace, Menlo, monospace;
    font-size: 0.94em;
  }
</style>
</head>
<body>
<div class="page" id="a4-page">
  <header class="tex-header">
    <h1 class="tex-name">${escapeHtml(displayName)}${showNameEn ? ` (${escapeHtml(b.nameEn)})` : ''}</h1>
    <div class="tex-tagline">${escapeHtml(b.tagline)}</div>
    <div class="tex-contact">
      <span>${escapeHtml(b.location)}</span><span class="dot">·</span>
      <span>${escapeHtml(b.phone)}</span><span class="dot">·</span>
      <span>${escapeHtml(b.email)}</span>
      ${b.github ? `<span class="dot">·</span><span>${escapeHtml(b.github)}</span>` : ''}
    </div>
  </header>

  ${b.summary ? `<div class="tex-abstract">${richText(b.summary)}</div>` : ''}

  ${eduList.length ? `
  <section class="tex-sec">
    <div class="tex-sec-title"><span>${isEn ? 'EDUCATION' : '教育背景'}</span><span class="tex-sc">${isEn ? 'Academic Background' : 'Education'}</span></div>
    <div class="tex-edu-list">
      ${eduList.map((e) => `
      <div class="tex-edu-row">
        <div><strong>${escapeHtml(e.school)}</strong>${e.badge ? (isEn ? ` (${escapeHtml(e.badge)})` : `（${escapeHtml(e.badge)}）`) : ''} — <span class="tex-italic">${escapeHtml(e.department)}</span>${isEn ? ', ' : '，'}<strong>${escapeHtml(e.major)}</strong></div>
        <span class="tex-date">${escapeHtml(e.date)}</span>
      </div>`).join('')}
    </div>
  </section>` : ''}

  ${(mainWork.length || compactWork.length) ? `
  <section class="tex-sec">
    <div class="tex-sec-title"><span>${isEn ? 'PROFESSIONAL EXPERIENCE' : '工作与研发经历'}</span><span class="tex-sc">${isEn ? 'Industry &amp; Research' : 'Professional Experience'}</span></div>
    <div class="tex-work-list">
      ${mainWork.map((w) => `
      <div>
        <div class="tex-work-head">
          <div><strong>${escapeHtml(w.company)}</strong> &nbsp;|&nbsp; <span class="tex-italic" style="font-size:8.1pt;font-weight:700;">${escapeHtml(w.role)}</span></div>
          <span class="tex-date">${escapeHtml(w.date)}</span>
        </div>
        <ul class="tex-bullets">${(w.bullets || []).map((li) => `<li>${richText(li)}</li>`).join('')}</ul>
      </div>`).join('')}
      ${compactWork.length ? `
      <div class="tex-early-two">
        ${compactWork.map((cw) => `
        <div>
          <div class="tex-work-head" style="font-size:8.15pt;">
            <div><strong>${escapeHtml(cw.company)}</strong> · <span class="tex-italic">${escapeHtml(cw.role)}</span></div>
            <span class="tex-date" style="font-size:7.65pt;">${escapeHtml(cw.date)}</span>
          </div>
          <p>${richText((cw.bullets || [])[0] || '')}</p>
        </div>`).join('')}
      </div>` : ''}
    </div>
  </section>` : ''}

  ${projects.length ? `
  <section class="tex-sec">
    <div class="tex-sec-title"><span>${isEn ? 'SELECTED SYSTEMS &amp; PROJECTS' : '代表性系统与独立工程'}</span><span class="tex-sc">${isEn ? 'Open-Source &amp; Production' : 'Selected Systems &amp; Projects'}</span></div>
    <div class="tex-proj-grid">
      ${projects.map((p) => `
      <div class="tex-proj-item">
        <div class="tp-head"><span class="tp-title">${escapeHtml(p.name)}</span><span class="tp-tag">[${escapeHtml(p.badge)}]</span></div>
        <div class="tp-stack">${escapeHtml(p.stack)}</div>
        <p class="tp-desc">${richText(p.description)}</p>
      </div>`).join('')}
    </div>
  </section>` : ''}

  ${skills.length ? `
  <section class="tex-sec">
    <div class="tex-sec-title"><span>${isEn ? 'TECHNICAL SKILLS &amp; HONORS' : '专业技能与荣誉认证'}</span><span class="tex-sc">${isEn ? 'Core Competencies' : 'Technical Skills &amp; Honors'}</span></div>
    <div class="tex-skills">
      ${skills.map((s) => `<div><strong>• ${escapeHtml(s.category)}${colon}</strong>${richText(s.items)}</div>`).join('')}
    </div>
  </section>` : ''}
</div>
${FIT_A4_SCRIPT}
</body>
</html>`;
}
