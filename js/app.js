"use strict";
// ---------- app: flow, UI, composer, link ----------
const HOME = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : ''; // wherever the page is hosted
const $ = (id) => document.getElementById(id);
const App = { mode: 'box', spec: null, code: '', gl: false, modal: null, composing: false, opened: [false, false, false], sample: null, manual: false, ownCode: '' };
const canvas = $('gl');
const touchy = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;

function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms || 2600); }
function setTag() {
  const s = App.spec;
  if (App.mode === 'sent' && s.to) { $('tagSmall').textContent = 'A cracker for'; $('tagTo').textContent = niceText(s.to); $('tagFrom').textContent = s.from ? 'from ' + niceText(s.from) : ''; }
  else if (s.golden) { $('tagSmall').textContent = ''; $('tagTo').textContent = 'Golden cracker'; $('tagFrom').textContent = 'One in five is gold. It has a bigger bang.'; }
  else { $('tagSmall').textContent = ''; $('tagTo').textContent = 'Christmas cracker'; $('tagFrom').textContent = 'Pull it, then send one to a friend.'; }
  $('againBtn').textContent = App.mode === 'sent' ? 'Pull it again' : 'Pull another';
  $('sendBtn').textContent = App.mode === 'sent' && s.from ? 'Send one back' : 'Send one';
  $('makeBtn').textContent = App.mode === 'sent' && s.from ? 'Send one back' : 'Send one';
}
function resetUi() {
  App.opened = [false, false, false];
  for (let i = 0; i < 3; i++) { $('prize' + i).classList.remove('on', 'done'); }
  verdictTok++; $('after').classList.remove('on'); $('verdictA').classList.remove('on'); $('verdictB').classList.remove('on');
  $('bang').classList.remove('go'); document.body.classList.remove('banged');
  $('hint').classList.remove('off'); $('hint').innerHTML = '<b>Grab an end and pull.</b> ' + (touchy ? 'Two of you? Take an end each.' : 'Or hold space.');
  hintState = 'ready'; pullT = 0; closeStage(); $('prize0').querySelector('span').textContent = 'Crown'; crownTried = false;
  if (!lit && App.gl) { hintState = 'dark'; $('hint').innerHTML = '<b>' + (touchy ? 'Tap' : 'Click') + ' to light the candles.</b>'; }
}
let hintState = 'ready', pullT = 0, swapping = false, lit = false, crownTried = false;
// the first tap strikes a match: candles catch one by one, and the music box starts
function wake(instant) {
  if (lit) return; lit = true;
  if (App.gl) Scene.light(!!instant); if (!instant) Snd.strike(); setTimeout(() => Snd.musicStart(), instant ? 0 : 1700);
  setTimeout(() => { if (hintState === 'dark') resetUi(); }, instant ? 0 : 1500);
}
window.addEventListener('pointerdown', () => { if (!lit) { Snd.unlock(); wake(); } }, true);
// candles dip, a new cracker is on the table when they come back up
var verdictTok = 0;
function freshCracker(spec, quick) {
  if (!App.gl) { App.spec = spec; resetUi(); setTag(); return Promise.resolve(); }
  if (quick) { App.spec = spec; Scene.setSpec(spec); resetUi(); setTag(); return Promise.resolve(); }
  if (swapping) return Promise.resolve(); swapping = true;
  closeStage(); Scene.snuff(); Snd.puff();
  return new Promise((res) => setTimeout(() => { App.spec = spec; Scene.setSpec(spec); resetUi(); setTag(); Scene.light(false); Snd.strike(); swapping = false; res(); }, Scene.reduced ? 80 : 560));
}

