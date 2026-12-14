import http from 'node:http';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { scanDirectories } from './scanner.mjs';
import { extractResumeTextFromBuffer, buildHeuristicResume } from './resumeParser.mjs';
import { synthesizeResumeWithAI, translateResumeWithAI } from './aiSynthesizer.mjs';
import { findHeadlessBrowser, renderHtmlToPdfBuffer } from './pdfExporter.mjs';
import { renderResumeHtml, TEMPLATES } from '../public/templates.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// Load optional .env without external dotenv dependency
function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fsSync.existsSync(envPath)) return;
  const content = fsSync.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function isLocalLoopbackRequest(req) {
  if (process.env.PUBLIC_WEB_MODE === '1') return false;
  if (req.headers['x-forwarded-for'] || req.headers['cf-connecting-ip']) return false;
  const remote = req.socket?.remoteAddress || '';
  const isLoopbackIp =
    remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
  const hostHeader = String(req.headers.host || '').split(':')[0].toLowerCase();
  const isLocalHost =
    hostHeader === '127.0.0.1' || hostHeader === 'localhost' || hostHeader === '[::1]';
  return isLoopbackIp && isLocalHost;
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

// Bounded sliding-window per-IP rate limiter for API mutations (protects CPU/RAM on shared servers)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_POSTS_PER_MIN = Number(process.env.RATE_LIMIT_PER_MIN || 25);
const rateBuckets = new Map();

function getClientIp(req) {
  const cfIp = req.headers['cf-connecting-ip'];
  if (typeof cfIp === 'string' && cfIp.trim()) return cfIp.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[0];
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(req) {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets) {
      if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k);
    }
  }
  const ip = getClientIp(req);
  const entry = rateBuckets.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_MAX_POSTS_PER_MIN;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const IS_PUBLIC_MODE = process.env.PUBLIC_WEB_MODE === '1';

