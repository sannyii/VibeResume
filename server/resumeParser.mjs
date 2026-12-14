import mammoth from 'mammoth';
import { extractText } from 'unpdf';

/**
 * Extracts raw plain text from an uploaded PDF, DOCX, Markdown, or TXT buffer.
 */
export async function extractResumeTextFromBuffer(buffer, filename = '') {
  const lower = filename.toLowerCase();

  if (lower.endsWith('.pdf')) {
    const uint8 = new Uint8Array(buffer);
    const { text } = await extractText(uint8, { mergePages: true });
    return Array.isArray(text) ? text.join('\n') : String(text || '');
  }

  if (lower.endsWith('.docx')) {
    const result = await mammoth.extractRawText({ buffer });
    return String(result.value || '');
  }

  return buffer.toString('utf8');
}

/**
 * Zero-Key Smart Heuristic Composer:
 * Combines extracted old resume text + scanned local project metadata into VibeResume's canonical ResumeData JSON
 * so users get an instant, rich single-page A4 resume even BEFORE configuring an LLM API key!
 */
export function buildHeuristicResume(oldResumeText = '', scannedProjects = [], existingResume = null) {
  const activeProjects = scannedProjects.filter((p) => p.selected !== false);

  // Base structure (preserve existing profile/education/work if user didn't upload a new oldResumeText)
  const base = existingResume
    ? JSON.parse(JSON.stringify(existingResume))
    : {
        basics: {
          name: '你的姓名',
          nameEn: 'YOUR NAME',
          tagline: 'AI 原生全栈构建者 · 产品与工程负责人',
          location: '北京 / 远程',
          phone: '13800000000',
          email: 'builder@example.com',
          github: 'github.com/yourname',
          summary: ''
        },
        kpis: [],
        education: [],
        experience: [],
        projects: [],
        skills: []
      };

  // Parse basic fields from oldResumeText if provided
  if (oldResumeText && oldResumeText.trim().length > 20) {
    const text = oldResumeText.replace(/\r/g, '');
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

    // Email, Phone, GitHub
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) base.basics.email = emailMatch[0];

    const phoneMatch = text.match(/(?:1[3-9]\d[\s-]?\d{4}[\s-]?\d{4})/);
    if (phoneMatch) base.basics.phone = phoneMatch[0].replace(/[\s-]/g, '');

    const ghMatch = text.match(/github\.com\/[a-zA-Z0-9_-]+/i);
    if (ghMatch) base.basics.github = ghMatch[0];

    const cityMatch = text.match(/\b(北京|上海|深圳|杭州|广州|成都|武汉|南京|苏州|新加坡|硅谷)\b/);
    if (cityMatch) base.basics.location = cityMatch[1];

    // First clean short Chinese name line or Markdown H1
    for (const l of lines.slice(0, 6)) {
      const h1 = l.replace(/^#\s*/, '').trim();
      if (/^[\u4e00-\u9fa5]{2,4}$/.test(h1) && !/简历|教育|经历|工作|项目/.test(h1)) {
        base.basics.name = h1;
        break;
      }
    }
  }

  // Synthesize crisp 8-card (or up to 8) project entries from activeProjects
  if (activeProjects.length > 0) {
    const topProjects = activeProjects.slice(0, 8);
    base.projects = topProjects.map((proj) => {
      const rawTitle = (proj.title || proj.name).replace(/\s*[（(]V?\d+\.\d+.*?[)）]\s*/gi, '').trim();
      const shortTitle = rawTitle.length > 24 ? rawTitle.slice(0, 24) : rawTitle;
      const category = inferCategoryBadge(proj);
      const stackLine = (proj.techStack && proj.techStack.length > 0 ? proj.techStack : ['TypeScript', 'AI API', 'Full-Stack']).slice(0, 5).join(' · ');

      let desc = '';
      if (proj.tagline && proj.highlights?.length > 0) {
        desc = `${proj.tagline.replace(/[。.;；]+$/, '')}；${proj.highlights.slice(0, 2).join('；')}`;
      } else if (proj.tagline) {
        desc = proj.tagline;
      } else if (proj.highlights?.length > 0) {
        desc = proj.highlights.slice(0, 3).join('；');
      } else {
        desc = `独立完成 ${proj.name} 的架构设计、核心功能研发与本地/云端自动化部署交付。`;
      }

      // Trim cleanly to ~115-135 Chinese chars for balanced 3-4 line cards
      if (desc.length > 132) {
        desc = `${desc.slice(0, 130).replace(/[，、；,;.\s]+$/, '')}。`;
      } else if (!/[。.!！]$/.test(desc)) {
        desc += '。';
      }

      return {
        name: shortTitle,
        badge: category,
        stack: stackLine,
        description: desc,
        sourceDir: proj.relativePath
      };
    });

    // Update KPI & summary if needed
    const allStacks = [...new Set(activeProjects.flatMap((p) => p.techStack || []))];
    if (!base.basics.summary || base.basics.summary.length < 25) {
      base.basics.summary = `具备扎实的全栈工程架构与 AI-Native 产品独立交付能力，近期围绕多模态应用、自动化智能体与跨端商业化独立构建了 ${activeProjects.length} 个完整工程系统（覆盖 ${allStacks.slice(0, 6).join('、')} 等技术栈），擅长打通从需求定义、全栈研发到云端部署闭环。`;
    }
  }

  return base;
}

function inferCategoryBadge(proj) {
  const blob = `${proj.name} ${proj.title} ${proj.tagline} ${(proj.techStack || []).join(' ')}`;
  if (/Chrome|MV3|插件|SaaS|Creem/i.test(blob)) return '海外 SaaS';
  if (/小程序|微信|XPay|虚拟支付/i.test(blob)) return '微信商业闭环';
  if (/Remotion|YouTube|视频|TTS|Voice/i.test(blob)) return '程序化音视频';
  if (/DSP|MediaPipe|测谎|微表情|多模态/i.test(blob)) return '多模态系统';
  if (/Polymarket|Binance|量化|交易|Orderbook|做市/i.test(blob)) return '量化与盘口';
  if (/Three\.js|WebGL|GLSL|Rive|Arena|评测/i.test(blob)) return '评测与图形';
  if (/OpenClaw|X-Auto|自动化|Agent/i.test(blob)) return 'Agent 自动化';
  if (/写作|小说|记忆|思想家|知识/i.test(blob)) return '上下文工程';
  return 'AI 原生工程';
}
