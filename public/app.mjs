import { TEMPLATES, renderResumeHtml, isEnglishResume } from './templates.mjs';
import { DEMO_RESUME_DATA, DEMO_RESUME_DATA_EN, isBuiltInDemoResume } from './demoData.mjs';
import { scanViaBrowserDirectoryPicker } from './webScanner.mjs';
import { browserSynthesizeResume, browserTranslateResume } from './clientAi.mjs';

const STORAGE_RESUME_KEY = 'viberesume_current_data_v1';
const STORAGE_BILINGUAL_KEY = 'viberesume_bilingual_pair_v1';
const STORAGE_AI_CFG_KEY = 'viberesume_ai_cfg_v1';
const STORAGE_FINGERPRINTS_KEY = 'viberesume_project_fingerprints_v1';

const I18N = {
  zh: {
    backLanding: '← 产品首页',
    backMainSite: 'SANNYII.COM 主站 ↗',
    btnFocusMode: '⛶ 宽屏看纸',
    heroEyebrow: 'SANNYII.COM SUB-SITE · MIT OPEN SOURCE',
    heroTitle1: 'PROJECTS TO',
    heroTitle2: 'Single-Page',
    heroTitle4: 'A4 引擎',
    heroLead:
      '只读扫描本地 <code>~/Projects</code>（物理隔离 <code>.env</code> 与私钥、自动剔除克隆库），融合旧简历一键直出 <strong>5 套满版单页 A4</strong>。',
    hudShort1: '免费模板',
    hudShort2: '密钥外泄',
    hudShort3: '严锁单页',
    hudShort4: '双语秒切',
    btnAiSettings: '⚙ AI 设置',
    btnMoreExport: '源码 ▾',
    btnExportPdf: '⬇ 导出单页 A4 PDF',
    tabScan: '目录扫描与合成',
    tabEditor: '可视化精修',
    tabJson: 'JSON 底稿',
    step1Title: '扫描本地 Projects 项目目录',
    btnScanPath: '🔍 扫描路径',
    btnWebPicker: '📁 浏览器授权选本地文件夹（Web 沙箱模式，公网通用）',
    step2Title: '导入旧简历底座（保留学历与工作履历）',
    dropTitle: '点击上传旧简历（PDF / Word .docx / Markdown / JSON）',
    dropSub: '本地提取不上传云端，也可直接在下方粘贴旧简历文本',
    step3Title: '一键融合重塑单页 A4 简历',
    btnFastCompose: '⚡ 免 Key 极速融合',
    btnAiSynthesize: '✨ AI 深度重塑简历'
  },
  en: {
    backLanding: '← Overview',
    backMainSite: 'SANNYII.COM ↗',
    btnFocusMode: '⛶ Expand A4',
    heroEyebrow: 'SANNYII.COM SUB-SITE · MIT OPEN SOURCE',
    heroTitle1: 'PROJECTS TO',
    heroTitle2: 'Single-Page',
    heroTitle4: 'A4 ENGINE',
    heroLead:
      'Read-only scan your local <code>~/Projects</code> (isolating <code>.env</code> & keys, filtering cloned repos) and fuse with your resume across <strong>5 single-page A4 styles</strong>.',
    hudShort1: 'Free Styles',
    hudShort2: 'Key Leaks',
    hudShort3: '1-Page Lock',
    hudShort4: 'Bilingual',
    btnAiSettings: '⚙ AI Config',
    btnMoreExport: 'Code ▾',
    btnExportPdf: '⬇ Export 1-Page A4 PDF',
    tabScan: 'Scan & Fuse',
    tabEditor: 'Live Editor',
    tabJson: 'JSON Schema',
    step1Title: 'Scan Local Projects Directory',
    btnScanPath: '🔍 Scan Path',
    btnWebPicker: '📁 Pick Folder in Browser (Web Sandbox Mode)',
    step2Title: 'Import Existing Resume (PDF / DOCX / MD)',
    dropTitle: 'Click to upload old resume (.pdf / .docx / .md / .json)',
    dropSub: 'Parsed locally, or paste raw resume text below',
    step3Title: 'Synthesize Single-Page A4 Resume',
    btnFastCompose: '⚡ Instant Zero-Key Merge',
    btnAiSynthesize: '✨ AI Deep Reshape'
  }
};

const state = {
  lang: 'zh',
  focusMode: false,
  serverAvailable: false,
  allowServerPathScan: false,
  hasHeadlessBrowser: false,
  envAiConfigured: false,
  activeTemplate: '01_modern_blue',
  zoom: 'fit',
  scannedProjects: [],
  skippedDirs: [],
  oldResumeText: '',
  resumeData: loadInitialResumeData(),
  bilingualPair: loadBilingualPair(),
  aiConfig: loadAiConfig()
};

