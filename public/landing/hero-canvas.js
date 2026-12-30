// 等轴测认证立方体。两路信号在正面汇合，激活钥匙后向左送出。
(() => {
  const canvas = document.querySelector('.sm-hero-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const W = 560, H = 480;
  const project = (x, y, z) => [250 + 44 * x - 32 * y, 270 + 14 * x + 20 * y - 46 * z];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let scale, ground, blocks, night;
  let visible = false, frame = 0, last = 0, time = 1.3;

  // 以两倍分辨率缓存材质，减少斜边在位移时的锯齿。
  function surface(w, h, draw) {
    const image = document.createElement('canvas');
    image.width = Math.ceil(w * scale);
    image.height = Math.ceil(h * scale);
    const pen = image.getContext('2d');
    pen.scale(image.width / w, image.height / h);
    draw(pen);
    return image;
  }

  function floor(pen, night) {
    pen.strokeStyle = night ? '#8aaafe52' : '#829bcb43';
    pen.lineWidth = 0.7;
    pen.beginPath();
    for (let i = -5; i <= 10; i += 0.5) {
      pen.moveTo(...project(i, -5, 0));
      pen.lineTo(...project(i, 10, 0));
      pen.moveTo(...project(-5, i, 0));
      pen.lineTo(...project(10, i, 0));
    }
    pen.stroke();
    pen.save();
    pen.globalCompositeOperation = 'destination-in';
    pen.translate(280, 340);
    pen.scale(1, 0.48);
    const fade = pen.createRadialGradient(0, 0, 115, 0, 0, 278);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(1, 'transparent');
    pen.fillStyle = fade;
    pen.fillRect(-280, -720, 560, 1020);
    pen.restore();
    pen.beginPath();
    pen.moveTo(...project(0, 0, 0));
    pen.lineTo(...project(5, 0, 0));
    pen.lineTo(...project(5, 5, 0));
    pen.lineTo(...project(0, 5, 0));
    pen.closePath();
    pen.fillStyle = night ? '#040916' : '#526b97';
    pen.shadowColor = pen.fillStyle;
    pen.shadowOffsetY = 8 * scale;
    pen.shadowOffsetX = 8 * scale;
    pen.shadowBlur = 28 * scale;
    pen.fill();
    pen.shadowBlur = 8 * scale;
    pen.shadowOffsetY = 3 * scale;
    pen.fill();
  }

  // 三个面共享投影基向量。局部坐标的单位为一块的边长。
  const topFace = [44, 14, -32, 20];
  const rightFace = [32, -20, 0, 46];
  const frontFace = [44, 14, 0, 46];

  function gradient(p, x, y, colors) {
    const fill = p.createLinearGradient(0, 0, x, y);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  // 每块先铺暗色基底，再给边缘留出窄倒角，避免运动时相邻面露出背景。
  function face(p, axes, x, y, colors) {
    p.save();
    p.transform(...axes, x, y);
    p.fillStyle = gradient(p, 0.25, 0.95, colors);
    p.fillRect(-0.006, -0.006, 0.96, 0.96);
    p.fillStyle = '#ffffff87';
    p.fill(new Path2D('M0 0H.95L.919 .033H.025V.916L0 .95Z'));
    p.fillStyle = '#091e4842';
    p.fill(new Path2D('M.95 0V.95H0L.026 .919H.923V.03Z'));
    p.restore();
  }

  function block(palette, shade = 0) {
    return surface(80, 84, p => {
      p.translate(34, 4.3);
      face(p, topFace, 0, 0, palette[0]);
      face(p, rightFace, 11.4, 32.3, palette[2]);
      face(p, frontFace, -30.4, 19, palette[1]);
      if (shade) {
        p.globalCompositeOperation = 'source-atop';
        p.fillStyle = `rgba(19, 44, 89, ${shade})`;
        p.fillRect(-34, -4.3, 80, 84);
      }
    });
  }

  // 标志的阴影与白色正面共享轮廓，避免小尺寸下产生重影。
  const logo = new Path2D([
    'M246 66.5C248.9 64.8 252.5 64.8 255.4 66.5L398.9 149.3C410.3 155.8 417.3 168 417.3 181.1',
    'V329.4C417.3 345.1 408.9 359.6 395.4 367.4L357.5 406.2L332.1 361.7L354.5 347.3',
    'C362.3 342.4 367 333.9 367 324.6V194.2C367 187.6 363.4 181.6 357.7 178.3L251 122.1',
    'L135.3 178.3C129.6 181.6 126 187.6 126 194.2V324.6C126 333.9 130.7 342.4 138.5 347.3',
    'L160.9 361.7L135.5 406.2L97.6 367.4C84.1 359.6 75.7 345.1 75.7 329.4V181.1',
    'C75.7 168 82.7 155.8 94.1 149.3L246 66.5Z',
    'M247.2 233.7C271 233.7 290.3 253 290.3 276.8C290.3 291.2 283.2 304 272.3 311.8L328.2 428.7',
    'L260.4 475.1C252.5 480.5 242 480.5 234.1 475.1L164.1 428.7L220.9 311.5',
    'C210.6 303.6 204.1 291 204.1 276.8C204.1 253 223.4 233.7 247.2 233.7Z',
  ].join(' '));
  function panel(p) {
    p.scale(140, 140);
    p.fillStyle = gradient(p, 0.58, 1, ['#439bff', '#145fff', '#1734cd']);
    p.fillRect(0, 0, 1, 1);
    p.strokeStyle = '#aeebffb3';
    p.lineWidth = 0.012;
    p.strokeRect(0.006, 0.006, 0.988, 0.988);
    p.strokeStyle = '#ffffff40';
    p.lineWidth = 0.006;
    p.strokeRect(0.046, 0.046, 0.908, 0.908);
    p.save();
    p.translate(0.5, 0.48);
    p.scale(0.00155, 0.00155);
    p.translate(-248, -270);
    p.fillStyle = '#092baf';
    p.translate(0, 12);
    p.fill(logo);
    p.translate(0, -12);
    p.fillStyle = gradient(p, 260, 470, ['#fff', '#fff', '#c9edff']);
    p.fill(logo);
    p.restore();
  }

  // 指尖为局部坐标原点，进场、按压和退出都绕触点变换。
  function hand(p) {
    p.translate(42, 12);
    p.lineJoin = p.lineCap = 'round';
    const glove = new Path2D([
      'M-8 47V9C-8 -3 8 -3 8 9V31',
      'C10 22 23 24 23 33V36C26 28 37 30 37 39V42',
      'C41 35 51 38 51 47V61C51 73 45 78 42 85H5',
      'C0 76 -7 70 -14 62L-25 50C-32 42 -22 33 -14 41Z',
    ].join(' '));
    p.save();
    p.shadowColor = '#061f6580';
    p.shadowBlur = 6 * scale;
    p.shadowOffsetY = 4 * scale;
    p.fillStyle = gradient(p, 40, 80, ['#fff', '#f8fcff', '#bfd8ff']);
    p.fill(glove);
    p.restore();
    p.strokeStyle = '#123371';
    p.lineWidth = 2.7;
    p.stroke(glove);
    p.strokeStyle = '#fff';
    p.lineWidth = 2;
    p.stroke(new Path2D('M-4 34V10Q-4 5 0 5M-20 44L-10 54'));
    p.strokeStyle = '#32538e';
    p.lineWidth = 2;
    p.stroke(new Path2D('M8 30V45M23 35V47M37 41V50'));
    p.beginPath();
    p.roundRect(1, 81, 46, 16, 5);
    p.fillStyle = gradient(p, 0, 100, ['#83eaff', '#1853ef']);
    p.fill();
    p.strokeStyle = '#123371';
    p.lineWidth = 2.5;
    p.stroke();
    p.fillStyle = '#fff';
    p.beginPath();
    p.arc(38, 89, 2.3, 0, Math.PI * 2);
    p.fill();
  }

  const tapTime = 2.95;
  const key = project(2.475, 5.33, 2.53);
  const taps = [];
  let manual = false;

  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function showHand(age, depth) {
    if (age < -0.88 || age > 0.76) return;
    const arrive = ease((age + 0.88) / 0.79);
    const leave = ease((age - 0.16) / 0.6);
    const away = 1 - arrive + leave;
    const size = 0.96 - away * 0.12 - pulseAt(age, 0.12) * 0.1;
    ctx.save();
    ctx.globalAlpha = ease(arrive * 2) * (1 - leave);
    ctx.translate(key[0] - 32 * depth + away * 119, key[1] + 20 * depth + away * (53 + 40 * away));
    ctx.rotate(-0.55 + 0.24 * away);
    ctx.scale(size, size);
    ctx.drawImage(blocks.hand, -42, -12, 112, 122);
    ctx.restore();
  }

  // 同一束粒子按时间求位置，连点时只保留最近三次，避免跟随帧率改变速度。
  const star = new Path2D('M0 -1Q.12 -.12 1 0Q.12 .12 0 1Q-.12 .12 -1 0Q-.12 -.12 0 -1Z');
  const sparks = Array.from({ length: 54 }, (_, i) => {
    const angle = i * 2.39996;
    const distance = 83 + (i * 47) % 102;
    return {
      dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance - 22,
      life: 0.62 + (i % 8) * 0.072, size: 1.6 + (i % 5) * 0.65,
      color: ['#23dfff', '#fff', '#146bff', '#73fff1'][i % 4],
    };
  });

  function burst(x, y, age) {
    if (age < 0 || age > 1.15) return;
    ctx.save();
    ctx.translate(x, y);
    const wave = Math.min(1, age / 0.6);
    ctx.globalAlpha = (1 - wave) ** 2;
    ctx.strokeStyle = night ? '#83fff8' : '#00baff';
    ctx.lineWidth = 5 - wave * 4;
    ctx.beginPath();
    ctx.arc(0, 0, 6 + wave * 114, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, 4 + wave * 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineCap = 'round';
    sparks.forEach((spark, i) => {
      const t = age / spark.life;
      if (t >= 1) return;
      const travel = 1 - (1 - t) ** 3;
      const u = spark.dx * travel;
      const v = spark.dy * travel + 62 * age ** 2;
      const radius = spark.size * (1 - t * t);
      ctx.globalAlpha = ease(t / 0.085) * (1 - ease((t - 0.42) / 0.58));
      ctx.fillStyle = ctx.strokeStyle = spark.color;
      if (i % 3 === 0) {
        ctx.save();
        ctx.translate(u, v);
        ctx.scale(radius * 2.4, radius * 2.4);
        ctx.fill(star);
        ctx.restore();
      } else {
        const trail = i % 3 === 1 ? Math.min(travel * 0.52, 0.18 * (1 - t) ** 2) : 0;
        ctx.lineWidth = radius * 1.35;
        ctx.beginPath();
        ctx.moveTo(u - spark.dx * trail, v - spark.dy * trail);
        ctx.lineTo(u, v);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  function prepare() {
    if (!canvas.clientWidth) return;
    scale = canvas.clientWidth * 2 / W;
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    night = root.dataset.theme === 'night';
    ground = surface(W, H, p => floor(p, night));
    const metal = night
      ? [['#95aaca', '#728baf'], ['#536d92', '#374d71'], ['#42577b', '#263654']]
      : [['#f7fbff', '#e2ebfa'], ['#f0f6ff', '#c6d6ed'], ['#b3c7e4', '#819abc']];
    blocks = {
      metal: Array.from({ length: 9 }, (_, i) => block(metal, i * 0.019)),
      blue: block([['#689fff', '#2475ff'], ['#338aff', '#164dea'], ['#1965ef', '#1038ac']]),
      lit: block([['#deffff', '#54f6ff'], ['#58eaff', '#129eff'], ['#30dfff', '#0f87ed']]),
      shadow: surface(200, 250, p => {
        p.shadowColor = night ? '#030a18' : '#193561';
        p.shadowBlur = 11 * scale;
        p.fillStyle = p.shadowColor;
        p.transform(...frontFace, 35, 35);
        p.fillRect(0, 0, 2.95, 2.95);
      }),
      panel: surface(140, 140, panel),
      hand: surface(112, 122, hand),
    };
    if (!reduced.matches) draw();
    sync();
  }

  function paint(image, x, y, z) {
    const [u, v] = project(x, y, z);
    ctx.drawImage(image, u - 34, v - 48, 80, 84);
  }

  // 从远侧到正面依次抬起。每次循环留出短暂停顿，让模块完全归位。
  function pulse(step, width = 1.35) {
    return pulseAt(time * 2 - step, width);
  }

  function pulseAt(offset, width) {
    const distance = Math.abs(offset) / width;
    return distance < 1 ? (1 + Math.cos(distance * Math.PI)) / 2 : 0;
  }

  function channel(x, y, z, level) {
    // 沿块面中线走光，转到正面后与钥匙底座相接。
    ctx.save();
    ctx.strokeStyle = `rgba(203, 253, 255, ${0.45 + level * 0.55})`;
    ctx.lineWidth = 1.6 + level * 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const side = 0.95;
    if (z === 4) {
      ctx.moveTo(...project(x + side / 2, y, z + side));
      ctx.lineTo(...project(x + side / 2, y + side, z + side));
      if (y === 4) ctx.lineTo(...project(x + side / 2, y + side, z));
    } else {
      if (x > 0) {
        ctx.moveTo(...project(x + side, y, z + side / 2));
        ctx.lineTo(...project(x + side, y + side, z + side / 2));
      } else {
        ctx.moveTo(...project(x + side, y + side, z + side / 2));
      }
      if (y === 4) ctx.lineTo(...project(x, y + side, z + side / 2));
    }
    ctx.stroke();
    ctx.restore();
  }

  // 认证模块由金属底座、可伸缩导光层和蓝色面板组成。
  function drawCore(power, depth) {
    const side = 2.95;
    const [u, v] = project(1, 4.95, 3.95);
    ctx.save();
    ctx.translate(u, v);
    ctx.globalAlpha = 0.28 + 0.16 * power;
    ctx.drawImage(blocks.shadow, -37, -29 + 4 * power, 200, 250);
    ctx.globalAlpha = 1;
    function rim(depth, top, right) {
      ctx.save();
      ctx.transform(...topFace, 0, 0);
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, side, depth + 0.015);
      ctx.restore();
      ctx.translate(-32 * depth, 20 * depth);
      ctx.save();
      ctx.transform(...rightFace, 44 * side, 14 * side);
      ctx.fillStyle = right;
      ctx.fillRect(-0.01, 0, depth + 0.01, side);
      ctx.restore();
    }
    rim(0.09, '#496299', '#162d68');
    rim(Math.max(0, 0.07 + depth), '#79e8ff', '#31d9ff');
    rim(0.22 + Math.min(0, depth + 0.07), '#509dff', '#153bb1');
    ctx.transform(...frontFace, 0, 0);
    ctx.scale(side, side);
    ctx.drawImage(blocks.panel, 0, 0, 1, 1);
    if (power) {
      ctx.globalAlpha = power;
      ctx.strokeStyle = '#a5ffff';
      ctx.lineWidth = 0.014;
      ctx.strokeRect(0.046, 0.046, 0.908, 0.908);
      const sweep = (time - 2.4) * 1.22;
      const gleam = ctx.createLinearGradient(sweep - 0.5, 0, sweep, 0.22);
      gleam.addColorStop(0, '#e2ffff00');
      gleam.addColorStop(0.5, '#e2ffff59');
      gleam.addColorStop(1, '#e2ffff00');
      ctx.fillStyle = gleam;
      ctx.fillRect(0, 0, 1, 1);
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(ground, 0, 0, W, H);
    // 由远及近绘制可见表面，内壳为抬起的模块保留暗部。
    ctx.fillStyle = night ? '#132443' : '#647fa9';
    ctx.beginPath();
    const a = 0.04, b = 4.9;
    for (const point of [[a, a, b], [b, a, b], [b, a, a], [b, b, a], [a, b, a], [a, b, b]]) {
      ctx.lineTo(...project(...point));
    }
    ctx.fill();
    for (let z = 0; z < 5; z++) {
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          if (x < 4 && y < 4 && z < 4) continue;
          const top = z === 4 && x === 2;
          const right = z === 2 && x === 4;
          const exit = y === 4 && x === 0 && z === 2;
          if (!top && !right && !exit) {
            const shade = Math.round((x + 4 - y) / 2) + 4 - z;
            const lift = z === 4 ? pulse(y + 1.6 + Math.abs(x - 2) * 0.4) * 0.07 : 0;
            paint(blocks.metal[shade], x, y, z + lift);
            continue;
          }
          const level = pulse(exit ? 7.4 : y + (top ? 1.35 : 1.75));
          const dx = right ? level * 0.26 : 0;
          const dz = top ? level * 0.34 : 0;
          if (dx || dz) {
            paint(blocks.blue, x, y, z);
            channel(x, y, z, 0);
          }
          paint(blocks.blue, x + dx, y, z + dz);
          if (level) {
            ctx.globalAlpha = level;
            paint(blocks.lit, x + dx, y, z + dz);
            ctx.globalAlpha = 1;
          }
          channel(x + dx, y, z + dz, level);
        }
      }
    }
    const age = manual ? (taps[0]?.age ?? Infinity) : time - tapTime;
    const press = pulseAt(age, 0.14);
    const rebound = pulseAt(age - 0.26, 0.25);
    const power = Math.max(pulse(6.45, 1.6), pulseAt(age - 0.29, 0.52));
    const depth = power * 0.21 - press * 0.26 + rebound * 0.12;
    drawCore(power, depth);
    if (reduced.matches) return;
    if (manual) {
      for (const tap of taps) burst(tap.x, tap.y, tap.age);
    } else {
      burst(key[0] + 4, key[1] - 2, age);
      showHand(age, depth);
    }
  }

  function tick(now) {
    if (reduced.matches || !visible || document.hidden) return;
    const active = manual ? taps.length > 0 : Math.abs(time - tapTime) < 1.2;
    if (now - last >= 1000 / (active ? 60 : 30) - 1) {
      const dt = last ? Math.min(now - last, 100) / 1000 : 0;
      time = (time + dt) % 5;
      for (const tap of taps) tap.age += dt;
      while (taps.length && taps[taps.length - 1].age > 1.15) taps.pop();
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  const trigger = document.querySelector('.sm-cube-trigger');
  let flashTimer;
  if (trigger) trigger.hidden = false;
  trigger?.addEventListener('click', event => {
    const bounds = canvas.getBoundingClientRect();
    if (!blocks || !bounds.width) return;
    manual = true;
    // 键盘或辅助设备触发时，将特效定位在钥匙上。
    const x = event.detail ? (event.clientX - bounds.left) * W / bounds.width : key[0];
    const y = event.detail ? (event.clientY - bounds.top) * H / bounds.height : key[1];
    if (reduced.matches) {
      clearTimeout(flashTimer);
      drawCore(1, 0);
      flashTimer = setTimeout(draw, 320);
      return;
    }
    taps.unshift({ x, y, age: 0 });
    if (taps.length > 3) taps.pop();
    draw();
  });

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (reduced.matches) {
      time = 0;
      taps.length = 0;
      if (blocks) draw();
    } else if (visible && !document.hidden && blocks) {
      frame = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(prepare).observe(canvas);
  new MutationObserver(prepare).observe(root, { attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
