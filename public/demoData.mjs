/**
 * Fictional, privacy-safe Open-Source Demo Persona for VibeResume Studio.
 * Contains ZERO real personal phone numbers, emails, or private data.
 */
export const DEMO_RESUME_DATA = {
  lang: 'zh',
  basics: {
    name: '林 澈',
    nameEn: 'ALEX LIN',
    tagline: 'AI 原生全栈构建者 · 独立产品开发者 · 分布式系统工程师',
    location: '上海 / 远程',
    phone: '13800138000',
    email: 'alex.lin@example.dev',
    github: 'github.com/alexlin-dev',
    summary:
      '计算机科学本硕背景，兼具 **5 年高并发云原生架构经验**（主导日均亿级请求微服务网关重构，获 2 项技术发明专利）与高密度 **AI-Native 独立全栈产品交付力**。熟练运用 Claude Code、Codex、Cursor 与多 Agent 编排框架，近半年在本地 `Projects` 独立设计并上线 8 款涵盖多模态音视频、跨端浏览器插件、程序化视频渲染与实时盘口分析的生产级开源与商业闭环系统。'
  },
  kpis: [
    { num: '8+ 生产级 AI 系统', label: '覆盖 SaaS 插件 · 多模态 · 音视频 · 量化' },
    { num: '4.2k+ GitHub Stars', label: '多款开源开发者工具登上趋势榜' },
    { num: '5 年核心架构研发', label: '日均亿级网关 · P99 延迟降低 42%' },
    { num: '全链路商业化闭环', label: '独立打通 Cloudflare + 海外订阅支付' }
  ],
  education: [
    {
      school: '复旦大学',
      badge: '硕士 · 双一流',
      department: '计算机科学技术学院',
      major: '计算机系统结构',
      date: '2018.09 – 2021.06'
    },
    {
      school: '东南大学',
      badge: '本科 · 985 / 双一流',
      department: '软件学院',
      major: '软件工程',
      date: '2014.09 – 2018.06'
    }
  ],
  experience: [
    {
      company: '星澜智能科技有限公司（Nebula AI Lab）',
      role: '高级 AI 应用架构师（多模态工作流 · Agent 编排 · 开发者生态）',
      date: '2024.04 – 2026.06',
      compact: false,
      bullets: [
        '**多模型智能路由与 Agent 运行时底座：**主导设计低延迟 LLM Gateway，融合语义缓存、JSON Schema 确定性校验与轻量级模型分级分流策略，支撑日均 **1,800 万 Token** 生产调用，推理综合成本下降 **54%**。',
        '**全自动评测与可视化调试工作台：**构建覆盖 30+ 国内外基座模型的客观遥测平台（实时追踪 TTFT、TPS 与工具调用成功率），主导团队内部文档搜索机器人与自动化发版流水线建设。'
      ]
    },
    {
      company: '云帆数科信息技术有限公司',
      role: '核心后端与全栈项目负责人（需求架构 · 全栈研发 · 云原生部署）',
      date: '2021.07 – 2024.03',
      compact: false,
      bullets: [
        '**企业级实时数据计算与参数化平台：**主导将复杂行业计算规则工程化为 Web 可视化平台，涵盖 **5 大业务子系统、90+ 动态配置算子表**，实现 Excel 双向流式导入导出（React + Node.js + PostgreSQL），**申请 2 项国家发明专利**。',
        '**3D 数字孪生监控看板与高可用交付：**统筹 WebGL 实时态势看板、权限审计与多租户计费模块研发，P99 接口响应稳定在 **35ms** 以内，获评公司年度十佳技术创新项目并助力 **3 个标杆客户签约**。'
      ]
    },
    {
      company: '极客前沿技术社区（兼职特约主笔）',
      role: '技术专栏作者',
      date: '2020.03 – 2021.06',
      compact: true,
      bullets: [
        '撰写分布式系统与深度学习工程化深度拆解专栏，累计发表 40+ 篇原创技术长文，**多篇获 10万+ 社区阅读与官方首页推荐**。'
      ]
    },
    {
      company: '字节跳动（实习）',
      role: '基础架构研发实习生',
      date: '2019.06 – 2020.01',
      compact: true,
      bullets: [
        '参与日志检索集群冷热分层存储与火焰图性能剖析工具链研发，单集群存储开销降低 **28%**。'
      ]
    }
  ],
  projects: [
    {
      name: 'VibeResume · 代码目录直出单页简历引擎',
      badge: '开源开发者工具',
      stack: 'Node.js · ES Modules · File System API · Headless Chrome',
      description:
        '专为 Vibe Coder 打造的活简历工作台：支持本地路径与浏览器沙箱双栖只读扫描，**物理级隔离 .env/私钥并自动剔除克隆仓库**；内置 5 套双向自适应满版单页 A4 排印模板与无头浏览器矢量 PDF 导出。'
    },
    {
      name: 'PulseNote · AI 网页记忆与语义回溯插件',
      badge: '海外 SaaS 闭环',
      stack: 'Monorepo · Chrome MV3 · Cloudflare Workers · Supabase · Stripe',
      description:
        '无感拦截浏览器星标并生成记忆胶囊，支持**本地+向量混合语义检索**、搜索引擎伴随唤醒与存量书签 AI 沙盒整理/时光机无损回滚；自建 Hono 边缘网关与海外订阅 Webhook 自动解锁闭环。'
    },
    {
      name: 'FrameCast · 代码驱动双语长视频渲染台',
      badge: '程序化音视频',
      stack: 'Remotion 4 · React · TypeScript · Voice Clone · FFmpeg',
      description:
        '以 Audio-First 分镜协议串联信源截图抓取、**跨语种声音克隆**、词级字幕对齐与 -14 LUFS 母带响度标准化，一键无头渲染 **1080p60 中英双语成片、封面及多语言独立音轨**。'
    },
    {
      name: 'OmniDispatch · 7×24h 跨平台内容自治管道',
      badge: 'Agent 自动化',
      stack: 'Python · Multi-Agent · Gemini API · Playwright · Linux VPS',
      description:
        '聚合 **150+ 海外一手技术信源池**与 arXiv 论文自动查证；内置一手网页去噪实拍、图表精裁与极简黑白排版编译器，实现多渠道内容草稿箱物理隔离投递与 IM 自然语言指令操控。'
    },
    {
      name: 'AcousticLens · 实时声学与微表情多模态台',
      badge: '开源多模态 DSP',
      stack: 'Python 声学 DSP · MediaPipe WASM · Multimodal LLM · WebAudio',
      description:
        '融合 **20Hz 声带基频自相关提取/STFT 频谱热力图**与浏览器本地 **60FPS 478 点 3D 面部微表情网格**，结合高帧率多模态逐字推理，支持双语报告实时热切换与异常片段 0.5× 自动慢放。'
    },
    {
      name: 'OrderProbe · 实时订单簿微结构与做市探针',
      badge: '量化与盘口',
      stack: 'Python · uv · DuckDB · WebSocket · L2 Orderbook · ARM VPS',
      description:
        '面向高频盘口微结构研究，实现多腿订单簿深度（VWAP）跨期逻辑价差扫描、流动性竞争度评估与**库存偏置实时纸面双边做市/急跌自动撤单熔断**，全量快照落盘 DuckDB 供策略回测。'
    },
    {
      name: 'ModelRadar · 基座模型遥测与 WebGL 展台',
      badge: '评测与图形工程',
      stack: 'Next.js · Drizzle · Three.js (Custom GLSL) · Rive WASM',
      description:
        '构建覆盖 **35 款基座模型的六维客观基准与 TTFT/TPS/成本帕累托前沿散点诊断台**；采用自定义 GLSL 流体着色器、Draco PBR 3D 模型与 Rive 状态机实现 60FPS 交互式数据叙事视觉。'
    },
    {
      name: 'LoreKeeper · 长周期上下文防幻觉创作台',
      badge: '上下文与知识工程',
      stack: 'Node.js · Vite · Structured Memory Ledger · Diff Radar',
      description:
        '面向十万字级长文本创作的操作台，通过本地语料节奏统计、结构化实体状态/伏笔账本与**低幻觉一致性冲突校验雷达**实时拦截前后设定矛盾，支持多时间线分支沙盘推演。'
    }
  ],
  honors: [
    '**国家发明专利 × 2 项**（分布式参数计算与流式调度）',
    '**年度十佳技术创新项目奖** & 开源社区杰出贡献者',
    'ACM-ICPC 亚洲区域赛银奖 · 深度学习专项认证'
  ],
  skills: [
    {
      category: 'AI 原生研发与 Agent 编排',
      items: '深度使用 Claude Code、Codex、Cursor、Antigravity 等 Vibe Coding 工具链；精通 Gemini、OpenAI、DeepSeek、语音克隆等多模态 API 混合架构与 Token 成本优化。'
    },
    {
      category: '全栈跨端与图形音视频工程',
      items: '精通 TypeScript / React / Next.js / Vue / Node.js (Hono) / Python；具备 Chrome MV3 插件、微信小程序、Remotion 视频引擎、Three.js/GLSL 与 WebAssembly 实战经验。'
    },
    {
      category: '云原生基建与专利荣誉',
      items: '熟练运维 Linux / Oracle / 阿里云 VPS、Docker、Cloudflare Workers、Supabase 与 DuckDB；拥有 **2 项国家技术专利** 及 ACM 区域赛银奖。'
    }
  ]
};