async function readJsonBody(req, maxBytes = IS_PUBLIC_MODE ? 6 * 1024 * 1024 : 15 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error(`请求体超出安全大小限制 (${Math.round(maxBytes / 1024 / 1024)}MB)`);
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

// Dynamically infer sensible default workspace (e.g. parent Projects directory) without hardcoding any username
function detectDefaultWorkspace() {
  const parent1 = path.resolve(ROOT_DIR, '..');
  const parent2 = path.resolve(ROOT_DIR, '..', '..');
  if (path.basename(parent1).toLowerCase() === 'resume') {
    return parent2;
  }
  return parent1;
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = urlObj.pathname;

    if (pathname.startsWith('/api/') && req.method === 'POST' && !checkRateLimit(req)) {
      return sendJson(res, 429, { ok: false, error: '请求过于频繁，请稍后再试 (Rate limit exceeded)' });
    }

    // API Routes
    if (pathname === '/api/health' && req.method === 'GET') {
      const browserBin = await findHeadlessBrowser();
      const localLoopback = isLocalLoopbackRequest(req);
      const allowServerKey = localLoopback || process.env.ALLOW_PUBLIC_SERVER_AI_KEY === '1';
      return sendJson(res, 200, {
        ok: true,
        mode: localLoopback ? 'local-server' : 'public-server',
        allowServerPathScan: localLoopback,
        hasHeadlessBrowser: Boolean(browserBin),
        defaultWorkspace: localLoopback ? detectDefaultWorkspace() : '',
        templates: TEMPLATES,
        envAiConfigured: allowServerKey && Boolean(
          process.env.GEMINI_API_KEY ||
          process.env.OPENAI_API_KEY ||
          /localhost|127\.0\.0\.1/.test(process.env.OPENAI_BASE_URL || '')
        )
      });
    }

    if (pathname === '/api/scan-path' && req.method === 'POST') {
      if (!isLocalLoopbackRequest(req)) {
        return sendJson(res, 403, {
          ok: false,
          error: '公网子域名模式下已隔离服务器目录，请点击「浏览器授权选本地文件夹」直接扫描你自己的电脑。'
        });
      }
      const body = await readJsonBody(req);
      const rawPaths = Array.isArray(body.paths)
        ? body.paths
        : String(body.path || '').split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);

      if (rawPaths.length === 0) {
        return sendJson(res, 400, { ok: false, error: '请输入至少一个本地项目目录路径' });
      }

      const result = await scanDirectories(rawPaths, {
        githubHandle: body.githubHandle || '',
        previousFingerprints: body.previousFingerprints || {}
      });
      return sendJson(res, 200, { ok: true, ...result });
    }

    if (pathname === '/api/parse-resume' && req.method === 'POST') {
      const body = await readJsonBody(req);
      if (!body.base64) {
        return sendJson(res, 400, { ok: false, error: '缺少上传文件内容' });
      }
      const fname = String(body.filename || 'resume.txt');
      if (!/\.(pdf|docx|md|txt|json)$/i.test(fname)) {
        return sendJson(res, 400, { ok: false, error: '仅支持解析 .pdf / .docx / .md / .txt / .json 简历文件' });
      }
      const buffer = Buffer.from(body.base64, 'base64');
      const text = await extractResumeTextFromBuffer(buffer, fname);
      return sendJson(res, 200, {
        ok: true,
        filename: body.filename,
        charCount: text.length,
        text
      });
    }

    if (pathname === '/api/compose-heuristic' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const resumeData = buildHeuristicResume(
        body.oldResumeText || '',
        body.projects || [],
        body.currentResume || null
      );
      return sendJson(res, 200, { ok: true, resumeData });
    }

    if (pathname === '/api/synthesize' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const allowEnvKey = isLocalLoopbackRequest(req) || process.env.ALLOW_PUBLIC_SERVER_AI_KEY === '1';
      const selectedProjects = (body.projects || []).filter((p) => p.selected !== false);
      if (selectedProjects.length === 0 && !body.oldResumeText) {
        return sendJson(res, 400, { ok: false, error: '请至少勾选一个项目或上传旧简历文本' });
      }
      const resumeData = await synthesizeResumeWithAI({
        oldResumeText: body.oldResumeText || '',
        selectedProjects,
        targetRole: body.targetRole || '',
        customInstruction: body.customInstruction || '',
        currentResume: body.currentResume || null,
        aiConfig: { ...(body.aiConfig || {}), allowEnvFallback: allowEnvKey }
      });
      return sendJson(res, 200, { ok: true, resumeData });
    }

    if (pathname === '/api/translate' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const allowEnvKey = isLocalLoopbackRequest(req) || process.env.ALLOW_PUBLIC_SERVER_AI_KEY === '1';
      if (!body.resumeData) {
        return sendJson(res, 400, { ok: false, error: '缺少待翻译的简历数据' });
      }
      const resumeData = await translateResumeWithAI({
        resumeData: body.resumeData,
        targetLang: body.targetLang || 'en',
        aiConfig: { ...(body.aiConfig || {}), allowEnvFallback: allowEnvKey }
      });
      return sendJson(res, 200, { ok: true, resumeData });
    }

    if (pathname === '/api/export-pdf' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const validTpl = TEMPLATES.some((t) => t.id === body.templateId)
        ? body.templateId
        : '01_modern_blue';
      // Security: Always render HTML server-side via escapeHtml-protected templates; never execute raw client HTML in Headless Chrome
      const html = renderResumeHtml(body.resumeData || {}, validTpl);
      const pdfBuffer = await renderHtmlToPdfBuffer(html);

      const safeName = encodeURIComponent(
        `${String(body.resumeData?.basics?.name || 'VibeResume').slice(0, 40)}_${validTpl}.pdf`
      );
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="resume.pdf"; filename*=UTF-8''${safeName}`,
        'Content-Length': pdfBuffer.length
      });
      return res.end(pdfBuffer);
    }

    // Static Files from public/ (/ -> index.html Page 1 Landing, /studio -> studio.html Page 2 Workbench)
    const relPath =
      pathname === '/'
        ? 'index.html'
        : pathname === '/studio' || pathname === '/studio/'
          ? 'studio.html'
          : pathname.replace(/^\/+/, '');
    const safeTarget = path.normalize(path.join(PUBLIC_DIR, relPath));
    if (!safeTarget.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    const stat = await fs.stat(safeTarget).catch(() => null);
    if (!stat || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }

    const ext = path.extname(safeTarget).toLowerCase();
    const content = await fs.readFile(safeTarget);
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'no-cache'
    });
    return res.end(content);
  } catch (err) {
    console.error('[VibeResume Server Error]', err);
    return sendJson(res, 500, { ok: false, error: err.message || '服务器内部错误' });
  }
});

server.requestTimeout = 50_000;
server.headersTimeout = 15_000;

const PORT = Number(process.env.PORT || 3721);
const HOST = process.env.HOST || '127.0.0.1';

server.listen(PORT, HOST, () => {
  console.log(`\n✨ VibeResume Studio is live at: http://${HOST}:${PORT}`);
  console.log(`🛡️  Zero-Secret Read-Only Scanner active (.env / *.key / ssh physically isolated)\n`);
});
