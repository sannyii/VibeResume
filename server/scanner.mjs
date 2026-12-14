import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

// Hard physical blocklist: NEVER enter these directories
const BLOCKED_DIRS = new Set([
  'ssh', '.ssh', '.gnupg', '.aws', '.config',
  'secrets', 'secret', 'keys', 'private', 'credentials', 'wallets',
  'node_modules', '.git', '.svn', '.hg',
  '.venv', 'venv', 'env', '__pycache__', '.pytest_cache', '.mypy_cache',
  'dist', 'build', 'out', '.next', '.nuxt', '.turbo', '.cache', 'coverage',
  'target', 'vendor', 'Pods', 'DerivedData'
]);

const THIRD_PARTY_CONTAINER_NAMES = /^(githubcollects|forks|clones|third[_-]?party|vendor|archived[_-]?clones|collections)$/i;

// Hard physical blocklist: NEVER open or read any file matching these patterns
const BLOCKED_FILE_REGEX = /(^\.env(\..+)?$|\.(key|pem|p12|pfx|crt|cer|der|kdbx|keystore|jks|sqlite|sqlite3|db|duckdb)$|(secret|password|passwd|credential|token|cookie|mnemonic|seed[_-]?phrase|助记词|私钥|密钥|api[-_]?key|id_rsa|id_ed25519|v2ray))/i;

const PROJECT_MARKER_FILES = [
  'package.json',
  'pyproject.toml',
  'requirements.txt',
  'Cargo.toml',
  'go.mod',
  'pom.xml',
  'build.gradle',
  'project.config.json',
  'manifest.json',
  'remotion.config.ts',
  'remotion.config.js',
  'next.config.ts',
  'next.config.js',
  'next.config.mjs',
  'vite.config.ts',
  'vite.config.js',
  'wrangler.toml'
];

const DOC_CANDIDATES = [
  'README.zh-CN.md',
  'README_CN.md',
  'README.md',
  'readme.md',
  'AGENTS.md',
  'BENCHMARK_PRODUCT_BLUEPRINT.md',
  'TECH_ARCHITECTURE.md'
];

/**
 * Redacts potential inline API keys, tokens, or secrets from documentation snippets.
 */
