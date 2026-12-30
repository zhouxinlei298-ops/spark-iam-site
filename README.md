# spark-iam-site

Spark 统一认证管理平台的对外站点（落地页 + 使用文档），基于 [Astro](https://astro.build/) 静态输出。

## 快速开始

```bash
pnpm install        # 依赖走 npmmirror（.npmrc）
pnpm dev            # 开发服务 http://localhost:4321
pnpm build          # 产出 dist/（含 CSP 哈希注入后处理）
pnpm preview        # 本地预览 dist/
pnpm check          # astro check（.astro/.ts 类型检查）
```

沙箱内构建：`ASTRO_TELEMETRY_DISABLED=1 pnpm build`。

## 页面

| 路径 | 内容 |
|------|------|
| `/` | 产品演示、接入步骤、认证流程、功能目录与开源仓库 |
| `/docs/` | Web 应用接入指南，含客户端登记、OIDC 授权码与 PKCE、联调验收和常见问题 |

## 管理控制台入口

开发环境默认连接 `http://localhost:3000/`。可在构建时指定管理后台的完整 HTTP(S) 地址，例如 `PUBLIC_CONSOLE_URL=https://console.example.com/ pnpm build`。该地址会公开写入静态页面。

生产构建未指定地址时，首页导航显示“获取源码”，接入指南链接到站内控制台演示。

## 部署（GitHub Pages）

站点为纯静态输出，托管在 GitHub Pages：`https://zhouxinlei298-ops.github.io/spark-iam-site/`。

- 推送到 `main` 后，`.github/workflows/deploy-pages.yml` 自动执行 `pnpm check`、按 `PUBLIC_BASE=/spark-iam-site` 构建，并发布 Pages（也可在 Actions 页手动触发）。
- 首次启用：仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。
- `public/.nojekyll` 已就位，避免 Jekyll 忽略 `_astro/` 产物。
- 页面内静态资源与站内链接统一经 `src/lib/base.ts` 的 `withBase` 拼接，默认根路径部署（独立域名）无需任何改动。

## 结构

```text
src/pages/        # 路由（index.astro、docs/）
src/components/   # 共用品牌导航、Astro 演示区与 Vue 示例窗口、图标
src/styles/       # tokens.less 调色板、brand.css 品牌、home.css 首页、window.css 示例窗口
src/data/         # 站点链接、接入步骤与功能目录
public/assets/    # kit 静态资源（system/motion/layout/icons/diagrams/ui）
public/landing/   # 页面资源（boot.js、menu、font.css、logo）
scripts/          # 构建后处理（inject-csp-hashes.mjs）
```

约束与细节见 [AGENTS.md](AGENTS.md)。
