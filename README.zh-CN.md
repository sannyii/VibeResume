# VibeResume · SANNYII STUDIO — 专为 Vibe Coder 打造的开源活简历引擎 (`viberesume.sannyii.com`)

<p align="center">
  <strong>指定你的本地 <code>~/Projects</code> 目录 + 丢入旧简历 → 一键生成严格单页、自适应满版的矢量 A4 简历（内置 5 套旗舰排印模板，100% MIT 免费开源）。</strong>
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./README.zh-CN.md"><strong>简体中文</strong></a> ·
  <a href="./LICENSE">MIT 开源协议</a>
</p>

---

## 为什么做 VibeResume？

在 **Vibe Coding** 时代（Claude Code、Codex、Cursor、Antigravity），开发者与创造者一两个月就能在本地 `Projects` 目录搓出十几个真实可跑的产品、插件、小程序、Agent 管线与多模态系统——但个人简历往往还停留在一年前，没人愿意再去传统简历工具里手填 30 个表单框。

**VibeResume** 把「项目目录即活简历」变成了一套开箱即用的开源工作台：

1. **🛡️ 零密钥只读脱敏探针（Zero-Secret Probe）**：
   - 自动识别一级项目与二级分类目录（如 `Fun/*`、`WeChatProjects/*`、Xcode `.xcodeproj` 工程），仅提取 `README`、`AGENTS.md`、`package.json`、`pyproject.toml` 等架构元数据；
   - **物理级黑名单硬隔离** `.env*`、`*.key`、`*.pem`、`ssh/`、助记词与数据库文件，绝不打开或上传任何密钥；
   - 自动通过 `git remote` 与目录特征识别并取消勾选**第三方克隆仓库**（如 `GithubCollects`）及空文件夹，防止误把别人的开源项目写进个人简历。
2. **📐 单页 A4 双向自适应满版引擎（`fitA4`）**：
   - 彻底解决传统 Markdown / Word 简历「多写两行掉到第二页、少写两行底部空一大截」的排版顽疾；
   - 内容较少时按比例舒展行距与模块呼吸感，内容增多时 `fitA4()` 自动平滑收紧间距与字号系数，确保永远**严丝合缝铺满 1 张 A4 纸（`210×297mm`）**。
3. **🎨 内置 5 套完全不同空间架构的旗舰模板（全部开源免费无水印）**：
   - **`01 · 现代极简深蓝`（Modern Executive Blue）**：经典海军蓝低饱和点缀 + 均衡通栏结构，适合互联网大厂综合通投；
   - **`02 · 瑞士黑白排印`（Swiss Editorial Mono）**：宋体衬线报头 + 左侧 `01–04` 编号导轨 + 纯黑白细线网格，激光打印质感极佳；
   - **`03 · 精英深色侧栏`（Midnight Split Sidebar）**：左侧 `54mm` 全出血深石板蓝侧栏 + 右侧宽幅主舞台，一眼区分背景与实战成果；
   - **`04 · 硅谷创客 Bento`（Silicon Valley Bento）**：Linear/Vercel 暖砂极客绿 Bento 卡片风，顶部 4 维战绩指标卡 + **自研 AI 项目矩阵前置**，专为 AI 初创团队打造；
   - **`05 · 经典硬核 LaTeX`（Classic LaTeX Academic）**：复刻 Computer Modern + 宋体学术论文排印、Small-Caps 章节横线，适合算法/研究/硬核研发岗。
4. **🇬🇧 一键中英双语简历无损互切**：
   - 内置示例简历支持**零 API Key 毫秒级中英切换**；自定义简历支持一键调用 Gemini / DeepSeek / OpenAI / 本地免费 Ollama 重塑为地道硅谷与学术英文风格（非生硬机翻），自动切换全部 5 套 A4 模板的原生英文抬头与字距，并缓存双语快照供零延迟来回对比导出。
