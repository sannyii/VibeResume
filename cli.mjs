#!/usr/bin/env node
/**
 * VibeResume CLI — Scan local project directories + existing resume -> Export all 5 Single-Page A4 PDFs
 * Usage:
 *   node cli.mjs --dir ~/Projects [--resume ./old_resume.pdf] [--out ./out] [--ai]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { scanDirectories } from './server/scanner.mjs';
import { extractResumeTextFromBuffer, buildHeuristicResume } from './server/resumeParser.mjs';
import { synthesizeResumeWithAI, translateResumeWithAI } from './server/aiSynthesizer.mjs';
import { renderHtmlToPdfBuffer, findHeadlessBrowser } from './server/pdfExporter.mjs';
import { renderResumeHtml, TEMPLATES } from './public/templates.mjs';

function parseArgs(argv) {
  const args = { dirs: [], resume: '', out: './out', useAi: false, role: '', lang: 'zh' };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if ((a === '--dir' || a === '-d') && argv[i + 1]) args.dirs.push(argv[++i]);
    else if ((a === '--resume' || a === '-r') && argv[i + 1]) args.resume = argv[++i];
    else if ((a === '--out' || a === '-o') && argv[i + 1]) args.out = argv[++i];
    else if ((a === '--role') && argv[i + 1]) args.role = argv[++i];
    else if ((a === '--lang' || a === '-l') && argv[i + 1]) args.lang = argv[++i];
    else if (a === '--ai') args.useAi = true;
    else if (a === '--help' || a === '-h') args.help = true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || args.dirs.length === 0) {
    console.log(`
VibeResume CLI — Living Single-Page A4 Resume Engine for Vibe Coders

Usage:
  node cli.mjs --dir <projects_dir> [--resume <old.pdf|docx|md>] [--out <output_dir>] [--ai] [--role <target_role>]

Examples:
  node cli.mjs --dir ~/Documents/Projects --out ./out
  node cli.mjs --dir ~/Documents/Projects --resume ../resume.md --ai --out ./out
`);
    process.exit(args.help ? 0 : 1);
  }

  console.log(`🔍 Scanning project directories (read-only, zero-secret mode): ${args.dirs.join(', ')}`);
  const scanResult = await scanDirectories(args.dirs);
  const selected = scanResult.projects.filter((p) => p.selected);
  console.log(`✅ Found ${scanResult.totalDiscovered} repos (${selected.length} original selected, ${scanResult.skipped.length} empty/sensitive skipped).`);

  let oldResumeText = '';
  if (args.resume) {
    const resPath = path.resolve(args.resume.replace(/^~(?=$|\/|\\)/, process.env.HOME || ''));
    const buf = await fs.readFile(resPath);
    oldResumeText = await extractResumeTextFromBuffer(buf, resPath);
    console.log(`📄 Parsed base resume: ${resPath} (${oldResumeText.length} chars)`);
  }

  let resumeData;
  if (args.useAi && (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY)) {
    console.log('✨ Synthesizing single-page resume via AI model...');
    resumeData = await synthesizeResumeWithAI({
      oldResumeText,
      selectedProjects: selected,
      targetRole: args.role
    });
  } else {
    console.log('⚡ Composing structured resume via Zero-Key Smart Heuristic Engine...');
    resumeData = buildHeuristicResume(oldResumeText, selected);
  }

  if (args.lang === 'en') {
    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || /localhost|127\.0\.0\.1/.test(process.env.OPENAI_BASE_URL || '')) {
      console.log('🇬🇧 Translating resume into Silicon Valley English (--lang en)...');
      resumeData = await translateResumeWithAI({ resumeData, targetLang: 'en' });
    } else {
      resumeData.lang = 'en';
    }
  }

  const outDir = path.resolve(args.out);
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'resume.json'), JSON.stringify(resumeData, null, 2), 'utf8');

  const hasBrowser = Boolean(await findHeadlessBrowser());
  for (const tpl of TEMPLATES) {
    const html = renderResumeHtml(resumeData, tpl.id);
    const htmlFile = path.join(outDir, `resume_${tpl.id}.html`);
    await fs.writeFile(htmlFile, html, 'utf8');
    if (hasBrowser) {
      const pdfBuf = await renderHtmlToPdfBuffer(html);
      const pdfFile = path.join(outDir, `${resumeData.basics?.name || 'Resume'}_${tpl.id}.pdf`);
      await fs.writeFile(pdfFile, pdfBuf);
      console.log(`🖨️  Rendered single-page A4 PDF: ${pdfFile}`);
    } else {
      console.log(`📝 Wrote A4 HTML: ${htmlFile}`);
    }
  }
  console.log(`\n🎉 Done! All outputs saved to ${outDir}`);
}

main().catch((err) => {
  console.error('❌ CLI Error:', err.message);
  process.exit(1);
});
