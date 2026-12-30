// 页面默认展示全部示例，脚本加载后才启用分组切换。
for (const demo of document.querySelectorAll('[data-demo]')) {
  const list = demo.querySelector('[role=tablist]');
  if (!list) continue;
  const vertical = matchMedia('(min-width: 1001px)');
  function setOrientation() {
    list.setAttribute('aria-orientation', vertical.matches ? 'vertical' : 'horizontal');
  }
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  if (!tabs.length || panels.some((panel) => !demo.contains(panel))) continue;

  function select(index) {
    tabs.forEach((tab, i) => {
      const active = index === i;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].toggleAttribute('inert', !active);
    });
  }

  tabs.forEach((tab, index) => {
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (!vertical.matches && ['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      switch (event.key) {
        case 'ArrowUp':
        case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowDown':
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  // 指南可直接打开指定视图，未知值回到默认的第一项。
  const view = new URLSearchParams(location.search).get('view');
  const initial = tabs.findIndex((tab) => tab.id === `tab-${view}`);
  select(initial < 0 ? 0 : initial);
  setOrientation();
  vertical.addEventListener('change', setOrientation);
  list.hidden = false;
}
