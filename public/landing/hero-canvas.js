// hero 右侧 Canvas 动画 v2：星空粒子（闪烁分层+漂移+鼠标视差）+ 流星 + 轨道 + 星球。
// 卫星图标与标签是 DOM 卡（.sm-float），JS 每帧移动到 Canvas 卫星位置。
// 尊重 prefers-reduced-motion：只绘制一帧静态画面（流星不生成）。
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
  const ORBIT_SPEED = 0.055; // rad/s：约 114s 一圈

  // 星空粒子：确定性伪随机 + 三档亮度 + 漂移速度/相位
  let seed = 20261229;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const STARS = Array.from({ length: 64 }, () => {
    const tier = rnd();
    return {
      x: rnd(), y: rnd() * 0.9,
      r: tier > 0.92 ? 1.5 + rnd() * 0.7 : 0.5 + rnd() * 0.9,
      a: tier > 0.92 ? 0.55 + rnd() * 0.4 : tier > 0.55 ? 0.3 + rnd() * 0.3 : 0.12 + rnd() * 0.18,
      tw: rnd() * 6.28, tws: 0.6 + rnd() * 1.2,          // 闪烁速度
      dx: (rnd() - 0.5) * 3.2, dy: (rnd() - 0.5) * 2.2,  // 漂移幅度 px
      dp: rnd() * 6.28, ds: 0.05 + rnd() * 0.08,          // 漂移速度
    };
  });

  // 流星系统
  const meteors = [];
  window.__meteorDebug = { spawned: 0 };
  let nextMeteor = 2500; // 首颗 2.5s 后（验证友好；稳态间隔 6-14s）
  const METEOR_GAP_MIN = 8000, METEOR_GAP_VAR = 9000;

  function spawnMeteor(w, h) {
    const fromLeft = Math.random() > 0.45;
    const speed = 340 + Math.random() * 260; // px/s
    const ang = (fromLeft ? 0.62 : 0.52) + Math.random() * 0.16; // 弧度，斜向下
    window.__meteorDebug.spawned++;
    meteors.push({
      x: fromLeft ? w * (0.05 + Math.random() * 0.25) : w * (0.55 + Math.random() * 0.4),
      y: h * (0.02 + Math.random() * 0.18),
      vx: Math.cos(ang) * speed * (fromLeft ? 1 : -1),
      vy: Math.sin(ang) * speed,
      life: 1,
      decay: 0.55 + Math.random() * 0.35, // /s
      len: 90 + Math.random() * 70,
      w: 1 + Math.random() * 0.8,
    });
  }

  // 鼠标视差
  let mx = 0, my = 0;
  addEventListener('mousemove', (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const theme = () => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'night');

  function palette() {
    return theme() === 'light'
      ? {
          star: 'rgba(23,35,61,0.55)', orbit: 'rgba(22,93,255,0.3)',
          planet: ['#165dff', '#3d7bff', '#5c99ff'], glow: 'rgba(22,93,255,0.3)',
          meteorHead: 'rgba(23,35,61,0.8)', meteorTail: 'rgba(22,93,255,0.5)',
          satBg: '#ffffff', satLine: '#ebecef', satIcon: '#165dff', label: '#17233d',
        }
      : {
          star: 'rgba(255,255,255,0.85)', orbit: 'rgba(157,192,255,0.4)',
          planet: ['#165dff', '#3d7bff', '#5c99ff'], glow: 'rgba(80,140,255,0.42)',
          meteorHead: 'rgba(255,255,255,0.95)', meteorTail: 'rgba(190,215,255,0.6)',
          satBg: 'rgba(255,255,255,0.09)', satLine: 'rgba(255,255,255,0.16)', satIcon: '#9dc0ff', label: 'rgba(255,255,255,0.88)',
        };
  }

  let W = 0, H = 0;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const rect = wrap.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let t0 = performance.now();
  let last = t0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (now - t0) / 1000;
    const night = theme() === 'night';
    const P = palette();
    const rect = wrap.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const R = Math.min(rect.width, rect.height) * 0.36;
    const PR = Math.min(rect.width, rect.height) * 0.155;

    ctx.clearRect(0, 0, rect.width, rect.height);

    // 星空粒子：闪烁（分层幅度）+ 漂移 + 鼠标视差（深度分层）
    for (const s of STARS) {
      const tw = reduced ? 1 : 0.72 + 0.28 * Math.sin(t * s.tws + s.tw);
      const ox = reduced ? 0 : mx * 16 * s.a;
      const oy = reduced ? 0 : my * 10 * s.a;
      const dx = reduced ? 0 : Math.sin(t * s.ds + s.dp) * s.dx;
      const dy = reduced ? 0 : Math.cos(t * s.ds * 0.8 + s.dp) * s.dy;
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = P.star;
      ctx.beginPath();
      ctx.arc(s.x * rect.width + dx + ox, s.y * rect.height + dy + oy, s.r, 0, 6.29);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 流星（仅夜晚 + 非减弱动效）：生成、更新、绘制（拖尾渐隐 + 头部亮点）
    if (night && !reduced) {
      if (t > nextMeteor / 1000 && meteors.length < 1) {
        spawnMeteor(rect.width, rect.height);
        nextMeteor = t + (METEOR_GAP_MIN + Math.random() * METEOR_GAP_VAR) / 1000;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= m.decay * dt;
        if (m.life <= 0 || m.y > rect.height * 0.85) meteors.splice(i, 1);
      }
      for (const m of meteors) {
        const a = Math.max(m.life, 0) * (night ? 1 : 0.5);
        const tail = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.16, m.y - m.vy * 0.16);
        tail.addColorStop(0, P.meteorHead.replace(/0?\.?\d+\)?$/, String(a)));
        tail.addColorStop(1, 'transparent');
        ctx.strokeStyle = tail;
        ctx.lineWidth = m.w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.16, m.y - m.vy * 0.16);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.5, 0, 6.29);
        ctx.fill();
      }
    }

    // 主轨道（虚线圆：卫星公转轨道）
    ctx.strokeStyle = P.orbit;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 6.29);
    ctx.stroke();
    ctx.setLineDash([]);

    // 交叉椭圆轨道线（原子式轨道系统装饰：不同倾角/大小的椭圆交叉）
    const decoOrbits = [
      { rx: R * 1.22, ry: R * 0.42, rot: -0.48, alpha: 0.4, dash: [3, 5] },
      { rx: R * 1.05, ry: R * 0.34, rot: 0.62, alpha: 0.3, dash: [2, 6] },
      { rx: R * 0.72, ry: R * 0.88, rot: 0.1, alpha: 0.25, dash: [] },
    ];
    for (const o of decoOrbits) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(o.rot);
      ctx.strokeStyle = P.orbit;
      ctx.globalAlpha = o.alpha;
      ctx.lineWidth = 1;
      if (o.dash.length) ctx.setLineDash(o.dash);
      ctx.beginPath();
      ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, 6.29);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // 星球光晕
    const glow = ctx.createRadialGradient(cx, cy, PR * 0.6, cx, cy, PR * 2.1);
    glow.addColorStop(0, P.glow);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, PR * 2.1, 0, 6.29);
    ctx.fill();

    // 星球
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

    // 五颗卫星 DOM 卡跟随公转位置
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