// ----- pulling -----
canvas.addEventListener('pointerdown', (e) => {
  if (App.composing || swapping || hintState === 'dark') return; Snd.unlock();
  if (App.stage === 'toy') { try { canvas.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); Scene.toyPointer('down', e.clientX, e.clientY); return; }
  if (App.stage) return;
  const r = Scene.pointerDown(e.pointerId, e.clientX, e.clientY);
  if (r) { try { canvas.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); if (r !== 'barrel') canvas.classList.add('grabbing'); }
});
canvas.addEventListener('pointermove', (e) => {
  if (App.stage === 'toy') { Scene.toyPointer('move', e.clientX, e.clientY); return; }
  Scene.pointerMove(e.pointerId, e.clientX, e.clientY);
  if (e.pointerType === 'mouse' && !e.buttons && !App.composing) canvas.classList.toggle('grab', Scene.hoverEnd(e.clientX, e.clientY));
});
const up = (e) => { if (App.stage === 'toy') { if (e.type === 'pointerup') Scene.toyPointer('up', e.clientX, e.clientY); return; } Scene.pointerUp(e.pointerId); canvas.classList.remove('grabbing'); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (App.modal) closeModal(); else if (App.stage) closeStage(); else if (App.composing) closeComposer(); return; }
  if (!lit) { Snd.unlock(); wake(); return; }
  if (App.modal || App.composing || swapping || hintState === 'dark') return;
  const tag = (e.target && e.target.tagName) || ''; if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (App.stage === 'toy') { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { Scene.toyKey(0); } } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); Scene.toyKey(e.key === 'ArrowLeft' ? -1 : 1); } return; }
  if (App.stage) return;
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); Snd.unlock(); Scene.keyPull(true); }
});
window.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') Scene.keyPull(false); });

Scene.on.grab = (side, two) => { hintState = 'pulling'; pullT = 0; };
Scene.on.bang = (info) => {
  document.body.classList.add('banged'); hintState = 'bang'; Snd.musicDuck(3); $('hint').classList.add('off'); $('hintTop').classList.add('off');
  if (!Scene.reduced && !Scene.hasPost) { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  let a = '', bt = ''; const vi = (Scene.pulls - 1) % 3;
  if (info.two) {
    if (Scene.portrait) { const topWins = info.winner === 1; a = topWins ? 'You got the short end.' : 'You got the big half.'; bt = topWins ? 'You got the big half.' : 'You got the short end.'; }
    else a = (info.winner === 0 ? 'Left' : 'Right') + ' wins the big half.';
  } else a = info.winner === -3 ? ['You got the big half.', 'The big half is yours.', 'Big half. You win.'][vi] : ['You got the short end. The prizes are still yours.', 'Short end. You keep the prizes anyway.', 'Short end this time.'][vi];
  const tok = ++verdictTok;
  setTimeout(() => { if (tok !== verdictTok) return; $('verdictA').textContent = a; $('verdictA').classList.add('on'); $('verdictB').textContent = bt; if (bt) $('verdictB').classList.add('on'); }, 2100);
  setTimeout(() => { if (tok !== verdictTok) return; $('verdictA').classList.remove('on'); $('verdictB').classList.remove('on'); }, 6200);
};
Scene.on.prizes = () => {
  for (let i = 0; i < 3; i++) $('prize' + i).classList.add('on');
  $('after').classList.add('on'); hintState = 'prizes';
  $('hint').classList.add('off');
};

// ----- prizes -----
const scr = { x: 0, y: 0 };
function openModal(id) { App.modal = id; $(id).classList.add('on'); const f = $(id).querySelector('.btn, canvas[tabindex]'); if (f) f.focus({ preventScroll: true }); }
function closeModal() {
  if (!App.modal) return; $(App.modal).classList.remove('on');
  if (App.modal === 'veilJoke') { jokeTurn++; try { window.speechSynthesis && window.speechSynthesis.cancel(); App.tts && App.tts.stop(); } catch (e) {} }
  if (App.modal === 'veilToy' && toy) { toy.stop(); toy = null; }
  if (App.modal === 'veilCrown' && crownGag) { crownGag.stop(); crownGag = null; }
  App.modal = null;
}
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeModal));
document.querySelectorAll('.veil').forEach(v => v.addEventListener('pointerdown', (e) => { if (e.target === v) closeModal(); }));
function markOpened(i) { App.opened[i] = true; $('prize' + i).classList.add('done'); if (App.gl) Scene.openPrize(i); }