export const DEMO_RESUME_DATA_EN = {
  lang: 'en',
  basics: {
    name: 'Alex Lin',
    nameEn: 'ALEX LIN',
    tagline: 'AI-Native Full-Stack Engineer · Indie Product Builder · Distributed Systems',
    location: 'Shanghai / Remote',
    phone: '+86 138-0013-8000',
    email: 'alex.lin@example.dev',
    github: 'github.com/alexlin-dev',
    summary:
      'M.S. & B.Eng. in Computer Science combining **5+ years of high-concurrency cloud-native architecture** (led 100M+ daily-request API gateway redesign; **2 granted invention patents**) with rapid **AI-Native full-stack product execution**. Proficient with Claude Code, Codex, Cursor, and multi-agent orchestration, independently shipping **8 production open-source & commercial SaaS systems** spanning multimodal DSP, MV3 extensions, programmatic video, and L2 microstructure.'
  },
  kpis: [
    { num: '8+ Shipped AI Systems', label: 'SaaS · Multimodal · Video · Quant' },
    { num: '4.2k+ GitHub Stars', label: 'Trending open-source devtools' },
    { num: '5 Yrs Core Infra', label: '100M+ req/day · -42% P99 latency' },
    { num: 'Global SaaS Loop', label: 'Cloudflare Edge + Stripe billing' }
  ],
  education: [
    {
      school: 'Fudan University',
      badge: 'M.S. · Top-5',
      department: 'School of Computer Science',
      major: 'Computer Architecture',
      date: 'Sep 2018 – Jun 2021'
    },
    {
      school: 'Southeast University',
      badge: 'B.Eng. · 985',
      department: 'School of Software Engineering',
      major: 'Software Engineering',
      date: 'Sep 2014 – Jun 2018'
    }
  ],
  experience: [
    {
      company: 'Nebula AI Lab',
      role: 'Senior AI Systems Architect (Multimodal Workflows & Agent Runtime)',
      date: 'Apr 2024 – Jun 2026',
      compact: false,
      bullets: [
        '**Multi-Model Gateway & Agent Runtime:** Architected a low-latency LLM routing gateway combining semantic caching, deterministic JSON Schema guardrails, and tiered model cascading—serving **18M+ daily production tokens** while cutting blended inference costs by **54%**.',
        '**Automated Eval & Telemetry Workbench:** Engineered an objective benchmark harness across 30+ frontier models tracking live TTFT, TPS, and tool-call reliability, alongside internal RAG developer bots and zero-downtime release pipelines.'
      ]
    },
    {
      company: 'CloudSail Data Technologies',
      role: 'Lead Full-Stack & Backend Engineer (Architecture · Cloud-Native Delivery)',
      date: 'Jul 2021 – Mar 2024',
      compact: false,
      bullets: [
        '**Enterprise Real-Time Computation Platform:** Spearheaded a parameterized Web computation engine spanning **5 core subsystems and 90+ dynamic operator tables** with bidirectional streaming Excel I/O (React, Node.js, PostgreSQL), resulting in **2 national invention patent filings**.',
        '**3D Digital-Twin Telemetry & Multi-Tenant SaaS:** Delivered WebGL live situational dashboards, RBAC audit trails, and billing services sustaining **sub-35ms P99 API latency**; won Top-10 Annual Innovation Award and helped close **3 enterprise lighthouse deals**.'
      ]
    },
    {
      company: 'GeekFrontier Tech Community',
      role: 'Contributing Technical Columnist (Part-Time)',
      date: 'Mar 2020 – Jun 2021',
      compact: true,
      bullets: [
        'Published 40+ deep-dive essays on distributed consensus and ML systems engineering, earning **100k+ reads across multiple featured front-page articles**.'
      ]
    },
    {
      company: 'ByteDance (Infrastructure Intern)',
      role: 'Distributed Storage & Profiling Intern',
      date: 'Jun 2019 – Jan 2020',
      compact: true,
      bullets: [
        'Implemented hot-cold tiered log indexing and automated flame-graph profiling pipelines, reducing single-cluster storage overhead by **28%**.'
      ]
    }
  ],
  projects: [
    {
      name: 'VibeResume · Living A4 Resume IDE',
      badge: 'OSS DevTool',
      stack: 'Node.js · ES Modules · File System API · Headless Chrome',
      description:
        'Read-only workspace scanner for Vibe Coders that **physically isolates .env/private keys and auto-filters cloned repos**; features 5 adaptive single-page full-bleed A4 templates, 1-click bilingual switching, and headless vector PDF export.'
    },
    {
      name: 'PulseNote · AI Web Memory Capsule',
      badge: 'Global SaaS',
      stack: 'Monorepo · Chrome MV3 · Cloudflare Workers · Supabase · Stripe',
      description:
        'Captures browser stars into AI memory capsules with **hybrid local + vector semantic recall**, search-engine sidecar surfacing, and sandboxed bookmark reorganization with Time-Machine rollback; powered by Hono edge gateways & Stripe webhooks.'
    },
    {
      name: 'FrameCast · Bilingual Video Engine',
      badge: 'Video Engine',
      stack: 'Remotion 4 · React · TypeScript · Voice Clone · FFmpeg',
      description:
        'Audio-first programmatic video pipeline chaining automated source capture, **cross-lingual voice cloning**, word-level subtitle alignment, and -14 LUFS mastering to headlessly render **1080p60 EN/ZH episodes, thumbnails, and stems**.'
    },
    {
      name: 'OmniDispatch · 24/7 AI Media Agent',
      badge: 'Agent Ops',
      stack: 'Python · Multi-Agent · Gemini API · Playwright · Linux VPS',
      description:
        'Monitors **150+ primary tech feeds and arXiv preprints** with automated fact verification, denoised mobile viewport capture, figure cropping, and pure-B&W HTML compilation—delivering isolated multi-channel drafts controllable via IM.'
    },
    {
      name: 'AcousticLens · Voice & 3D Face Lab',
      badge: 'Multimodal DSP',
      stack: 'Python DSP · MediaPipe WASM · Multimodal LLM · WebAudio',
      description:
        'Combines **20Hz vocal F0 autocorrelation & STFT spectrograms** with in-browser **60FPS 478-point 3D facial micro-expression meshes** and high-FPS multimodal reasoning for live bilingual diagnostics and 0.5× anomaly replay.'
    },
    {
      name: 'OrderProbe · L2 Market-Maker Probe',
      badge: 'Quant & L2',
      stack: 'Python · uv · DuckDB · WebSocket · L2 Orderbook · ARM VPS',
      description:
        'High-frequency microstructure probe performing multi-leg VWAP spread scanning, liquidity competition scoring, and **inventory-skewed paper market making with flash-crash circuit breakers**, persisting full L2 ticks to DuckDB.'
    },
    {
      name: 'ModelRadar · LLM Eval & WebGL Lab',
      badge: 'Eval & WebGL',
      stack: 'Next.js · Drizzle · Three.js (Custom GLSL) · Rive WASM',
      description:
        'Benchmarks **35+ foundation models across 6 objective axes and TTFT/TPS/cost Pareto frontiers**, paired with custom GLSL fluid shaders, Draco PBR 3D assets, and 60FPS Rive state machines for interactive visual storytelling.'
    },
    {
      name: 'LoreKeeper · Long-Context IDE',
      badge: 'Context Eng',
      stack: 'Node.js · Vite · Structured Memory Ledger · Diff Radar',
      description:
        'Long-form 100k-word authoring workbench combining local corpus pacing analytics, structured entity/foreshadowing ledgers, and a **low-hallucination contradiction radar** to catch plot conflicts across branching timelines.'
    }
  ],
  honors: [
    '**2 Invention Patents Filed** (Distributed Parameter Engine & Streaming Scheduler)',
    '**Top-10 Annual Tech Innovation Award** & Open-Source Distinguished Contributor',
    'ACM-ICPC Asia Regional Silver Medalist · Deep Learning Specialization'
  ],
  skills: [
    {
      category: 'AI-Native Engineering & Agents',
      items: 'Power user of Claude Code, Codex, Cursor & Antigravity; experienced in Gemini, OpenAI, DeepSeek & voice-cloning multimodal routing, structured outputs, and token cost optimization.'
    },
    {
      category: 'Full-Stack, Graphics & Media',
      items: 'Proficient in TypeScript, React, Next.js, Vue, Node.js (Hono), and Python; shipped Chrome MV3 extensions, Mini-Programs, Remotion video engines, Three.js/GLSL shaders, and WebAssembly.'
    },
    {
      category: 'Cloud Infra, Data & Patents',
      items: 'Hands-on with Linux / Oracle / Alibaba Cloud VPS, Docker, Cloudflare Workers, Supabase, PostgreSQL, and DuckDB; **2 national invention patents** & ACM-ICPC Regional Silver Medal.'
    }
  ]
};

export function isBuiltInDemoResume(d = {}) {
  const email = (d?.basics?.email || '').trim().toLowerCase();
  const firstProj = (d?.projects?.[0]?.name || '').trim();
  return email === 'alex.lin@example.dev' && firstProj.startsWith('VibeResume');
}
