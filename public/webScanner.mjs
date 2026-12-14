/**
 * Pure Browser Read-Only Directory Scanner (File System Access API: window.showDirectoryPicker)
 * Enables VibeResume to work 100% client-side when deployed as a static Web SaaS!
 * Physically skips .env, *.key, *.pem, ssh/, node_modules/, .git/ credentials.
 */

const BLOCKED_DIRS = new Set([
  'ssh', '.ssh', '.gnupg', '.aws', '.config',
  'secrets', 'secret', 'keys', 'private', 'credentials', 'wallets',
  'node_modules', '.git', '.svn', '.hg',
  '.venv', 'venv', 'env', '__pycache__',
  'dist', 'build', 'out', '.next', '.nuxt', '.turbo', '.cache', 'coverage'
]);

const THIRD_PARTY_CONTAINER = /^(githubcollects|forks|clones|third[_-]?party|vendor|collections)$/i;
const BLOCKED_FILE_REGEX = /(^\.env(\..+)?$|\.(key|pem|p12|pfx|crt|cer|der|kdbx|sqlite|db|duckdb)$|(secret|password|passwd|credential|token|cookie|mnemonic|助记词|私钥|密钥|api[-_]?key|id_rsa|id_ed25519))/i;
const DOC_CANDIDATES = ['README.zh-CN.md', 'README_CN.md', 'README.md', 'readme.md', 'AGENTS.md'];
const MARKERS = ['package.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml', 'go.mod', 'project.config.json', 'manifest.json', 'vite.config.ts', 'vite.config.js', 'next.config.ts', 'next.config.js', 'remotion.config.ts'];