let crownGag = null, toy = null;
const CROWN_SAYS = [
  ['Too small. It pinged off.', 'Too small again.', 'It has not grown.'],
  ['Too big. It is round your neck.', 'Too big again.', 'Still a necklace.'],
  ['It fit, then it tore.', 'It tore at the glue.', 'Torn again.'],
];
// ----- the table takes over: crown gag and toy are played in the scene when there is one -----
function closeStage() {
  if (!App.stage) return; if (App.stage === 'toy') Scene.toyStop(); else if (App.stage === 'joke') { Scene.jokeStop(); jokeTurn++; hush(); Snd.paper(); } else Scene.crownStop();
  App.stage = null; document.body.classList.remove('staging', 'toying'); $('bar').classList.remove('on', 'joke'); $('barAlt').hidden = true; $('barGo').hidden = false; $('toyHud').classList.remove('on'); $('toyCard').classList.remove('on');
}
function openCrown(spec) {
  if (App.gl && !spec && !App.composing) {
    Snd.pop(); App.stage = 'crown'; document.body.classList.add('staging'); $('bar').classList.add('on'); Scene.crownStart();
    const burnt = Scene.crownBurnt; $('barSay').textContent = burnt ? 'It burnt. There was only one.' : crownTried ? 'Too big for a sprout.' : niceText(App.spec.crown.line);
    $('barGo').hidden = burnt; $('barGo').disabled = false; $('barGo').textContent = crownTried ? 'Try something bigger' : 'Try it on'; ($('barGo').hidden ? $('barX') : $('barGo')).focus({ preventScroll: true }); return;
  }
  spec = spec || App.spec; Snd.pop(); openModal('veilCrown'); $('crownSay').textContent = niceText(spec.crown.line); $('crownBtn').textContent = 'Try it on'; $('crownBtn').disabled = false;
  crownGag = createCrown($('crownCv'), CROWN_COLORS[spec.crown.c], (ev, mode) => {
    if (ev === 'start') { $('crownSay').textContent = '\u2026'; $('crownBtn').disabled = true; }
    else { const n = Math.floor((crownGag.tries - 1) / 3); $('crownSay').textContent = CROWN_SAYS[mode][n % 3]; $('crownBtn').disabled = false; $('crownBtn').textContent = 'Try again'; }
  });
}
$('barGo').addEventListener('click', () => { Snd.unlock(); if (App.stage === 'joke') { jokeTurn++; hush(); tellOnTable(); Snd.trombone(); setTimeout(() => Snd.stamp(), 860); return; } if (Scene.crownTry()) { $('barGo').disabled = true; $('barSay').textContent = '\u2026'; } });
$('barX').addEventListener('click', closeStage);
Scene.on.crown = (ev, kind) => {
  $('barGo').disabled = false; crownTried = true;
  if (ev === 'done') { $('barSay').textContent = 'Too big for a sprout.'; $('barGo').textContent = 'Try something bigger'; }
  else { $('barSay').textContent = kind === 'pud' ? 'Too small for the pudding. And the pudding was on fire.' : 'Too big for the candle. It caught.'; $('barGo').hidden = true; $('prize0').querySelector('span').textContent = 'Crown (burnt)'; $('barX').focus({ preventScroll: true }); }
};
$('crownBtn').addEventListener('click', () => { Snd.unlock(); crownGag && crownGag.tryOn(); });
function openJoke(spec) {
  // on the table: the slip comes up to the lens and unrolls. the words are on the paper; the bar only holds the buttons
  if (App.gl && !spec && !App.composing) {
    const j = App.spec.joke; Snd.paper(); App.stage = 'joke'; document.body.classList.add('staging'); $('bar').classList.add('on', 'joke'); jokeNow = App.spec; jokeTurn++; jokeTold = false;
    Scene.jokeStart(niceText(j.q), niceText(j.a)); $('barSay').textContent = niceText(j.q);
    $('barGo').hidden = false; $('barGo').disabled = false; $('barGo').textContent = 'Show the answer';
    $('barAlt').hidden = !(App.tts || (window.speechSynthesis && window.SpeechSynthesisUtterance)); $('barAlt').disabled = false; $('barAlt').textContent = 'Read it to me';
    $('barGo').focus({ preventScroll: true }); return;
  }
  spec = spec || App.spec; Snd.paper(); openModal('veilJoke'); $('slip').classList.remove('told'); jokeNow = spec; jokeTurn++;
  $('jokeQ').textContent = niceText(spec.joke.q); $('jokeA').textContent = niceText(spec.joke.a); $('jokeBtn').hidden = false; $('jokeSub').textContent = 'Read it out loud.';
  $('jokeRead').hidden = !(App.tts || (window.speechSynthesis && window.SpeechSynthesisUtterance)); $('jokeRead').disabled = false;
}
let jokeNow = null, jokeTurn = 0, jokeTold = false;
const hush = () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); App.tts && App.tts.stop(); } catch (e) {} };
function tellOnTable() { jokeTold = true; Scene.jokeReveal(); $('barGo').hidden = true; $('barSay').textContent = niceText(jokeNow.joke.a); }
$('barAlt').addEventListener('click', async () => {
  Snd.unlock(); const turn = ++jokeTurn, j = jokeNow.joke; $('barAlt').disabled = true;
  if (!jokeTold) { await say(plainText(j.q)); if (turn !== jokeTurn) return; await pause(650); if (turn !== jokeTurn) return; tellOnTable(); await pause(450); if (turn !== jokeTurn) return; }
  await say(plainText(j.a)); if (turn !== jokeTurn) return; Snd.trombone(); setTimeout(() => Snd.stamp(), 860); $('barAlt').disabled = false; $('barAlt').textContent = 'Read it again';
});
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
// Claude's voice where the viewer has it, the browser's own otherwise
async function say(text) {
  if (Snd.muted) return; Snd.musicDuck(7);
  if (App.tts) { try { await App.tts.speak(text, { rate: 0.95 }); return; } catch (e) { if (e && (e.code === 'not_granted' || e.code === 'capability_removed')) App.tts = null; else return; } }
  await new Promise((res) => { try { const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return res(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.92; u.onend = res; u.onerror = res; ss.cancel(); ss.speak(u); setTimeout(res, 1800 + text.length * 95); } catch (e) { res(); } });
}
function tellAnswer() { $('slip').classList.add('told'); $('jokeBtn').hidden = true; $('jokeSub').textContent = ''; }
$('jokeBtn').addEventListener('click', () => { Snd.unlock(); jokeTurn++; try { window.speechSynthesis && window.speechSynthesis.cancel(); App.tts && App.tts.stop(); } catch (e) {} tellAnswer(); $('jokeRead').hidden = true; Snd.trombone(); setTimeout(() => Snd.stamp(), 860); });
$('jokeRead').addEventListener('click', async () => {
  Snd.unlock(); const turn = ++jokeTurn, j = jokeNow.joke, told = $('slip').classList.contains('told'); $('jokeRead').disabled = true;
  if (!told) { await say(plainText(j.q)); if (turn !== jokeTurn) return; await pause(650); if (turn !== jokeTurn) return; tellAnswer(); }
  await say(plainText(j.a)); if (turn !== jokeTurn) return; Snd.trombone(); setTimeout(() => Snd.stamp(), 860); $('jokeRead').disabled = false; $('jokeRead').textContent = 'Read it again';
});
function openToy(spec) {
  if (App.gl && !spec && !App.composing) {
    const t = App.spec.toy; Snd.pop(); App.stage = 'toy'; document.body.classList.add('staging', 'toying'); $('toyHud').classList.add('on'); $('toyCard').classList.remove('on');
    $('thTitle').textContent = niceText(t.title); $('thBlurb').textContent = niceText(t.blurb); hudWas[0] = hudWas[1] = hudWas[2] = '\u0000'; Scene.toyStart(t); return;
  }
  spec = spec || App.spec; const t = spec.toy; Snd.pop(); openModal('veilToy');
  $('toyH').textContent = niceText(t.title); $('toyBlurb').textContent = niceText(t.blurb); $('toyEnd').classList.remove('on');
  if (toy) toy.stop();
  toy = createToy($('toyCv'), t, (won, detail) => {
    $('toyEndH').textContent = won ? 'You win' : 'You lose'; $('toyEndP').textContent = niceText(won ? t.win : t.lose); $('toyEndS').textContent = detail; $('toyEnd').classList.add('on'); won ? Snd.win() : Snd.lose(); $('toyAgain').focus({ preventScroll: true });
  });
  $('toyCv').focus({ preventScroll: true });
}
Scene.on.toy = (ev, won, detail) => {
  const t = App.spec.toy; $('tcH').textContent = won ? 'You win' : 'You lose'; $('tcP').textContent = niceText(won ? t.win : t.lose); $('tcS').textContent = detail; $('toyCard').classList.add('on'); won ? Snd.win() : Snd.lose(); $('tcAgain').focus({ preventScroll: true });
};
$('tcAgain').addEventListener('click', () => { $('toyCard').classList.remove('on'); Scene.toyRestart(); });
$('tcX').addEventListener('click', closeStage); $('thX').addEventListener('click', closeStage);
$('toyAgain').addEventListener('click', () => { $('toyEnd').classList.remove('on'); toy && toy.restart(); $('toyCv').focus({ preventScroll: true }); });
[openCrown, openJoke, openToy].forEach((fn, i) => $('prize' + i).addEventListener('click', () => { Snd.unlock(); markOpened(i); fn(); }));

function nextBox() { const s = boxSpec(); App.boxN = (App.boxN || 0) + 1; if (App.boxN % 5 === 4) { s.golden = true; s.wrap = 'gold'; } return s; }
$('againBtn').addEventListener('click', () => { Snd.unlock(); freshCracker(App.mode === 'sent' ? App.spec : nextBox()); });
$('sendBtn').addEventListener('click', () => openComposer());
$('makeBtn').addEventListener('click', () => openComposer());
$('soundBtn').addEventListener('click', () => { Snd.unlock(); const m = !Snd.muted; Snd.setMuted(m); $('soundBtn').setAttribute('aria-pressed', String(!m)); $('soundBtn').setAttribute('aria-label', m ? 'Sound off' : 'Sound on'); $('soundWaves').style.display = m ? 'none' : ''; });

// ----- composer -----
const draft = { wrap: 'claret', spec: null, code: '', via: '', ctl: null, turn: 0 };
function buildWraps() {
  const box = $('wraps');
  WRAPS.forEach((w) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wrap'; b.setAttribute('role', 'radio'); b.dataset.id = w.id;
    const i = document.createElement('i'); i.style.setProperty('--b', w.base); i.style.setProperty('--a', w.id === 'kraft' ? w.accent : w.accent); i.style.setProperty('--sh', w.metal ? '.5' : '.12');
    const s = document.createElement('span'); s.textContent = w.name; b.append(i, s);
    b.addEventListener('click', () => { Snd.unlock(); Snd.crinkle(0.6, 0); pickWrap(w.id); });
    box.append(b);
  });
}
function pickWrap(id) {
  draft.wrap = id; const w = WRAPS.find(x => x.id === id);
  document.querySelectorAll('.wrap').forEach(b => b.setAttribute('aria-checked', String(b.dataset.id === id)));
  $('wrapNote').textContent = w.note; previewDraft();
}
function draftSpec() { return cleanSpec(Object.assign({}, draft.spec || App.spec, { to: $('fTo').value, from: $('fFrom').value, wrap: draft.wrap })); }
let prevT = 0;
function previewDraft() { if (!App.gl || !App.composing) return; clearTimeout(prevT); prevT = setTimeout(() => { if (App.composing) Scene.setSpec(draftSpec()); }, 120); }
function showStep(id) { ['stepForm', 'stepWork', 'stepPreview', 'stepSealed'].forEach(s => $(s).hidden = s !== id); }
function insetForComposer() { if (!App.gl) return; const wide = window.innerWidth > 760; const r = $('composer').getBoundingClientRect(); Scene.setInset(App.composing && wide ? r.width : 0, App.composing && !wide ? r.height : 0); }
function openComposer() {
  Snd.unlock(); closeModal(); closeStage(); if (!lit) wake(true); App.composing = true; document.body.classList.add('composing'); $('composer').classList.add('on');
  if (App.mode === 'sent' && App.spec.from && !$('fTo').value) { $('fTo').value = App.spec.from; if (!$('fFrom').value) $('fFrom').value = App.spec.to; }
  showStep('stepForm'); $('formErr').textContent = ''; draft.spec = null;
  insetForComposer(); pickWrap(draft.wrap); if (App.gl) { Scene.setSpec(draftSpec()); }
  resetUi(); $('fTo').focus({ preventScroll: true });
}
function closeComposer() {
  if (draft.ctl) draft.ctl.abort();
  App.composing = false; document.body.classList.remove('composing'); $('composer').classList.remove('on'); insetForComposer();
  if (App.gl) Scene.setSpec(App.spec); resetUi(); setTag();
}
$('composerX').addEventListener('click', closeComposer);
['fTo', 'fFrom'].forEach(id => $(id).addEventListener('input', previewDraft));