function loadInitialResumeData() {
  try {
    const saved = localStorage.getItem(STORAGE_RESUME_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return JSON.parse(JSON.stringify(DEMO_RESUME_DATA));
}

function loadBilingualPair() {
  try {
    const saved = localStorage.getItem(STORAGE_BILINGUAL_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return { zh: null, en: null };
}

function saveBilingualPair() {
  try {
    localStorage.setItem(STORAGE_BILINGUAL_KEY, JSON.stringify(state.bilingualPair));
  } catch {}
}

function clearOppositeBilingualCache() {
  const curEn = isEnglishResume(state.resumeData);
  state.bilingualPair = curEn
    ? { zh: null, en: JSON.parse(JSON.stringify(state.resumeData)) }
    : { zh: JSON.parse(JSON.stringify(state.resumeData)), en: null };
  saveBilingualPair();
}

function saveResumeData() {
  try {
    localStorage.setItem(STORAGE_RESUME_KEY, JSON.stringify(state.resumeData));
  } catch {}
}

function loadAiConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_AI_CFG_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    provider: 'gemini',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'gemini-2.5-flash',
    apiKey: ''
  };
}

function showToast(msg, isError = false) {
  const el = document.getElementById('status-toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.remove('hidden');
}

/* ==========================================================================
   Template Switcher & Live A4 Preview
   ========================================================================== */
function renderTemplateButtons() {
  const nav = document.getElementById('tpl-switcher');
  nav.innerHTML = TEMPLATES.map((t) => {
    const label = state.lang === 'zh' ? t.nameZh : t.nameEn;
    return `<button class="tpl-pill ${t.id === state.activeTemplate ? 'active' : ''}" data-tpl="${t.id}">
      <span class="tpl-num">${t.num}</span><span>${label}</span>
    </button>`;
  }).join('');

  nav.querySelectorAll('.tpl-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTemplate = btn.dataset.tpl;
      renderTemplateButtons();
      refreshPreview();
    });
  });
}

function syncTranslateButtonUi() {
  const curEn = isEnglishResume(state.resumeData);
  const topBtn = document.getElementById('btn-translate-resume');
  const topLabel = document.getElementById('btn-translate-label');
  const stepBtnLabel = document.getElementById('btn-translate-step3-label');
  if (!topBtn || !topLabel) return;

  topBtn.classList.toggle('is-en', curEn);
  if (state.lang === 'zh') {
    topLabel.textContent = curEn ? '🇨🇳 切回中文' : '🇬🇧 一键转英文';
    if (stepBtnLabel) {
      stepBtnLabel.textContent = curEn
        ? '🇨🇳 切回中文简历（已缓存双语版本）'
        : '🇬🇧 一键转英文简历（中 ↔ 英双语无损互切）';
    }
  } else {
    topLabel.textContent = curEn ? '🇨🇳 Switch to 中文' : '🇬🇧 Translate to EN';
    if (stepBtnLabel) {
      stepBtnLabel.textContent = curEn
        ? '🇨🇳 Switch Resume Back to Chinese'
        : '🇬🇧 1-Click Translate Resume to English';
    }
  }
}

function refreshPreview() {
  const tpl = TEMPLATES.find((t) => t.id === state.activeTemplate) || TEMPLATES[0];
  document.getElementById('tpl-active-badge').textContent =
    `${tpl.num} · ${state.lang === 'zh' ? tpl.badgeZh : tpl.badgeEn}`;
  document.getElementById('tpl-active-desc').textContent =
    state.lang === 'zh' ? tpl.descZh : tpl.descEn;

  const html = renderResumeHtml(state.resumeData, state.activeTemplate);
  const iframe = document.getElementById('a4-iframe');
  iframe.srcdoc = html;

  document.getElementById('textarea-json').value = JSON.stringify(state.resumeData, null, 2);
  syncTranslateButtonUi();
  saveResumeData();
}

function applyZoom(mode = state.zoom) {
  state.zoom = mode;
  const viewport = document.getElementById('a4-viewport');
  const frameBox = document.getElementById('a4-frame-box');
  const scaler = document.getElementById('a4-scaler');
  const fitBtn = document.getElementById('btn-zoom-fit');
  if (!viewport || !frameBox || !scaler) return;

  const baseW = scaler.offsetWidth || 794;
  const baseH = scaler.offsetHeight || 1122;
  let scale;

  if (mode === 'fit') {
    const availW = Math.max(220, viewport.clientWidth - 40);
    const availH = Math.max(240, viewport.clientHeight - 28);
    scale = Math.min(availW / baseW, availH / baseH, 1.25);
    if (fitBtn) {
      const pct = Math.round(scale * 100);
      fitBtn.textContent = state.lang === 'zh' ? `整页 (${pct}%)` : `Fit (${pct}%)`;
    }
  } else {
    scale = Number(mode) || 0.8;
    if (fitBtn) {
      fitBtn.textContent = state.lang === 'zh' ? '整页自适应' : 'Fit Page';
    }
  }

  frameBox.style.width = `${Math.round(baseW * scale)}px`;
  frameBox.style.height = `${Math.round(baseH * scale)}px`;
  scaler.style.transform = `scale(${scale.toFixed(4)})`;

  document.querySelectorAll('.zoom-btn').forEach((b) => {
    const raw = b.dataset.zoom;
    const isMatch = raw === 'fit' ? mode === 'fit' : Number(raw) === Number(mode);
    b.classList.toggle('active', isMatch);
  });
}

/* ==========================================================================
   Directory Scanning (Local Server + Web Sandbox Dual Mode)
   ========================================================================== */
function getPreviousFingerprints() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_FINGERPRINTS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveFingerprints(projects) {
  try {
    const map = getPreviousFingerprints();
    projects.forEach((p) => {
      if (p.relativePath && p.fingerprint) map[p.relativePath] = p.fingerprint;
    });
    localStorage.setItem(STORAGE_FINGERPRINTS_KEY, JSON.stringify(map));
  } catch {}
}

