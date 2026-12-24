"use strict";
// ---------- the paper crown: three ways for it not to fit ----------
function createCrown(canvas, color, onBeat) {
  const W = 320, H = 340, ctx = canvas.getContext('2d'); let dpr = 1, raf = 0, last = 0, alive = true;
  let mode = -1, t = 0, tries = 0, blink = 0, said = false;
  const HX = W / 2, HY = 196, HR = 62;
  function fit() { dpr = Math.min(window.devicePixelRatio || 1, 2.5); canvas.width = W * dpr; canvas.height = H * dpr; }
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const bounce = (x) => { x = Math.max(0, Math.min(1, x)); const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; };
  // a band of tissue with a zigzag top, drawn centred; a0..a1 selects part of the band (for the rip)
  function crown(c, w, h, a0, a1, alpha) {
    const n = 7, x0 = -w / 2 + w * a0, x1 = -w / 2 + w * a1;
    c.beginPath(); c.moveTo(x0, h / 2);
    c.lineTo(x0, -h * 0.05);
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), x = -w / 2 + w * u; if (x < x0 - 0.01 || x > x1 + 0.01) continue; c.lineTo(x, i % 2 ? -h / 2 : -h * 0.05); }
    c.lineTo(x1, -h * 0.05); c.lineTo(x1, h / 2); c.closePath();
    c.globalAlpha = alpha; c.fillStyle = color; c.fill();
    c.globalAlpha = alpha * 0.22; c.strokeStyle = '#fff'; c.lineWidth = 1;
    for (let i = 1; i < 6; i++) { const x = x0 + (x1 - x0) * i / 6; c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x + (i % 2 ? 4 : -5), -h * 0.2); c.stroke(); }
    c.globalAlpha = alpha * 0.25; c.fillStyle = '#000'; c.fillRect(x0, h * 0.32, x1 - x0, h * 0.18); c.globalAlpha = 1;
  }
  function head(c, eyes) {
    c.fillStyle = '#20283f'; c.beginPath(); c.ellipse(HX, HY + 150, 118, 92, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(HX, HY, HR, 0, 7); c.fill();
    c.fillStyle = '#2a3452'; c.beginPath(); c.arc(HX - 16, HY - 18, HR * 0.62, 0, 7); c.fill();
    if (eyes) { const eh = blink > 0 ? 1 : 7; c.fillStyle = '#f4e6c8';
      c.beginPath(); c.ellipse(HX - 21, HY + 4, 6, eh, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(HX + 21, HY + 4, 6, eh, 0, 0, 7); c.fill(); }
  }
  function draw() {
    const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // gilt mirror
    c.save(); c.beginPath(); c.ellipse(W / 2, H / 2 + 4, 138, 158, 0, 0, 7); c.clip();
    const g = c.createRadialGradient(W / 2 - 40, 90, 20, W / 2, H / 2, 200); g.addColorStop(0, '#5a6a8e'); g.addColorStop(1, '#161c30'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    let cy = 70, sc = 1, rot = 0, cx = HX, front = true, eyes = true, alpha = 0.94;
    if (mode < 0) { cy = 64 + Math.sin(t * 2.2) * 5; rot = Math.sin(t * 1.6) * 0.05; }
    if (mode === 0) { // too small: perches, wobbles, pings off
      sc = 0.42; const d = bounce(t / 0.7); cy = 60 + (HY - HR - 8 - 60) * d; rot = t > 0.7 ? Math.sin((t - 0.7) * 16) * 0.22 * Math.max(0, 1 - (t - 0.7)) : 0;
      if (t > 1.5) { const k = t - 1.5; cx = HX + k * 330; cy = HY - HR - 8 - k * 420 + k * k * 600; rot = k * 9; if (!said) { said = true; Snd.boing(); } }
    }
    if (mode === 1) { // too big: drops straight past the face
      sc = 1.7; const d = ease(t / 0.75); cy = 40 + (HY + 92 - 40) * d; if (d > 0.999 && !said) { said = true; Snd.flump(); }
      rot = d >= 1 ? Math.sin((t - 0.75) * 9) * 0.05 * Math.max(0, 1.6 - t) : 0; eyes = true;
    }
    if (mode === 2) { // right size: stretches, strains, splits
      const d = ease(t / 0.55); cy = 60 + (HY - HR * 0.72 - 60) * d; sc = 1.02 + (t > 0.55 ? Math.min(0.2, (t - 0.55) * 0.25) : 0);
      if (t > 0.55 && t < 1.3) cx = HX + Math.sin(t * 70) * 1.6;
      if (t >= 1.3 && !said) { said = true; Snd.rip(); }
    }
    head(c, eyes);
    if (mode === 2 && t >= 1.3) { const k = t - 1.3, w = 150 * sc, hh = 58;
      [[-1, 0, 0.5], [1, 0.5, 1]].forEach(([s, a0, a1]) => { c.save(); c.translate(HX + s * w * 0.5, cy); c.rotate(s * Math.min(1.9, k * 5)); c.translate(-s * w * 0.5, k * k * 260); crown(c, w, hh, a0, a1, Math.max(0, alpha - k * 0.5)); c.restore(); });
    } else if (!(mode === 0 && t > 2.4)) {
      c.save(); c.translate(cx, cy); c.rotate(rot); crown(c, 150 * sc, 58 * (mode === 1 ? 0.8 : 1), 0, 1, alpha); c.restore();
      if (mode === 1 && t > 0.3) { c.fillStyle = '#f4e6c8'; const eh = blink > 0 ? 1 : 7; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(HX - 21, HY + 4, 6, eh, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(HX + 21, HY + 4, 6, eh, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    }
    c.restore();
    c.lineWidth = 9; const fg = c.createLinearGradient(40, 0, 280, H); fg.addColorStop(0, '#f3d98a'); fg.addColorStop(0.5, '#a97b28'); fg.addColorStop(1, '#e7bd62');
    c.strokeStyle = fg; c.beginPath(); c.ellipse(W / 2, H / 2 + 4, 138, 158, 0, 0, 7); c.stroke();
  }
  function step(dt) {
    t += dt; blink -= dt; if (blink < -2.6) blink = 0.13;
    if (mode >= 0 && t > 2.9 && !this_done) { this_done = true; onBeat('done', mode); }
    draw();
  }
  let this_done = true;
  function frame(now) { if (!alive) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now; step(dt); }
  fit(); last = performance.now(); raf = requestAnimationFrame(frame);
  return {
    tryOn() { if (!this_done) return; mode = tries % 3; tries++; t = 0; said = false; this_done = false; Snd.paper(); onBeat('start', mode); },
    step, get busy() { return !this_done; }, get tries() { return tries; },
    stop() { alive = false; cancelAnimationFrame(raf); },
  };
}