function promptFor(to, about, from, avoid) {
  return [
    'You are filling a British Christmas cracker for one specific person. Write its three contents: a joke, a paper crown remark, and a tiny game.',
    'Recipient: ' + to,
    'What the sender says about them: """' + (about || 'nothing, so keep it general and festive') + '"""',
    from ? 'Sender: ' + from : '',
    '',
    'JOKE: a question and its answer, like the slip of paper inside a cracker. A groan-worthy pun about this person\'s hobbies, habits or job. It must be terrible. Affectionate, never cruel: nothing about looks, weight, age, health, money or relationships. Use their name if it reads naturally. Keep it tight: question under 70 characters, answer under 45. The whole cracker has to fit in a very short link, so shorter is better everywhere.',
    avoid ? 'Do not reuse this joke, write a different one: ' + avoid : '',
    'CROWN: the paper crown never fits anyone. "line" is a dry remark of 3 to 6 words (under 34 characters) on why this crown will not fit this person. "color" is 0 to 6 (red, green, yellow, blue, pink, purple, orange).',
    'TOY: invent a tiny game just for them, by choosing ONE engine and theming it with emoji:',
    '- "putt": drag back and let go to flick "hero" (a ball or sliding thing) past the "bads" (bumpers) into "goal". A golfer gets mini golf through the sprouts.',
    '- "catch": slide "hero" (a catcher) left and right under falling "goods", avoiding falling "bads".',
    '- "whack": things pop out of nine holes. Tap the "bads". Never tap the "goods". "hero" is the mallet.',
    '- "stack": tap to drop sliding blocks (labelled with "goods") onto a tower. Ten high wins. "hero" unused but still give one.',
    '- "dash": "hero" runs; tap to jump the "bads" and grab the "goods".',
    '- "pairs": flip cards to match pairs. Give exactly six different emoji in "goods".',
    'Pick the engine whose action fits what they love. "title" under 22 characters, a pun if you can. "blurb" under 48 characters: how to play, told in the game\'s own fiction. "win" and "lose" under 34 characters each, shown at the end. "tint" is the playfield colour: green, snow, wood, sea, night or pink.',
    'Every emoji field holds single emoji that render on all phones: no letters, no words. "goods" and "bads" are arrays of 1 to 3 emoji (six goods for pairs). Two extra pictures exist and may be used as if they were emoji: ":sprout:" (a Brussels sprout) and ":pud:" (a Christmas pudding).',
    'Plain ASCII punctuation only, no emoji inside the text fields. British spelling. No profanity.',
    '',
    'Reply with only this JSON, nothing else:',
    '{"joke":{"q":"","a":""},"crown":{"color":0,"line":""},"toy":{"kind":"","title":"","blurb":"","hero":"","goods":[""],"bads":[""],"goal":"","win":"","lose":"","tint":""}}',
  ].filter(x => x !== '').join('\n');
}
function validContents(j) { return j && typeof j === 'object' && j.joke && typeof j.joke.q === 'string' && j.joke.q.length > 4 && typeof j.joke.a === 'string' && j.joke.a.length > 0 && j.toy && TOY_KINDS.includes(j.toy.kind); }
async function askClaude(to, about, from, avoid, shorter) {
  if (!App.sample) return null;
  draft.ctl = new AbortController();
  try {
    const j = await App.sample.json(promptFor(to, about, from, avoid) + (shorter ? '\nYour last attempt was too long to fit in the link. Make every field much shorter: question under 55 characters, answer under 30.' : ''), { signal: draft.ctl.signal, cache: false });
    return validContents(j) ? j : null;
  } catch (e) { return null; } finally { draft.ctl = null; }
}
// Pack it straight away: what the sender previews is exactly what will come out of the link.
function packDraft(to, from, contents) {
  try { const r = encodeSpec(cleanSpec({ to, from, wrap: draft.wrap, joke: contents.joke, crown: contents.crown, toy: contents.toy })); draft.spec = r.spec; draft.code = r.code; return true; }
  catch (e) { return false; }
}
async function fillCracker(avoid) {
  const to = clampStr($('fTo').value, 20), from = clampStr($('fFrom').value, 20), about = clampStr($('fAbout').value, 320);
  if (!to) { $('formErr').textContent = 'Add their name first.'; $('fTo').focus(); return; }
  $('formErr').textContent = '';
  const turn = ++draft.turn, keepToy = avoid && draft.spec ? draft.spec.toy : null; let done = false;
  if (App.sample) {
    showStep('stepWork'); $('workSay').textContent = avoid ? 'Claude is writing another joke\u2026' : 'Claude is writing the joke\u2026';
    for (let attempt = 0; attempt < 2 && !done; attempt++) {
      const c = await askClaude(to, about, from, avoid, attempt > 0); if (turn !== draft.turn) return; if (!c) break;
      if (keepToy) c.toy = keepToy;
      done = packDraft(to, from, c); if (done) draft.via = 'claude'; else $('workSay').textContent = 'That one was too long for the link. Claude is shortening it\u2026';
    }
  }
  for (let i = 0; i < 6 && !done; i++) { const c = presetContents(to, about); if (keepToy) c.toy = keepToy; done = packDraft(to, from, c); draft.via = 'preset'; }
  if (!done) { showStep('stepForm'); $('formErr').textContent = 'That is too long to fit in a link. Try a shorter name.'; return; }
  showPreview();
}
function showPreview() {
  const s = draft.spec; showStep('stepPreview'); $('sealErr').textContent = '';
  $('viaNote').textContent = draft.via === 'claude' ? 'Claude wrote this for ' + niceText(s.to) + '.' : 'A ready-made joke and game, matched to your description.';
  $('pvQ').textContent = niceText(s.joke.q); $('pvA').textContent = niceText(s.joke.a); $('pvToyT').textContent = niceText(s.toy.title); $('pvToyB').textContent = niceText(s.toy.blurb);
  $('pvCrown').textContent = CROWN_NAMES[s.crown.c][0].toUpperCase() + CROWN_NAMES[s.crown.c].slice(1) + '. ' + niceText(s.crown.line);
  if (App.gl) Scene.setSpec(s);
}
$('fillBtn').addEventListener('click', () => { Snd.unlock(); fillCracker(); });
$('workStop').addEventListener('click', () => { if (draft.ctl) draft.ctl.abort(); });
$('pvWorse').addEventListener('click', () => fillCracker(draft.spec ? draft.spec.joke.q + ' / ' + draft.spec.joke.a : ''));
$('pvTry').addEventListener('click', () => openToy(draft.spec));
$('backBtn').addEventListener('click', () => showStep('stepForm'));
$('anotherBtn').addEventListener('click', () => { $('fTo').value = ''; $('fAbout').value = ''; draft.spec = null; showStep('stepForm'); $('fTo').focus(); });
$('sealBtn').addEventListener('click', () => {
  const s = draft.spec; if (!s) return;
  try {
    const r = encodeSpec(Object.assign({}, s, { wrap: draft.wrap })); const code = r.code;
    App.spec = r.spec; App.mode = 'sent'; App.code = code; App.ownCode = code;
    try { location.hash = code; } catch (e) {}
    $('linkOut').value = HOME ? HOME + '#' + code : code; $('copyBtn').textContent = HOME ? 'Copy link' : 'Copy code';
    $('sealedSay').textContent = niceText(s.to + "'s cracker is ready. Send this link.");
    $('sealedNote').textContent = (HOME ? 'The joke, crown and game are all inside the link. ' : 'This is a cracker code. Share this page along with it. They choose Send one and paste the code. ') + niceText(s.to) + ' can open it and send one back.';
    showStep('stepSealed'); Snd.good(); setTag(); if (App.gl) Scene.setSpec(App.spec);
  } catch (e) { $('sealErr').textContent = 'That did not work. Fill the cracker again.'; }
});
$('copyBtn').addEventListener('click', async () => {
  const el = $('linkOut');
  try { await navigator.clipboard.writeText(el.value); toast('Link copied.'); }
  catch (e) { el.focus(); el.select(); toast('Select the link and copy it.'); }
});
$('linkOut').addEventListener('focus', () => $('linkOut').select());
$('pullMine').addEventListener('click', () => { closeComposer(); });
$('codeBtn').addEventListener('click', () => {
  try { const r = decodeSpec($('codeIn').value); App.mode = 'sent'; App.spec = r.spec; App.code = r.code; closeComposer(); freshCracker(r.spec); }
  catch (e) { toast('That code did not work. Check you copied all of it.'); }
});

