import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';

/**
 * 落地页独立站点（Astro 静态输出）。
 * - base 固定为 '/'：按独立域名/根路径部署设计；若未来挂到主站子路径（如 /landing/），
 *   需同步改 base 与页面内 /assets、/landing 绝对引用（见 AGENTS.md「部署边界」）。
 * - inlineStylesheets 用 'auto'（默认）：CSP 的 style-src 允许 unsafe-inline，小样式内联合规；
 *   脚本一律外链，页面 CSP 的 script-src 只放行 'self'，不允许任何内联脚本。
 */
export default defineConfig({
  base: '/',
  devToolbar: { enabled: false },
  integrations: [vue()],
  build: {
    inlineStylesheets: 'auto',
  },
});