function renderScannedProjects() {
  const area = document.getElementById('scan-result-area');
  const list = document.getElementById('project-checklist');
  const summary = document.getElementById('scan-summary-text');

  area.classList.remove('hidden');
  const selectedCount = state.scannedProjects.filter((p) => p.selected).length;
  summary.textContent = `已勾选 ${selectedCount} / 共发现 ${state.scannedProjects.length} 个项目`;

  list.innerHTML = state.scannedProjects.map((p, idx) => {
    const badges = [];
    if (p.status === 'cloned') badges.push('<span class="p-tag clone">克隆库</span>');
    else badges.push('<span class="p-tag orig">原创</span>');
    if (p.diffStatus === 'new') badges.push('<span class="p-tag new">NEW 新增</span>');
    else if (p.diffStatus === 'updated') badges.push('<span class="p-tag updated">有更新</span>');

    return `<label class="proj-check-item">
      <input type="checkbox" data-idx="${idx}" ${p.selected ? 'checked' : ''} />
      <div class="pci-main">
        <div class="pci-top">
          <span class="pci-name" title="${p.title || p.name}">${p.relativePath} · ${p.title || p.name}</span>
          <div class="pci-badges">${badges.join('')}</div>
        </div>
        <div class="pci-stack">${(p.techStack || []).join(' · ') || p.reason || ''}</div>
      </div>
    </label>`;
  }).join('');

  list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.idx);
      state.scannedProjects[idx].selected = cb.checked;
      renderScannedProjects();
    });
  });

  const skipBox = document.getElementById('skipped-box');
  const skipSummary = document.getElementById('skipped-summary');
  const skipList = document.getElementById('skipped-list');
  if (state.skippedDirs.length > 0) {
    skipBox.classList.remove('hidden');
    skipSummary.textContent = `已自动安全跳过 ${state.skippedDirs.length} 个空目录或敏感目录`;
    skipList.innerHTML = state.skippedDirs
      .map((s) => `<div>• <strong>${s.name}</strong>：${s.reason}</div>`)
      .join('');
  } else {
    skipBox.classList.add('hidden');
  }
}

async function handleLocalPathScan() {
  const pathVal = document.getElementById('input-dir-path').value.trim();
  if (!pathVal) return showToast('请输入本地项目目录路径', true);

  const btn = document.getElementById('btn-scan-path');
  btn.disabled = true;
  showToast('🔍 正在只读扫描目录并过滤敏感文件...');

  try {
    const resp = await fetch('/api/scan-path', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: pathVal,
        previousFingerprints: getPreviousFingerprints()
      })
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error || '扫描失败');

    state.scannedProjects = data.projects || [];
    state.skippedDirs = data.skipped || [];
    saveFingerprints(state.scannedProjects);
    renderScannedProjects();
    showToast(`✅ 扫描完成：识别出 ${state.scannedProjects.filter((p) => p.selected).length} 个原创项目，已隔离全部 .env 与密钥目录。`);
  } catch (err) {
    showToast(`❌ ${err.message}`, true);
  } finally {
    btn.disabled = false;
  }
}

async function handleBrowserFolderScan() {
  try {
    showToast('📁 请在系统弹窗中授权要只读扫描的 Projects 目录...');
    const res = await scanViaBrowserDirectoryPicker();
    state.scannedProjects = res.projects || [];
    state.skippedDirs = res.skipped || [];
    renderScannedProjects();
    showToast(`✅ 浏览器沙箱扫描完成（${res.rootName}）：发现 ${state.scannedProjects.filter((p) => p.selected).length} 个原创项目。`);
  } catch (err) {
    if (err.name === 'AbortError') return;
    showToast(`❌ ${err.message}`, true);
  }
}

/* ==========================================================================
   Resume Upload & Dual Synthesis (Zero-Key Fast Merge + AI Deep Reshape)
   ========================================================================== */
async function handleFileUpload(file) {
  if (!file) return;
  const titleEl = document.getElementById('upload-status-title');

  if (file.name.toLowerCase().endsWith('.json')) {
    const text = await file.text();
    state.resumeData = JSON.parse(text);
    clearOppositeBilingualCache();
    populateVisualEditor();
    refreshPreview();
    titleEl.textContent = `✅ 已加载结构化简历 JSON：${file.name}`;
    return;
  }

  if (!state.serverAvailable && (file.name.endsWith('.pdf') || file.name.endsWith('.docx'))) {
    showToast('当前为纯静态网页模式，PDF/Word 解析需启动本地服务，或直接粘贴纯文本简历。', true);
    return;
  }

  if (file.name.endsWith('.md') || file.name.endsWith('.txt')) {
    const txt = await file.text();
    state.oldResumeText = txt;
    document.getElementById('textarea-old-resume').value = txt;
    titleEl.textContent = `✅ 已读取简历文本：${file.name} (${txt.length} 字)`;
    return;
  }

  titleEl.textContent = `⏳ 正在本地提取 ${file.name} 文本...`;
  const buf = await file.arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  const base64 = btoa(binary);

  const resp = await fetch('/api/parse-resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, base64 })
  });
  const data = await resp.json();
  if (!data.ok) throw new Error(data.error || '简历解析失败');

  state.oldResumeText = data.text || '';
  document.getElementById('textarea-old-resume').value = state.oldResumeText;
  titleEl.textContent = `✅ 已提取 ${file.name}（${data.charCount} 字）`;
}

