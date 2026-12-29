// 管理面矩阵：点击 tab 切换联动窗口（渐进增强：无 JS 时四面板平铺）。
// 滚动进入视口时自动依次切换四个示例（演示轮播，一轮后停驻），此后可手动点击。
(() => {
  const root = document.querySelector('.sm-console');
  if (!root) return;
  const tabs = [...root.querySelectorAll('.sm-console__tab')];
  const panels = [...root.querySelectorAll('.sm-console__panel')];
  if (!tabs.length || !panels.length) return;

  const activate = (view) => {
    tabs.forEach((tab) => {
      const on = tab.dataset.panel === view;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.panel === view);
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activate(tab.dataset.panel));
  });

  // JS 就绪标记（CSS 收起未激活面板）
  root.classList.add('js-ready');
  activate(tabs[0]?.dataset.panel);

  // 滚动进入视口：自动依次缓慢切换四个示例（每个 2.8s），一轮后停驻
  const views = tabs.map((t) => t.dataset.panel);
  let demoDone = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !demoDone) {
          demoDone = true;
          io.disconnect();
          let i = 0;
          const step = () => {
            activate(views[i]);
            i += 1;
            if (i < views.length) setTimeout(step, 2800);
          };
          step();
        }
      }
    },
    { threshold: 0.35 },
  );
  io.observe(root);
})();
