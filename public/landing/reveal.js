// 滚动入场：带 [data-reveal] 的元素进入视口后加 .is-in（外链脚本，页面 CSP 只放行同源）。
// prefers-reduced-motion 或不支持 IntersectionObserver 时直接全部显示，不做入场。
(() => {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  // 渐进增强：只有 JS 可用时才允许「初始隐藏」；无 JS/爬虫/打印环境内容直接可见
  document.documentElement.classList.add('js-reveal');
  addEventListener('beforeprint', () => els.forEach((el) => el.classList.add('is-in')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));
})();