function clientHeuristicCompose() {
  const active = state.scannedProjects.filter((p) => p.selected);
  if (active.length === 0 && !state.oldResumeText.trim()) {
    return showToast('请先扫描并勾选项目，或粘贴旧简历文本', true);
  }
  const next = JSON.parse(JSON.stringify(state.resumeData));
  if (active.length > 0) {
    next.projects = active.slice(0, 8).map((p) => {
      const descBase = [p.tagline, ...(p.highlights || []).slice(0, 2)].filter(Boolean).join('；') || `独立完成 ${p.name} 的架构设计与全栈交付。`;
      return {
        name: (p.title || p.name).slice(0, 22),
        badge: '自研工程',
        stack: (p.techStack || ['Full-Stack', 'AI']).slice(0, 5).join(' · '),
        description: descBase.length > 128 ? `${descBase.slice(0, 126)}。` : descBase
      };
    });
  }
  next.lang = 'zh';
  state.resumeData = next;
  clearOppositeBilingualCache();
  populateVisualEditor();
  refreshPreview();
  showToast('⚡ 已完成免 Key 极速融合并自适应填满单页 A4！可在「可视化精修」微调文案。');
}

async function handleFastCompose() {
  state.oldResumeText = document.getElementById('textarea-old-resume').value;
  if (!state.serverAvailable) return clientHeuristicCompose();

  try {
    const resp = await fetch('/api/compose-heuristic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        oldResumeText: state.oldResumeText,
        projects: state.scannedProjects,
        currentResume: state.resumeData
      })
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error);
    data.resumeData.lang = 'zh';
    state.resumeData = data.resumeData;
    clearOppositeBilingualCache();
    populateVisualEditor();
    refreshPreview();
    showToast('⚡ 免 Key 极速融合完成！已将所选原创项目更新至全部 5 套 A4 模板。');
  } catch (err) {
    showToast(`❌ ${err.message}`, true);
  }
}

async function handleAiSynthesize() {
  state.oldResumeText = document.getElementById('textarea-old-resume').value;
  const targetRole = document.getElementById('input-target-role').value.trim();
  const customInstruction = document.getElementById('input-custom-prompt').value.trim();
  const btn = document.getElementById('btn-synthesize-ai');

  btn.disabled = true;
  showToast('✨ AI 正在深度拆解你的项目架构并与旧简历融合重塑（约需 8–18 秒）...');

  try {
    let nextData;
    if (state.serverAvailable) {
      const resp = await fetch('/api/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldResumeText: state.oldResumeText,
          projects: state.scannedProjects,
          targetRole,
          customInstruction,
          currentResume: state.resumeData,
          aiConfig: state.aiConfig
        })
      });
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || 'AI 生成失败');
      nextData = data.resumeData;
    } else {
      const selectedProjects = (state.scannedProjects || []).filter((p) => p.selected !== false);
      nextData = await browserSynthesizeResume({
        oldResumeText: state.oldResumeText,
        selectedProjects,
        targetRole,
        customInstruction,
        currentResume: state.resumeData,
        aiConfig: state.aiConfig
      });
    }

    state.resumeData = nextData;
    clearOppositeBilingualCache();
    populateVisualEditor();
    refreshPreview();
    showToast('🎉 AI 重塑完成！顶部可一键切换全部 5 套满版单页 A4 风格，或一键转英文。');
  } catch (err) {
    if (String(err.message).includes('MISSING_API_KEY')) {
      document.getElementById('btn-settings').click();
    }
    showToast(`❌ ${String(err.message).replace('MISSING_API_KEY: ', '')}`, true);
  } finally {
    btn.disabled = false;
  }
}

function hasUsableAiConfig() {
  if (state.envAiConfigured) return true;
  if ((state.aiConfig?.apiKey || '').trim()) return true;
  if (
    state.aiConfig?.provider === 'openai' &&
    /localhost|127\.0\.0\.1/.test(state.aiConfig?.baseUrl || '')
  ) {
    return true;
  }
  return false;
}