function redact(text = '') {
  return text
    .replace(/\b(sk-[a-zA-Z0-9_-]{16,})\b/g, '[REDACTED_KEY]')
    .replace(/\b(AIzaSy[a-zA-Z0-9_-]{25,})\b/g, '[REDACTED_GCP_KEY]')
    .replace(/\b(gh[pousr]_[a-zA-Z0-9]{20,})\b/g, '[REDACTED_GH_TOKEN]')
    .replace(/((?:API_KEY|SECRET|TOKEN|PASSWORD|APPSECRET)\s*[=:]\s*)([^\s'"`\n]{8,})/gi, '$1[REDACTED]');
}

async function readSafeFile(dirHandle, name, maxChars = 16000) {
  if (BLOCKED_FILE_REGEX.test(name)) return '';
  try {
    const fileHandle = await dirHandle.getFileHandle(name);
    const file = await fileHandle.getFile();
    const slice = file.slice(0, maxChars * 3);
    const raw = await slice.text();
    return redact(raw.slice(0, maxChars));
  } catch {
    return '';
  }
}

async function listEntries(dirHandle) {
  const entries = [];
  for await (const [name, handle] of dirHandle.entries()) {
    if (name === '.DS_Store' || name === 'Thumbs.db') continue;
    entries.push({ name, kind: handle.kind, handle });
  }
  return entries;
}

function inferStack(pkgText, pyText, names, docText) {
  const stack = new Set();
  const blob = `${pkgText}\n${pyText}`;
  if (/"next"/i.test(pkgText)) stack.add('Next.js');
  else if (/"react"/i.test(pkgText)) stack.add('React');
  if (/"vue"/i.test(pkgText)) stack.add('Vue');
  if (/"remotion"/i.test(pkgText)) stack.add('Remotion');
  if (/"three"/i.test(pkgText)) stack.add('Three.js / WebGL');
  if (/@rive-app/i.test(pkgText)) stack.add('Rive WASM');
  if (/"hono"/i.test(pkgText)) stack.add('Hono');
  if (/cloudflare|wrangler/i.test(blob) || names.includes('wrangler.toml')) stack.add('Cloudflare Workers');
  if (/supabase/i.test(blob)) stack.add('Supabase');
  if (/typescript/i.test(pkgText) || names.includes('tsconfig.json')) stack.add('TypeScript');
  if (/Gemini|google-genai/i.test(docText + blob)) stack.add('Gemini API');
  if (/OpenClaw/i.test(docText)) stack.add('OpenClaw');
  if (/DeepSeek/i.test(docText)) stack.add('DeepSeek');
  if (/豆包|火山方舟/i.test(docText)) stack.add('豆包多模态 / TTS');
  if (names.includes('project.config.json') || names.includes('miniprogram')) stack.add('微信小程序');
  if (/Manifest V3|Chrome 插件/i.test(docText)) stack.add('Chrome MV3');
  if (/duckdb/i.test(blob + docText)) stack.add('DuckDB');
  if (pyText || names.some((n) => n.endsWith('.py'))) stack.add('Python');
  return Array.from(stack).slice(0, 6);
}

function parseDocSummary(folderName, docText) {
  const lines = docText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let title = folderName;
  let tagline = '';
  const highlights = [];
  for (const l of lines) {
    if (l.startsWith('# ')) {
      title = l.replace(/^#\s+/, '').replace(/[`*]/g, '').trim();
      break;
    }
  }
  for (const l of lines) {
    if (l.startsWith('#') || l.startsWith('![') || l.startsWith('<') || l.startsWith('```') || l.startsWith('|') || l.startsWith('---')) continue;
    const clean = l.replace(/^>\s*/, '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').trim();
    if (clean.length >= 14 && !tagline) {
      tagline = clean.slice(0, 180);
      continue;
    }
    if (/^([-*•]|\d+\.)\s+/.test(l) && highlights.length < 5) {
      highlights.push(clean.replace(/^([-*•]|\d+\.)\s+/, '').slice(0, 180));
    }
  }
  return { title, tagline, highlights };
}

async function inspectDirHandle(dirHandle, relPath, parentName = '') {
  const entries = await listEntries(dirHandle);
  const names = entries.map((e) => e.name);
  if (names.length === 0) return null;

  let docText = '';
  for (const d of DOC_CANDIDATES) {
    if (names.includes(d)) {
      docText += '\n' + (await readSafeFile(dirHandle, d, 12000));
      if (docText.length > 10000) break;
    }
  }
  const pkgText = names.includes('package.json') ? await readSafeFile(dirHandle, 'package.json', 10000) : '';
  const pyText = names.includes('pyproject.toml')
    ? await readSafeFile(dirHandle, 'pyproject.toml', 8000)
    : names.includes('requirements.txt')
      ? await readSafeFile(dirHandle, 'requirements.txt', 8000)
      : '';

  const techStack = inferStack(pkgText, pyText, names, docText);
  const { title, tagline, highlights } = parseDocSummary(dirHandle.name, docText);
  const isCloned = THIRD_PARTY_CONTAINER.test(parentName);

  return {
    id: relPath,
    name: dirHandle.name,
    relativePath: relPath,
    status: isCloned ? 'cloned' : 'original',
    selected: !isCloned,
    reason: isCloned ? '位于第三方收藏目录，默认取消勾选' : '浏览器沙箱只读提取',
    techStack,
    title,
    tagline,
    highlights,
    docExcerpt: docText.trim().slice(0, 2400),
    diffStatus: 'initial',
    fingerprint: `${relPath}-${docText.length}`
  };
}

function looksLikeProject(names) {
  return (
    MARKERS.some((m) => names.includes(m)) ||
    names.some((n) => /\.(xcodeproj|xcworkspace)$/i.test(n)) ||
    names.includes('src') ||
    names.includes('server') ||
    names.includes('backend') ||
    names.includes('miniprogram') ||
    names.some((n) => /\.(py|ts|tsx|js|mjs|rs|go|swift)$/i.test(n))
  );
}

export async function scanViaBrowserDirectoryPicker() {
  if (typeof window.showDirectoryPicker !== 'function') {
    throw new Error('当前浏览器不支持 File System Access API，请使用 Chrome / Edge 桌面版，或使用上方「本地路径直扫」。');
  }

  const rootHandle = await window.showDirectoryPicker({ mode: 'read' });
  const rootEntries = await listEntries(rootHandle);
  const rootNames = rootEntries.map((e) => e.name);
  const projects = [];
  const skipped = [];

  if (looksLikeProject(rootNames) && !rootNames.includes('VibeResume')) {
    const single = await inspectDirHandle(rootHandle, rootHandle.name);
    if (single) projects.push(single);
    return { rootName: rootHandle.name, projects, skipped };
  }

  for (const entry of rootEntries) {
    if (entry.kind !== 'directory' || entry.name.startsWith('.')) continue;
    if (BLOCKED_DIRS.has(entry.name) || BLOCKED_DIRS.has(entry.name.toLowerCase())) {
      skipped.push({ name: entry.name, status: 'blocked', reason: '敏感目录已物理隔离' });
      continue;
    }

    const subEntries = await listEntries(entry.handle);
    const subNames = subEntries.map((e) => e.name);
    if (subNames.length === 0) {
      skipped.push({ name: entry.name, status: 'empty', reason: '空目录' });
      continue;
    }

    if (looksLikeProject(subNames) && !THIRD_PARTY_CONTAINER.test(entry.name)) {
      const p = await inspectDirHandle(entry.handle, entry.name);
      if (p) projects.push(p);
    } else {
      for (const grand of subEntries) {
        if (grand.kind !== 'directory' || grand.name.startsWith('.')) continue;
        if (BLOCKED_DIRS.has(grand.name)) continue;
        const gEntries = await listEntries(grand.handle);
        const gNames = gEntries.map((e) => e.name);
        if (gNames.length === 0) {
          skipped.push({ name: `${entry.name}/${grand.name}`, status: 'empty', reason: '空子目录' });
          continue;
        }
        if (!looksLikeProject(gNames) && !DOC_CANDIDATES.some((d) => gNames.includes(d))) continue;
        const p = await inspectDirHandle(grand.handle, `${entry.name}/${grand.name}`, entry.name);
        if (p) projects.push(p);
      }
    }
  }

  projects.sort((a, b) => Number(b.selected) - Number(a.selected) || a.relativePath.localeCompare(b.relativePath));
  return { rootName: rootHandle.name, projects, skipped };
}
