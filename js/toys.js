"use strict";
// ---------- toys: six small engines, each themed entirely by the baked spec ----------
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
const glyphCache = new Map();
function drawSprout(c, s) {
  const r = s * 0.43;
  const g = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#b9dd72'); g.addColorStop(0.6, '#6ea63a'); g.addColorStop(1, '#3d6f22');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(40,80,20,.55)'; c.lineWidth = Math.max(1, s * 0.035); c.lineCap = 'round';
  [[-0.1, 0.95, 0.35], [0.25, 0.8, -0.5], [-0.45, 0.7, 0.9]].forEach(([ox, k, rot]) => {
    c.beginPath(); c.ellipse(ox * r, 0.1 * r, r * k * 0.62, r * k, rot, -0.3, 2.2); c.stroke();
  });
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.42, r * 0.22, r * 0.13, -0.6, 0, 7); c.fill();
  c.fillStyle = '#e4eeb8'; c.beginPath(); c.ellipse(r * 0.05, r * 0.86, r * 0.2, r * 0.1, 0, 0, 7); c.fill();
}
function drawPud(c, s) {
  const r = s * 0.4;
  const g = c.createRadialGradient(-r * 0.3, -r * 0.2, r * 0.1, 0, r * 0.1, r * 1.1);
  g.addColorStop(0, '#7a4326'); g.addColorStop(1, '#3a1c10');
  c.fillStyle = g; c.beginPath(); c.arc(0, r * 0.12, r, 0, 7); c.fill();
  c.fillStyle = '#1e0d07'; [[-0.4, 0.5], [0.3, 0.6], [0.55, 0.2], [-0.1, 0.75], [-0.62, 0.15]].forEach(([x, y]) => { c.beginPath(); c.arc(x * r, y * r, r * 0.07, 0, 7); c.fill(); });
  c.fillStyle = '#fbf4e2'; c.beginPath(); c.moveTo(-r * 0.98, r * 0.02);
  c.bezierCurveTo(-r * 0.95, -r * 1.2, r * 0.95, -r * 1.2, r * 0.98, r * 0.02);
  c.bezierCurveTo(r * 0.8, r * 0.45, r * 0.6, -r * 0.1, r * 0.42, r * 0.2);
  c.bezierCurveTo(r * 0.3, r * 0.5, r * 0.08, r * 0.45, 0, r * 0.12);
  c.bezierCurveTo(-r * 0.15, -r * 0.1, -r * 0.4, r * 0.55, -r * 0.55, r * 0.22);
  c.bezierCurveTo(-r * 0.7, -r * 0.05, -r * 0.85, r * 0.3, -r * 0.98, r * 0.02); c.fill();
  c.fillStyle = '#1f8a46';
  [[-0.5, -1], [0.5, 1]].forEach(([rot, sx]) => { c.save(); c.translate(0, -r * 0.82); c.rotate(rot); c.beginPath(); c.ellipse(sx * r * 0.36, 0, r * 0.4, r * 0.17, 0, 0, 7); c.fill(); c.restore(); });
  c.fillStyle = '#d5202c'; [[-0.1, -0.86], [0.12, -0.8], [0.01, -1.0]].forEach(([x, y]) => { c.beginPath(); c.arc(x * r, y * r, r * 0.12, 0, 7); c.fill(); });
}
function glyphCanvas(g, px) {
  const key = g + '|' + px; let cv = glyphCache.get(key); if (cv) return cv;
  cv = document.createElement('canvas'); const d = Math.ceil(px * 1.4); cv.width = cv.height = d;
  const c = cv.getContext('2d'); c.translate(d / 2, d / 2);
  if (g === ':sprout:') drawSprout(c, px); else if (g === ':pud:') drawPud(c, px);
  else { c.font = px + 'px ' + EMOJI_FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(g, 0, px * 0.07); }
  if (glyphCache.size > 300) glyphCache.clear();
  glyphCache.set(key, cv); return cv;
}
function glyph(ctx, g, x, y, size, rot, sx) {
  const px = Math.max(16, Math.ceil(size * 2.5 / 8) * 8), im = glyphCanvas(g, px), d = size * 1.4;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx != null) ctx.scale(sx, 1);
  ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore();
}
const TINT = {
  green: { a:'#2f7d46', b:'#2a7341', ink:'#f8f2dc', rail:'#1b4d2b' }, snow: { a:'#e6eef6', b:'#dae5f0', ink:'#1e2a3a', rail:'#9fb3c8' },
  wood:  { a:'#8f5f38', b:'#875832', ink:'#fff3dc', rail:'#5a3a1f' }, sea:  { a:'#1f7392', b:'#1c6985', ink:'#f1fbff', rail:'#124a5e' },
  night: { a:'#1d2547', b:'#1a2141', ink:'#f3ecd6', rail:'#0e1330' }, pink: { a:'#d889a8', b:'#d1809f', ink:'#3a1326', rail:'#a85c7b' },
};
const UI_FONT = '"Schibsted Grotesk",system-ui,sans-serif';
function paintField(c, W, H, tint, stripes) {
  const p = TINT[tint] || TINT.green;
  c.fillStyle = p.a; c.fillRect(0, 0, W, H);
  if (stripes) { c.fillStyle = p.b; for (let y = 0; y < H; y += 60) c.fillRect(0, y, W, 30); }
  return p;
}
function hud(c, W, p, left, right) {
  c.font = '600 15px ' + UI_FONT; c.fillStyle = p.ink; c.textBaseline = 'top';
  c.textAlign = 'left'; c.fillText(left, 14, 12); c.textAlign = 'right'; c.fillText(right, W - 14, 12);
}
const cyc = (a, i) => a[((i % a.length) + a.length) % a.length];
const rnd = (a, b) => a + Math.random() * (b - a);