export function redactSecrets(text = '') {
  if (!text) return '';
  return text
    .replace(/\b(sk-[a-zA-Z0-9_-]{16,})\b/g, '[REDACTED_KEY]')
    .replace(/\b(AIzaSy[a-zA-Z0-9_-]{25,})\b/g, '[REDACTED_GCP_KEY]')
    .replace(/\b(gh[pousr]_[a-zA-Z0-9]{20,})\b/g, '[REDACTED_GH_TOKEN]')
    .replace(/\b(xox[baprs]-[a-zA-Z0-9-]{15,})\b/g, '[REDACTED_TOKEN]')
    .replace(/((?:API_KEY|SECRET|TOKEN|PASSWORD|APPSECRET)\s*[=:]\s*)([^\s'"`\n]{8,})/gi, '$1[REDACTED]')
    .replace(/https?:\/\/[^/\s:@]+:[^/\s:@]+@/g, 'https://[REDACTED_AUTH]@');
}

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function safeReadText(filePath, maxBytes = 24000) {
  const base = path.basename(filePath);
  if (BLOCKED_FILE_REGEX.test(base)) return '';
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) return '';
    const fh = await fs.open(filePath, 'r');
    try {
      const len = Math.min(stat.size, maxBytes);
      const buf = Buffer.alloc(len);
      await fh.read(buf, 0, len, 0);
      return redactSecrets(buf.toString('utf8'));
    } finally {
      await fh.close();
    }
  } catch {
    return '';
  }
}

async function extractGitRemote(dirPath) {
  // Only inspect [remote "origin"] url line from .git/config, stripping any auth user:pass@
  const gitConfigPath = path.join(dirPath, '.git', 'config');
  try {
    const stat = await fs.stat(gitConfigPath);
    if (!stat.isFile() || stat.size > 32768) return null;
    const raw = await fs.readFile(gitConfigPath, 'utf8');
    const match = raw.match(/\[remote\s+"origin"\][\s\S]*?url\s*=\s*([^\r\n]+)/i);
    if (!match) return null;
    const cleanUrl = match[1].trim().replace(/https?:\/\/[^/\s:@]+:[^/\s:@]+@/g, 'https://');
    let owner = null;
    let repo = null;
    const ghMatch = cleanUrl.match(/github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?$/i);
    if (ghMatch) {
      owner = ghMatch[1];
      repo = ghMatch[2];
    }
    return { url: cleanUrl, owner, repo };
  } catch {
    return null;
  }
}

function inferTechStackFromDeps(depNames, fileNames, docText) {
  const stack = new Set();
  const has = (re) => depNames.some((d) => re.test(d));
  const docHas = (re) => re.test(docText);

  if (has(/^next$/i)) stack.add('Next.js');
  else if (has(/^react$/i)) stack.add('React');
  if (has(/^vue$/i)) stack.add('Vue');
  if (has(/^remotion$/i) || fileNames.some((f) => /^remotion\.config/i.test(f))) stack.add('Remotion');
  if (has(/^three$/i)) stack.add('Three.js / WebGL');
  if (has(/@rive-app/i)) stack.add('Rive WASM');
  if (has(/^gsap$/i)) stack.add('GSAP');
  if (has(/^hono$/i)) stack.add('Hono');
  if (has(/cloudflare|wrangler/i) || fileNames.includes('wrangler.toml')) stack.add('Cloudflare Workers');
  if (has(/supabase/i)) stack.add('Supabase');
  if (has(/drizzle-orm/i)) stack.add('Drizzle ORM');
  if (has(/typescript/i) || fileNames.includes('tsconfig.json')) stack.add('TypeScript');
  if (fileNames.includes('package.json') && (fileNames.includes('server') || fileNames.some((f) => f.endsWith('.mjs')))) stack.add('Node.js');
  if (has(/^vite$/i)) stack.add('Vite');
  if (has(/egg/i)) stack.add('Egg.js');
  if (has(/playwright|puppeteer/i)) stack.add('Playwright');
  if (has(/@mediapipe/i) || docHas(/MediaPipe/i)) stack.add('MediaPipe WASM');
  if (has(/google-genai|@google\/genai/i) || docHas(/Gemini/i)) stack.add('Gemini API');
  if (docHas(/OpenClaw/i)) stack.add('OpenClaw');
  if (docHas(/DeepSeek/i)) stack.add('DeepSeek');
  if (docHas(/豆包|火山方舟|ARK_API/i)) stack.add('豆包多模态 / TTS');
  if (docHas(/ElevenLabs|Fish Audio/i)) stack.add('ElevenLabs / Voice Clone');
  if (docHas(/Creem|Stripe/i)) stack.add('Creem / Stripe SaaS Billing');
  if (docHas(/requestVirtualPayment|XPay|虚拟支付/i)) stack.add('微信虚拟支付 XPay');
  if (fileNames.includes('project.config.json') || fileNames.includes('miniprogram')) stack.add('微信小程序 · CloudBase');
  if (docHas(/Manifest V3|chrome\.bookmarks|Chrome 插件/i)) stack.add('Chrome MV3');
  if (has(/duckdb/i) || docHas(/DuckDB/i)) stack.add('DuckDB');
  if (has(/pydantic|fastapi|uvicorn|uv/i) || fileNames.includes('pyproject.toml') || fileNames.includes('requirements.txt') || fileNames.some((f) => f.endsWith('.py'))) {
    stack.add('Python');
  }
  if (docHas(/WebSocket|订单簿|Orderbook/i)) stack.add('WebSocket');
  if (fileNames.includes('Cargo.toml')) stack.add('Rust');
  if (fileNames.includes('go.mod')) stack.add('Go');
  if (fileNames.some((f) => f.endsWith('.xcodeproj') || f.endsWith('.swift'))) stack.add('Swift / iOS');

  return Array.from(stack).slice(0, 7);
}

function summarizeDoc(folderName, docText) {
  if (!docText.trim()) {
    return {
      title: folderName,
      tagline: '',
      highlights: []
    };
  }
  const lines = docText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let title = folderName;
  let tagline = '';
  const highlights = [];

  for (const line of lines) {
    if (line.startsWith('# ')) {
      title = line.replace(/^#\s+/, '').replace(/[`*]/g, '').trim();
      break;
    }
  }

  for (const line of lines) {
    if (line.startsWith('#') || line.startsWith('![') || line.startsWith('<p') || line.startsWith('<img') || line.startsWith('```') || line.startsWith('|') || line.startsWith('---')) {
      continue;
    }
    const clean = line
      .replace(/^>\s*/, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();
    if (clean.length >= 14 && !tagline) {
      tagline = clean.slice(0, 180);
      continue;
    }
    if (/^([-*•]|\d+\.)\s+/.test(line) && highlights.length < 6) {
      const bullet = clean.replace(/^([-*•]|\d+\.)\s+/, '').trim();
      if (bullet.length >= 10) {
        highlights.push(bullet.slice(0, 180));
      }
    }
  }

  return { title, tagline, highlights };
}

async function collectPackageDeps(dirPath, entries) {
  const deps = new Set();
  const pkgPaths = [path.join(dirPath, 'package.json')];

  // Check monorepo apps/* or packages/*
  for (const sub of ['apps', 'packages']) {
    if (entries.includes(sub)) {
      try {
        const subDir = path.join(dirPath, sub);
        const children = await fs.readdir(subDir, { withFileTypes: true });
        for (const ch of children) {
          if (ch.isDirectory()) {
            pkgPaths.push(path.join(subDir, ch.name, 'package.json'));
          }
        }
      } catch {}
    }
  }

  for (const p of pkgPaths) {
    if (await exists(p)) {
      const raw = await safeReadText(p, 16000);
      try {
        const pkg = JSON.parse(raw);
        for (const section of ['dependencies', 'devDependencies']) {
          if (pkg[section] && typeof pkg[section] === 'object') {
            Object.keys(pkg[section]).forEach((k) => deps.add(k));
          }
        }
      } catch {}
    }
  }

  // Also parse pyproject.toml / requirements.txt keywords
  for (const pyFile of ['pyproject.toml', 'requirements.txt']) {
    const p = path.join(dirPath, pyFile);
    if (await exists(p)) {
      const raw = await safeReadText(p, 10000);
      const matches = raw.match(/[a-zA-Z0-9_-]{2,}/g) || [];
      matches.forEach((m) => deps.add(m.toLowerCase()));
    }
  }

  return Array.from(deps);
}

async function inspectProjectCandidate(dirPath, relativeName, parentContainerName = '') {
  let dirents;
  try {
    dirents = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return null;
  }

  const visibleEntries = dirents
    .map((d) => d.name)
    .filter((n) => n !== '.DS_Store' && n !== 'Thumbs.db');

  if (visibleEntries.length === 0) {
    return {
      id: relativeName,
      name: path.basename(dirPath),
      relativePath: relativeName,
      fullPath: dirPath,
      status: 'empty',
      selected: false,
      reason: '空目录（暂无代码或文档）',
      techStack: [],
      title: path.basename(dirPath),
      tagline: '',
      highlights: [],
      docExcerpt: '',
      gitRemote: null,
      lastModified: null,
      fingerprint: 'empty'
    };
  }

  // Read safe documentation files
  let combinedDoc = '';
  for (const docName of DOC_CANDIDATES) {
    if (visibleEntries.includes(docName)) {
      const text = await safeReadText(path.join(dirPath, docName), 12000);
      if (text) {
        combinedDoc += `\n${text}`;
        if (combinedDoc.length >= 14000) break;
      }
    }
  }

  const depNames = await collectPackageDeps(dirPath, visibleEntries);
  const techStack = inferTechStackFromDeps(depNames, visibleEntries, combinedDoc);
  const gitRemote = await extractGitRemote(dirPath);
  const { title, tagline, highlights } = summarizeDoc(path.basename(dirPath), combinedDoc);

  let latestMtime = 0;
  try {
    const st = await fs.stat(dirPath);
    latestMtime = st.mtimeMs;
  } catch {}

  const fingerprint = crypto
    .createHash('sha1')
    .update(`${relativeName}|${title}|${techStack.join(',')}|${combinedDoc.slice(0, 3000)}`)
    .digest('hex')
    .slice(0, 12);

  const isThirdPartyFolder = THIRD_PARTY_CONTAINER_NAMES.test(parentContainerName);

  return {
    id: relativeName,
    name: path.basename(dirPath),
    relativePath: relativeName,
    fullPath: dirPath,
    parentContainer: parentContainerName || null,
    status: isThirdPartyFolder ? 'cloned' : 'original',
    selected: !isThirdPartyFolder,
    reason: isThirdPartyFolder ? '位于收藏/克隆目录，默认不计入个人原创项目' : '原创/自研项目',
    techStack,
    title,
    tagline,
    highlights,
    docExcerpt: combinedDoc.trim().slice(0, 2600),
    gitRemote,
    fileSample: visibleEntries.filter((n) => !BLOCKED_FILE_REGEX.test(n) && !BLOCKED_DIRS.has(n)).slice(0, 18),
    lastModified: latestMtime ? new Date(latestMtime).toISOString().slice(0, 10) : null,
    fingerprint
  };
}

function isDirectProjectDir(entryNames) {
  const hasMarker = PROJECT_MARKER_FILES.some((m) => entryNames.includes(m));
  if (hasMarker) return true;
  if (entryNames.some((n) => /\.(xcodeproj|xcworkspace)$/i.test(n))) return true;
  const hasCodeOrGit =
    entryNames.includes('.git') ||
    entryNames.includes('src') ||
    entryNames.includes('backend') ||
    entryNames.includes('server') ||
    entryNames.includes('miniprogram') ||
    entryNames.includes('cloudfunctions') ||
    entryNames.some((n) => /\.(py|ts|tsx|js|mjs|rs|go|swift)$/i.test(n));
  const hasDoc = DOC_CANDIDATES.some((d) => entryNames.includes(d));
  return hasCodeOrGit || (hasDoc && !entryNames.some((n) => n.endsWith('.pdf') || n.endsWith('.docx')));
}

/**
 * Scans one or more root directories strictly read-only with secret isolation.
 */
export async function scanDirectories(dirPaths = [], options = {}) {
  const { githubHandle = '', previousFingerprints = {} } = options;
  const projects = [];
  const skipped = [];
  const ownerCounts = new Map();

  for (const rawInputPath of dirPaths) {
    if (!rawInputPath || typeof rawInputPath !== 'string') continue;
    const expanded = rawInputPath.trim().replace(/^~(?=$|\/|\\)/, process.env.HOME || '');
    const resolvedRoot = path.resolve(expanded);

    if (BLOCKED_DIRS.has(path.basename(resolvedRoot))) {
      skipped.push({ name: path.basename(resolvedRoot), path: resolvedRoot, status: 'blocked', reason: '敏感目录已被安全策略物理隔离' });
      continue;
    }

    let rootEntries;
    try {
      rootEntries = await fs.readdir(resolvedRoot, { withFileTypes: true });
    } catch (err) {
      throw new Error(`无法读取目录 "${resolvedRoot}": ${err.message}`);
    }

    const rootNames = rootEntries.map((e) => e.name).filter((n) => !n.startsWith('.'));

    // Check if the user pointed directly at a single project repo rather than a workspace of projects
    if (isDirectProjectDir(rootEntries.map((e) => e.name)) && !rootNames.includes('VibeResume')) {
      const single = await inspectProjectCandidate(resolvedRoot, path.basename(resolvedRoot));
      if (single) projects.push(single);
      continue;
    }

    for (const entry of rootEntries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('.')) continue;

      const subPath = path.join(resolvedRoot, entry.name);
      if (BLOCKED_DIRS.has(entry.name) || BLOCKED_DIRS.has(entry.name.toLowerCase())) {
        skipped.push({
          name: entry.name,
          relativePath: entry.name,
          status: 'blocked',
          reason: '敏感/依赖目录（物理隔离跳过，绝不读取内部密钥）'
        });
        continue;
      }

      let childDirents;
      try {
        childDirents = await fs.readdir(subPath, { withFileTypes: true });
      } catch {
        continue;
      }

      const childNames = childDirents.map((d) => d.name).filter((n) => n !== '.DS_Store');
      if (childNames.length === 0) {
        skipped.push({
          name: entry.name,
          relativePath: entry.name,
          status: 'empty',
          reason: '空目录（暂无实质代码）'
        });
        continue;
      }

      if (isDirectProjectDir(childNames) && !THIRD_PARTY_CONTAINER_NAMES.test(entry.name)) {
        const item = await inspectProjectCandidate(subPath, entry.name);
        if (item) {
          projects.push(item);
          if (item.gitRemote?.owner) {
            const o = item.gitRemote.owner.toLowerCase();
            ownerCounts.set(o, (ownerCounts.get(o) || 0) + 1);
          }
        }
      } else {
        // Category container (e.g. Fun/, WeChatProjects/, GithubCollects/, Resume/) -> scan 1 level deeper
        for (const grand of childDirents) {
          if (!grand.isDirectory() || grand.name.startsWith('.')) continue;
          if (BLOCKED_DIRS.has(grand.name) || BLOCKED_DIRS.has(grand.name.toLowerCase())) continue;

          const grandPath = path.join(subPath, grand.name);
          let grandEntries = [];
          try {
            grandEntries = (await fs.readdir(grandPath)).filter((n) => n !== '.DS_Store');
          } catch {
            continue;
          }

          if (grandEntries.length === 0) {
            skipped.push({
              name: `${entry.name}/${grand.name}`,
              relativePath: `${entry.name}/${grand.name}`,
              status: 'empty',
              reason: '空子目录（暂无代码）'
            });
            continue;
          }

          // Skip media/resource-only folders that have no code or docs
          if (!isDirectProjectDir(grandEntries) && !DOC_CANDIDATES.some((d) => grandEntries.includes(d))) {
            skipped.push({
              name: `${entry.name}/${grand.name}`,
              relativePath: `${entry.name}/${grand.name}`,
              status: 'resource',
              reason: '纯素材/非代码目录（自动跳过）'
            });
            continue;
          }

          const item = await inspectProjectCandidate(grandPath, `${entry.name}/${grand.name}`, entry.name);
          if (item) {
            projects.push(item);
            if (item.gitRemote?.owner && !THIRD_PARTY_CONTAINER_NAMES.test(entry.name)) {
              const o = item.gitRemote.owner.toLowerCase();
              ownerCounts.set(o, (ownerCounts.get(o) || 0) + 1);
            }
          }
        }
      }
    }
  }

  // Infer primary GitHub owner if not explicitly supplied
  let primaryOwner = githubHandle.trim().toLowerCase();
  if (!primaryOwner && ownerCounts.size > 0) {
    primaryOwner = [...ownerCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }

  // Post-process originality & Living Resume Diff status
  for (const p of projects) {
    if (primaryOwner && p.gitRemote?.owner && p.gitRemote.owner.toLowerCase() !== primaryOwner) {
      p.status = 'cloned';
      p.selected = false;
      p.reason = `检测到第三方 GitHub 仓库 (${p.gitRemote.owner}/${p.gitRemote.repo})，已自动取消勾选`;
    }

    const prevHash = previousFingerprints[p.relativePath];
    if (!prevHash) {
      p.diffStatus = Object.keys(previousFingerprints).length > 0 ? 'new' : 'initial';
    } else if (prevHash !== p.fingerprint) {
      p.diffStatus = 'updated';
    } else {
      p.diffStatus = 'unchanged';
    }
  }

  // Sort: selected original projects first, then cloned
  projects.sort((a, b) => Number(b.selected) - Number(a.selected) || a.relativePath.localeCompare(b.relativePath));

  return {
    scannedAt: new Date().toISOString(),
    inferredGithubOwner: primaryOwner || null,
    totalDiscovered: projects.length,
    selectedCount: projects.filter((p) => p.selected).length,
    projects,
    skipped
  };
}