// ----- link in, link out -----
async function loadFromHash(first) {
  const h = (location.hash || '').replace(/^#/, '');
  if (!/^x-[0-9A-Za-z]+$/.test(h)) return false;
  if (h === App.code) return true;
  try { const r = decodeSpec(h); App.mode = 'sent'; App.code = r.code; if (first) { App.spec = r.spec; } else { if (App.composing) closeComposer(); await freshCracker(r.spec); } return true; }
  catch (e) { if (!first) toast('That link did not work, so here is a plain cracker instead.'); return false; }
}
window.addEventListener('hashchange', () => { if (!App.composing || (location.hash || '').replace(/^#/, '') !== App.ownCode) loadFromHash(false); });

// ----- frame loop: the scene, plus the DOM bits that follow it -----
function followUi(dt) {
  if (!App.gl) return;
  document.body.classList.toggle('portrait', Scene.portrait);
  const sim = Scene.sim, showRings = hintState === 'ready' && !App.composing && !swapping;
  for (let i = 0; i < 2; i++) { const r = $('ring' + i); if (showRings) { Scene.endScreen(i, scr); r.style.left = scr.x + 'px'; r.style.top = scr.y + 'px'; } r.classList.toggle('on', showRings); }
  $('hintTop').classList.toggle('off', !(showRings && touchy && Scene.portrait));
  if (hintState === 'pulling') { pullT += dt; const h = $('hint');
    if (sim.phase === 'ready') { hintState = 'ready'; h.innerHTML = '<b>Not hard enough.</b> Grab an end and pull again.'; h.classList.remove('off'); }
    else if (pullT > 1.8 && sim.strain < 0.45) { h.innerHTML = '<b>Pull harder.</b> Drag the end outwards.'; h.classList.remove('off'); }
    else h.classList.add('off'); }
  if (App.stage === 'toy') { const h = Scene.toyHud(); if (h[0] !== hudWas[0]) $('thL').textContent = hudWas[0] = h[0]; if (h[1] !== hudWas[1]) $('thR').textContent = hudWas[1] = h[1]; if (h[2] !== hudWas[2]) $('thM').textContent = hudWas[2] = h[2]; }
  if (hintState === 'prizes') for (let i = 0; i < 3; i++) { Scene.prizeScreen(i, scr); const b = $('prize' + i); b.style.left = scr.x + 'px'; b.style.top = scr.y + 'px'; }
}
let last = 0, slow = 0.016, slowN = 0; const hudWas = ['', '', ''];
function loop(now) {
  requestAnimationFrame(loop);
  if (App.manual) return;
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
  if (App.gl) { const covered = App.modal === 'veilToy' || App.modal === 'veilCrown'; if (!covered) { Scene.frame(dt); slow = slow * 0.97 + dt * 0.03; if (++slowN > 90 && slow > 0.03) { slowN = 0; slow = 0.016; Scene.lowerQuality(); } } }
  followUi(dt);
}

// ----- no WebGL: the flat stand-in -----
function flatBang() {
  Snd.unlock(); Snd.bang(0); document.body.classList.add('banged');
  $('hint').classList.add('off');
  const b = $('bang'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  setTimeout(() => { for (let i = 0; i < 3; i++) $('prize' + i).classList.add('on'); $('after').classList.add('on'); }, 900);
}

// Weak phones can crash the whole browser on the 3D scene, so they get the flat version.
// ?lite forces flat, ?3d forces 3D. A 3D start that never finished also falls back to flat.
const KEY = 'cracker-3d-starting';
const store = (f) => { try { return f(window.localStorage); } catch (e) { return null; } };
function wantsLite() {
  const q = new URLSearchParams(location.search);
  if (q.has('lite')) return true;
  if (q.has('3d')) return false;
  if (store((s) => s.getItem(KEY))) return true;
  if (!/Android/i.test(navigator.userAgent)) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return true;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return true;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return /Adreno[^0-9]*[345]\d\d|Mali-(4|T)|PowerVR/i.test(gpu);
  } catch (e) { return true; }
}

async function boot() {
  buildWraps();
  App.spec = boxSpec();
  const fromLink = await loadFromHash(true);
  if (!fromLink && /^#x-/.test(location.hash || '')) setTimeout(() => toast('That link did not work, so here is a plain cracker instead.', 4200), 600);
  const lite = wantsLite();
  if (!lite) {
    store((s) => s.setItem(KEY, '1'));
    const settled = () => store((s) => s.removeItem(KEY));
    setTimeout(settled, 20000); window.addEventListener('pagehide', settled);
    canvas.addEventListener('webglcontextlost', () => { store((s) => s.setItem(KEY, '1')); location.reload(); });
  }
  try { App.gl = !lite && !!window.THREE && Scene.init(canvas); } catch (e) { App.gl = false; if (window.console) console.warn('3D unavailable', e); }
  if (App.gl) { Scene.setSpec(App.spec); window.addEventListener('resize', () => { Scene.layout(); insetForComposer(); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Scene.setSpec(Scene.spec, { keep: true })); }
  else { document.body.classList.add('nogl'); $('prizeRow').append($('prize0'), $('prize1'), $('prize2')); $('flatPull').addEventListener('click', flatBang); $('hint').innerHTML = '<b>Tap the cracker.</b> This is the lighter flat version.'; }
  resetUi(); setTag();
  if (!App.gl) $('hint').innerHTML = '<b>Tap the cracker.</b> This is the lighter flat version.';
  if (!App.gl) lit = true; else setTimeout(() => wake(), 9000);
  last = performance.now(); requestAnimationFrame(loop);
}
window.__cracker = { wake, closeStage, App, Scene, Snd, boxSpec, presetContents, encodeSpec, decodeSpec, cleanSpec, openCrown, openJoke, openToy, get toy() { return toy; }, get crown() { return crownGag; }, followUi, freshCracker };
boot();
