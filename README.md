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
| `/` | 产品落地页（迁移自 spark-user-web 的 landing，静态直达、仅登录板块一处水合） |
| `/docs/` | 使用文档占位页（建设中，后续在此目录补充章节） |

## 结构

```text
src/pages/        # 路由（index.astro、docs/）
src/components/   # Vue 组件与数据模块（板块、AppWindow、use-stage）
src/styles/       # tokens.less 调色板 + landing.css 入口
src/data/         # links.ts 站点链接
public/assets/    # kit 静态资源（system/motion/layout/icons/diagrams/ui）
public/landing/   # 页面资源（boot.js、menu、font.css、logo）
scripts/          # 构建后处理（inject-csp-hashes.mjs）
```

约束与细节见 [AGENTS.md](AGENTS.md)。
