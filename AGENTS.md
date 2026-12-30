# spark-iam-site 项目指令

## 执行规则

- 运行时系统、安全约束和用户当前指令优先于本文件；本文件只补充项目事实和实现约束。
- 信息和权限足够时直接检查、修改、验证并交付；只有缺少会实质改变结果的信息、权限或不可逆外部操作时才提问。

## 项目事实

- 定位：Spark 统一认证管理平台的对外站点——落地页 +（后续补充的）使用文档。2026-12-28 自 spark-user-web 的 landing 落地页迁移而来，从 Vue CSR 改为 Astro 静态输出。
- 技术栈：Astro 7.5 + @astrojs/vue 7 + Vue 3.5 + Less + TypeScript（astro check 覆盖 .astro，vue-tsc 不在本项目使用）。**不依赖 @sparkzxl 任何包**，npm 走 npmmirror（见 .npmrc）。
- 命令：`pnpm dev`（4321）/ `pnpm build` / `pnpm preview` / `pnpm check`。`build` = astro build + scripts/inject-csp-hashes.mjs（构建后把内联脚本哈希注入 CSP）。
- 沙箱内构建必须带 `ASTRO_TELEMETRY_DISABLED=1`：Astro telemetry 要写 ~/Library/Preferences/astro，工作区沙箱会拒绝（EPERM）导致构建直接失败。

## 目录职责

- `src/pages/index.astro`：落地页入口。head 的 meta/CSP/kit 样式引用承接原 landing/index.html；body 组装 5 个板块组件 + 页脚；kit 模块脚本（system/motion/layout/diagrams/mount）与 menu.js 在 body 末尾按 starter 顺序外链引用。
- `src/pages/docs/`：使用文档。当前只有占位页（noindex，标注「建设中」）；后续章节放 `docs/<章节>.astro` → `/docs/<章节>/`，顶部导航的「使用文档」入口已就位。
- `src/components/`：7 个 Vue 组件（HeroOpening、PlatformMap、LoginStory、ConsoleStory、NextSteps、AppWindow、UiIcon）+ 数据模块（window-data.ts、icons.ts）+ use-stage.ts。
- `src/styles/`：tokens.less（调色板与字体变量）+ landing.css（@import opening/hero/window/sections）。
- `src/data/links.ts`：控制台入口与仓库链接。
- `public/assets/`、`public/landing/`：kit 静态资源与页面资源（boot.js、menu、font.css、logo），2026-12-28 快照拷自 spark-user-web/public；2026-12-30 上游已整体删除落地页（8fb0d98），本仓为 kit 资源的唯一演进处，不再与上游同步。

## 硬约束

1. **CSP**：生产构建输出 CSP meta（script-src 'self'，无 unsafe-inline）。脚本一律外链；Astro 岛屿运行时的内联引导脚本由 `scripts/inject-csp-hashes.mjs` 构建后自动注入 sha256，新增页面无需手工维护哈希（脚本处理 dist/**/*.html）。dev 模式无 CSP（import.meta.env.PROD 条件）。
2. **样式顺序契约**：kit 样式（public 外链 link）在前，own-css（tokens、landing）在后；own-css 用 `?url` 导入产物地址 + 手写 `<link>` 保持顺序，不能用 frontmatter import（顺序不可控）。
3. **水合策略**：只有 LoginStory 用 `client:visible`（滚动驱动换拍需要客户端）；其余板块零 JS。组件 `<script setup>` 顶层禁止直接访问 window/document（SSR 构建期会炸），需要时用 `typeof window !== 'undefined'` 守卫，SSR 先按桌面形态渲染、水合后切换。
4. **部署边界**：`base` 默认 `'/'`（独立域名根路径）；GitHub Pages 项目站点构建时设 `PUBLIC_BASE=/spark-iam-site`（CI 已内置）。页面与组件内的静态资源、站内链接统一经 `src/lib/base.ts` 的 `withBase` 拼接，新增引用必须走它，不要再写 `/assets/...` 裸绝对路径；`public/` 下的 CSS/JS 保持相对引用。`public/.nojekyll` 不可删除。
5. **调色板**：tokens.less 内嵌 Arco 调色板变量快照（逐值取自 spark-user-web 的 sp-palette.less，2026-12-28）；站点已独立，不 @import 管理后台源码树。换品牌色改快照值。
6. **产物契约**：`pnpm build` 清空并重建 dist/，dist/index.html 与 dist/docs/index.html 为两个页面；kit 资源以 public/ 原样拷贝进 dist。

## 验收基线（2026-12-28 迁移时建立）

- 多视口截图（1440/768/375）：首屏、中部板块、页脚、docs 页与迁移前设计一致；手机视口菜单折叠按钮工作。
- performance 资源全部 200；LoginStory 滚动换拍（登录页 → 授权确认页）随滚动切换；功能全景 7 组完整；「使用文档」跳转 /docs/ 正常。
- 迁移对照基准说明：spark-user-web/dist 为旧产物（当日改动后主构建未重跑），直接 serve 该目录渲染异常，不作为对照基准；资产一致性由逐文件拷贝保证。