async function handleToggleResumeLanguage() {
  const curEn = isEnglishResume(state.resumeData);
  const curLang = curEn ? 'en' : 'zh';
  const targetLang = curEn ? 'zh' : 'en';

  // Save current active version in bilingual cache
  state.bilingualPair[curLang] = JSON.parse(JSON.stringify(state.resumeData));

  // 1. Instant toggle if target version is already cached
  if (state.bilingualPair[targetLang]) {
    state.resumeData = JSON.parse(JSON.stringify(state.bilingualPair[targetLang]));
    saveBilingualPair();
    populateVisualEditor();
    refreshPreview();
    showToast(
      targetLang === 'en'
        ? '🇬🇧 已无损切换至英文版简历（全部 5 套 A4 模板同步生效，可随时切回中文）！'
        : '🇨🇳 已无损切回中文版简历！'
    );
    return;
  }

  // 2. Zero-Key instant toggle for built-in Open-Source Demo Persona
  if (isBuiltInDemoResume(state.resumeData)) {
    const nextDemo = targetLang === 'en' ? DEMO_RESUME_DATA_EN : DEMO_RESUME_DATA;
    state.bilingualPair.zh = JSON.parse(JSON.stringify(DEMO_RESUME_DATA));
    state.bilingualPair.en = JSON.parse(JSON.stringify(DEMO_RESUME_DATA_EN));
    state.resumeData = JSON.parse(JSON.stringify(nextDemo));
    saveBilingualPair();
    populateVisualEditor();
    refreshPreview();
    showToast(
      targetLang === 'en'
        ? '🇬🇧 示例简历已免 Key 秒切为地道硅谷/学术英文版！全部 5 套 A4 模板均可直接预览与导出 PDF。'
        : '🇨🇳 已切回中文示例简历！'
    );
    return;
  }

  // 3. Custom user resume -> Translate via AI (Server API or Browser-Direct BYOK in Static Mode)
  if (!hasUsableAiConfig()) {
    document.getElementById('btn-settings').click();
    showToast(
      '💡 自定义简历全文英文化需配置 AI 模型（支持 Gemini / DeepSeek / OpenAI 或本地免费 Ollama）；填好保存后再点一次即可转英文！',
      true
    );
    return;
  }

  const topBtn = document.getElementById('btn-translate-resume');
  const stepBtn = document.getElementById('btn-translate-step3');
  const topLabel = document.getElementById('btn-translate-label');
  topBtn.disabled = true;
  if (stepBtn) stepBtn.disabled = true;
  topLabel.textContent = targetLang === 'en' ? '⏳ 转译英文中...' : '⏳ 转译中文中...';
  showToast(
    targetLang === 'en'
      ? '🇬🇧 AI 正在将你的简历转化为地道硅谷/学术英文风格，并自动校准单页 A4 篇幅（约 6–15 秒）...'
      : '🇨🇳 AI 正在将简历转化为高密度中文单页版...'
  );

  try {
    let translatedData;
    if (state.serverAvailable) {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: state.resumeData,
          targetLang,
          aiConfig: state.aiConfig
        })
      });
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || '简历翻译失败');
      translatedData = data.resumeData;
    } else {
      translatedData = await browserTranslateResume({
        resumeData: state.resumeData,
        targetLang,
        aiConfig: state.aiConfig
      });
    }

    state.bilingualPair[targetLang] = JSON.parse(JSON.stringify(translatedData));
    state.resumeData = translatedData;
    saveBilingualPair();
    populateVisualEditor();
    refreshPreview();
    showToast(
      targetLang === 'en'
        ? '🎉 英文版简历生成完成！已为你缓存中英双语版本，点击「🇨🇳 切回中文」可随时零延迟互切。'
        : '🎉 中文版简历生成完成！可随时中英互切。'
    );
  } catch (err) {
    if (String(err.message).includes('MISSING_API_KEY')) {
      document.getElementById('btn-settings').click();
    }
    showToast(`❌ ${err.message.replace('MISSING_API_KEY: ', '')}`, true);
  } finally {
    topBtn.disabled = false;
    if (stepBtn) stepBtn.disabled = false;
    syncTranslateButtonUi();
  }
}

/* ==========================================================================
   Visual Live Editor
   ========================================================================== */
function setByPath(obj, pathStr, val) {
  const keys = pathStr.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!cur[keys[i]]) cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = val;
}

function getByPath(obj, pathStr) {
  return pathStr.split('.').reduce((acc, k) => (acc ? acc[k] : ''), obj) || '';
}

function populateVisualEditor() {
  document.querySelectorAll('.ed-bind').forEach((input) => {
    input.value = getByPath(state.resumeData, input.dataset.path);
  });

  // Render project editors
  const pBox = document.getElementById('editor-projects-list');
  const projects = state.resumeData.projects || [];
  pBox.innerHTML = projects.map((p, idx) => `
    <div class="ed-subcard">
      <div class="ed-subcard-head">
        <span>项目卡片 #${idx + 1}</span>
        <button class="btn-del" data-del-proj="${idx}">删除</button>
      </div>
      <div class="ed-grid-2">
        <input class="input" data-proj="${idx}" data-field="name" value="${(p.name || '').replace(/"/g, '&quot;')}" placeholder="项目名 · 简短定位" />
        <input class="input" data-proj="${idx}" data-field="badge" value="${(p.badge || '').replace(/"/g, '&quot;')}" placeholder="领域标签" />
      </div>
      <input class="input" data-proj="${idx}" data-field="stack" value="${(p.stack || '').replace(/"/g, '&quot;')}" placeholder="技术栈（以 · 分隔）" />
      <textarea class="textarea" rows="3" data-proj="${idx}" data-field="description">${p.description || ''}</textarea>
    </div>
  `).join('');

  pBox.querySelectorAll('[data-proj]').forEach((el) => {
    el.addEventListener('input', () => {
      const idx = Number(el.dataset.proj);
      const field = el.dataset.field;
      state.resumeData.projects[idx][field] = el.value;
      clearOppositeBilingualCache();
      refreshPreview();
    });
  });

  pBox.querySelectorAll('[data-del-proj]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.resumeData.projects.splice(Number(btn.dataset.delProj), 1);
      clearOppositeBilingualCache();
      populateVisualEditor();
      refreshPreview();
    });
  });

  // Render work experience editors
  const eBox = document.getElementById('editor-exp-list');
  const exps = state.resumeData.experience || [];
  eBox.innerHTML = exps.map((w, idx) => `
    <div class="ed-subcard">
      <div class="ed-subcard-head">
        <span>工作经历 #${idx + 1}</span>
        <button class="btn-del" data-del-exp="${idx}">删除</button>
      </div>
      <input class="input" data-exp="${idx}" data-field="company" value="${(w.company || '').replace(/"/g, '&quot;')}" placeholder="公司名称" />
      <div class="ed-grid-2">
        <input class="input" data-exp="${idx}" data-field="role" value="${(w.role || '').replace(/"/g, '&quot;')}" placeholder="职位" />
        <input class="input" data-exp="${idx}" data-field="date" value="${(w.date || '').replace(/"/g, '&quot;')}" placeholder="起止时间" />
      </div>
      <textarea class="textarea" rows="3" data-exp-bullets="${idx}" placeholder="每行一条工作成果（支持 **加粗**）">${(w.bullets || []).join('\n')}</textarea>
    </div>
  `).join('');

  eBox.querySelectorAll('[data-exp]').forEach((el) => {
    el.addEventListener('input', () => {
      state.resumeData.experience[Number(el.dataset.exp)][el.dataset.field] = el.value;
      clearOppositeBilingualCache();
      refreshPreview();
    });
  });

  eBox.querySelectorAll('[data-exp-bullets]').forEach((el) => {
    el.addEventListener('input', () => {
      state.resumeData.experience[Number(el.dataset.expBullets)].bullets = el.value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      clearOppositeBilingualCache();
      refreshPreview();
    });
  });

  eBox.querySelectorAll('[data-del-exp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.resumeData.experience.splice(Number(btn.dataset.delExp), 1);
      clearOppositeBilingualCache();
      populateVisualEditor();
      refreshPreview();
    });
  });
}