const GAMES = {
  // drag back, let go: flick the hero past the bumpers into the goal, three holes
  putt(spec, env) {
    const { W, H } = env, M = 14, BR = 11;
    const defs = [
      { cup:[180, 92], b:[[118, 262], [242, 262], [180, 176]] },
      { cup:[84, 96],  b:[[92, 318], [180, 262], [270, 318], [140, 178], [236, 160], [58, 206]] },
      { cup:[282, 90], b:[[72, 338], [162, 338], [252, 338], [116, 248], [206, 248], [296, 248]], mv:[180, 158, 96] },
    ];
    let hi = 0, total = 0, strokes = 0, ball, vel, aim = null, sunk = 0, bumpers, cup, t = 0, over = false, msg = '', msgT = 0;
    function load(i) {
      const d = defs[i]; cup = { x: d.cup[0], y: d.cup[1] }; ball = { x: 180, y: 428 }; vel = { x: 0, y: 0 }; strokes = 0; sunk = 0;
      bumpers = d.b.map(([x, y], k) => ({ x, y, r: 19, w: 0, g: cyc(spec.bads, k) }));
      if (d.mv) bumpers.push({ x: d.mv[0], y: d.mv[1], x0: d.mv[0], amp: d.mv[2], r: 19, w: 0, g: cyc(spec.bads, 7) });
    }
    load(0);
    const resting = () => Math.hypot(vel.x, vel.y) < 1;
    return {
      down(x, y) { if (resting() && !sunk && !over) aim = { x0: x, y0: y, x, y }; },
      move(x, y) { if (aim) { aim.x = x; aim.y = y; } },
      up() {
        if (!aim) return; let dx = aim.x0 - aim.x, dy = aim.y0 - aim.y; const len = Math.hypot(dx, dy); aim = null;
        if (len < 10) { msg = 'Drag back, then let go'; msgT = 1.6; return; }
        const k = Math.min(len, 130) / len * 5.8; vel.x = dx * k; vel.y = dy * k; strokes++; total++; Snd.blip(320, 0.14);
      },
      update(dt) {
        t += dt; msgT -= dt;
        for (const b of bumpers) { if (b.amp) b.x = b.x0 + Math.sin(t * 1.3) * b.amp; b.w = Math.max(0, b.w - dt * 3); }
        if (sunk) { sunk += dt; ball.x += (cup.x - ball.x) * 0.25; ball.y += (cup.y - ball.y) * 0.25;
          if (sunk > 0.9) { hi++; if (hi >= defs.length) { over = true; env.end(total <= 10, total + ' strokes over three holes'); } else load(hi); }
          return; }
        const N = 4, h = dt / N;
        for (let s = 0; s < N; s++) {
          ball.x += vel.x * h; ball.y += vel.y * h;
          if (ball.x < M + BR) { ball.x = M + BR; vel.x = Math.abs(vel.x) * 0.78; Snd.bounce(Math.abs(vel.x) / 500); }
          if (ball.x > W - M - BR) { ball.x = W - M - BR; vel.x = -Math.abs(vel.x) * 0.78; Snd.bounce(Math.abs(vel.x) / 500); }
          if (ball.y < 40 + BR) { ball.y = 40 + BR; vel.y = Math.abs(vel.y) * 0.78; Snd.bounce(Math.abs(vel.y) / 500); }
          if (ball.y > H - M - BR) { ball.y = H - M - BR; vel.y = -Math.abs(vel.y) * 0.78; Snd.bounce(Math.abs(vel.y) / 500); }
          for (const b of bumpers) {
            const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy), min = b.r + BR;
            if (d < min && d > 0.001) {
              const nx = dx / d, ny = dy / d, vn = vel.x * nx + vel.y * ny;
              ball.x = b.x + nx * min; ball.y = b.y + ny * min;
              if (vn < 0) { vel.x -= 1.9 * vn * nx; vel.y -= 1.9 * vn * ny; b.w = 1; Snd.bounce(-vn / 400); }
            }
          }
          const f = Math.exp(-1.45 * h); vel.x *= f; vel.y *= f;
          const sp = Math.hypot(vel.x, vel.y); if (sp < 12) { vel.x = vel.y = 0; }
          const dc = Math.hypot(ball.x - cup.x, ball.y - cup.y);
          if (dc < 15) {
            if (sp < 440) { sunk = 0.001; vel.x = vel.y = 0; Snd.good(); msg = strokes === 1 ? 'In one!' : 'In ' + strokes; msgT = 1; break; }
            else if (!this._lip || t - this._lip > 0.3) { this._lip = t; const a = 0.5; const c = Math.cos(a), s2 = Math.sin(a); const vx = vel.x * c - vel.y * s2; vel.y = (vel.x * s2 + vel.y * c) * 0.7; vel.x = vx * 0.7; msg = 'Too hot'; msgT = 0.8; }
          }
        }
        if (strokes >= 9 && resting() && !sunk) { msg = 'Picked up. Next hole.'; msgT = 1.2; sunk = 0.5; }
      },
      view: 'flat', rails: true,
      hud() { return ['Hole ' + Math.min(hi + 1, 3) + ' of 3', total + (total === 1 ? ' stroke' : ' strokes'), msgT > 0 ? msg : '']; },
      ents(E) {
        E.disc(cup.x, cup.y, 16, 0x050302, 0.92); E.glyph(spec.goal, cup.x + 22, cup.y - 4, 36, { stand: true });
        for (const b of bumpers) E.glyph(b.g, b.x, b.y, 40 * (1 + b.w * 0.2), { rot: Math.sin(b.w * 18) * 0.25 * b.w, stand: true });
        if (aim) { let dx = aim.x0 - aim.x, dy = aim.y0 - aim.y; const len = Math.hypot(dx, dy); if (len > 4) { const pw = Math.min(len, 130); dx /= len; dy /= len; for (let i = 1; i <= 7; i++) E.dot(ball.x + dx * i * pw * 0.2, ball.y + dy * i * pw * 0.2, 1 - i / 9); } }
        E.ball(ball.x, ball.y, BR * (sunk ? Math.max(0.2, 1 - sunk * 1.4) : 1), spec.hero);
      },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, true);
        c.strokeStyle = p.rail; c.lineWidth = M; c.strokeRect(M / 2, 40 - M / 2 + 7, W - M, H - 40 - 7);
        c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.ellipse(cup.x, cup.y, 15, 13, 0, 0, 7); c.fill();
        glyph(c, spec.goal, cup.x + 2, cup.y - 22, 30);
        for (const b of bumpers) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(b.x + 3, b.y + 6, b.r, b.r * 0.8, 0, 0, 7); c.fill(); glyph(c, b.g, b.x, b.y, 32 * (1 + b.w * 0.22), Math.sin(b.w * 18) * 0.25 * b.w); }
        if (aim) {
          let dx = aim.x0 - aim.x, dy = aim.y0 - aim.y; const len = Math.hypot(dx, dy);
          if (len > 4) { const pw = Math.min(len, 130); dx /= len; dy /= len;
            c.fillStyle = p.ink; for (let i = 1; i <= 7; i++) { c.globalAlpha = 1 - i / 9; c.beginPath(); c.arc(ball.x + dx * i * pw * 0.2, ball.y + dy * i * pw * 0.2, 3.2, 0, 7); c.fill(); }
            c.globalAlpha = 0.5; c.strokeStyle = p.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(ball.x, ball.y); c.lineTo(ball.x - dx * pw * 0.45, ball.y - dy * pw * 0.45); c.stroke(); c.globalAlpha = 1; }
        }
        const sc = sunk ? Math.max(0.2, 1 - sunk * 1.4) : 1;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(ball.x + 2, ball.y + 5, BR * sc, BR * 0.7 * sc, 0, 0, 7); c.fill();
        glyph(c, spec.hero, ball.x, ball.y, 20 * sc, (ball.x + ball.y) * 0.04);
        hud(c, W, p, 'Hole ' + Math.min(hi + 1, 3) + ' of 3', total + (total === 1 ? ' stroke' : ' strokes'));
        if (msgT > 0) { c.font = '700 20px ' + UI_FONT; c.textAlign = 'center'; c.fillStyle = p.ink; c.globalAlpha = Math.min(1, msgT * 3); c.fillText(msg, W / 2, H / 2 - 8); c.globalAlpha = 1; }
      },
    };
  },
  // slide the hero under falling goods, avoid the bads
  catch(spec, env) {
    const { W, H } = env; let x = W / 2, tx = W / 2, items = [], spawn = 0.4, time = 30, score = 0, lives = 3, shake = 0, over = false, pops = [];
    return {
      down(px) { tx = px; }, move(px) { tx = px; }, up() {},
      update(dt) {
        if (over) return; time -= dt; shake = Math.max(0, shake - dt * 3);
        x += (Math.max(28, Math.min(W - 28, tx)) - x) * Math.min(1, dt * 18);
        const prog = 1 - time / 30; spawn -= dt;
        if (spawn <= 0) { spawn = 0.78 - prog * 0.4 + rnd(0, 0.15); const bad = Math.random() < 0.24 + prog * 0.1;
          items.push({ x: rnd(26, W - 26), y: 30, vy: 135 + prog * 150 + rnd(0, 40), bad, g: bad ? cyc(spec.bads, items.length) : cyc(spec.goods, Math.floor(rnd(0, 9))), r: rnd(-0.5, 0.5), w: rnd(-2, 2) }); }
        for (const it of items) { it.y += it.vy * dt; it.r += it.w * dt;
          if (!it.gone && it.y > 398 && it.y < 446 && Math.abs(it.x - x) < 36) { it.gone = true;
            if (it.bad) { lives--; shake = 1; Snd.bad(); pops.push({ x: it.x, y: 400, t: 0, s: 'oof' }); } else { score++; Snd.blip(600 + score * 14); pops.push({ x: it.x, y: 400, t: 0, s: '+1' }); } } }
        items = items.filter(it => !it.gone && it.y < H + 30);
        pops.forEach(p => p.t += dt); pops = pops.filter(p => p.t < 0.6);
        if (lives <= 0) { over = true; env.end(false, score + ' caught'); }
        else if (time <= 0) { over = true; env.end(score >= 12, score + ' caught'); }
      },
      view: 'stand', gy: 452,
      hud() { return [score + ' caught', Math.max(0, Math.ceil(time)) + 's', '\u2665'.repeat(Math.max(0, lives))]; },
      ents(E) { for (const it of items) E.glyph(it.g, it.x, it.y, 36, { rot: it.r }); E.disc(x, 452, 26, 0x000000, 0.35); E.glyph(spec.hero, x + Math.sin(shake * 40) * shake * 6, 424, 58); },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, false);
        c.fillStyle = p.b; c.fillRect(0, 452, W, H - 452);
        c.save(); c.translate(Math.sin(shake * 40) * shake * 6, 0);
        for (const it of items) glyph(c, it.g, it.x, it.y, 34, it.r);
        glyph(c, spec.hero, x, 424, 50);
        c.restore();
        c.font = '700 16px ' + UI_FONT; c.textAlign = 'center'; c.fillStyle = p.ink;
        for (const q of pops) { c.globalAlpha = 1 - q.t / 0.6; c.fillText(q.s, q.x, q.y - 30 - q.t * 40); } c.globalAlpha = 1;
        hud(c, W, p, score + ' caught   ' + '♥'.repeat(Math.max(0, lives)), Math.max(0, Math.ceil(time)) + 's');
      },
    };
  },
  // nine holes: tap the bads, leave the goods
  whack(spec, env) {
    const { W, H } = env; const holes = []; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) holes.push({ x: 70 + q * 110, y: 150 + r * 112, up: 0, t: 0, g: null, bad: false, hit: 0 });
    let time = 25, score = 0, next = 0.5, over = false, mx = W / 2, my = H / 2, swing = 0;
    return {
      down(x, y) { mx = x; my = y; swing = 1; if (over) return;
        for (const h of holes) if (h.g && h.up > 0.4 && !h.hit && Math.hypot(x - h.x, y - (h.y - 18)) < 46) {
          h.hit = 0.001; if (h.bad) { score++; Snd.blip(520 + score * 12, 0.16); } else { score = Math.max(0, score - 2); Snd.bad(); } return; }
      },
      move(x, y) { mx = x; my = y; }, up() {},
      update(dt) {
        if (over) return; time -= dt; swing = Math.max(0, swing - dt * 6); next -= dt; const prog = 1 - time / 25;
        if (next <= 0) { next = 0.62 - prog * 0.3 + rnd(0, 0.2); const free = holes.filter(h => !h.g);
          if (free.length) { const h = free[Math.floor(rnd(0, free.length))]; h.bad = Math.random() < 0.72; h.g = h.bad ? cyc(spec.bads, Math.floor(rnd(0, 9))) : cyc(spec.goods, Math.floor(rnd(0, 9))); h.t = 1.15 - prog * 0.4; h.up = 0; h.hit = 0; } }
        for (const h of holes) if (h.g) {
          if (h.hit) { h.hit += dt; h.up = Math.max(0, h.up - dt * 7); if (h.hit > 0.25) h.g = null; }
          else { h.t -= dt; h.up = h.t > 0 ? Math.min(1, h.up + dt * 7) : h.up - dt * 6; if (h.up <= 0 && h.t <= 0) h.g = null; }
        }
        if (time <= 0) { over = true; env.end(score >= 12, score + ' bopped'); }
      },
      view: 'flat',
      hud() { return [score + ' bopped', Math.max(0, Math.ceil(time)) + 's', '']; },
      ents(E) {
        for (const h of holes) { E.disc(h.x, h.y, 40, 0x030201, 0.85); if (h.g) E.glyph(h.g, h.x, h.y, 54, { grow: Math.max(0.05, h.up), rot: h.hit ? Math.sin(h.hit * 60) * 0.3 : 0, stand: true }); }
        E.glyph(spec.hero, mx + 10, my - 6, 40, { lift: 0.5 - swing * 0.35, rot: -0.5 + swing * 0.9, stand: true });
      },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, false);
        for (const h of holes) {
          c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(h.x, h.y, 44, 17, 0, 0, 7); c.fill();
          if (h.g) { c.save(); c.beginPath(); c.rect(h.x - 50, h.y - 90, 100, 96); c.clip();
            glyph(c, h.g, h.x, h.y + 34 - h.up * 52, 50, h.hit ? Math.sin(h.hit * 60) * 0.3 : 0); c.restore();
            if (h.hit && h.hit < 0.2) { c.font = '700 18px ' + UI_FONT; c.textAlign = 'center'; c.fillStyle = p.ink; c.fillText(h.bad ? '+1' : '−2', h.x, h.y - 70 - h.hit * 60); } }
          c.fillStyle = p.b; c.beginPath(); c.ellipse(h.x, h.y + 13, 46, 12, 0, 0, Math.PI); c.fill();
        }
        glyph(c, spec.hero, mx + 14, my - 16 + swing * 10, 34, -0.5 + swing * 0.9);
        hud(c, W, p, score + ' bopped', Math.max(0, Math.ceil(time)) + 's');
      },
    };
  },
  // tap to drop each sliding block on the tower; ten high wins
  stack(spec, env) {
    const { W, H } = env, BH = 32; let tower = [{ x: W / 2 - 80, w: 160 }], cur = { x: 0, w: 160, dir: 1 }, count = 0, cam = 0, over = false, falling = null, spark = 0, endT = 0;
    const cols = ['#e7bd62', '#d94a3a', '#4d9c6a', '#f1e3c0', '#5b7fd6'];
    function block(c, x, y, w, i) {
      c.fillStyle = cols[i % cols.length]; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, BH - 3, 6) : c.rect(x, y, w, BH - 3); c.fill();
      c.save(); c.beginPath(); c.rect(x, y, w, BH); c.clip(); const n = Math.max(1, Math.floor(w / 30)), step = w / n;
      for (let k = 0; k < n; k++) glyph(c, cyc(spec.goods, i + k), x + step * (k + 0.5), y + BH / 2 - 2, 20); c.restore();
    }
    return {
      down() {
        if (over || falling) return; const top = tower[tower.length - 1], a = Math.max(cur.x, top.x), b = Math.min(cur.x + cur.w, top.x + top.w), ov = b - a;
        if (ov <= 6) { falling = { x: cur.x, w: cur.w, y: 0, vy: 0, r: 0 }; over = true; Snd.bad(); return; }
        if (Math.abs(cur.x - top.x) < 6) { tower.push({ x: top.x, w: top.w }); spark = 1; Snd.good(); }
        else { tower.push({ x: a, w: ov }); Snd.blip(380 + count * 40, 0.15); }
        count++; if (count >= 10) { over = true; endT = 0.001; Snd.blip(900); return; }
        const nw = tower[tower.length - 1].w; cur = { x: Math.random() < 0.5 ? -nw : W, w: nw, dir: 1 }; if (cur.x > 0) cur.dir = -1;
      },
      move() {}, up() {},
      update(dt) {
        spark = Math.max(0, spark - dt * 2);
        const want = Math.max(0, tower.length * BH - 230); cam += (want - cam) * Math.min(1, dt * 6);
        if (endT) { endT += dt; if (endT > 0.5) { endT = 0; env.end(true, 'ten high'); } return; }
        if (falling) { falling.vy += 1400 * dt; falling.y += falling.vy * dt; falling.r += dt * 3; if (falling.y > 500) { falling = null; env.end(false, count + ' high'); } return; }
        if (over) return;
        const sp = 150 + count * 24; cur.x += cur.dir * sp * dt;
        if (cur.x > W - cur.w + 30) cur.dir = -1; if (cur.x < -30) cur.dir = 1;
      },
      view: 'stand', gy: 452,
      hud() { return [count + ' of 10', spark > 0.3 ? 'Perfect' : 'Tap to drop', '']; },
      ents(E) {
        tower.forEach((b, i) => E.box(b.x, 452 - (i + 1) * BH, b.w, BH - 3, cols[i % cols.length], { glyph: cyc(spec.goods, i) }));
        const ty = 452 - (tower.length + 1) * BH - 14, cc = cols[tower.length % cols.length], gg = cyc(spec.goods, tower.length);
        if (falling) E.box(falling.x, ty + falling.y, falling.w, BH - 3, cc, { rot: falling.r, glyph: gg }); else if (!over) E.box(cur.x, ty, cur.w, BH - 3, cc, { glyph: gg });
      },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, false);
        c.fillStyle = p.b; c.fillRect(0, 452 + cam, W, H);
        c.save(); c.translate(0, cam);
        tower.forEach((b, i) => block(c, b.x, 452 - (i + 1) * BH, b.w, i));
        const ty = 452 - (tower.length + 1) * BH - 14;
        if (falling) { c.save(); c.translate(falling.x + falling.w / 2, ty + falling.y); c.rotate(falling.r); block(c, -falling.w / 2, 0, falling.w, tower.length); c.restore(); }
        else if (!over) block(c, cur.x, ty, cur.w, tower.length);
        if (spark > 0) { const b = tower[tower.length - 1]; c.strokeStyle = p.ink; c.globalAlpha = spark; c.lineWidth = 3; c.strokeRect(b.x - 4 - (1 - spark) * 10, 452 - tower.length * BH - 4 - (1 - spark) * 10, b.w + 8 + (1 - spark) * 20, BH + 5 + (1 - spark) * 20); c.globalAlpha = 1; }
        c.restore();
        hud(c, W, p, count + ' of 10', spark > 0.3 ? 'Perfect' : 'Tap to drop');
      },
    };
  },
  // the hero runs; tap to jump the bads, grab the goods
  dash(spec, env) {
    const { W, H } = env, GY = 392; let y = 0, vy = 0, jumps = 0, obs = [], bits = [], time = 30, next = 1.1, nextBit = 0.8, score = 0, over = false, scroll = 0, bob = 0, dead = 0;
    return {
      down() { if (over) return; if (jumps < 2) { vy = jumps === 0 ? -560 : -470; jumps++; Snd.blip(jumps === 1 ? 420 : 560, 0.1); } },
      move() {}, up() {},
      update(dt) {
        if (dead) { dead += dt; vy += 1500 * dt; y += vy * dt; if (dead > 0.9) { dead = 0; env.end(false, score + ' grabbed'); over = true; } return; }
        if (over) return; time -= dt; const prog = 1 - time / 30, sp = 215 + prog * 150; scroll += sp * dt; bob += dt * 14;
        vy += 1500 * dt; y += vy * dt; if (y >= 0) { y = 0; vy = 0; jumps = 0; }
        next -= dt; if (next <= 0) { next = rnd(0.95, 1.7) - prog * 0.35; const tall = prog > 0.35 && Math.random() < 0.28; obs.push({ x: W + 30, g: cyc(spec.bads, obs.length), tall }); }
        nextBit -= dt; if (nextBit <= 0) { nextBit = rnd(0.9, 1.8); bits.push({ x: W + 30, y: GY - rnd(70, 150), g: cyc(spec.goods, bits.length) }); }
        for (const o of obs) { o.x -= sp * dt; const top = o.tall ? 76 : 40;
          if (Math.abs(o.x - 78) < 26 && -y < top - 8) { dead = 0.001; vy = -420; Snd.bad(); } }
        for (const b of bits) { b.x -= sp * dt; if (!b.got && Math.abs(b.x - 78) < 30 && Math.abs(b.y - (GY - 22 + y)) < 34) { b.got = true; score++; Snd.blip(700 + score * 10); } }
        obs = obs.filter(o => o.x > -40); bits = bits.filter(b => b.x > -40 && !b.got);
        if (time <= 0) { over = true; env.end(true, score + ' grabbed'); }
      },
      view: 'stand', gy: 392,
      hud() { return [score + ' grabbed', Math.max(0, Math.ceil(time)) + 's to go', '']; },
      ents(E) {
        for (let i = 0; i < 8; i++) E.box(((i * 60 - scroll) % 480 + 480) % 480 - 60, 392, 30, 5, 0x2a1a10, { depth: 0.9 });
        for (const b of bits) E.glyph(b.g, b.x, b.y + Math.sin(bob * 0.4 + b.x * 0.02) * 4, 32);
        for (const o of obs) { E.glyph(o.g, o.x, 392 - 20, 42); if (o.tall) E.glyph(o.g, o.x, 392 - 56, 42); }
        E.disc(78, 392, 18 * (1 + y / 400), 0x000000, 0.35); E.glyph(spec.hero, 78, 392 - 22 + y, 46, { rot: dead ? dead * 7 : 0, mirror: true });
      },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, false);
        c.fillStyle = p.b; for (let i = 0; i < 9; i++) { const x = ((i * 97 - scroll * 0.25) % (W + 80) + W + 80) % (W + 80) - 40; c.beginPath(); c.arc(x, 120 + (i * 53) % 150, 14 + (i % 3) * 8, 0, 7); c.fill(); }
        c.fillStyle = p.rail; c.fillRect(0, GY, W, H - GY);
        c.fillStyle = p.b; for (let i = 0; i < 8; i++) { const x = ((i * 60 - scroll) % 480 + 480) % 480 - 60; c.fillRect(x, GY + 14, 30, 4); }
        for (const b of bits) glyph(c, b.g, b.x, b.y + Math.sin(bob * 0.4 + b.x * 0.02) * 4, 30);
        for (const o of obs) { glyph(c, o.g, o.x, GY - 20, 40); if (o.tall) glyph(c, o.g, o.x, GY - 56, 40); }
        c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(78, GY + 3, 18 * (1 + y / 400), 5, 0, 0, 7); c.fill();
        glyph(c, spec.hero, 78, GY - 22 + y + (y === 0 ? Math.sin(bob) * 2 : 0), 44, dead ? dead * 7 : 0, -1);
        hud(c, W, p, score + ' grabbed', Math.max(0, Math.ceil(time)) + 's to go');
      },
    };
  },
  // flip two at a time, match six pairs
  pairs(spec, env) {
    const { W, H } = env; const pool = spec.goods.slice(0, 6); const extra = ['🎄', '🎁', '⛄', '🔔', '🕯️', '⭐', ':pud:', ':sprout:'];
    for (const e of extra) if (pool.length < 6 && !pool.includes(e)) pool.push(e);
    const deck = pool.concat(pool).map((g, i) => ({ g, k: Math.random(), i })).sort((a, b) => a.k - b.k);
    const cards = deck.map((d, i) => ({ g: d.g, x: 17 + (i % 4) * 84, y: 74 + Math.floor(i / 4) * 128, f: 0, up: false, done: false }));
    let first = null, second = null, wait = 0, moves = 0, left = 6, over = false, endT = 0;
    return {
      down(x, y) {
        if (over || wait > 0) return;
        const cd = cards.find(q => !q.up && !q.done && x > q.x && x < q.x + 74 && y > q.y && y < q.y + 116); if (!cd) return;
        cd.up = true; Snd.blip(500, 0.08);
        if (!first) first = cd; else { second = cd; moves++;
          if (first.g === second.g) { first.done = second.done = true; first = second = null; left--; Snd.good(); if (!left) { over = true; endT = 0.001; } }
          else wait = 0.75; }
      },
      move() {}, up() {},
      update(dt) {
        if (wait > 0) { wait -= dt; if (wait <= 0) { first.up = second.up = false; first = second = null; } }
        for (const q of cards) q.f += ((q.up || q.done ? 1 : 0) - q.f) * Math.min(1, dt * 14);
        if (endT) { endT += dt; if (endT > 0.7) { endT = 0; env.end(moves <= 13, moves + ' goes'); } }
      },
      view: 'flat',
      hud() { return [moves + (moves === 1 ? ' go' : ' goes'), left + ' pairs left', '']; },
      ents(E) { for (const q of cards) E.card(q.x + 37, q.y + 58, 70, 110, q.f, q.g, spec.hero, q.done); },
      draw(c) {
        const p = paintField(c, W, H, spec.tint, false);
        for (const q of cards) {
          const s = Math.abs(1 - q.f * 2), face = q.f > 0.5;
          c.save(); c.translate(q.x + 37, q.y + 58); c.scale(Math.max(0.04, s), 1);
          c.fillStyle = face ? '#fbf4e2' : p.rail; c.beginPath(); c.roundRect ? c.roundRect(-37, -58, 74, 116, 9) : c.rect(-37, -58, 74, 116); c.fill();
          if (face) { c.globalAlpha = q.done ? 0.55 : 1; glyph(c, q.g, 0, 0, 40); c.globalAlpha = 1; }
          else { c.strokeStyle = p.ink; c.globalAlpha = 0.35; c.lineWidth = 2; c.strokeRect(-28, -49, 56, 98); c.globalAlpha = 0.5; glyph(c, spec.hero, 0, 0, 24); c.globalAlpha = 1; }
          c.restore();
        }
        hud(c, W, p, moves + (moves === 1 ? ' go' : ' goes'), left + ' pairs left');
      },
    };
  },
};

