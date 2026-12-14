# VibeResume · SANNYII STUDIO — Living Single-Page A4 Resume Engine (`viberesume.sannyii.com`)

<p align="center">
  <strong>Point at your <code>~/Projects</code> folder + drop your old resume → get a strictly single-page, full-bleed vector A4 PDF across 5 flagship typographic styles.</strong>
</p>

<p align="center">
  <a href="./README.md"><strong>English</strong></a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

---

## Why VibeResume?

In the **Vibe Coding** era (Claude Code, Codex, Cursor, Antigravity), builders ship 10+ real applications, extensions, agents, and multimodal tools in their local `~/Projects` directory within months — while their resume stays frozen a year behind.

Traditional AI resume builders still ask you to manually fill out 30 form inputs. **VibeResume** flips the workflow:

1. **🛡️ Zero-Secret Read-Only Directory Probe**: Scans your local project workspace (`1-level` & `2-level` category folders), reading only safe architectural metadata (`README.md`, `AGENTS.md`, `package.json`, `pyproject.toml`, `.xcodeproj`, `manifest.json`). Physically isolates `.env*`, `*.key`, `*.pem`, `ssh/`, and `.git` credentials, while auto-filtering empty folders and third-party cloned GitHub repositories.
2. **📐 Bidirectional Full-Bleed Single-Page A4 Engine (`fitA4`)**: Eliminates the two classic resume nightmares — overflowing 4 lines onto Page 2 or leaving a 3cm blank band at the bottom. Every template proportionally balances vertical rhythm and smoothly scales spacing/typography so your resume always fills **100% of 1 A4 page (`210×297mm`)**.
3. **🎨 5 Distinct Studio Templates (100% Free & Open Source)**:
   - **`01 · Modern Executive Blue`** — Clean navy-accented big-tech standard
   - **`02 · Swiss Editorial Mono`** — Serif masthead, `01–04` left index rail, monochrome hairlines
   - **`03 · Midnight Split Sidebar`** — Full-bleed dark slate `54mm` left sidebar + wide main stage
   - **`04 · Silicon Valley Bento`** — Linear/Vercel warm-stone Bento grid with 4-KPI strip & Shipped Projects front-and-center
   - **`05 · Classic LaTeX Academic`** — Authentic TeX / Computer Modern + Songti academic serif typesetting
4. **🇬🇧 1-Click Bilingual (`中文 ↔ English`) Resume Localization**:
   - Instant zero-key bilingual switching on the built-in showcase persona, plus 1-click AI localization into idiomatic Silicon Valley / Academic English (with lossless cached toggling across all 5 A4 templates).
5. **🌐 Dual-Mode Architecture (Local Studio + Pure Static Web SaaS + CLI)**:
   - **Local Full-Power Mode**: Native Node.js server scans local paths directly, parses `.pdf` / `.docx` / `.md` resumes locally, and renders 1:1 vector A4 PDFs via Headless Chrome/Edge/Chromium.
   - **Browser Sandbox Mode**: Uses the HTML5 `File System Access API` (`window.showDirectoryPicker()`) so users can safely grant read-only folder access in Chrome/Edge even when hosted as a static site.
   - **Headless CLI**: Batch-generate all 5 single-page A4 PDFs straight from your terminal or coding agent.

---

## Quick Start (30 Seconds)

### Prerequisites
- **Node.js 18+** (tested on Node 20 / 22 / 24)
- **Google Chrome / Chromium / Microsoft Edge** (optional, auto-detected for 1-click headless vector PDF export)

### 1. Launch Interactive Studio

```bash
git clone https://github.com/sannyii/VibeResume.git
cd VibeResume
./run.sh
```

*(Or run `npm install && npm start`)*

Open **http://127.0.0.1:3721** in your browser:
- Out of the box, VibeResume loads a privacy-safe showcase persona so you can immediately preview all **5 single-page A4 styles**.
- Enter your local `~/Projects` path (or click **Pick Folder in Browser**), upload your existing `.pdf` / `.docx` / `.md` resume, and click:
  - **⚡ Instant Zero-Key Merge** (works 100% offline with zero API key), or
  - **✨ AI Deep Reshape** (supports **Google Gemini**, **DeepSeek**, **OpenAI**, **xAI**, **OpenRouter**, and local **Ollama**).

### 2. Headless CLI Mode

```bash
# Zero-Key fast heuristic scan -> exports all 5 A4 HTMLs + vector PDFs into ./out
node cli.mjs --dir ~/Documents/Projects --resume ./my_old_resume.pdf --out ./out

# With AI synthesis (reads GEMINI_API_KEY or OPENAI_API_KEY from .env)
node cli.mjs --dir ~/Documents/Projects --resume ./my_old_resume.pdf --ai --role "AI Product Engineer" --out ./out
```

---

## Privacy & Security Architecture

- **Physical Blocklist**: Directories such as `ssh`, `.ssh`, `.aws`, `secrets`, `keys`, `wallets`, `node_modules`, `.git`, and `.venv`, as well as files matching `.env*`, `*.key`, `*.pem`, `*secret*`, `*token*`, `*cookie*`, or `*mnemonic*`, are blocked at the filesystem boundary and never opened.
- **Inline Token Redaction**: Documentation excerpts pass through regex token scrubbing (`sk-...`, `AIzaSy...`, `ghp_...`, `KEY=...`) before entering browser memory or optional LLM prompts.
- **Local-First Storage**: API keys configured in the Web UI live exclusively in your browser's `localStorage` (or your local `.env`, excluded via `.gitignore`).

---

## License

Released under the [MIT License](./LICENSE).