/* ==========================================================================
   Exports (Headless Chrome Vector A4 PDF + Native Print + HTML / MD / JSON)
   ========================================================================== */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function triggerBrowserPrint() {
  const iframe = document.getElementById('a4-iframe');
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }
}

async function handleExportPdf() {
  const btn = document.getElementById('btn-export-pdf');
  const curEn = isEnglishResume(state.resumeData);
  const cleanName = (state.resumeData.basics?.name || 'VibeResume').replace(/\s+/g, '_');
  const filename = curEn
    ? `${cleanName}_Resume_EN_${state.activeTemplate}.pdf`
    : `${cleanName}_简历_${state.activeTemplate}.pdf`;

  if (state.serverAvailable && state.hasHeadlessBrowser) {
    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = '⏳ 正在渲染矢量 PDF...';
    try {
      const html = renderResumeHtml(state.resumeData, state.activeTemplate);
      const resp = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: state.resumeData,
          templateId: state.activeTemplate,
          html
        })
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || 'PDF 导出失败');
      }
      const blob = await resp.blob();
      downloadBlob(blob, filename);
    } catch (err) {
      alert(`${err.message}\n即将切换至浏览器原生矢量打印导出。`);
      triggerBrowserPrint();
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  } else {
    triggerBrowserPrint();
  }
}

function resumeToMarkdown(d) {
  const isEn = isEnglishResume(d);
  const b = d.basics || {};
  const colon = isEn ? ': ' : '：';
  const lines = [
    `# ${b.name || ''}`,
    `**${b.tagline || ''}**`,
    `${b.location || ''} | ${b.phone || ''} | ${b.email || ''}${b.github ? ` | ${b.github}` : ''}`,
    '',
    b.summary ? `> ${b.summary}` : '',
    '',
    isEn ? '## Education' : '## 教育经历',
    ...(d.education || []).map((e) => `- **${e.school}** (${e.badge || ''}) | ${e.department} · **${e.major}** | \`${e.date}\``),
    '',
    isEn ? '## Work Experience' : '## 工作经验',
    ...(d.experience || []).flatMap((w) => [
      `### ${w.company} — ${w.role} (\`${w.date}\`)`,
      ...(w.bullets || []).map((li) => `- ${li}`),
      ''
    ]),
    isEn ? '## Selected AI & Engineering Projects' : '## 近期 AI 原生产品与独立工程矩阵',
    ...(d.projects || []).map((p, i) => `${i + 1}. **${p.name}** [${p.badge}] (\`${p.stack}\`)\n   - ${p.description}`),
    '',
    isEn ? '## Technical Skills & Honors' : '## 技术栈与综合能力',
    ...(d.skills || []).map((s) => `- **${s.category}**${colon}${s.items}`)
  ];
  return lines.join('\n');
}

/* ==========================================================================
   Init & Event Wiring
   ========================================================================== */
