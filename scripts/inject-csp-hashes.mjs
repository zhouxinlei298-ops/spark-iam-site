/**
 * 构建后处理：把 dist 下每个 index.html 里 Astro 岛屿运行时的内联 <script> 的 sha256
 * 注入该页 CSP meta 的 script-src，保持「只放行同源 + 显式哈希」，不引入 unsafe-inline。
 * Astro 每次构建的内联脚本内容可能变化，所以每次构建后重算（build 脚本已串联本脚本）。
 */
import { readFileSync, writeFileSync, globSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = fileURLToPath(new URL('../dist', import.meta.url));
const files = globSync('**/*.html', { cwd: distDir });
let touched = 0;
let totalHashes = 0;
for (const rel of files) {
  const file = join(distDir, rel);
  let html = readFileSync(file, 'utf8');
  if (!html.includes('http-equiv="Content-Security-Policy"')) continue;
  const hashes = new Set();
  for (const m of html.matchAll(/<script>((?:(?!<\/script>)[\s\S])*)<\/script>/g)) {
    hashes.add("'sha256-" + createHash('sha256').update(m[1]).digest('base64') + "'");
  }
  if (hashes.size > 0) {
    html = html.replace(/script-src 'self'/, "script-src 'self' " + [...hashes].join(' '));
    writeFileSync(file, html);
    touched += 1;
    totalHashes += hashes.size;
  }
}
console.log('[inject-csp-hashes] 页面 ' + touched + ' 个，注入脚本哈希 ' + totalHashes + ' 个');