5. **🌐 本地 + Web 双栖架构 & CLI 命令行**：
   - **本地全功能工作台**：Node.js 原生轻量服务直扫本机路径、本地解析 PDF / Word `.docx` / Markdown 旧简历，并自动调用本机无头 Chrome / Edge 导出 **100% 矢量可复制、ATS 友好的单页 A4 PDF**；
   - **纯 Web 沙箱模式**：支持 HTML5 `window.showDirectoryPicker()` 浏览器授权只读扫描本地文件夹，可直接静态部署至公网；
   - **终端 CLI 模式**：一行命令批量导出全部 5 套单页 A4 PDF 与 HTML 源码。

---

## 30 秒快速启动

```bash
cd VibeResume
./run.sh
```

（或执行 `npm install && npm start`）

浏览器访问 👉 **http://127.0.0.1:3721**

- **零配置即刻体验**：启动后默认加载完全脱敏的开源示例人物数据，可直接在顶部实时切换全部 **5 套单页 A4 风格**；
- **生成你的真实简历**：
  1. 在左侧第 1 步点击 **「🔍 扫描路径」**（或 **「📁 浏览器授权选本地文件夹」**），勾选要展示的原创项目；
  2. 在第 2 步上传你的旧简历（支持 `.pdf` / `.docx` / `.md` / `.txt` / `.json`）；
  3. 点击 **「⚡ 免 Key 极速融合」**（无需任何 API Key 即可毫秒级合成）或配置 Gemini / DeepSeek / OpenAI / 本地 Ollama 后点击 **「✨ AI 深度重塑简历」**；
  4. 在「可视化精修」面板实时微调任意字句，点击右上角 **「⬇ 导出单页 A4 PDF」** 即可下载矢量单页 PDF。

---

## 命令行批量生成（CLI）

```bash
# 免 Key 扫描目录并融合旧简历，一次性在 ./out 生成全部 5 套风格的矢量单页 A4 PDF + HTML + JSON
node cli.mjs --dir ~/Documents/Projects --resume ./old_resume.pdf --out ./out

# 启用 AI 模型深度重塑（读取 .env 中的 GEMINI_API_KEY 或 OPENAI_API_KEY）
node cli.mjs --dir ~/Documents/Projects --resume ./old_resume.pdf --ai --role "AI 全栈产品工程师" --out ./out
```

---

## 部署为 `viberesume.sannyii.com` 子网站指南

本项目原生采用与 `sannyii.com` 母舰一致的 **SANNYII STUDIO 暗橄榄等高线 × 荧光青柠 × `Mona Sans + Brier` 双字体视觉体系**，并内置公网安全沙箱检测，支持以下两种生产发布方式：

### 方案 A：Cloudflare Pages / Vercel 纯静态零成本发布（推荐）
1. 在 Cloudflare Pages 或 Vercel 新建项目，将 **构建输出目录（Output / Root Directory）直接指向 `public`**（无需构建命令，原生 ES Modules 零打包）；
2. 在自定义域名绑定 `viberesume.sannyii.com`（DNS 添加 CNAME 记录）；
3. 访客访问时自动切换为 **Web Sandbox 模式**：通过 HTML5 `window.showDirectoryPicker()` 在访客自己的浏览器内只读扫描其本地代码库，支持免 Key 合成、浏览器直连 BYOK AI 重塑与中英互译、以及原生矢量单页 A4 PDF 打印。

### 方案 B：Linux / OCI 云服务器 Node 全功能部署（支持服务端 PDF/DOCX 提取 + 无头 Chromium 矢量 PDF 直出）
```bash
# 1. 在服务器安装 Chromium 后以公网安全模式启动（自动隐藏服务器本地目录，仅开放访客浏览器选目录 + PDF 渲染）
PUBLIC_WEB_MODE=1 PORT=3721 node server/index.mjs
```
Nginx 反向代理配置（`viberesume.sannyii.com`）：
```nginx
server {
    listen 443 ssl http2;
    server_name viberesume.sannyii.com;

    client_max_body_size 15M;
    location / {
        proxy_pass http://127.0.0.1:3721;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## 开源协议

基于 [MIT License](./LICENSE) 免费开源。
