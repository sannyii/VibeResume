import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  // macOS
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  // Linux
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
  '/snap/bin/chromium',
  // Windows
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);

export async function findHeadlessBrowser() {
  for (const candidate of BROWSER_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {}
  }
  return null;
}

/**
 * Renders standalone A4 HTML string into a 1-page vector A4 PDF buffer via local Headless Chromium.
 */
export async function renderHtmlToPdfBuffer(htmlString) {
  const browserBin = await findHeadlessBrowser();
  if (!browserBin) {
    throw new Error('未在本地检测到 Chrome / Edge / Chromium 浏览器，请使用页面右上角「浏览器原生打印 PDF」导出。');
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'viberesume-'));
  const htmlPath = path.join(tmpDir, 'resume.html');
  const pdfPath = path.join(tmpDir, 'resume.pdf');

  try {
    await fs.writeFile(htmlPath, htmlString, 'utf8');
    const fileUrl = `file://${htmlPath.replace(/\\/g, '/')}`;

    await execFileAsync(
      browserBin,
      [
        '--headless=new',
        `--user-data-dir=${path.join(tmpDir, 'profile')}`,
        '--disable-gpu',
        '--no-sandbox',
        '--disable-file-access-from-files',
        '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
        '--no-pdf-header-footer',
        `--print-to-pdf=${pdfPath}`,
        fileUrl
      ],
      { timeout: 25000 }
    );

    const pdfBuffer = await fs.readFile(pdfPath);
    return pdfBuffer;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
