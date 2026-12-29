// 管理面矩阵：点击上方 tab 切换下方联动窗口（借鉴 rustfs 能力矩阵交互）。
// 渐进增强：无 JS 时四个面板全部平铺展示，不做隐藏。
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

  // JS 就绪标记：CSS 只在 .js-ready 下收起未激活面板（无 JS 保持平铺）
  root.classList.add('js-ready');
  activate(tabs[0]?.dataset.panel);
})();
