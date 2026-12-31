// All geometry is in the scene's 1672 × 941 coordinate system.
(() => {
  'use strict';

  const TAU = Math.PI * 2, R = 317;
  const clamp = x => Math.max(0, Math.min(x, 1));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }

  // Hand-drawn italic numerals. Each outline has a 256-unit cap height, before slant.
  const outlines = [
    'M70 0 C119 0 140 53 140 128 C140 200 117 256 70 256 C23 256 0 204 0 128 C0 53 24 0 70 0 Z M70 6 C42 6 35 48 35 128 C35 201 41 250 70 250 C100 250 105 201 105 128 C105 47 98 6 70 6 Z',
    'M-15 56 Q27 35 67 2 L70 3 V220 Q70 248 107 248 V252 H0 V248 Q35 248 35 219 V48 Q35 38 27 42 L-13 61 Z',
    'M1 253 L1 248 C12 190 106 121 106 54 C106 -7 21 1 21 52 C21 65 34 65 34 79 C34 98 6 99 6 68 C6 28 39 0 79 0 C115 0 141 23 141 57 C141 121 45 163 16 219 H101 Q130 219 137 198 H142 L131 253 Z',
    'M8 58 C16 17 45 0 78 0 C112 0 136 20 136 48 C136 84 104 103 75 115 C115 115 143 140 143 175 C143 223 103 256 56 256 C25 256 -1 239 -1 215 C-1 190 28 191 28 212 C28 218 23 220 23 226 C23 256 107 269 107 177 C107 130 82 115 41 125 L40 119 C74 107 103 83 103 48 C103 2 39 -9 14 60 Z',
    'M104 3 H116 V171 H149 L146 186 H116 V222 Q116 247 143 247 V252 H52 V247 Q83 247 83 222 V186 H-6 V176 Z M83 50 L6 171 H83 Z',
    'M11 5 C77 10 115 13 130 0 L133 1 C125 29 107 41 76 41 L15 36 L9 116 C26 105 44 99 67 99 C114 99 146 126 146 170 C146 220 106 256 62 256 C14 256 -13 234 -13 208 C-13 176 19 173 21 195 C23 211 6 213 6 226 C6 253 111 285 111 171 C111 103 47 88 4 128 L0 126 Z',
    'M126 4 C71 5 39 63 36 123 C46 100 65 90 86 90 C122 90 142 123 142 164 C142 219 112 256 70 256 C22 256 0 215 0 148 C0 68 55 -8 126 0 Z M35 169 C35 230 48 250 71 250 C96 250 108 217 108 168 C108 81 35 75 35 169 Z',
    'M5 4 H148 V11 C102 91 72 162 64 252 H27 C38 184 92 96 131 37 H46 Q11 37 5 63 H0 Z',
    'M71 0 C110 0 135 23 135 55 C135 80 118 101 90 115 C123 135 143 152 143 186 C143 227 109 256 68 256 C31 256 0 233 0 196 C0 164 19 143 49 130 C18 111 6 91 6 66 C6 29 35 0 71 0 Z M83 111 C107 95 112 78 112 55 C112 23 95 6 69 6 C43 6 31 21 31 44 C31 70 50 90 83 111 Z M56 134 C29 150 23 169 23 195 C23 230 43 250 71 250 C102 250 116 232 116 207 C116 176 95 159 56 134 Z'
  ];
  outlines.push(outlines[6]); // Rotate the six for a matching nine.

  function sprite(w, h, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = w * 2;
    canvas.height = h * 2;
    const c = canvas.getContext('2d');
    c.scale(2, 2);
    paint(c);
    return canvas;
  }

  // Bake the soft glows and narrow bevels only once, even for the fast final ticks.
  const digits = outlines.map((d, i) => sprite(280, 332, c => {
    c.transform(1, 0, -.27, 1, i === 1 ? 120 : 105, 38);
    const ink = c.createLinearGradient(0, 0, 0, 256);
    for (const [p, color] of [[0, '#fff9d8'], [.08, '#ffdfa1'], [.26, '#ffeec1'],
      [.51, '#ffe3aa'], [.82, '#fff2c9'], [1, '#ffd894']]) ink.addColorStop(p, color);
    if (i === 9) c.transform(-1, 0, 0, -1, 142, 256);
    const path = new Path2D(d);
    c.lineJoin = 'round';
    c.fillStyle = ink;
    for (const blur of [46, 15]) {
      c.shadowColor = '#ff8e29';
      c.shadowBlur = blur;
      c.fill(path, 'evenodd');
    }
    c.shadowBlur = 0;
    c.save();
    c.clip(path, 'evenodd');
    c.strokeStyle = '#fffce626';
    for (let width = 1; width < 24; width += 2) {
      c.lineWidth = width;
      c.stroke(path);
    }
    c.restore();
    c.strokeStyle = '#fffde7';
    c.lineWidth = 2;
    c.stroke(path);
  }));

  const dial = sprite(656, 656, c => {
    c.translate(328, 328);
    const rim = c.createLinearGradient(0, -R, 0, R);
    rim.addColorStop(0, '#fce475');
    rim.addColorStop(.55, '#ffc267ae');
    rim.addColorStop(1, '#ffe4afca');
    c.strokeStyle = rim;
    c.lineWidth = 1.25;
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.stroke();
    for (let i = 0; i < 72; i++) {
      const quarter = !(i % 18), hour = !(i % 6);
      const width = quarter ? 3.8 : hour ? 2.35 : 1.35;
      c.fillStyle = hour ? '#fff2ad' : '#ffda82';
      c.shadowBlur = quarter ? 11 : 3;
      c.shadowColor = '#ff8b28aa';
      c.fillRect(-width / 2, quarter ? -309 : -304, width, quarter ? 33 : hour ? 19 : 14);
      if (quarter) c.fillRect(-1.4, -R - 1.4, 2.8, 2.8);
      c.rotate(TAU / 72);
    }
  });

  const star = sprite(106, 106, c => {
    c.translate(53, 53);
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, 53);
    for (const [p, color] of [[0, '#ffffff'], [.07, '#ffedb6'], [.14, '#ffb32bc0'],
      [.26, '#ff9c3b60'], [.57, '#ff87151e'], [1, '#f1742000']]) halo.addColorStop(p, color);
    c.fillStyle = halo;
    c.fillRect(-53, -53, 106, 106);
    c.fillStyle = '#fffbe3';
    for (const h of [34, 19, 26, 19, 35, 19, 26, 19]) {
      c.beginPath();
      c.moveTo(-3, 0);
      c.quadraticCurveTo(-1, -4, 0, -h);
      c.quadraticCurveTo(1, -4, 3, 0);
      c.fill();
      c.rotate(TAU / 8);
    }
  });

  // Fixed seed prevents twinkle noise when a tab is paused or a scene is replayed.
  let seed = 328;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = Array.from({ length: 625 }, () => ({
    offset: random(), speed: .14 + .2 * random(), radius: .6 + random() ** 3 * 1.7,
    drift: (random() - .31) * (.08 + random() ** 3) * 90
  }));

  function drawStar(c, x, y, h) {
    c.drawImage(star, x - h / 2, y - h / 2, h, h);
  }

  const trail = new Path2D();
  trail.arc(0, 0, R, -2.98, -Math.PI / 2);

  function sweep(c, remaining, t) {
    // One minute per revolution, landing at 12 for the final fifteen-second lap.
    const lap = (15 - remaining) / (remaining > 15 ? 60 : 15);
    c.save();
    c.rotate(TAU * (lap % 1));
    const arc = c.createLinearGradient(-R, -85, 0, -R);
    for (const [p, color] of [[0, '#ff8f1600'], [.25, '#ffb23164'],
      [.55, '#ffe08c'], [.8, '#ffecac'], [1, '#fffde5']]) arc.addColorStop(p, color);
    const alpha = c.globalAlpha;
    c.strokeStyle = arc;
    for (const [width, a] of [[12, .06], [6, .13], [3.6, .38], [1.9, 1]]) {
      c.lineWidth = width;
      c.globalAlpha = alpha * a;
      c.stroke(trail);
    }
    c.fillStyle = '#ffd66d';
    for (const p of dust) {
      const phase = p.offset + t * p.speed;
      const age = phase - Math.floor(phase);
      const angle = age * 1.38;
      const r = R + p.drift * Math.sqrt(age);
      const size = p.radius;
      const x = -r * Math.sin(angle), y = -r * Math.cos(angle);
      c.globalAlpha = alpha * (1 - age * age) * (.6 + .4 * Math.sin(5 * t + p.drift));
      if (size > 2.15) drawStar(c, x, y, size * 11);
      else c.fillRect(x, y, size, size);
    }
    c.globalAlpha = alpha;
    drawStar(c, 0, -R, 107 + 10 * Math.sin(t * 3.6));
    c.restore();
  }

  function label(c, value, x, y, size, tracking = 9, color = '#ffefc2') {
    c.font = size + 'px "SnowSerif", "Songti SC", "SimSun", serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = .78;
    c.lineJoin = 'round';
    for (let i = 0; i < value.length; i++) {
      const dx = x + (i - (value.length - 1) / 2) * (size + tracking);
      c.strokeText(value[i], dx, y);
      c.fillText(value[i], dx, y);
    }
  }

  function numerals(c, value, x, y, scaleX, scaleY, step = 171) {
    c.save();
    c.translate(x, y);
    c.scale(scaleX, scaleY);
    const left = -(value.length - 1) * step / 2;
    for (let i = 0; i < value.length; i++) {
      c.drawImage(digits[value[i]], left + i * step - 140, -166, 280, 332);
    }
    c.restore();
  }

  const colon = sprite(56, 100, c => {
    c.translate(28, 50);
    c.beginPath();
    c.arc(3, -25, 7, 0, TAU);
    c.moveTo(4, 25);
    c.arc(-3, 25, 7, 0, TAU);
    c.fillStyle = '#ffe6aa';
    c.strokeStyle = '#fff8d7';
    c.lineWidth = 1.8;
    c.shadowColor = '#ff972e';
    c.shadowBlur = 23;
    c.fill();
    c.stroke();
  });

  function display(c, remaining) {
    const n = Math.ceil(remaining);
    const tick = n - remaining;
    const pulse = Math.exp(-tick * 6) * Math.sin(tick * 13);
    const pad = v => String(v).padStart(2, '0');
    const hours = pad(Math.floor(n / 3600));
    // Reserve a fixed gap at each colon, then share the rest between all digits.
    const unit = 434 / (hours.length + 4);
    const scale = unit / 171;
    const sx = 254 - unit;
    const sy = .505 * Math.sqrt(unit / 72);
    const final = n <= 15;
    const progress = ease((15.18 - remaining) / .18);

    // Slide the seconds out of the running clock before the first bell. At 15
    // the large number is in place, even if a replay starts at exactly 15.000.
    const fade = ease((15.36 - remaining) / .21);
    if (fade < 1) {
      c.save();
      c.globalAlpha *= 1 - fade;
      const hx = -254 + hours.length * unit / 2;
      const mx = (hours.length - 2) * unit / 2;
      const y = -15 - 23 * fade;
      numerals(c, hours, hx, y, scale, sy);
      numerals(c, pad(Math.floor(n / 60) % 60), mx, y, scale, sy);
      for (const dx of [-1, 1]) {
        const cx = mx + dx * (sx - mx) / 2;
        c.drawImage(colon, cx - 56 * sy, y - 100 * sy, 112 * sy, 200 * sy);
      }
      label(c, '小时', hx + 5, 116, 37);
      label(c, '分钟', mx + 4, 116, 37);
      c.restore();
    }

    const x = sx * (1 - progress);
    const y = -15 + 27 * progress;
    const accent = 1 + pulse * (final ? .074 : .028);
    const grow = final ? 1 : progress * .32;
    numerals(c, final ? String(n) : pad(n % 60), x, y,
      (scale + (1 - scale) * grow) * accent, (sy + (1 - sy) * grow) * accent, 171 - 14 * grow);
    const labelY = 116 + 81 * progress;
    label(c, '秒', x, labelY, 37 + progress * 4);
    if (progress > 0) {
      c.fillRect(x + 46, labelY - 1.2, 90 * progress, 2.4);
      c.fillRect(x - 46, labelY - 1.2, -90 * progress, 2.4);
    }
  }

  window.drawGoldRing = c => c.drawImage(dial, -328, -328, 656, 656);

  window.drawClock = function drawClock(c, remaining, time) {
    if (!(remaining > 0)) return;
    c.save();
    c.imageSmoothingQuality = 'high';
    c.translate(445, 425);
    window.drawGoldRing(c);
    sweep(c, remaining, time);
    label(c, '距离新年还有', 9, -169, 37, 22, '#fff8ed');
    display(c, remaining);
    c.restore();
  };
})();
