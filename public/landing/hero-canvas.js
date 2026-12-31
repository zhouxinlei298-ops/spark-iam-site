// 蓝白碎片首次入场时组装成魔方，之后绕竖轴小幅转动。
(() => {
  const canvas = document.querySelector('.sm-hero-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const W = 560, H = 480;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let scale, ground, blocks, night;
  let visible = false, frame = 0, last = 0;
  const assemblyDuration = 1.8;
  const flightDuration = 0.94;
  const turnPeriod = 12;
  const maxYaw = Math.PI / 30; // 左右各 6°
  let elapsed = reduced.matches ? assemblyDuration : 0;
  let time = 0;

  // 绕 (2.5, 2.5) 的竖轴转动，地面网格保持原朝向。
  const topFace = [44, 14, -32, 20];
  const rightFace = [32, -20, 0, 46];
  const frontFace = [44, 14, 0, 46];
  function orient(angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    frontFace[0] = topFace[0] = 44 * c - 32 * s;
    frontFace[1] = topFace[1] = 14 * c + 20 * s;
    topFace[2] = -44 * s - 32 * c;
    topFace[3] = -14 * s + 20 * c;
    rightFace[0] = -topFace[2];
    rightFace[1] = -topFace[3];
  }

  function project(x, y, z) {
    return [
      280 + topFace[0] * (x - 2.5) + topFace[2] * (y - 2.5),
      355 + topFace[1] * (x - 2.5) + topFace[3] * (y - 2.5) - 46 * z,
    ];
  }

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
  }

  // 阴影缓存在局部平面上，随对应面投影，避免逐帧模糊。
  function shadow(p, color, size, blur, offset = 0) {
    // 把实体画在缓存外，只保留软阴影。
    p.shadowColor = color;
    p.shadowBlur = blur * scale;
    p.shadowOffsetX = (size + 32 + offset) * scale;
    p.shadowOffsetY = offset * scale;
    p.fillRect(-size, 32, size, size);
  }

  function gradient(p, x, y, colors) {
    const fill = p.createLinearGradient(0, 0, x, y);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  // 分面缓存倒角与渐变，转动时沿各自的投影轴贴合。
  function block(palette, shade = 0) {
    return palette.map(colors => surface(48, 48, p => {
      p.scale(48, 48);
      p.fillStyle = gradient(p, 0.25, 0.95, colors);
      p.fillRect(0, 0, 1, 1);
      p.fillStyle = '#ffffff87';
      p.fill(new Path2D('M0 0H1L.967 .034H.026V.964L0 1Z'));
      p.fillStyle = '#091e4842';
      p.fill(new Path2D('M1 0V1H0L.027 .967H.972V.032Z'));
      if (shade) {
        p.fillStyle = `rgba(19, 44, 89, ${shade})`;
        p.fillRect(0, 0, 1, 1);
      }
    }));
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
  const keyPosition = (depth = 0) => project(2.475, 5.33 + depth, 2.53);
  let autoTap;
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
    const [x, y] = keyPosition(depth);
    ctx.translate(x + away * 119, y + away * (53 + 40 * away));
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
    orient(0);
    ground = surface(W, H, p => floor(p, night));
    const metal = night
      ? [['#95aaca', '#728baf'], ['#536d92', '#374d71'], ['#42577b', '#263654']]
      : [['#f7fbff', '#e2ebfa'], ['#f0f6ff', '#c6d6ed'], ['#b3c7e4', '#819abc']];
    blocks = {
      metal: Array.from({ length: 9 }, (_, i) => block(metal, i * 0.019)),
      blue: block([['#689fff', '#2475ff'], ['#338aff', '#164dea'], ['#1965ef', '#1038ac']]),
      lit: block([['#deffff', '#54f6ff'], ['#58eaff', '#129eff'], ['#30dfff', '#0f87ed']]),
      contact: surface(320, 320, p => {
        const color = night ? '#040916' : '#526b97';
        shadow(p, color, 220, 38, 13);
        shadow(p, color, 220, 13, 4);
      }),
      shadow: surface(200, 200, p => shadow(p, night ? '#030a18' : '#193561', 136, 11)),
      panel: surface(140, 140, panel),
      hand: surface(112, 122, hand),
    };
    if (!reduced.matches) draw();
    sync();
  }

  function face(image, axes, x, y) {
    ctx.save();
    ctx.transform(...axes, x, y);
    ctx.drawImage(image, -0.006, -0.006, 0.96, 0.96);
    ctx.restore();
  }

  function paint(material, x, y, z) {
    face(material[0], topFace, ...project(x, y, z + 0.95));
    face(material[2], rightFace, ...project(x + 0.95, y + 0.95, z + 0.95));
    face(material[1], frontFace, ...project(x, y + 0.95, z + 0.95));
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
    if (z >= 4) {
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
  function drawCore(power, depth, lock = 1) {
    const side = 2.95;
    const [u, v] = project(1, 4.95, 3.95);
    ctx.save();
    ctx.translate(u, v);
    ctx.globalAlpha = ease((lock - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha *= 0.28 + 0.16 * power;
    ctx.transform(...frontFace, -2, 6 + 4 * power);
    ctx.drawImage(blocks.shadow, -0.7, -0.7, 4.35, 4.35);
    ctx.restore();
    function rim(depth, top, right) {
      ctx.save();
      ctx.transform(...topFace, 0, 0);
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, side, depth + 0.015);
      ctx.restore();
      ctx.translate(topFace[2] * depth, topFace[3] * depth);
      ctx.save();
      ctx.transform(...rightFace, frontFace[0] * side, frontFace[1] * side);
      ctx.fillStyle = right;
      ctx.fillRect(-0.01, 0, depth + 0.01, side);
      ctx.restore();
    }
    rim(0.09, '#496299', '#162d68');
    rim(Math.max(0, 0.07 + depth), '#79e8ff', '#31d9ff');
    rim(0.22 + Math.min(0, depth + 0.07), '#509dff', '#153bb1');
    ctx.transform(...frontFace, 0, 0);
    ctx.scale(side, side);
    if (lock < 1) {
      // 将同一张徽章按九宫格贴合，最后一帧换回整面贴图。
      const tile = blocks.panel.width / 3;
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const t = ease((lock - 0.08 * (col + 2 - row)) / 0.68);
          const size = (0.32 + 0.68 * t) / 3;
          const step = (1 + 0.42 * (1 - t)) / 3;
          const x = 0.5 + (col - 1) * step - size / 2;
          const y = 0.5 + (row - 1) * step - size / 2;
          ctx.globalAlpha = ease(t * 1.8);
          ctx.drawImage(blocks.panel, col * tile, row * tile, tile, tile, x, y, size, size);
        }
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(blocks.panel, 0, 0, 1, 1);
    }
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

  // 固定每个碎片的起点和落位顺序，换主题或调整窗口时沿原轨迹继续。
  const cells = [];
  for (let z = 0; z < 5; z++) {
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        if (x < 4 && y < 4 && z < 4) continue;
        const top = z === 4 && x === 2;
        const right = z === 2 && x === 4;
        const exit = y === 4 && x === 0 && z === 2;
        const shade = Math.round((x + 4 - y) / 2) + 4 - z;
        const index = cells.length;
        const delay = 0.09 * z + 0.24 * ((index * 37) % 100) / 100;
        cells.push({ x, y, z, top, right, exit, shade, index, delay });
      }
    }
  }

  // 每组三枚碎片沿短弧汇向同一格，主块在落位前展开，细粒收进块心。
  function assemble(cell, material) {
    const { x, y, z, index, delay } = cell;
    const [u, v] = project(x + 0.475, y + 0.475, z + 0.475);
    const progress = ease((elapsed - delay) / flightDuration);
    for (let i = 2; i >= 0; i--) {
      const id = index + i * cells.length;
      const count = cells.length * 3;
      const radius = Math.sqrt(((id * 71) % count + 1) / (count + 1));
      const angle = id * 2.39996 + 0.58 * (progress + elapsed * 0.24);
      const dx = 280 + 249 * radius * Math.cos(angle) - u;
      const dy = 230 + 204 * radius * Math.sin(angle) - v;
      const size = 0.15 + 0.23 * (id * 17 % 31) / 31;
      const factor = i ? size * 0.46 * (1 - progress) : size + (1 - size) * progress;
      if (factor < 0.02) continue;
      ctx.save();
      ctx.translate(u + dx * (1 - progress), v + dy * (1 - progress));
      ctx.rotate(Math.sin(id * 43) * (1 - progress) * 1.8);
      ctx.scale(factor, factor);
      ctx.translate(-u, -v);
      paint(i ? (id % 3 ? blocks.blue : blocks.lit) : material, x, y, z);
      ctx.restore();
    }
  }

  function drawCell(cell) {
    const { x, y, z, top, right, exit, shade, delay } = cell;
    const blue = top || right || exit;
    if (elapsed < delay + flightDuration) {
      assemble(cell, blue ? blocks.blue : blocks.metal[shade]);
      return;
    }
    if (!blue) {
      const lift = z === 4 ? pulse(y + 1.6 + Math.abs(x - 2) * 0.4) * 0.07 : 0;
      paint(blocks.metal[shade], x, y, z + lift);
      return;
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

  function draw() {
    const idle = Math.max(0, elapsed - assemblyDuration);
    time = idle % 5;
    const yaw = maxYaw * Math.sin(idle * 2 * Math.PI / turnPeriod) * ease(idle / 0.75);
    orient(yaw);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(ground, 0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = ease((elapsed - 0.67) / 0.62);
    ctx.transform(...topFace, ...project(2.5, 2.5, 0));
    ctx.drawImage(blocks.contact, -3.27, -3.27, 7.27, 7.27);
    ctx.restore();

    // 只在方块接近归位时补上接缝暗部，避免提前露出整个内壳。
    ctx.globalAlpha = ease((elapsed - 1.1) / 0.39);
    ctx.fillStyle = night ? '#132443' : '#647fa9';
    ctx.beginPath();
    const a = 0.04, b = 4.9;
    for (const point of [[a, a, b], [b, a, b], [b, a, a], [b, b, a], [a, b, a], [a, b, b]]) {
      ctx.lineTo(...project(...point));
    }
    ctx.fill();
    ctx.globalAlpha = 1;
    for (const cell of cells) drawCell(cell);
    if (elapsed < assemblyDuration) {
      const lock = ease((elapsed - 1.18) / 0.62);
      if (lock) drawCore(0.6 * pulseAt(elapsed - 1.63, 0.17), 0.45 * (1 - lock), lock);
      return;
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
      if (age < 0) autoTap = null;
      else {
        autoTap ??= keyPosition(depth);
        burst(...autoTap, age);
      }
      showHand(age, depth);
    }
  }

  function tick(now) {
    if (reduced.matches || !visible || document.hidden) return;
    const active = elapsed < assemblyDuration ||
      (manual ? taps.length > 0 : Math.abs(time - tapTime) < 1.2);
    if (now - last >= 1000 / (active ? 60 : 30) - 1) {
      const dt = last ? Math.min(now - last, 100) / 1000 : 0;
      elapsed += dt;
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
    elapsed = Math.max(elapsed, assemblyDuration);
    const key = keyPosition();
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
      elapsed = assemblyDuration;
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