async function init() {
  // SANNYII Neon-Lime Curtain Wipe (direct timer so background-opened tabs never stall on rAF)
  const curtain = document.getElementById('sannyii-curtain');
  if (curtain) {
    setTimeout(() => curtain.classList.add('is-done'), 260);
  }

  // Apply deep-link parameters (?tpl=04_silicon_bento&lang=en) passed from Page 1 Landing Page
  const params = new URLSearchParams(window.location.search);
  const tplParam = params.get('tpl');
  if (tplParam && TEMPLATES.some((t) => t.id === tplParam)) {
    state.activeTemplate = tplParam;
  }
  const langParam = params.get('lang');
  if (langParam === 'en' && !isEnglishResume(state.resumeData)) {
    if (state.bilingualPair.en) {
      state.resumeData = JSON.parse(JSON.stringify(state.bilingualPair.en));
    } else if (isBuiltInDemoResume(state.resumeData)) {
      state.bilingualPair.zh = JSON.parse(JSON.stringify(DEMO_RESUME_DATA));
      state.bilingualPair.en = JSON.parse(JSON.stringify(DEMO_RESUME_DATA_EN));
      state.resumeData = JSON.parse(JSON.stringify(DEMO_RESUME_DATA_EN));
      saveBilingualPair();
    }
  } else if (langParam === 'zh' && isEnglishResume(state.resumeData)) {
    if (state.bilingualPair.zh) {
      state.resumeData = JSON.parse(JSON.stringify(state.bilingualPair.zh));
    } else if (isBuiltInDemoResume(state.resumeData)) {
      state.resumeData = JSON.parse(JSON.stringify(DEMO_RESUME_DATA));
    }
  }

  renderTemplateButtons();
  populateVisualEditor();
  refreshPreview();
  applyZoom(state.zoom);

  // Detect Local Loopback Server vs Public Subdomain Server vs Pure Static Hosting
  const modePill = document.getElementById('runtime-mode-pill');
  try {
    const resp = await fetch('/api/health');
    if (resp.ok) {
      const health = await resp.json();
      state.serverAvailable = true;
      state.allowServerPathScan = Boolean(health.allowServerPathScan);
      state.hasHeadlessBrowser = Boolean(health.hasHeadlessBrowser);
      state.envAiConfigured = Boolean(health.envAiConfigured);

      if (state.allowServerPathScan) {
        modePill.textContent = health.hasHeadlessBrowser ? 'LOCAL + HEADLESS PDF' : 'LOCAL NODE';
        if (health.defaultWorkspace) {
          document.getElementById('input-dir-path').value = health.defaultWorkspace;
        }
      } else {
        modePill.textContent = health.hasHeadlessBrowser ? 'CLOUD + VECTOR PDF' : 'CLOUD SANDBOX';
        document.getElementById('local-scan-box').classList.add('hidden');
      }
    } else {
      throw new Error('static');
    }
  } catch {
    state.serverAvailable = false;
    state.allowServerPathScan = false;
    modePill.textContent = 'WEB SANDBOX';
    document.getElementById('local-scan-box').classList.add('hidden');
  }

  // Focus Mode Toggle (Collapse Left Sidebar to view Whole A4 Sheet even larger)
  const focusBtn = document.getElementById('btn-focus-mode');
  const focusLabel = document.getElementById('btn-focus-label');
  if (focusBtn) {
    focusBtn.addEventListener('click', () => {
      state.focusMode = !state.focusMode;
      document.body.classList.toggle('focus-mode', state.focusMode);
      focusBtn.classList.toggle('is-active', state.focusMode);
      if (focusLabel) {
        focusLabel.textContent = state.focusMode
          ? (state.lang === 'zh' ? '◧ 展开左栏' : '◧ Sidebar')
          : (state.lang === 'zh' ? '⛶ 宽屏看纸' : '⛶ Expand A4');
      }
      setTimeout(() => {
        if (state.zoom === 'fit') applyZoom('fit');
      }, 300);
    });
  }

  // Real-time ResizeObserver keeps the entire 4-corner A4 sheet 100% fitted across any window proportion
  const viewportEl = document.getElementById('a4-viewport');
  if (viewportEl && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (state.zoom === 'fit') applyZoom('fit');
    });
    ro.observe(viewportEl);
  }
  window.addEventListener('resize', () => {
    if (state.zoom === 'fit') applyZoom('fit');
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${btn.dataset.tab}`));
    });
  });

  // Visual editor bindings
  document.querySelectorAll('.ed-bind').forEach((input) => {
    input.addEventListener('input', () => {
      setByPath(state.resumeData, input.dataset.path, input.value);
      clearOppositeBilingualCache();
      refreshPreview();
    });
  });

  document.getElementById('btn-add-proj').addEventListener('click', () => {
    state.resumeData.projects = state.resumeData.projects || [];
    state.resumeData.projects.push({
      name: '新项目 · 核心定位',
      badge: 'AI 工程',
      stack: 'TypeScript · Python · AI API',
      description: '在此填写该项目的核心技术架构、解决痛点与量化闭环成果。'
    });
    populateVisualEditor();
    refreshPreview();
  });

  document.getElementById('btn-add-exp').addEventListener('click', () => {
    state.resumeData.experience = state.resumeData.experience || [];
    state.resumeData.experience.unshift({
      company: '公司名称',
      role: '职位名称',
      date: '2025.01 – 至今',
      compact: false,
      bullets: ['**核心成果：**在此描述负责的核心系统或业务指标突破。']
    });
    populateVisualEditor();
    refreshPreview();
  });

  // Scan & Compose
  document.getElementById('btn-scan-path').addEventListener('click', handleLocalPathScan);
  document.getElementById('btn-web-picker').addEventListener('click', handleBrowserFolderScan);
  document.getElementById('btn-select-orig').addEventListener('click', () => {
    state.scannedProjects.forEach((p) => { p.selected = p.status !== 'cloned'; });
    renderScannedProjects();
  });
  document.getElementById('btn-select-none').addEventListener('click', () => {
    state.scannedProjects.forEach((p) => { p.selected = false; });
    renderScannedProjects();
  });

  const fileInput = document.getElementById('file-resume');
  fileInput.addEventListener('change', (e) => {
    handleFileUpload(e.target.files?.[0]).catch((err) => showToast(`❌ ${err.message}`, true));
  });

  document.getElementById('btn-compose-fast').addEventListener('click', handleFastCompose);
  document.getElementById('btn-synthesize-ai').addEventListener('click', handleAiSynthesize);
  document.getElementById('btn-translate-resume').addEventListener('click', handleToggleResumeLanguage);
  document.getElementById('btn-translate-step3').addEventListener('click', handleToggleResumeLanguage);

  // JSON tab actions
  document.getElementById('btn-apply-json').addEventListener('click', () => {
    try {
      state.resumeData = JSON.parse(document.getElementById('textarea-json').value);
      clearOppositeBilingualCache();
      populateVisualEditor();
      refreshPreview();
      alert('✅ JSON 已应用并刷新预览！');
    } catch (e) {
      alert(`JSON 语法错误：${e.message}`);
    }
  });
  document.getElementById('btn-copy-json').addEventListener('click', () => {
    navigator.clipboard.writeText(document.getElementById('textarea-json').value);
  });
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state.resumeData = JSON.parse(JSON.stringify(DEMO_RESUME_DATA));
    state.bilingualPair = {
      zh: JSON.parse(JSON.stringify(DEMO_RESUME_DATA)),
      en: JSON.parse(JSON.stringify(DEMO_RESUME_DATA_EN))
    };
    saveBilingualPair();
    populateVisualEditor();
    refreshPreview();
  });

  // Zoom
  document.querySelectorAll('.zoom-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const z = btn.dataset.zoom;
      applyZoom(z === 'fit' ? 'fit' : Number(z));
    });
  });

  // Exports
  document.getElementById('btn-export-pdf').addEventListener('click', handleExportPdf);
  const dd = document.querySelector('.dropdown');
  document.getElementById('btn-more-export').addEventListener('click', (e) => {
    e.stopPropagation();
    dd.classList.toggle('open');
  });
  document.addEventListener('click', () => dd.classList.remove('open'));

  document.getElementById('exp-html').addEventListener('click', () => {
    const html = renderResumeHtml(state.resumeData, state.activeTemplate);
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `resume_${state.activeTemplate}.html`);
  });
  document.getElementById('exp-md').addEventListener('click', () => {
    const md = resumeToMarkdown(state.resumeData);
    downloadBlob(new Blob([md], { type: 'text/markdown;charset=utf-8' }), 'resume.md');
  });
  document.getElementById('exp-json').addEventListener('click', () => {
    const j = JSON.stringify(state.resumeData, null, 2);
    downloadBlob(new Blob([j], { type: 'application/json;charset=utf-8' }), 'resume.json');
  });
  document.getElementById('exp-print').addEventListener('click', triggerBrowserPrint);

  // Studio UI Language switch
  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    document.getElementById('btn-lang').textContent = state.lang === 'zh' ? 'UI: EN' : 'UI: 中文';
    const dict = I18N[state.lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.innerHTML = dict[k];
    });
    if (focusLabel) {
      focusLabel.textContent = state.focusMode
        ? (state.lang === 'zh' ? '◧ 展开左栏' : '◧ Sidebar')
        : (state.lang === 'zh' ? '⛶ 宽屏看纸' : '⛶ Expand A4');
    }
    renderTemplateButtons();
    refreshPreview();
    applyZoom(state.zoom);
  });

  // Settings Modal
  const modal = document.getElementById('settings-modal');
  const provSel = document.getElementById('cfg-provider');
  const urlWrap = document.getElementById('cfg-openai-url-wrap');
  const syncProviderUi = () => {
    urlWrap.classList.toggle('hidden', provSel.value === 'gemini');
  };

  document.getElementById('btn-settings').addEventListener('click', () => {
    provSel.value = state.aiConfig.provider || 'gemini';
    document.getElementById('cfg-base-url').value = state.aiConfig.baseUrl || 'https://api.deepseek.com/v1';
    document.getElementById('cfg-model').value = state.aiConfig.model || 'gemini-2.5-flash';
    document.getElementById('cfg-api-key').value = state.aiConfig.apiKey || '';
    syncProviderUi();
    modal.classList.remove('hidden');
  });
  provSel.addEventListener('change', () => {
    syncProviderUi();
    document.getElementById('cfg-model').value = provSel.value === 'gemini' ? 'gemini-2.5-flash' : 'deepseek-chat';
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('btn-cancel-settings').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('btn-save-settings').addEventListener('click', () => {
    state.aiConfig = {
      provider: provSel.value,
      baseUrl: document.getElementById('cfg-base-url').value.trim(),
      model: document.getElementById('cfg-model').value.trim(),
      apiKey: document.getElementById('cfg-api-key').value.trim()
    };
    localStorage.setItem(STORAGE_AI_CFG_KEY, JSON.stringify(state.aiConfig));
    modal.classList.add('hidden');
    showToast('✅ AI 模型配置已保存在本地浏览器！');
  });
}

init();
