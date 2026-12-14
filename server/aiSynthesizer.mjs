import { redactSecrets } from './scanner.mjs';

const SYSTEM_PROMPT = `你是一位顶尖科技与工程简历架构师（VibeResume Engine）。
你的任务是：结合用户的【旧简历原文】与【本地真实自研项目元数据（只读脱敏摘要）】，为用户重塑一份高信息密度、零水分、严格适配单页 A4 排版的中文简历结构化 JSON。

必须严格遵守以下铁律：
1. 【事实绝对保真】：姓名（特别注意同音字，如“王骁”绝不可写成“王晓”）、电话、邮箱、学校、院系、专业、起止年月、曾任职公司、职位、专利/软著/奖项数字必须 100% 忠于旧简历原文，严禁篡改或捏造。
2. 【项目矩阵提炼（最多 8 张代表卡片）】：
   - 若自研项目超过 8 个，可将强关联项目合并（如 "PolyProbe & DigitalCoin · 预测市场与量化系统"），保证输出 6~8 张高含金量项目卡片（偶数张最利于双栏满版对齐）。
   - 每张卡片字段要求：
     - name: "项目名 · 一句话定位"（总长严格 <= 21 个字符，确保单行不换行）
     - badge: 2~5 字领域标签（如 "Agent 自动化"、"海外 SaaS"、"多模态 DSP"、"程序化视频"、"量化与盘口"）
     - stack: "核心技术栈1 · 技术栈2 · 技术栈3 · 技术栈4"（总长 <= 54 字符，确保单行）
     - description: 95~122 个汉字的高密度技术与产品闭环描述，可用 **重点词** 包裹 1~2 处核心指标或架构亮点，严禁空洞套话（如“赋能/抓手”）。
3. 【工作经历分级】：
   - 最近 2 段核心工作各保留 2~3 条高密度要点（每条 85~115 字，可用 **加粗** 突出量化成果与奖项）；
   - 更早期的次要工作精炼为 1 段 40~58 字的紧凑概述（标记 compact: true）。
4. 【输出格式】：仅输出合法 JSON，不要输出任何 Markdown 代码块包裹或额外解释。JSON Schema 如下：
{
  "basics": {
    "name": "姓名",
    "nameEn": "拼音大写如 WANG XIAO",
    "tagline": "核心定位1 · 核心定位2 · 核心定位3（<=28字）",
    "location": "城市",
    "phone": "手机号",
    "email": "邮箱",
    "github": "github.com/xxx",
    "summary": "120~155字复合竞争力综述，可用 **加粗** 强调核心背景与成果。"
  },
  "kpis": [
    { "num": "核心指标标题(<=10字)", "label": "支撑说明(<=18字)" }
  ],
  "education": [
    { "school": "学校", "badge": "硕士 · 985 / 双一流", "department": "学院/学部", "major": "专业", "date": "2012.09 – 2015.06" }
  ],
  "experience": [
    {
      "company": "公司全称",
      "role": "职位与职责简述",
      "date": "2025.03 – 2026.06",
      "compact": false,
      "bullets": ["**要点标题：**具体内容..."]
    }
  ],
  "projects": [
    {
      "name": "项目名 · 简短定位",
      "badge": "领域短标签",
      "stack": "Tech1 · Tech2 · Tech3 · Tech4",
      "description": "95~122字架构、核心算法/工程亮点与商业闭环描述。"
    }
  ],
  "honors": [
    "**奖项或认证名称**（补充说明）"
  ],
  "skills": [
    { "category": "分类名（如 AI 原生研发与 Agent 编排）", "items": "具体工具与能力描述" }
  ]
}`;

function extractJsonObject(rawText) {
  const cleaned = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI 返回的内容无法解析为有效 JSON');
  }
}

const ALLOWED_PUBLIC_AI_HOSTS = new Set([
  'generativelanguage.googleapis.com',
  'api.deepseek.com',
  'api.openai.com',
  'openrouter.ai',
  'api.x.ai',
  'api.anthropic.com',
  'dashscope.aliyuncs.com',
  'api.moonshot.cn',
  'open.bigmodel.cn',
  'api.siliconflow.cn',
  'api.groq.com',
  'api.together.xyz',
  'api.mistral.ai'
]);

