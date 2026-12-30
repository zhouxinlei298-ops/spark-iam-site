import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';

/**
 * 落地页独立站点（Astro 静态输出）。
 * - base 默认 '/'（独立域名/根路径部署）；GitHub Pages 项目站点按 /<repo>/ 子路径发布，
 *   构建前设置 PUBLIC_BASE=/spark-iam-site 即可，页面内静态资源经 src/lib/base.ts 的 withBase 拼接。
 * - inlineStylesheets 用 'auto'（默认）：CSP 的 style-src 允许 unsafe-inline，小样式内联合规；
 *   脚本一律外链，页面 CSP 的 script-src 只放行 'self'，不允许任何内联脚本。
 */
const base = process.env.PUBLIC_BASE?.trim() || '/';

export default defineConfig({
  base,
  devToolbar: { enabled: false },
  integrations: [vue()],
  build: {
    inlineStylesheets: 'auto',
  },
});
