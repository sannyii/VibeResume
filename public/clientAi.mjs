/**
 * Browser-Direct BYOK LLM Client for Pure-Static Hosting (e.g. Cloudflare Pages / Vercel Static on viberesume.sannyii.com).
 * API Keys stay 100% inside the visitor's browser localStorage and connect directly to Gemini or OpenAI-compatible endpoints.
 */

function scrubInlineTokens(text = '') {
  return String(text || '')
    .replace(/\b(sk-[A-Za-z0-9_-]{16,})\b/g, '[REDACTED_KEY]')
    .replace(/\b(AIzaSy[A-Za-z0-9_-]{25,})\b/g, '[REDACTED_GEMINI_KEY]')
    .replace(/\b(gh[pousr]_[A-Za-z0-9]{20,})\b/g, '[REDACTED_GH_TOKEN]');
}

function parseJsonResponse(rawText = '') {
  const cleaned = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI 返回内容无法解析为合法 JSON');
  }
}

async function callBrowserLlm({ systemPrompt, userPrompt, aiConfig = {}, temperature = 0.3 }) {
  const provider = (aiConfig.provider || 'gemini').toLowerCase();
  const apiKey = (aiConfig.apiKey || '').trim();

  if (provider === 'gemini') {
    if (!apiKey) {
      throw new Error('MISSING_API_KEY: 请先在右上角「AI 设置」填入你的 Gemini API Key（仅保存在你的本地浏览器）。');
    }
    const model = (aiConfig.model || 'gemini-2.5-flash').trim();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature, responseMimeType: 'application/json' }
      })
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Gemini API 请求失败 (${resp.status}): ${errText.slice(0, 220)}`);
    }
    const data = await resp.json();
    const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return parseJsonResponse(raw);
  }

  const baseUrl = (aiConfig.baseUrl || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
  const model = (aiConfig.model || 'deepseek-chat').trim();
  const isLocalOllama = /localhost|127\.0\.0\.1/.test(baseUrl);
  if (!apiKey && !isLocalOllama) {
    throw new Error('MISSING_API_KEY: 请先在右上角「AI 设置」填入你的 API Key（仅存于本机浏览器）。');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const resp = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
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
    throw new Error(`AI 请求失败 (${resp.status}): ${errText.slice(0, 220)}`);
  }
  const data = await resp.json();
  return parseJsonResponse(data?.choices?.[0]?.message?.content || '');
}

const SYNTH_PROMPT_ZH = `你是一位顶尖科技与工程简历架构师（VibeResume Engine）。
结合用户的旧简历文本与自研项目元数据，重塑一份严格适配单页 A4 的高密度中文简历 JSON（顶层带 "lang": "zh"）。
严禁篡改真实姓名、学校、公司、时间与奖项数字；提取 6~8 张代表项目卡片（name <= 21字，badge <= 5字，stack <= 54字，description 95~122字并可用 **加粗** 突出核心指标）。仅输出合法 JSON。`;

const TRANS_EN_PROMPT = `You are an elite Silicon Valley & Academic CS Resume Editor.
Translate and localize the structured resume JSON into authentic US Tech / Academic English calibrated for 1 single A4 page ("lang": "en").
Keep 100% factual fidelity. Use strong action verbs (Architected, Engineered, Spearheaded, Built). Set basics.name to Title Case English name, project name <= 33 chars, badge <= 15 chars, description 205–270 chars with **bold** highlights, kpi label <= 31 chars. Output ONLY valid JSON.`;

const TRANS_ZH_PROMPT = `将输入的英文简历 JSON 转化为地道、高密度、零翻译腔的单页 A4 中文技术简历 JSON（"lang": "zh"，项目 name <= 21字，description 95~122字）。仅输出合法 JSON。`;

export async function browserSynthesizeResume({
  oldResumeText = '',
  selectedProjects = [],
  targetRole = '',
  customInstruction = '',
  currentResume = null,
  aiConfig = {}
}) {
  const digest = selectedProjects.map((p, i) => ({
    index: i + 1,
    dir: p.relativePath || p.name,
    title: p.title || p.name,
    techStack: p.techStack || [],
    tagline: p.tagline || '',
    highlights: p.highlights || [],
    readmeSnippet: scrubInlineTokens((p.docExcerpt || '').slice(0, 1200))
  }));
  const userPrompt = [
    targetRole ? `【目标岗位】：${targetRole}` : '',
    customInstruction ? `【定制指令】：${customInstruction}` : '',
    oldResumeText
      ? `【旧简历原文】：\n${scrubInlineTokens(oldResumeText.slice(0, 10000))}`
      : `【当前简历底座 JSON】：\n${JSON.stringify(currentResume || {}, null, 2)}`,
    `【自研项目列表】：\n${JSON.stringify(digest, null, 2)}`
  ].filter(Boolean).join('\n\n');

  const res = await callBrowserLlm({ systemPrompt: SYNTH_PROMPT_ZH, userPrompt, aiConfig, temperature: 0.35 });
  res.lang = res.lang || 'zh';
  return res;
}

export async function browserTranslateResume({ resumeData, targetLang = 'en', aiConfig = {} }) {
  const norm = targetLang === 'zh' ? 'zh' : 'en';
  const res = await callBrowserLlm({
    systemPrompt: norm === 'en' ? TRANS_EN_PROMPT : TRANS_ZH_PROMPT,
    userPrompt: scrubInlineTokens(JSON.stringify(resumeData, null, 2)),
    aiConfig,
    temperature: 0.25
  });
  res.lang = norm;
  return res;
}