function validateSafeAiBaseUrl(rawBaseUrl, allowLocalLoopback = false) {
  let parsed;
  try {
    parsed = new URL(rawBaseUrl);
  } catch {
    throw new Error('无效的 AI Base URL 格式');
  }

  if (parsed.username || parsed.password) {
    throw new Error('安全拦截：Base URL 不允许包含认证凭据');
  }

  const host = parsed.hostname.toLowerCase();
  const isLoopback = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';

  if (allowLocalLoopback && isLoopback && (parsed.protocol === 'http:' || parsed.protocol === 'https:')) {
    return parsed.toString().replace(/\/+$/, '');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('安全策略拦截：公网模式下 AI 接口必须使用 HTTPS 加密协议');
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('安全策略拦截：公网模式下仅允许标准 443 HTTPS 端口');
  }

  const extraHosts = String(process.env.EXTRA_ALLOWED_AI_HOSTS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const allowed = ALLOWED_PUBLIC_AI_HOSTS.has(host) || extraHosts.includes(host);
  if (!allowed) {
    throw new Error(
      `安全策略拦截：当前公网服务仅允许主流官方大模型域名 (${host} 未在白名单内)；如需自定义网关请在纯前端静态模式或本机运行。`
    );
  }

  return parsed.toString().replace(/\/+$/, '');
}

async function callJsonLlm({ systemPrompt, userPrompt, aiConfig = {}, temperature = 0.35 }) {
  const allowEnv = aiConfig.allowEnvFallback !== false;
  const provider = (aiConfig.provider || (allowEnv ? process.env.AI_PROVIDER : '') || 'gemini').toLowerCase();

  if (provider === 'gemini') {
    const apiKey = (aiConfig.apiKey || (allowEnv ? process.env.GEMINI_API_KEY : '') || '').trim();
    const model = (aiConfig.model || (allowEnv ? process.env.GEMINI_MODEL : '') || 'gemini-2.5-flash').trim();
    if (!/^[A-Za-z0-9._-]{2,64}$/.test(model)) {
      throw new Error('无效的 Gemini 模型名称格式');
    }
    if (!apiKey) {
      throw new Error('MISSING_API_KEY: 未配置 GEMINI_API_KEY。请在右上角「⚙ AI 设置」填入你的 API Key（仅保存在本地浏览器）。');
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(45000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Gemini API 请求失败 (${resp.status}): ${errText.slice(0, 280)}`);
    }

    const data = await resp.json();
    const rawContent = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return extractJsonObject(rawContent);
  }

  // OpenAI-compatible provider (DeepSeek / OpenAI / xAI / OpenRouter / local Ollama when allowEnv=true)
  const rawBaseUrl = (aiConfig.baseUrl || (allowEnv ? process.env.OPENAI_BASE_URL : '') || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
  const baseUrl = validateSafeAiBaseUrl(rawBaseUrl, allowEnv);
  const apiKey = (aiConfig.apiKey || (allowEnv ? process.env.OPENAI_API_KEY : '') || '').trim();
  const model = (aiConfig.model || (allowEnv ? process.env.OPENAI_MODEL : '') || 'deepseek-chat').trim();

  const isLocalOllama = allowEnv && /localhost|127\.0\.0\.1/.test(baseUrl);
  if (!apiKey && !isLocalOllama) {
    throw new Error('MISSING_API_KEY: 未配置 API Key。请在右上角「⚙ AI 设置」填入 Key。');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const resp = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(45000),
    headers,
    body: JSON.stringify({
      model,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`AI 接口请求失败 (${resp.status}): ${errText.slice(0, 280)}`);
  }

  const data = await resp.json();
  const rawContent = data?.choices?.[0]?.message?.content || '';
  return extractJsonObject(rawContent);
}

const TRANSLATE_TO_EN_PROMPT = `You are an elite Silicon Valley & Academic CS Resume Editor (VibeResume Bilingual Engine).
Translate and localize the provided structured resume JSON into authentic, high-impact, idiomatic US Tech / Academic English strictly calibrated to fit a SINGLE A4 page.

STRICT RULES:
1. [100% Factual Fidelity]: Keep all dates, phone numbers, email, GitHub handles, metrics, percentages, patent/copyright counts, company facts, university names, and project code-names 100% faithful. Never invent numbers.
2. [Idiomatic Silicon Valley & Academic Tone — Zero Chinglish]:
   - Rewrite bullets and project descriptions with strong engineering action verbs (Architected, Engineered, Spearheaded, Built, Designed, Optimized).
   - Convert Chinese degree/tier terms naturally (e.g., "硕士" -> "M.S.", "本科" -> "B.S." or "B.Eng.", "985 / 双一流" -> "Top-985 / Double First-Class").
   - Set "basics.name" to clean Title Case English name (use "basics.nameEn" converted to Title Case such as "Wang Xiao", or standard Pinyin if nameEn is empty), and keep "basics.nameEn" in UPPERCASE.
3. [Single-Page A4 Length Calibration]:
   - Top-level "lang" MUST be "en".
   - basics.tagline: <= 72 chars (e.g. "AI-Native Full-Stack Engineer · Indie Builder · Distributed Systems").
   - basics.summary: 320–440 chars (50–68 words), keeping 1–2 **bold** key strengths.
   - kpis: keep same count (up to 4), num <= 20 chars, label <= 31 chars.
   - projects: keep exact same array length and order:
     - name: "ProjectName · Crisp Hook" (<= 33 chars so single-line card headers never clip)
     - badge: concise domain tag <= 15 chars (e.g. "Global SaaS", "Agent Ops", "Multimodal DSP", "Video Engine", "Quant & L2")
     - stack: "Tech1 · Tech2 · Tech3 · Tech4" (<= 56 chars)
     - description: 205–275 chars (30–40 words), keeping **bold** around 1–2 core technical highlights or metrics.
   - experience: keep exact same array length, order, and "compact" boolean:
     - For compact: false -> keep exact bullet count, each bullet 195–270 chars ("**Bold Lead:** Action verb...").
     - For compact: true -> 1 concise sentence of 95–150 chars.
   - honors & skills: idiomatic, concise English preserving exact JSON structure.
4. Output ONLY valid JSON matching the exact input schema with "lang": "en". No markdown fences.`;

const TRANSLATE_TO_ZH_PROMPT = `你是一位顶尖科技与工程简历架构师（VibeResume 双语引擎）。
请将输入的英文简历结构化 JSON 精准转化为地道、高信息密度、零翻译腔、严格适配单页 A4 排版的中文技术简历 JSON。
要求：
1. 顶层设置 "lang": "zh"，保留全部真实指标、日期、邮箱、电话、GitHub、专利与项目代号，严禁篡改事实。
2. 项目卡片 name 控制在 21 字以内（"项目名 · 简短定位"），badge 2~5 字，description 95~122 个汉字并用 **加粗** 突出 1~2 处架构亮点。
3. 严禁机器直译腔，仅输出合法 JSON，不带 Markdown 代码块。`;

export async function synthesizeResumeWithAI({
  oldResumeText = '',
  selectedProjects = [],
  targetRole = '',
  customInstruction = '',
  currentResume = null,
  aiConfig = {}
}) {
  const provider = (aiConfig.provider || process.env.AI_PROVIDER || 'gemini').toLowerCase();

  const projectDigest = selectedProjects.map((p, idx) => ({
    index: idx + 1,
    dir: p.relativePath || p.name,
    title: p.title || p.name,
    techStack: p.techStack || [],
    tagline: p.tagline || '',
    highlights: p.highlights || [],
    readmeSnippet: redactSecrets((p.docExcerpt || '').slice(0, 1400))
  }));

  const userPrompt = [
    targetRole ? `【目标投递方向】：${targetRole}` : '',
    customInstruction ? `【用户定制要求】：${customInstruction}` : '',
    oldResumeText
      ? `【用户旧简历原文】：\n${redactSecrets(oldResumeText.slice(0, 12000))}`
      : currentResume
        ? `【当前基础简历 JSON（请保留其中的真实个人信息、学历与工作经历，重点融合下方最新项目）】：\n${JSON.stringify(currentResume, null, 2)}`
        : '【未提供旧简历原文，请仅基于下方项目生成项目与技能，并在姓名/学历处保留清晰占位符供用户修改】',
    `【扫描到的本地自研项目列表（共 ${projectDigest.length} 个）】：\n${JSON.stringify(projectDigest, null, 2)}`
  ]
    .filter(Boolean)
    .join('\n\n');

  const result = await callJsonLlm({
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    aiConfig,
    temperature: 0.35
  });
  result.lang = result.lang || 'zh';
  return result;
}

export async function translateResumeWithAI({
  resumeData,
  targetLang = 'en',
  aiConfig = {}
}) {
  if (!resumeData || typeof resumeData !== 'object') {
    throw new Error('缺少待翻译的简历数据');
  }
  const normalizedTarget = targetLang === 'zh' ? 'zh' : 'en';
  const systemPrompt = normalizedTarget === 'en' ? TRANSLATE_TO_EN_PROMPT : TRANSLATE_TO_ZH_PROMPT;
  const sanitizedPayload = redactSecrets(JSON.stringify(resumeData, null, 2));
  const userPrompt = normalizedTarget === 'en'
    ? `Translate and localize this resume JSON into an authentic single-page English tech resume ("lang": "en"):\n\n${sanitizedPayload}`
    : `将以下英文简历 JSON 转化为地道高密度的单页中文技术简历（"lang": "zh"）：\n\n${sanitizedPayload}`;

  const translated = await callJsonLlm({
    systemPrompt,
    userPrompt,
    aiConfig,
    temperature: 0.25
  });
  translated.lang = normalizedTarget;
  return translated;
}
