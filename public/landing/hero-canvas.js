// hero 右侧 Canvas 动画：星空粒子 + 轨道 + 星球光晕 + 五颗卫星公转。
// 卫星的图标与标签是 DOM 卡（.sm-float），JS 每帧把卡片移动到 Canvas 卫星位置。
// 尊重 prefers-reduced-motion：只绘制一帧静态画面。
(() => {
  const wrap = document.querySelector('.sm-canvas-wrap');
  const canvas = document.querySelector('.sm-hero-canvas');
  if (!wrap || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const floats = [...document.querySelectorAll('.sm-canvas-wrap .sm-float')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 卫星初始角度（均分五点）与公转周期
  const COUNT = floats.length || 5;
  const base = Array.from({ length: COUNT }, (_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / COUNT);
  const ORBIT_SPEED = 0.055; // rad/s：约 114s 一圈，缓慢公转

  let W = 0, H = 0, dpr = 1;

  function resize() {
    const rect = wrap.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // 星空粒子（确定性伪随机，resize 不跳变）
  let seed = 20261229;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const STARS = Array.from({ length: 60 }, () => ({
    x: rnd(), y: rnd(), r: 0.5 + rnd() * 1.1, a: 0.15 + rnd() * 0.55, tw: rnd() * 6.28,
  }));

  const theme = () => document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'night';

  function palette() {
    return theme() === 'light'
      ? { star: 'rgba(23,35,61,0.5)', orbit: 'rgba(22,93,255,0.35)', planet: ['#165dff', '#3d7bff', '#5c99ff'], glow: 'rgba(22,93,255,0.35)', satBg: '#ffffff', satLine: '#ebecef', satIcon: '#165dff', label: '#17233d' }
      : { star: 'rgba(255,255,255,0.8)', orbit: 'rgba(157,192,255,0.4)', planet: ['#165dff', '#3d7bff', '#5c99ff'], glow: 'rgba(80,140,255,0.4)', satBg: 'rgba(255,255,255,0.09)', satLine: 'rgba(255,255,255,0.16)', satIcon: '#9dc0ff', label: 'rgba(255,255,255,0.88)' };
  }

  let t0 = performance.now();

  function frame(now) {
    const t = (now - t0) / 1000;
    const P = palette();
    const rect = wrap.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const R = Math.min(rect.width, rect.height) * 0.36;   // 轨道半径
    const PR = Math.min(rect.width, rect.height) * 0.155; // 星球半径

    ctx.clearRect(0, 0, rect.width, rect.height);

    // 星空粒子
    for (const s of STARS) {
      const tw = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * 1.6 + s.tw);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = P.star;
      ctx.beginPath();
      ctx.arc(s.x * rect.width, s.y * rect.height, s.r, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 轨道（虚线圆）
    ctx.strokeStyle = P.orbit;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 6.29);
    ctx.stroke();
    ctx.setLineDash([]);

    // 星球光晕
    const glow = ctx.createRadialGradient(cx, cy, PR * 0.6, cx, cy, PR * 2.1);
    glow.addColorStop(0, P.glow);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, PR * 2.1, 0, 6.29);
    ctx.fill();

    // 星球（径向渐变圆 + 高光）
    const pg = ctx.createRadialGradient(cx - PR * 0.35, cy - PR * 0.4, PR * 0.15, cx, cy, PR);
    pg.addColorStop(0, P.planet[2]);
    pg.addColorStop(0.55, P.planet[1]);
    pg.addColorStop(1, P.planet[0]);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cx, cy, PR, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 五颗卫星：沿轨道公转，圆形徽章（DOM 卡跟随）
    floats.forEach((el, i) => {
      const a = base[i] + (reduced ? 0 : t * ORBIT_SPEED);
      const x = cx + Math.cos(a) * R;
      const y = cy + Math.sin(a) * R;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      const badge = el.querySelector('.sm-float__badge');
      if (badge) {
        badge.style.background = P.satBg;
        badge.style.borderColor = P.satLine;
        const icon = badge.querySelector('.ui-icon');
        if (icon) icon.style.stroke = P.satIcon;
      }
      const label = el.querySelector('.sm-float__label');
      if (label) label.style.color = P.label;
    });

    if (!reduced) requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(frame);
})();
