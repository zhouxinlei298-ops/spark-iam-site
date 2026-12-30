// 静态目录和正文可直接阅读，脚本只增强定位与复制。
(() => {
  const links = [...document.querySelectorAll('.doc-toc li a')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  let current;
  function markChapter() {
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = atEnd ? links.length - 1 : sections.findLastIndex((s) => s.getBoundingClientRect().top <= 120);
    if (current === links[index]) return;
    current?.removeAttribute('aria-current');
    current = links[index];
    current?.setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', markChapter, { passive: true });
  window.addEventListener('resize', markChapter);
  window.addEventListener('pageshow', markChapter);
  markChapter();

  const button = document.querySelector('.doc-example button');
  const code = document.querySelector('.doc-example code');
  if (!navigator.clipboard?.writeText || !button || !code) return;
  button.hidden = false;
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = '已复制';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      button.textContent = '请手动复制';
    }
    reset = setTimeout(() => { button.textContent = '复制参数'; }, 2400);
  });
})();
