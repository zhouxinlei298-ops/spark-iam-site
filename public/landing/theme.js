// 白天/夜晚主题：head 同步外链（先于渲染执行，避免 FOUC）。
// 默认白天，优先沿用上次手动选择。
(() => {
  const KEY = 'sm-theme';
  const read = () => {
    try {
      const v = localStorage.getItem(KEY);
      return v === 'light' || v === 'night' ? v : null;
    } catch {
      return null;
    }
  };

  const meta = document.querySelector('meta[name="theme-color"]');
  const lightColor = meta?.content;
  const apply = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (meta) meta.content = theme === 'light' ? lightColor : '#12151d';
    const btn = document.querySelector('.sm-theme-toggle');
    if (btn) btn.setAttribute('aria-label', theme === 'light' ? '切换到夜晚模式' : '切换到白天模式');
  };

  apply(read() || 'light');

  const bind = () => {
    const btn = document.querySelector('.sm-theme-toggle');
    apply(read() || 'light');
    if (!btn) return;
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'night' : 'light';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // 隐私模式不可写：只在当前页面生效
      }
      apply(next);
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