function createToy(canvas, spec, onEnd) {
  const W = 360, H = 480, ctx = canvas.getContext('2d'); let dpr = 1, raf = 0, last = 0, game = null, ended = false, alive = true;
  function fit() { dpr = Math.min(window.devicePixelRatio || 1, 2.5); canvas.width = W * dpr; canvas.height = H * dpr; }
  function make() { ended = false; game = GAMES[spec.kind](spec, { W, H, end(won, detail) { if (!ended) { ended = true; onEnd(won, detail); } } }); }
  const pt = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const onDown = (e) => { e.preventDefault(); Snd.unlock(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = pt(e); game.down(x, y); };
  const onMove = (e) => { const [x, y] = pt(e); game.move(x, y); };
  const onUp = (e) => { const [x, y] = pt(e); game.up(x, y); };
  const onKey = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); game.down(W / 2, H / 2); game.up(W / 2, H / 2); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); keyX = Math.max(30, Math.min(W - 30, keyX + (e.key === 'ArrowLeft' ? -40 : 40))); game.move(keyX, 400); game.down(keyX, 400); } };
  let keyX = W / 2;
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp); canvas.addEventListener('keydown', onKey);
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now; step(dt);
  }
  function step(dt) { game.update(dt); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); game.draw(ctx); }
  fit(); make(); last = performance.now(); raf = requestAnimationFrame(frame);
  return {
    restart() { make(); },
    step, get game() { return game; },
    stop() { alive = false; cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp); canvas.removeEventListener('keydown', onKey); },
  };
}
