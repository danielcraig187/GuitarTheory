
"use strict";
/* ============================================================
   MUSIC DATA
   ============================================================ */
const OPEN = {1:64, 2:59, 3:55, 4:50, 5:45, 6:40}; // standard tuning, MIDI
const NAMES = ['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const pc = m => ((m % 12) + 12) % 12;
const midiOf = (s, f) => OPEN[s] + f;
const noteName = m => NAMES[pc(m)];
const octName = m => NAMES[pc(m)] + (Math.floor(m / 12) - 1);
const IV_BY_SEMI = {0:'R',1:'♭2',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♭6',9:'6',10:'♭7',11:'7'};
const ivOf = m => IV_BY_SEMI[(pc(m) - 9 + 12) % 12];
const IV_CLASS = {'R':'iv-R','♭3':'iv-b3','4':'iv-4','5':'iv-5','♭7':'iv-b7','♭6':'iv-b6'};
const ivClass = iv => IV_CLASS[iv] || 'iv-x';
const SCALE_PCS = [9, 0, 2, 4, 7];
const inScale = m => SCALE_PCS.includes(pc(m));
const IV_LONG = {'R':'root','♭3':'flat 3rd','4':'perfect 4th','5':'perfect 5th','♭7':'flat 7th','♭6':'flat 6th'};

// [string, fret, finger]
const POSITIONS = {
  1: {range:'frets 5–8', notes:[[6,5,1],[6,8,4],[5,5,1],[5,7,3],[4,5,1],[4,7,3],[3,5,1],[3,7,3],[2,5,1],[2,8,4],[1,5,1],[1,8,4]]},
  2: {range:'frets 7–10', notes:[[6,8,2],[6,10,4],[5,7,1],[5,10,4],[4,7,1],[4,10,4],[3,7,1],[3,9,3],[2,8,2],[2,10,4],[1,8,2],[1,10,4]]},
  3: {range:'frets 9–13', notes:[[6,10,2],[6,12,4],[5,10,2],[5,12,4],[4,10,2],[4,12,4],[3,9,1],[3,12,4],[2,10,1],[2,13,4],[1,10,1],[1,12,3]]},
  4: {range:'frets 12–15', notes:[[6,12,1],[6,15,4],[5,12,1],[5,15,4],[4,12,1],[4,14,3],[3,12,1],[3,14,3],[2,13,2],[2,15,4],[1,12,1],[1,15,4]]},
  5: {range:'frets 14–17', notes:[[6,15,2],[6,17,4],[5,15,2],[5,17,4],[4,14,1],[4,17,4],[3,14,1],[3,17,4],[2,15,2],[2,17,4],[1,15,2],[1,17,4]]},
};
const POS_COLORS = {1:'#e2553f',2:'#4aa3df',3:'#8fc75b',4:'#b07be0',5:'#e6c84a'};

function mk(s, f, finger) { const m = midiOf(s, f); return {s, f, midi:m, iv:ivOf(m), name:noteName(m), finger}; }
// ascending pitch order: low string first, then fret
const sortAsc = list => list.slice().sort((a, b) => a.midi - b.midi || b.s - a.s);
function posNotes(p) { return sortAsc(POSITIONS[p].notes.map(([s, f, fi]) => mk(s, f, fi))); }
function allScaleNotes(maxF = 22) {
  const out = [];
  for (let s = 1; s <= 6; s++) for (let f = 0; f <= maxF; f++) { const m = midiOf(s, f); if (inScale(m)) out.push(mk(s, f)); }
  return out;
}
function sharedNotes(pa, pb) {
  const b = new Set(POSITIONS[pb].notes.map(([s, f]) => s + '-' + f));
  return POSITIONS[pa].notes.filter(([s, f]) => b.has(s + '-' + f)).map(([s, f]) => mk(s, f)).sort((x, y) => y.s - x.s);
}
// Extensions (horizontal patterns). Position 5 is used in its lower octave (frets 2–5) here.
const EXTENSIONS = {
  '5-1':   {name:'Positions 5 → 1', notes:[[6,3,1],[6,5,3],[5,3,1],[5,5,3],[5,7,1],[4,5,1],[4,7,3],[3,5,1],[3,7,3],[2,5,1],[2,8,4],[1,5,1],[1,8,4]]},
  '1-2':   {name:'Positions 1 → 2', notes:[[6,5,1],[6,8,4],[5,5,1],[5,7,3],[4,5,1],[4,7,3],[3,5,1],[3,7,3],[3,9,1],[2,8,1],[2,10,3],[1,8,1],[1,10,3]]},
  '5-1-2': {name:'Positions 5 → 1 → 2', notes:[[6,3,1],[6,5,3],[5,3,1],[5,5,3],[5,7,1],[4,5,1],[4,7,3],[3,5,1],[3,7,3],[3,9,1],[2,8,1],[2,10,3],[1,8,1],[1,10,3]]},
};
const extNotes = k => sortAsc(EXTENSIONS[k].notes.map(([s, f, fi]) => mk(s, f, fi)));

// Any chord symbol (Am, F#m7b5, C/B, Gsus4 …) is parsed on demand
const CHORD_Q = {'':[0,4,7],'m':[0,3,7],'dim':[0,3,6],'°':[0,3,6],'aug':[0,4,8],'+':[0,4,8],'5':[0,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'m7':[0,3,7,10],
  'm7b5':[0,3,6,10],'ø':[0,3,6,10],'dim7':[0,3,6,9],'6':[0,4,7,9],'m6':[0,3,7,9],'sus2':[0,2,7],'sus4':[0,5,7],'sus':[0,5,7],'add9':[0,4,7,14],'madd9':[0,3,7,14],
  '9':[0,4,7,10,14],'m9':[0,3,7,10,14],'maj9':[0,4,7,11,14],'7sus4':[0,5,7,10],'mmaj7':[0,3,7,11]};
function parseChord(sym) {
  const mm = /^([A-G])([#b♯♭]?)(.*?)(?:\/([A-G][#b♯♭]?))?$/.exec(sym);
  if (!mm) return null;
  const NAT = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const pcOfN = (l, a) => (NAT[l] + (a === '#' || a === '♯' ? 1 : a === 'b' || a === '♭' ? -1 : 0) + 12) % 12;
  const root = pcOfN(mm[1], mm[2]);
  const q = CHORD_Q[mm[3]] || CHORD_Q[mm[3].replace('min','m').replace('Maj','maj')] || CHORD_Q[''];
  const bassPc = mm[4] ? pcOfN(mm[4][0], mm[4][1]) : root;
  const bass = 40 + ((bassPc - 4 + 12) % 12);
  const pad = q.map(iv => { let m = 55; while (pc(m) !== (root + iv) % 12) m++; return m; }).sort((a, b) => a - b);
  return {bass, pad, pcs:[...new Set(q.map(iv => (root + iv) % 12))], root};
}
const CHORD_CACHE = {};
const CHORDS_BASE = {
  'Am':  {bass:45, pad:[57,60,64], pcs:[9,0,4]},
  'Bdim':{bass:47, pad:[59,62,65], pcs:[11,2,5]},
  'C':   {bass:48, pad:[55,60,64], pcs:[0,4,7]},
  'Dm':  {bass:50, pad:[57,62,65], pcs:[2,5,9]},
  'Em':  {bass:40, pad:[55,59,64], pcs:[4,7,11]},
  'F':   {bass:41, pad:[57,60,65], pcs:[5,9,0]},
  'G':   {bass:43, pad:[55,59,62], pcs:[7,11,2]},
};
const CHORDS = new Proxy(CHORDS_BASE, {get:(t, k) => t[k] || CHORD_CACHE[k] || (CHORD_CACHE[k] = parseChord(String(k)))});
const PROGRESSIONS = {
  'amgf':  {name:'Am – G – F (descending rock progression)', bars:['Am','G','F','F']},
  'blues': {name:'12-bar minor blues  i – iv – v  (Am – Dm – Em)', bars:['Am','Am','Am','Am','Dm','Dm','Am','Am','Em','Dm','Am','Em']},
  'vamp':  {name:'Am vamp (one chord)', bars:['Am']},
  'pop':   {name:'Am – F – C – G', bars:['Am','F','C','G']},
};

/* ============================================================
   SETTINGS & PROGRESS (localStorage, guarded)
   ============================================================ */
const store = {
  get(k, d) { try { const v = localStorage.getItem('amp.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('amp.' + k, JSON.stringify(v)); } catch (e) {} },
};
const settings = Object.assign({
  deviceId:'', channel:'auto', tuneOff:0, gain:1, gate:0.012, labels:'iv', octave:'strict', mouse:false, memory:false, bpm:80, monitor:0, onsetRatio:1.6,
}, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);
if (!settings.chAuto) { settings.channel = 'auto'; settings.chAuto = true; saveSettings(); }
const progress = store.get('progress', {});
const saveProgress = () => store.set('progress', progress);

/* ============================================================
   AUDIO: context, input, pitch detection
   ============================================================ */
let ctx = null, master = null, stream = null, srcNode = null, splitter = null, inGain = null, analyser = null, analyserR = null, monitorGain = null;
let bufL = null, bufR = null, liveCh = 0, chEnv = [0, 0];
let timeBuf = null, decBuf = null, yinBuf = null;
function ensureCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive'});
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

async function connectGuitar(deviceId) {
  ensureCtx();
  if (stream) stream.getTracks().forEach(t => t.stop());
  const constraints = {audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false, channelCount:{ideal:2}}};
  if (deviceId) constraints.audio.deviceId = {exact:deviceId};
  try {
    stream = await navigator.mediaDevices.getUserMedia(constraints);
  } catch (e) {
    if (deviceId) { settings.deviceId = ''; saveSettings(); return connectGuitar(''); }
    const why = e.name === 'NotReadableError' ? 'Windows could not start the audio input. Another program may be holding it (a DAW, Teams, another browser tab), or the browser\'s audio engine is stuck — close every Chrome window and reopen it, or use the desktop app (Guitar Trainer App.bat).'
      : e.name === 'NotAllowedError' ? 'Microphone access is blocked. Allow it for this page (padlock icon in the address bar) and in Windows Settings → Privacy & security → Microphone.'
      : e.name === 'NotFoundError' ? 'No audio input was found. Check that the M-Audio interface is plugged in and switched on.' : 'Check that the M-Audio interface is plugged in.';
    setStatus(false, 'Input could not start'); alert('Could not open the audio input (' + e.message + ').\n\n' + why);
    return false;
  }
  const track = stream.getAudioTracks()[0];
  settings.deviceId = track.getSettings().deviceId || deviceId || '';
  // Run the audio engine at the interface's own sample rate (a mismatch can give silent input on some Windows setups)
  const devRate = track.getSettings().sampleRate;
  if (devRate && ctx && Math.abs(ctx.sampleRate - devRate) > 1) {
    try { Seq.backing = null; Seq.metro = false; Seq.maybeStop(); } catch (e) {}
    try { ctx.close(); } catch (e) {}
    ctx = null; seqOut = null; noiseBuf = null; for (const k in pluckCache) delete pluckCache[k];
    try { ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive', sampleRate:devRate}); }
    catch (e) { ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive'}); }
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  }
  try { await ctx.resume(); } catch (e) {}
  window.__track = track;
  saveSettings();
  if (srcNode) try { srcNode.disconnect(); } catch (e) {}
  srcNode = ctx.createMediaStreamSource(stream);
  splitter = ctx.createChannelSplitter(2);
  inGain = ctx.createGain();
  const mkA = () => { const an = ctx.createAnalyser(); an.fftSize = 4096; an.channelCount = 1; an.channelCountMode = 'explicit'; return an; };
  analyser = mkA(); analyserR = mkA();
  monitorGain = ctx.createGain(); monitorGain.gain.value = settings.monitor;
  srcNode.connect(inGain);
  inGain.connect(splitter); splitter.connect(analyser, 0); splitter.connect(analyserR, 1);
  inGain.connect(monitorGain); monitorGain.connect(master);
  inGain.gain.value = settings.gain;
  timeBuf = new Float32Array(analyser.fftSize); bufL = new Float32Array(analyser.fftSize); bufR = new Float32Array(analyser.fftSize);
  decBuf = new Float32Array(analyser.fftSize / 4);
  yinBuf = new Float32Array(decBuf.length);
  setStatus(true, track.label || 'Audio input');
  startLoop();
  if (typeof onDevicesChanged === 'function') onDevicesChanged();
  return true;
}
// Connect, then switch to an M-Audio input automatically unless the user picked a device by hand
async function connectPreferred() {
  const ok = await connectGuitar(settings.deviceId);
  if (!ok) return false;
  try {
    const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
    const ma = devs.find(d => /m-?audio|m-track|air ?192|fast ?track/i.test(d.label));
    if (ma && ma.deviceId !== settings.deviceId && !store.get('pickedDevice', false)) await connectGuitar(ma.deviceId);
  } catch (e) {}
  return true;
}
function routeChannel() { if (inGain) inGain.gain.value = settings.gain; }
function setStatus(ok, txt) {
  document.getElementById('led').classList.toggle('ok', ok);
  document.getElementById('statusTxt').textContent = txt;
  document.getElementById('connectBtn').textContent = ok ? 'Reconnect' : 'Connect guitar';
}

// YIN pitch detection on a 2x-decimated buffer
function yin(buf, sr) {
  const tauMin = Math.floor(sr / 1400), tauMax = Math.min(Math.floor(sr / 70), (buf.length >> 1) - 2);
  const W = buf.length - tauMax - 2;
  const d = yinBuf;
  for (let tau = 1; tau <= tauMax + 1; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; sum += x * x; }
    d[tau] = sum;
  }
  d[0] = 1; let run = 0;
  for (let tau = 1; tau <= tauMax + 1; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (d[t] < 0.15) { while (t + 1 <= tauMax && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  const a = d[tau - 1], b = d[tau], c = d[tau + 1];
  const denom = a + c - 2 * b;
  const better = denom ? tau + (a - c) / (2 * denom) : tau;
  return {freq: sr / better, conf: 1 - b};
}

let TONAL = null; // {pc, pcs, label(m)} set by lesson pages
const det = {hist:[], lastEmit:null, lastEmitT:0, env:0, onset:false, silent:0, cur:null, cents:0};
const noteListeners = new Set();
let ignoreInputUntil = 0;
let loopOn = false;
function startLoop() { if (!loopOn) { loopOn = true; requestAnimationFrame(loop); } }
function loop() {
  requestAnimationFrame(loop);
  if (!analyser) return;
  analyser.getFloatTimeDomainData(bufL); analyserR.getFloatTimeDomainData(bufR);
  let sl = 0, sr = 0;
  for (let i = 0; i < bufL.length; i++) { sl += bufL[i] * bufL[i]; sr += bufR[i] * bufR[i]; }
  const rL = Math.sqrt(sl / bufL.length), rR = Math.sqrt(sr / bufR.length);
  det.frames = (det.frames || 0) + 1; det.rL = rL; det.rR = rR;
  det.pkL = Math.max(det.pkL * 0.97 || 0, rL); det.pkR = Math.max(det.pkR * 0.97 || 0, rR);
  chEnv[0] = chEnv[0] * 0.95 + rL * 0.05; chEnv[1] = chEnv[1] * 0.95 + rR * 0.05;
  const mode = settings.channel;
  if (mode === 'L') liveCh = 0; else if (mode === 'R') liveCh = 1; else if (mode === 'mix') liveCh = 2;
  else if (chEnv[1 - liveCh] > chEnv[liveCh] * 2 + 0.0005 || liveCh === 2) liveCh = chEnv[1] > chEnv[0] ? 1 : 0;   // auto: follow the louder input
  if (liveCh === 0) timeBuf.set(bufL); else if (liveCh === 1) timeBuf.set(bufR); else for (let i = 0; i < timeBuf.length; i++) timeBuf[i] = 0.5 * (bufL[i] + bufR[i]);
  const rms = liveCh === 0 ? rL : liveCh === 1 ? rR : Math.sqrt(timeBuf.reduce((a, x) => a + x * x, 0) / timeBuf.length);
  updateMeters(rms, rL, rR);
  const prevEnv = det.env;
  det.env = det.env * 0.85 + rms * 0.15;
  if (rms > settings.gate && rms > prevEnv * settings.onsetRatio && performance.now() - det.lastEmitT > 180) { det.onset = true; det.hist = []; }
  if (rms < settings.gate || performance.now() < ignoreInputUntil) {
    det.silent++;
    if (det.silent > 4) { det.lastEmit = null; det.hist = []; setReadout(null); }
    return;
  }
  det.silent = 0;
  // pitch from the newest half of the window only, so a previous note's tail doesn't leak in
  const off = timeBuf.length - 2 * decBuf.length;
  for (let i = 0; i < decBuf.length; i++) decBuf[i] = 0.5 * (timeBuf[off + 2 * i] + timeBuf[off + 2 * i + 1]);
  const r = yin(decBuf, ctx.sampleRate / 2);
  if (!r || r.conf < 0.8 || r.freq < 70 || r.freq > 1400) { det.hist.push(null); if (det.hist.length > 3) det.hist.shift(); return; }
  det.freq = r.freq;
  const mfRaw = 69 + 12 * Math.log2(r.freq / 440);
  const mf = mfRaw - (settings.tuneOff || 0);   // e.g. E♭ tuning: report the note as if in standard
  const m = Math.round(mf);
  det.raw = Math.round(mfRaw);
  det.hist.push(m); if (det.hist.length > 3) det.hist.shift();
  const stable = det.hist.length === 3 && det.hist.every(x => x === m);
  setReadout(m, (mf - m) * 100);
  if (stable && (m !== det.lastEmit || det.onset)) {
    det.lastEmit = m; det.onset = false; det.lastEmitT = performance.now();
    emitNote(m, 'guitar');
  }
}
function emitNote(m, source) { noteListeners.forEach(fn => { try { fn(m, source); } catch (e) { console.error(e); } }); }

let lastLvlT = 0;
function updateMeters(rms, rL, rR) {
  const pct = Math.min(100, Math.sqrt(rms / 0.5) * 100);
  const mL = document.getElementById('lvlIn1'), mR = document.getElementById('lvlIn2'), lc = document.getElementById('liveCh');
  if (mL) { mL.style.width = Math.min(100, Math.sqrt(rL / 0.5) * 100) + '%'; mR.style.width = Math.min(100, Math.sqrt(rR / 0.5) * 100) + '%'; }
  if (lc) lc.textContent = ['input 1 (left)', 'input 2 (right)', 'both inputs mixed'][liveCh];
  document.getElementById('lvl').style.width = pct + '%';
  const big = document.getElementById('lvlBig'); if (big) big.style.width = pct + '%';
}
function gatePct() { return Math.min(100, Math.sqrt(settings.gate / 0.5) * 100); }
function placeGateMarks() {
  document.getElementById('gateMark').style.left = gatePct() + '%';
  const g = document.getElementById('gateBig'); if (g) g.style.left = gatePct() + '%';
}

function setReadout(m, cents) {
  det.cur = m; det.cents = cents || 0;
  const n = document.getElementById('rdNote'), t = document.getElementById('rdTag'), c = document.getElementById('rdCents');
  if (m == null) { n.textContent = '–'; t.innerHTML = ''; c.textContent = ''; }
  else {
    n.textContent = octName(m);
    if (TONAL) {
      const rel = ((m - TONAL.pc) % 12 + 12) % 12, inK = TONAL.pcs.includes(pc(m));
      t.innerHTML = `<span class="tag ${rel === 0 ? 'iv-R' : inK ? 'iv-n' : 'iv-x'}">${TONAL.label ? TONAL.label(m) : IV_BY_SEMI[rel]}</span>`;
    } else {
      const iv = ivOf(m);
      t.innerHTML = `<span class="tag ${inScale(m) || iv === '♭6' ? ivClass(iv) : 'iv-x'}">${iv}</span>`;
    }
    c.textContent = (cents >= 0 ? '+' : '') + cents.toFixed(0) + '¢';
  }
  if (typeof tunerUpdate === 'function') tunerUpdate(m == null ? null : det.raw, m == null ? 0 : (69 + 12 * Math.log2(det.freq / 440) - det.raw) * 100);
}

/* ============================================================
   SOUND OUTPUT: plucks, drums, backing tracks, metronome
   ============================================================ */
const pluckCache = {};
function pluck(midi, when = 0, vol = 0.5) {
  ensureCtx();
  if (!pluckCache[midi]) {
    const f = 440 * 2 ** ((midi - 69) / 12), sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.6);
    const buf = ctx.createBuffer(1, len, sr), out = buf.getChannelData(0), ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0;
    for (let i = 0; i < len; i++) { const nx = (idx + 1) % N; out[i] = ring[idx]; ring[idx] = 0.996 * 0.5 * (ring[idx] + ring[nx]); idx = nx; }
    pluckCache[midi] = buf;
  }
  const src = ctx.createBufferSource(); src.buffer = pluckCache[midi];
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(g); g.connect(master);
  const t = when || ctx.currentTime; src.start(t);
  // keep our own sounds from being detected (if a mic picks them up)
  ignoreInputUntil = Math.max(ignoreInputUntil, performance.now() + (t - ctx.currentTime) * 1000 + 250);
}
function strum(chord) { ensureCtx(); const c = CHORDS[chord]; [c.bass, ...c.pad].forEach((m, i) => pluck(m, ctx.currentTime + i * 0.03, 0.35)); }

let noiseBuf = null;
function noise() {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
}
function env(g, t, peak, dur, attack = 0.002) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function kick(t, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); env(g, t, 0.9 * v, 0.32); o.connect(g); g.connect(seqOut); o.start(t); o.stop(t + 0.35); }
function snare(t, v) { const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.7; env(g, t, 0.55 * v, 0.18); n.connect(f); f.connect(g); g.connect(seqOut); n.start(t); n.stop(t + 0.2);
  const o = ctx.createOscillator(), g2 = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 190; env(g2, t, 0.3 * v, 0.09); o.connect(g2); g2.connect(seqOut); o.start(t); o.stop(t + 0.1); }
function hat(t, v) { const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'highpass'; f.frequency.value = 7500; env(g, t, 0.16 * v, 0.05); n.connect(f); f.connect(g); g.connect(seqOut); n.start(t); n.stop(t + 0.06); }
function bassNote(m, t, dur, v) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((m - 69) / 12); f.type = 'lowpass'; f.frequency.value = 420; env(g, t, 0.35 * v, dur, 0.01); o.connect(f); f.connect(g); g.connect(seqOut); o.start(t); o.stop(t + dur + 0.05); }
function padChord(ch, t, dur, v) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 1100;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 * v, t + 0.08); g.gain.setValueAtTime(0.09 * v, t + dur - 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g); g.connect(seqOut);
  CHORDS[ch].pad.forEach(m => [-6, 6].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((m - 69) / 12); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }));
}
function click(t, accent) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = accent ? 1600 : 1050; env(g, t, accent ? 0.25 : 0.15, 0.035, 0.001); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.05); }

let seqOut = null;
const Seq = {
  playing:false, metro:false, backing:null, step:0, next:0, timer:null, vol:0.7,
  listeners:new Set(),
  ensure() { ensureCtx(); if (!seqOut) { seqOut = ctx.createGain(); seqOut.connect(master); } seqOut.gain.value = this.vol; },
  run() {
    this.ensure();
    if (this.playing) return;
    this.playing = true; this.step = 0; this.next = ctx.currentTime + 0.12;
    this.timer = setInterval(() => this.tick(), 25);
  },
  maybeStop() { if (!this.metro && !this.backing) { clearInterval(this.timer); this.playing = false; this.notify(null, -1); } },
  setMetro(on) { this.metro = on; if (on) this.run(); else this.maybeStop(); },
  setBacking(key) { this.backing = key; if (key) { if (this.playing) { clearInterval(this.timer); this.playing = false; } this.run(); } else this.maybeStop(); },
  tick() {
    const e8 = 60 / settings.bpm / 2;
    while (this.next < ctx.currentTime + 0.12) { this.sched(this.step, this.next, e8); this.next += e8; this.step++; }
  },
  sched(step, t, e8) {
    const inBar = step % 8, bar = Math.floor(step / 8);
    if (this.metro && inBar % 2 === 0) click(t, inBar === 0);
    if (!this.backing) return;
    const prog = PROGRESSIONS[this.backing], idx = bar % prog.bars.length, ch = prog.bars[idx];
    if (inBar === 0) { padChord(ch, t, e8 * 8, 1); const delay = Math.max(0, (t - ctx.currentTime) * 1000); setTimeout(() => this.notify(ch, idx), delay); }
    if (inBar === 0 || inBar === 4 || inBar === 5) kick(t, inBar === 5 ? 0.6 : 1);
    if (inBar === 2 || inBar === 6) snare(t, 1);
    hat(t, inBar % 2 ? 0.55 : 1);
    if (inBar % 2 === 0) bassNote(CHORDS[ch].bass, t, e8 * 1.8, 1);
  },
  notify(ch, idx) { this.current = ch; this.listeners.forEach(fn => fn(ch, idx)); },
};

/* ============================================================
   FRETBOARD (SVG)
   ============================================================ */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) if (attrs[k] != null && attrs[k] !== '') e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const allFretboards = new Set();

class Fretboard {
  constructor(maxFret = 22) {
    this.maxFret = maxFret; this.dots = new Map(); this.notes = []; this.live = true;
    const nutX = 64, fw = 54, top = 24, sp = 33;
    this.g = {nutX, fw, top, sp};
    const W = nutX + maxFret * fw + 18, H = top + 5 * sp + 34;
    this.wrap = document.createElement('div'); this.wrap.className = 'fbwrap';
    const svg = this.svg = svgEl('svg', {class:'fb', width:W, height:H, viewBox:`0 0 ${W} ${H}`});
    this.wrap.appendChild(svg);
    svgEl('rect', {x:nutX, y:top - 10, width:maxFret * fw, height:5 * sp + 20, fill:'#fff', rx:0}, svg);
    const midY = top + 2.5 * sp;
    [3, 5, 7, 9, 15, 17, 19, 21].filter(f => f <= maxFret).forEach(f => svgEl('circle', {cx:this.x(f), cy:midY, r:6, fill:'#d4d4d4'}, svg));
    if (maxFret >= 12) { svgEl('circle', {cx:this.x(12), cy:top + 1.5 * sp, r:6, fill:'#d4d4d4'}, svg); svgEl('circle', {cx:this.x(12), cy:top + 3.5 * sp, r:6, fill:'#d4d4d4'}, svg); }
    for (let f = 1; f <= maxFret; f++) {
      const x = nutX + f * fw; svgEl('line', {x1:x, y1:top - 10, x2:x, y2:top + 5 * sp + 10, stroke:'#3a3a3a', 'stroke-width':1.6}, svg);
      const inlay = [3, 5, 7, 9, 12, 15, 17, 19, 21].includes(f);
      const t = svgEl('text', {x:this.x(f), y:top + 5 * sp + 26, fill:inlay ? '#111' : '#555', 'font-size':inlay ? 14 : 12, 'font-weight':inlay ? 900 : 400, 'font-family':'Lato,sans-serif', 'text-anchor':'middle'}, svg); t.textContent = f;
    }
    svgEl('rect', {x:nutX - 5, y:top - 10, width:6, height:5 * sp + 20, fill:'#26282d'}, svg);
    for (let s = 1; s <= 6; s++) {
      svgEl('line', {x1:nutX - 30, y1:this.y(s), x2:nutX + maxFret * fw, y2:this.y(s), stroke:'#3a3a3a', 'stroke-width':0.9 + (s - 1) * 0.3}, svg);
      const t = svgEl('text', {x:8, y:this.y(s) + 4, fill:'#555', 'font-size':11, 'font-family':'Lato,sans-serif'}, svg); t.textContent = s + ' ' + ['e','B','G','D','A','E'][s - 1];
    }
    this.dotLayer = svgEl('g', {}, svg);
    this.ghostLayer = svgEl('g', {class:'ghost'}, svg);
    allFretboards.add(this);
  }
  x(f) { return f === 0 ? this.g.nutX - 22 : this.g.nutX + (f - 0.5) * this.g.fw; }
  y(s) { return this.g.top + (s - 1) * this.g.sp; }
  label(n) {
    const mode = settings.labels;
    if (mode === 'iv') return n.iv;
    if (mode === 'note') return n.name;
    if (mode === 'finger') return n.finger || '';
    return '';
  }
  setNotes(list, opts = {}) {
    this.notes = list; this.dots.clear(); this.dotLayer.innerHTML = '';
    for (const n of list) {
      const g = svgEl('g', {class:'dot ' + (n.cls || '')}, this.dotLayer);
      svgEl('circle', {cx:this.x(n.f), cy:this.y(n.s), r:13, class:n.color ? '' : (n.ivc ? 'iv-' + n.ivc : ivClass(n.iv)), fill:n.color || null}, g);
      const t = svgEl('text', {x:this.x(n.f), y:this.y(n.s)}, g); t.textContent = this.label(n);
      g.addEventListener('click', () => { pluck(n.midi); if (settings.mouse) emitNote(n.midi, 'mouse'); });
      this.dots.set(n.s + '-' + n.f, {g, n});
    }
  }
  setCapo(f) {
    if (this.capoEl) { this.capoEl.remove(); this.capoEl = null; }
    if (!f) return;
    const x = this.g.nutX + (f - 0.5) * this.g.fw + this.g.fw * 0.28;
    this.capoEl = svgEl('rect', {x:x - 5, y:this.g.top - 14, width:10, height:5 * this.g.sp + 28, rx:4, fill:'#555', opacity:.85}, this.svg);
    this.svg.insertBefore(this.capoEl, this.dotLayer);
  }
  relabel() { this.dots.forEach(({g, n}) => { g.querySelector('text').textContent = this.label(n); }); }
  state(s, f, cls, on = true) { const d = this.dots.get(s + '-' + f); if (d) d.g.classList.toggle(cls, on); }
  clearState(...classes) { this.dots.forEach(({g}) => g.classList.remove(...classes)); }
  flash(m) {
    if (!this.live || !this.wrap.isConnected) return;
    let spots = [];
    this.dots.forEach(({n}) => { if (n.midi === m && !n.cls?.includes('faint')) spots.push([n.s, n.f]); });
    if (!spots.length) for (let s = 1; s <= 6; s++) { const f = m - OPEN[s]; if (f >= 0 && f <= this.maxFret) spots.push([s, f]); }
    const col = (this.scalePcs ? this.scalePcs.includes(pc(m)) : inScale(m)) ? 'var(--good)' : 'var(--bad)';
    spots.forEach(([s, f]) => {
      const c = svgEl('circle', {cx:this.x(f), cy:this.y(s), r:17, fill:'none', stroke:col, 'stroke-width':3, opacity:1}, this.ghostLayer);
      c.animate([{opacity:1, r:13}, {opacity:0, r:22}], {duration:700, easing:'ease-out'}).onfinish = () => c.remove();
    });
  }
}
noteListeners.add(m => allFretboards.forEach(fb => fb.flash(m)));
function relabelAll() { allFretboards.forEach(fb => fb.relabel()); }

function legend() {
  return `<div class="legend">${['R','♭3','4','5','♭7'].map(iv => `<span><i class="${ivClass(iv)}"></i>${iv} ${iv === 'R' ? '(A)' : ''}${{'♭3':'(C)','4':'(D)','5':'(E)','♭7':'(G)'}[iv] || ''}</span>`).join('')}</div>`;
}
function fbBlock(fb) { const d = document.createElement('div'); d.className = 'fbsticky'; d.appendChild(labelBar(fb)); d.appendChild(fb.wrap); return d; }
function labelBar(fb) {
  const bar = document.createElement('div'); bar.className = 'fbbar';
  bar.innerHTML = `Labels: <button class="small" data-l="iv">Intervals</button><button class="small" data-l="note">Notes</button><button class="small" data-l="finger">Fingers</button><button class="small" data-l="none">Blank</button> <span class="exlegend"><i class="lg-now"></i>play now <i class="lg-next"></i>next <i class="lg-in"></i>in this exercise <i class="lg-hit"></i>played</span><span style="margin-left:8px">Click a dot to hear it.</span>`;
  const upd = () => bar.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === settings.labels));
  bar.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { settings.labels = b.dataset.l; saveSettings(); relabelAll(); document.querySelectorAll('.fbbar').forEach(x => x._upd && x._upd()); });
  bar._upd = upd; upd();
  return bar;
}

/* ============================================================
   EXERCISE ENGINE
   ============================================================ */
let activeEx = null;
noteListeners.add((m, src) => { if (activeEx) activeEx.handle(m); });

function matches(m, t) {
  if (t.alts && t.alts.includes(m)) return true;
  if (t.pcOnly) return pc(m) === pc(t.midi);
  if (m === t.midi) return true;
  return settings.octave === 'lenient' && pc(m) === pc(t.midi) && Math.abs(m - t.midi) === 12;
}

function starStr(n) { return n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '☆☆☆'; }

/* def: {id, title, desc, fb, build: () => targets[], showPattern: () => notes[] (optional), memory: bool} */
function exerciseCard(def) {
  const el = document.createElement('div'); el.className = 'ex';
  const best = progress[def.id];
  el.innerHTML = `<div class="top"><span class="ttl">${def.title}</span>
      <button class="small primary go">Start</button><button class="small demo" title="Hear the exercise">▶ Listen</button>
      <button class="small tabbtn" title="Show the exercise as tab">Tab</button>
      <span class="stars">${best ? starStr(best.stars) + (best.time ? ` <small style="color:var(--muted)">${best.time.toFixed(1)}s</small>` : '') : starStr(0)}</span></div>
    <div class="desc">${def.desc}</div>
    <div class="run"><div class="prompt"></div><div class="prog"><i></i></div><div class="feedback"></div><div class="tabview"></div></div>`;
  const q = s => el.querySelector(s);
  const ex = {def, el, targets:[], i:0, mistakes:0, t0:0, running:false};
  ex.render = () => {
    const t = ex.targets[ex.i];
    q('.prog i').style.width = (ex.i / ex.targets.length * 100) + '%';
    if (!t) return;
    const mem = def.memory || settings.memory;
    const where = t.s && !mem ? `<span class="hint"> · string ${t.s}, fret ${t.f}</span>` : (t.hint ? `<span class="hint"> · ${t.hint}</span>` : '');
    q('.prompt').innerHTML = `<span style="color:var(--muted);font-size:14px">${ex.i + 1}/${ex.targets.length}</span> &nbsp;${t.prompt || `Play <span class="tag ${t.ivc ? 'iv-' + t.ivc : ivClass(t.iv)}">${t.iv}</span> ${t.name}`}${where}`;
    const tv = q('.tabview');
    tv.innerHTML = ex.showTab ? tabHTML(ex.targets, ex.i) : '';
    if (def.fb && t.show) def.fb.setNotes(t.show);
    if (def.fb) {
      def.fb.clearState('target', 'next');
      if (!mem) {
        if (t.s) def.fb.state(t.s, t.f, 'target');
        const n2 = ex.targets[ex.i + 1];
        if (n2 && n2.s && !(n2.s === t.s && n2.f === t.f)) def.fb.state(n2.s, n2.f, 'next');
      }
    }
  };
  ex.start = () => {
    if (activeEx && activeEx !== ex) activeEx.stop();
    activeEx = ex;
    ex.targets = def.build(); ex.i = 0; ex.mistakes = 0; ex.t0 = 0; ex.running = true;
    if (def.fb) {
      if (def.pattern) def.fb.setNotes(def.pattern());
      def.fb.clearState('target', 'next', 'hit', 'miss', 'inex');
      ex.targets.forEach(t => { if (t.s) def.fb.state(t.s, t.f, 'inex'); });
      if (def.memory || settings.memory) def.fb.dots.forEach(({g, n}) => { if (ex.targets.some(t => t.s === n.s && t.f === n.f)) g.classList.add('hidden'); });
    }
    el.classList.add('active'); el.classList.remove('finished');
    q('.go').textContent = 'Stop';
    q('.feedback').className = 'feedback'; q('.feedback').textContent = analyser ? 'Listening…' : (settings.mouse ? 'Mouse input is on — click the dots.' : 'Connect your guitar first (button at the top).');
    ex.render();
    el.scrollIntoView({block:'nearest', behavior:'smooth'});
  };
  ex.stop = () => {
    ex.running = false; if (activeEx === ex) activeEx = null;
    el.classList.remove('active'); q('.go').textContent = 'Start';
    if (def.fb) { def.fb.clearState('target', 'next', 'hidden', 'inex'); }
  };
  ex.handle = m => {
    if (!ex.running) return;
    const t = ex.targets[ex.i];
    // ignore a ringing/double-triggered repeat of the note just hit
    if (ex.lastHit === m && performance.now() - ex.lastHitT < 450 && !matches(m, t)) return;
    if (matches(m, t)) {
      if (!ex.t0) ex.t0 = performance.now();
      ex.lastHit = m; ex.lastHitT = performance.now();
      if (def.fb && t.s) { def.fb.state(t.s, t.f, 'hidden', false); def.fb.state(t.s, t.f, 'hit'); }
      ex.i++;
      q('.feedback').className = 'feedback good'; q('.feedback').textContent = `✓ ${octName(m)}`;
      if (ex.i >= ex.targets.length) ex.finish(); else ex.render();
    } else {
      ex.mistakes++;
      q('.feedback').className = 'feedback bad';
      const off = pc(m) === pc(t.midi) ? ' — right note, wrong octave' : '';
      q('.feedback').textContent = `✗ You played ${octName(m)} (${ivOf(m)})${off}. Mistakes: ${ex.mistakes}`;
    }
  };
  ex.finish = () => {
    const secs = ex.t0 ? (performance.now() - ex.t0) / 1000 : 0;
    const allow = Math.max(1, Math.round(ex.targets.length * 0.1));
    const stars = ex.mistakes === 0 ? 3 : ex.mistakes <= allow ? 2 : 1;
    ex.stop(); el.classList.add('finished');
    q('.prog i').style.width = '100%';
    q('.prompt').innerHTML = `Done! ${starStr(stars)} <span class="hint">${ex.mistakes} mistake${ex.mistakes === 1 ? '' : 's'} · ${secs.toFixed(1)}s</span>`;
    q('.feedback').className = 'feedback good'; q('.feedback').textContent = stars === 3 ? 'Clean run. Try it in Memory mode or with the metronome faster.' : 'Run it again until it is clean — accuracy first, then speed.';
    const prev = progress[def.id] || {stars:0};
    progress[def.id] = {stars:Math.max(prev.stars, stars), time:prev.time ? (stars === 3 ? Math.min(prev.time, secs) : prev.time) : (stars === 3 ? secs : 0)};
    if (!progress[def.id].time) delete progress[def.id].time;
    saveProgress();
    q('.stars').innerHTML = starStr(progress[def.id].stars) + (progress[def.id].time ? ` <small style="color:var(--muted)">${progress[def.id].time.toFixed(1)}s</small>` : '');
    renderNav();
  };
  ex.showTab = !!def.showTab;
  q('.tabbtn').classList.toggle('on', ex.showTab);
  q('.tabbtn').onclick = () => { ex.showTab = !ex.showTab; q('.tabbtn').classList.toggle('on', ex.showTab); if (ex.running) ex.render(); };
  if (def.noTab) q('.tabbtn').style.display = 'none';
  q('.go').onclick = () => { ensureCtx(); ex.running ? ex.stop() : ex.start(); };
  q('.demo').onclick = () => {
    ensureCtx();
    const ts = def.build(), gap = 60 / settings.bpm;
    ts.forEach((t, i) => pluck(t.midi, ctx.currentTime + 0.05 + i * gap, 0.45));
    if (def.fb && def.pattern && !ex.running) def.fb.setNotes(def.pattern());
    ts.forEach((t, i) => setTimeout(() => { if (def.fb && t.s) { def.fb.clearState('target'); def.fb.state(t.s, t.f, 'target'); } }, (0.05 + i * gap) * 1000));
    setTimeout(() => { if (def.fb && !ex.running) def.fb.clearState('target'); }, (0.1 + ts.length * gap) * 1000);
  };
  exerciseRegistry.push(def.id);
  return el;
}
let exerciseRegistry = [];
// Tab rendering for any list of targets with string/fret; the current note is highlighted
function tabHTML(targets, cur) {
  const cols = targets.map((t, i) => t.s ? {s:t.s, txt:String(t.f), i} : null).filter(Boolean);
  if (!cols.length) return '';
  const lines = {1:'e|-',2:'B|-',3:'G|-',4:'D|-',5:'A|-',6:'E|-'};
  cols.forEach(c => {
    for (let s = 1; s <= 6; s++) {
      const w = c.txt.length;
      const cell = s === c.s ? c.txt : '-'.repeat(w);
      lines[s] += (c.i === cur && s === c.s ? `<b class="cur">${cell}</b>` : c.i < cur && s === c.s ? `<span class="done">${cell}</span>` : cell) + '--';
    }
  });
  return '<pre class="tab">' + [1,2,3,4,5,6].map(s => lines[s] + '|').join('\n') + '</pre>';
}

// helpers that produce target lists
const asc = notes => notes.map(n => ({...n}));
const desc = notes => notes.slice().reverse().map(n => ({...n}));
function rootToRoot(notes) {
  const first = notes.findIndex(n => n.iv === 'R');
  let last = -1; notes.forEach((n, i) => { if (n.iv === 'R') last = i; });
  const up = notes.slice(first, last + 1);
  return [...up, ...up.slice(0, -1).reverse()].map(n => ({...n}));
}
const roots = notes => notes.filter(n => n.iv === 'R').map(n => ({...n}));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ============================================================
   QUIZ (multiple choice)
   ============================================================ */
function quiz(id, questions) {
  const el = document.createElement('div'); el.className = 'card quiz';
  const prev = progress[id];
  el.innerHTML = `<div class="top" style="display:flex;align-items:center"><b>Quick check</b><span class="stars" style="margin-left:auto;color:var(--accent)">${prev ? starStr(prev.stars) : starStr(0)}</span></div>`;
  let answered = 0, right = 0;
  questions.forEach(q => {
    const d = document.createElement('div'); d.className = 'q';
    d.innerHTML = `<div>${q.q}</div><div class="opts"></div><div class="feedback"></div>`;
    shuffle(q.opts.map((o, i) => [o, i])).forEach(([o, i]) => {
      const b = document.createElement('button'); b.className = 'small'; b.textContent = o;
      b.onclick = () => {
        if (d.dataset.done) return; d.dataset.done = 1; answered++;
        const ok = i === 0; if (ok) right++;
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) d.querySelectorAll('button').forEach(x => { if (x.textContent === q.opts[0]) x.classList.add('right'); });
        const fb = d.querySelector('.feedback'); fb.className = 'feedback ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? '✓ ' : '✗ ') + (q.why || '');
        if (answered === questions.length) {
          const stars = right === questions.length ? 3 : right >= questions.length * 0.7 ? 2 : 1;
          progress[id] = {stars:Math.max(stars, (progress[id] || {}).stars || 0)}; saveProgress(); renderNav();
          el.querySelector('.stars').textContent = starStr(progress[id].stars);
          const r = document.createElement('div'); r.className = 'feedback good'; r.innerHTML = `<b>${right}/${questions.length}</b> correct. <button class="small">Retry</button>`;
          r.querySelector('button').onclick = () => { const n = quiz(id, questions); el.replaceWith(n); };
          el.appendChild(r);
        }
      };
      d.querySelector('.opts').appendChild(b);
    });
    el.appendChild(d);
  });
  exerciseRegistry.push(id);
  return el;
}

/* ============================================================
   CHAPTERS
   ============================================================ */
const CHAPTERS = [
  {id:'setup', sect:'Start', title:'Setup & tuner', render:chSetup},
  {id:'theory', sect:'Learn', title:'1 · Building the scale', render:chTheory},
  {id:'p1', title:'2 · Position 1', render:() => chPosition(1)},
  {id:'p2', title:'3 · Position 2', render:() => chPosition(2)},
  {id:'p3', title:'4 · Position 3', render:() => chPosition(3)},
  {id:'p4', title:'5 · Position 4', render:() => chPosition(4)},
  {id:'p5', title:'6 · Position 5', render:() => chPosition(5)},
  {id:'neck', title:'7 · The whole neck', render:chNeck},
  {id:'ext', title:'8 · Extensions', render:chExtensions},
  {id:'music', sect:'Play', title:'9 · Making music', render:chMusic},
  {id:'jam', title:'10 · Jam room', render:chJam},
  {id:'final', title:'11 · Final challenge', render:chFinal},
];
const chapterExercises = {}; // chapter id -> exercise ids (filled on first render pass)
let currentChapter = store.get('chapter', 'setup');

function renderNav() {
  if (typeof renderLibraryNav === 'function') return renderLibraryNav();
  const nav = document.getElementById('nav');
  let html = '', lastSect = '';
  CHAPTERS.forEach(c => {
    if (c.sect && c.sect !== lastSect) { html += `<div class="sect">${c.sect}</div>`; lastSect = c.sect; }
    const ids = chapterExercises[c.id] || [];
    const done = ids.filter(id => progress[id]).length;
    const badge = ids.length ? `<small class="${done === ids.length ? 'done' : ''}">${done}/${ids.length}</small>` : '';
    html += `<a href="#${c.id}" class="${c.id === currentChapter ? 'active' : ''}">${c.title}${badge}</a>`;
  });
  nav.innerHTML = html;
}
function show(id) {
  if (!id.startsWith('L/') && !/^songs(\/|$)/.test(id) && !CHAPTERS.find(c => c.id === id)) id = 'setup';
  if (activeEx) activeEx.stop();
  if (typeof songPageCleanup === 'function' && songPageCleanup) { songPageCleanup(); songPageCleanup = null; }
  allFretboards.clear();
  tunerUpdate = null; jamHandler && noteListeners.delete(jamHandler); jamHandler = null;
  Seq.listeners.clear();
  currentChapter = id; store.set('chapter', id);
  const main = document.getElementById('main'); main.innerHTML = '';
  exerciseRegistry = [];
  if (id.startsWith('L/')) {
    renderLessonRoute(main, id);
  } else if (/^songs(\/|$)/.test(id)) {
    renderSongsRoute(main, id);
  } else {
    TONAL = null;
    CHAPTERS.find(c => c.id === id).render(main);
    chapterExercises[id] = exerciseRegistry.slice();
    layoutColumns(main);
    const ph = main.querySelector('.pagehead');
    if (ph && chapterExercises[id].length) {
      const ch = CHAPTERS.find(c => c.id === id);
      ph.appendChild(restartButton(() => chapterExercises[id], ch.title.replace(/^\d+ · /, '')));
    }
  }
  renderNav(); placeGateMarks();
  pinFretboard(main);
  window.scrollTo(0, 0);
}

// Tablet / narrower screens: lift the page's fretboard to just under the title and keep it
// on screen while the lesson text and exercises scroll underneath.
const PIN_MQ = matchMedia('(max-width:1600px)');
function pinFretboard(main) {
  if (!PIN_MQ.matches) return;
  const fbs = main.querySelector('.fbsticky');
  if (!fbs || fbs.classList.contains('songfb')) return;
  const head = main.querySelector('.pagehead');
  const anchor = head && head.parentNode === main ? head.nextSibling : main.firstChild;
  main.insertBefore(fbs, anchor);
  fbs.classList.add('pinned');
}
PIN_MQ.addEventListener('change', () => show(currentChapter));
// pre-count exercises per chapter so the nav badges are right from the start
function precount() {
  const keep = document.getElementById('main');
  const scratch = document.createElement('div');
  CHAPTERS.forEach(c => { exerciseRegistry = []; try { c.render(scratch); } catch (e) { console.error(e); } chapterExercises[c.id] = exerciseRegistry.slice(); scratch.innerHTML = ''; });
  allFretboards.clear(); Seq.listeners.clear(); tunerUpdate = null; if (jamHandler) noteListeners.delete(jamHandler); jamHandler = null;
}
window.addEventListener('hashchange', () => show(location.hash.slice(1)));

// Ultrawide layout: lesson text on the left, fretboard + exercises on the right
function layoutColumns(main) {
  const kids = [...main.children];
  kids.forEach(k => { if (k.querySelector && k.querySelector(':scope > h2')) k.classList.add('pagehead'); });
  const isWorkStart = k => k.classList.contains('fbsticky') || (k.querySelector && k.querySelector('.fbsticky, #playBtn'));
  if (!kids.some(isWorkStart)) return;
  const cols = document.createElement('div'); cols.className = 'cols';
  const L = document.createElement('div'); L.className = 'lesson';
  const W = document.createElement('div'); W.className = 'work';
  cols.append(L, W);
  let work = false, grid = null;
  kids.forEach(k => {
    if (!work && isWorkStart(k)) work = true;
    const toLesson = !work || k.classList.contains('quiz') || k.classList.contains('navrow');
    if (toLesson) { L.appendChild(k); return; }
    if (k.classList.contains('ex')) { if (!grid) { grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid); } grid.appendChild(k); }
    else { grid = null; W.appendChild(k); }
  });
  main.appendChild(cols);
}
function h(html) { const d = document.createElement('div'); d.innerHTML = html; return d; }
function navButtons(main) {
  const i = CHAPTERS.findIndex(c => c.id === currentChapter);
  const d = h(`<div class="row" style="margin-top:30px">${i > 0 ? `<a href="#${CHAPTERS[i - 1].id}"><button>← ${CHAPTERS[i - 1].title}</button></a>` : ''}<span style="flex:1"></span>${i < CHAPTERS.length - 1 ? `<a href="#${CHAPTERS[i + 1].id}"><button class="primary">${CHAPTERS[i + 1].title} →</button></a>` : (typeof LESSON_BY_ID !== 'undefined' && LESSON_BY_ID['major-pentatonic-scale'] ? `<a href="#L/major-pentatonic-scale/0"><button class="primary">Next lesson: Major Pentatonic Scale →</button></a>` : '')}</div>`);
  d.classList.add('navrow'); main.appendChild(d);
}

/* ---------- Setup ---------- */
let tunerUpdate = null, onDevicesChanged = null;
function chSetup(main) {
  main.appendChild(h(`<h2>Setup & tuner</h2><p class="sub">Get your guitar talking to the app through your M-Audio interface, then tune up.</p>
  <div class="grid2">
    <div class="card"><h3 style="margin-top:0">1 · Hook up</h3>
      <ul class="facts">
        <li>Plug the guitar into the interface's <b>instrument / Hi-Z input</b> (on an M-Track or AIR-series unit, flip that input's switch to <b>Inst</b>/guitar).</li>
        <li>Connect the interface by USB. Make sure no DAW is holding it open in exclusive (ASIO) mode.</li>
        <li>Turn up the input gain until hard strums light the level meter well past the white line but never into the red.</li>
        <li>Hear yourself through the interface's <b>direct monitor</b> knob — it has zero delay. The app's own monitor below is optional and lags a little.</li>
        <li>Use Chrome or Edge. Allow microphone access when asked (the browser calls every audio input a "microphone").</li>
      </ul>
    </div>
    <div class="card"><h3 style="margin-top:0">2 · Input</h3>
      <div class="row"><button class="primary" id="enableBtn">Enable guitar input</button></div>
      <div class="row"><label>Device</label><select id="devSel" style="max-width:320px"><option value="">(enable input first)</option></select></div>
      <div class="row"><label>Channel</label><select id="chSel"><option value="auto">Auto — follow whichever input the guitar is on</option><option value="L">Input 1 / Left only</option><option value="R">Input 2 / Right only</option><option value="mix">Both (mix)</option></select></div>
      <div class="row" style="gap:6px"><label style="min-width:62px">Input 1</label><div class="meter" style="flex:1;height:10px"><i id="lvlIn1"></i></div></div>
      <div class="row" style="gap:6px"><label style="min-width:62px">Input 2</label><div class="meter" style="flex:1;height:10px"><i id="lvlIn2"></i></div></div>
      <pre id="diag" class="diag">Diagnostics appear here once the guitar is connected.</pre>
      <div class="note" style="margin-top:2px">Listening on: <b id="liveCh">–</b>. Strum and watch which bar moves. On an M-Track <b>Solo</b> the guitar (instrument) jack is <b>input 2</b>; on a <b>Duo</b> set that input's switch to <b>Inst</b>.</div>
      <div class="row"><label>Input boost</label><input type="range" id="gainR" min="0.5" max="10" step="0.1" style="width:160px"><span id="gainV"></span></div>
      <div class="row"><label>Note gate</label><input type="range" id="gateR" min="0.002" max="0.08" step="0.001" style="width:160px"><span id="gateV"></span></div>
      <div class="meter" style="width:100%;height:14px;margin:6px 0"><i id="lvlBig"></i><b id="gateBig" style="height:18px"></b></div>
      <div class="note">Notes are only detected above the gate (white line). Raise it if string noise or hum triggers wrong notes; lower it if quiet notes are missed.</div>
      <div class="row"><label>App monitor</label><input type="range" id="monR" min="0" max="1" step="0.05" style="width:160px"></div>
    </div>
  </div>
  <div class="card"><h3 style="margin-top:0">3 · Tune</h3>
    <div class="tuner"><div class="big" id="tnNote">–</div><div class="scale"><div class="needle" id="tnNeedle"></div></div><div id="tnTxt" style="color:var(--muted)">Play a single open string</div></div>
    <div class="row" style="justify-content:center">Reference: ${[6,5,4,3,2,1].map(s => `<button class="small" data-ref="${OPEN[s]}">${s}: ${octName(OPEN[s])}</button>`).join('')}</div>
  </div>
  <div class="card"><h3 style="margin-top:0">4 · Preferences</h3>
    <div class="row"><label>Guitar tuning</label><select id="tuneSel"><option value="0">Standard (E A D G B E)</option><option value="-1">E♭ — half step down</option></select>
      <span class="note" style="margin:0">Exercises are graded by fret position, so they work in either tuning.</span></div>
    <div class="row"><label>Octave matching</label><select id="octSel"><option value="strict">Strict — exact pitch (recommended)</option><option value="lenient">Lenient — accept one octave off</option></select></div>
    <div class="row"><label><input type="checkbox" id="memChk"> Memory mode — hide the target dot, show only the interval</label></div>
    <div class="row"><label><input type="checkbox" id="mouseChk"> Mouse input — clicking a fretboard dot counts as playing it (for trying the app without a guitar)</label></div>
    <div class="row"><label>Re-pluck sensitivity</label><input type="range" id="onR" min="1.2" max="2.5" step="0.05" style="width:160px"><span class="note" style="margin:0">Lower = repeated notes on the same fret register more easily.</span></div>
    <div class="row"><b>Backup</b><button class="small primary" id="expProg">Export progress…</button><button class="small" id="impProg">Import progress…</button><button class="small" id="resetProg">Reset all progress</button></div>
    <div class="note" id="bkNote">Saves every star, best time, lesson position and setting to one small .json file. Keep it in your project folder; import it after clearing the browser or on another computer.</div>
  </div>`));
  const $ = id => main.querySelector('#' + id);
  const fillDevices = async () => {
    try {
      const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
      const sel = $('devSel'); if (!sel) return;
      sel.innerHTML = devs.map(d => `<option value="${d.deviceId}">${d.label || 'Input ' + d.deviceId.slice(0, 6)}</option>`).join('');
      sel.value = settings.deviceId;
    } catch (e) {}
  };
  onDevicesChanged = fillDevices;
  $('enableBtn').onclick = async () => { await connectPreferred(); fillDevices(); };
  $('devSel').onchange = e => { store.set('pickedDevice', true); connectGuitar(e.target.value); };
  $('chSel').value = settings.channel; $('chSel').onchange = e => { settings.channel = e.target.value; saveSettings(); routeChannel(); };
  const gr = $('gainR'); gr.value = settings.gain; $('gainV').textContent = settings.gain + '×';
  gr.oninput = () => { settings.gain = +gr.value; $('gainV').textContent = settings.gain.toFixed(1) + '×'; if (inGain) inGain.gain.value = settings.gain; saveSettings(); };
  const gt = $('gateR'); gt.value = settings.gate; $('gateV').textContent = settings.gate.toFixed(3);
  gt.oninput = () => { settings.gate = +gt.value; $('gateV').textContent = settings.gate.toFixed(3); placeGateMarks(); saveSettings(); };
  const mr = $('monR'); mr.value = settings.monitor; mr.oninput = () => { settings.monitor = +mr.value; if (monitorGain) monitorGain.gain.value = settings.monitor; saveSettings(); };
  const onr = $('onR'); onr.value = settings.onsetRatio; onr.oninput = () => { settings.onsetRatio = +onr.value; saveSettings(); };
  $('tuneSel').value = String(settings.tuneOff || 0); $('tuneSel').onchange = e => { settings.tuneOff = +e.target.value; saveSettings(); };
  $('octSel').value = settings.octave; $('octSel').onchange = e => { settings.octave = e.target.value; saveSettings(); };
  $('memChk').checked = settings.memory; $('memChk').onchange = e => { settings.memory = e.target.checked; saveSettings(); };
  $('mouseChk').checked = settings.mouse; $('mouseChk').onchange = e => { settings.mouse = e.target.checked; saveSettings(); };
  $('expProg').onclick = exportProgress; $('impProg').onclick = importProgress;
  const last = store.get('lastExport', null); if (last) $('bkNote').innerHTML += ` <b>Last export: ${new Date(last).toLocaleString()}</b>.`;
  $('resetProg').onclick = () => { if (confirm('Reset all stars and times?')) { for (const k in progress) delete progress[k]; saveProgress(); renderNav(); } };
  main.querySelectorAll('[data-ref]').forEach(b => b.onclick = () => pluck(+b.dataset.ref, 0, 0.6));
  if (analyser) fillDevices();
  tunerUpdate = (m, cents) => {
    const n = document.getElementById('tnNote'); if (!n) return;
    if (m == null) { n.textContent = '–'; return; }
    n.textContent = octName(m);
    document.getElementById('tnNeedle').style.left = (50 + Math.max(-50, Math.min(50, cents))) + '%';
    const s = Object.keys(OPEN).find(k => OPEN[k] === m);
    document.getElementById('tnTxt').textContent = (Math.abs(cents) < 5 ? 'In tune ' : cents < 0 ? 'Flat — tighten ' : 'Sharp — loosen ') + (s ? `(string ${s})` : '') + ` ${cents >= 0 ? '+' : ''}${cents.toFixed(0)}¢`;
  };
  navButtons(main);
}

/* ---------- Theory ---------- */
function chTheory(main) {
  main.appendChild(h(`<h2>Building the scale</h2>
  <p class="sub">Five notes — A, C, D, E, G — and the shapes that hold them. Everything later builds on this page.</p>
  <div class="card">
    <p>Start from <b>A natural minor</b>: seven notes, A B C D E F G, with no sharps or flats. Its whole/half-step pattern is <b>W–H–W–W–H–W–W</b>.</p>
    <div class="strip">
      ${[['A','1'],['B','2'],['C','♭3'],['D','4'],['E','5'],['F','♭6'],['G','♭7'],['A','1']].map(([n, iv], i, arr) => {
        const step = ['W','H','W','W','H','W','W'][i];
        return `<div class="nt ${n === 'B' || n === 'F' ? 'removed' : ''}">${n}<small>${iv}</small></div>${i < arr.length - 1 ? `<span class="st">${step}</span>` : ''}`;
      }).join('')}
    </div>
    <p>Drop the <b>2nd (B)</b> and the <b>6th (F)</b> and you are left with the minor pentatonic. Those two notes are the ones that form the scale's half steps, so removing them leaves a scale with no clashing notes — that is why it sounds good over almost anything in the key.</p>
    <p>The formula is <b>1 – ♭3 – 4 – 5 – ♭7</b>. It is the same for every minor pentatonic; only the root changes. Move every shape in this app up two frets and you are in B minor.</p>
    ${legend()}
    <p class="note">On the neck the scale breaks into <b>five overlapping positions</b>. Each one is a box you can play without moving your hand much, and the A roots are your landmarks for finding your place.</p>
  </div>`));
  const fb = new Fretboard(22);
  fb.setNotes(allScaleNotes(22));
  main.appendChild(h('<h3>All A minor pentatonic notes, frets 0–22</h3><p class="sub">Play anything — notes light up green if they are in the scale, red if not.</p>'));
  main.appendChild(fbBlock(fb));
  main.appendChild(h('<h3>Exercises</h3>'));
  const five = [45, 48, 50, 52, 55].map(m => ({midi:m, iv:ivOf(m), name:noteName(m), pcOnly:true, hint:'any octave, anywhere'}));
  main.appendChild(exerciseCard({id:'th-five', title:'Say hello to the five notes', desc:'Play A, C, D, E, G in order — any octave, any string. You are learning the sound and the names.', fb, build:() => five}));
  main.appendChild(exerciseCard({id:'th-hunt', title:'Interval hunter', desc:'You get an interval; play the matching note anywhere on the neck. 10 random prompts.', fb,
    build:() => Array.from({length:10}, () => { const m = five[Math.floor(Math.random() * 5)]; return {...m, prompt:`Play the <span class="tag ${ivClass(m.iv)}">${m.iv}</span> of A`, hint:'any octave'}; })}));
  main.appendChild(exerciseCard({id:'th-roots', title:'Find every A', desc:'Play each A on the neck from low to high: open-position A up to the 17th fret. Pitch only — use whichever string you like.', fb,
    build:() => [45, 57, 69, 81].map(m => ({midi:m, iv:'R', name:'A', prompt:`Play <span class="tag iv-R">R</span> ${octName(m)}`, hint:{45:'5th string open / 6th string fret 5',57:'4th string fret 7 / 3rd string fret 2',69:'1st string fret 5 / 2nd string fret 10',81:'1st string fret 17'}[m]}))}));
  main.appendChild(quiz('th-quiz', [
    {q:'Which two notes of A natural minor are left out of the pentatonic?', opts:['B and F (the 2nd and 6th)','C and G','D and E','F and G'], why:'Removing the 2nd and 6th takes out both half steps.'},
    {q:'What is the minor pentatonic formula?', opts:['1 ♭3 4 5 ♭7','1 2 3 5 6','1 ♭3 5 ♭7','1 2 ♭3 4 5 ♭6 ♭7'], why:'1 2 3 5 6 is the major pentatonic; the last option is full natural minor.'},
    {q:'Step pattern of the natural minor scale?', opts:['W–H–W–W–H–W–W','W–W–H–W–W–W–H','H–W–W–W–H–W–W','W–H–W–H–W–W–W']},
    {q:'To play the same scale in B minor you would…', opts:['move every shape up 2 frets','learn new shapes','add a sharp to every note','start on the 5th string']},
  ]));
  navButtons(main);
}

/* ---------- Positions ---------- */
const POS_TEXT = {
  1: {lead:'The famous "box" — the shape most players learn first. It sits between frets 5 and 8.', facts:[
      'Roots: string 6 fret 5, string 4 fret 7 and string 1 fret 5. Together they make a triangle you can see at a glance.',
      'Root-finding trick: from the 6th-string root, skip over two strings and go up two frets to land on the next root (string 4, fret 7).',
      'The same shape returns an octave higher, starting on string 6 at fret 17 — every shape repeats 12 frets up.',
      'Fingering: index on fret 5, ring on fret 7, pinky on fret 8 — one finger per fret, no stretching.',
      'Practise starting and finishing on a root so your ear hears each note against home.'],},
  2: {lead:'Sits on frets 7–10 and joins onto the top edge of position 1.', facts:[
      'Shared with position 1: C on string 6, E on string 5, A on string 4, D on string 3, G on string 2 and C on string 1. Your hand only has to slide; half the notes are already familiar.',
      'Roots: string 4 fret 7 and string 2 fret 10 — an octave shape (two strings apart, three frets up).',
      'Basic fingering uses index, ring and pinky. To avoid shifting, use your <b>middle finger</b> for the fret-8 notes on strings 6, 2 and 1 (the "Fingers" labels show this version).'],},
  3: {lead:'Spans frets 9–13 — the only box that does not fit neatly under four fingers.', facts:[
      'Shared with position 2: D on string 6, G on string 5, C on string 4, E on string 3, A on string 2 and D on string 1.',
      'Roots: string 5 fret 12 and string 2 fret 10.',
      'A position shift is unavoidable. With index-led fingering you shift twice; put your <b>middle finger</b> on the fret-10 notes of strings 4, 5 and 6 and you only shift once (on the way to string 2).'],},
  4: {lead:'Frets 12–15 — a comfortable shape and a favourite for blues licks.', facts:[
      'Shared with position 3: E on string 6, A on string 5, D on string 4, G on string 3, C on string 2 and E on string 1.',
      'Roots: string 5 fret 12 and string 3 fret 14 — another octave shape.',
      'Fingering is straightforward. For the two notes on string 2 (frets 13 and 15) use middle and pinky.',
      'The same shape exists 12 frets lower at frets 0–3, using open strings.'],},
  5: {lead:'Frets 14–17 — the bridge that brings you back to position 1.', facts:[
      'Shared with position 4: G on string 6, C on string 5, E on string 4, A on string 3, D on string 2 and G on string 1.',
      'Its top edge is position 1 again an octave up: A, D, G, C, E, A across strings 6 → 1 at fret 17.',
      'Roots: string 6 fret 17, string 3 fret 14 and string 1 fret 17.',
      'Use <b>middle and pinky</b> on strings 6, 5, 2 and 1 (frets 15 and 17); index and pinky on strings 4 and 3 (frets 14 and 17).',
      'This shape also lives 12 frets lower, at frets 2–5, directly below position 1. The extensions chapter uses it there.'],},
};
function chPosition(p) { renderPosition(p, POS_TEXT[p]); }
function renderPosition(p, t) {
  const main = renderTarget();
  main.appendChild(h(`<h2>Position ${p} <span style="color:var(--muted);font-size:16px;font-weight:400">${POSITIONS[p].range}</span></h2><p class="sub">${t.lead}</p>
    <div class="card"><ul class="facts">${t.facts.map(f => `<li>${f}</li>`).join('')}</ul>${legend()}</div>`));
  const fb = new Fretboard(22);
  const notes = posNotes(p);
  const mine = new Set(notes.map(n => n.s + '-' + n.f));
  const pattern = () => [...allScaleNotes(22).filter(n => !mine.has(n.s + '-' + n.f)).map(n => ({...n, cls:'faint'})), ...notes];
  fb.setNotes(pattern());
  main.appendChild(fbBlock(fb));
  main.appendChild(h('<h3>Exercises</h3><p class="sub">Work top to bottom. Each one turns green when you nail a note; mistakes don\'t move you on.</p>'));
  const base = {fb, pattern};
  main.appendChild(exerciseCard({...base, id:`p${p}-roots`, title:'Roots first', desc:'Play every A in the shape, low to high. These are your anchors.', build:() => roots(notes)}));
  main.appendChild(exerciseCard({...base, id:`p${p}-up`, title:'Ascend', desc:'Every note from the lowest (string 6) to the highest (string 1).', build:() => asc(notes)}));
  main.appendChild(exerciseCard({...base, id:`p${p}-down`, title:'Descend', desc:'Back down from string 1 to string 6.', build:() => desc(notes)}));
  main.appendChild(exerciseCard({...base, id:`p${p}-r2r`, title:'Root to root and back', desc:'Start on the lowest A, climb to the highest A, return to where you started. Listen to how each note pulls toward the root.', build:() => rootToRoot(notes)}));
  if (p > 1) {
    const sh = sharedNotes(p - 1, p);
    main.appendChild(exerciseCard({...base, id:`p${p}-link`, title:`Link from position ${p - 1}`, desc:`The six notes position ${p - 1} and position ${p} share, string 6 → 1. These are the "hinges" between the boxes.`, build:() => sh.map(n => ({...n}))}));
  }
  if (p === 5) {
    const top = notes.filter(n => n.f === 17);
    main.appendChild(exerciseCard({...base, id:'p5-loop', title:'Back to position 1', desc:'Fret 17 across all six strings — that is the root-position shape (position 1) again, one octave up.', build:() => top.sort((a, b) => b.s - a.s).map(n => ({...n}))}));
  }
  main.appendChild(exerciseCard({...base, id:`p${p}-mem`, memory:true, title:'Memory run', desc:'Ascend then descend with the dots hidden. Only the interval names guide you.', build:() => [...asc(notes), ...desc(notes).slice(1)]}));
  const quizzes = {
    1:[{q:'Where is the 6th-string root of position 1?', opts:['Fret 5','Fret 3','Fret 7','Fret 8']},
       {q:'From that root, how do you find the next root?', opts:['Over two strings, up two frets','Over one string, up five frets','Same string, up 12 frets','Over three strings, back two frets']}],
    2:[{q:'Which finger can take the fret-8 notes to avoid a shift?', opts:['Middle','Index','Ring','Thumb']},
       {q:'Position 2 roots are on…', opts:['String 4 fret 7 and string 2 fret 10','String 6 fret 5 and string 1 fret 5','String 5 fret 12 and string 3 fret 14','String 6 fret 17 only']}],
    3:[{q:'How many shifts if you use the middle finger on strings 4–6?', opts:['One','None','Two','Three']},
       {q:'Position 3 roots are on strings…', opts:['5 and 2','6 and 4','4 and 1','6, 3 and 1']}],
    4:[{q:'Position 4 roots are on strings…', opts:['5 and 3','6 and 1','4 and 2','6, 3 and 1']},
       {q:'Which notes on string 2 use middle and pinky?', opts:['Frets 13 and 15','Frets 12 and 14','Frets 12 and 15','Frets 14 and 17']}],
    5:[{q:'Position 5 roots are on strings…', opts:['6, 3 and 1','5 and 3','4 and 2','5 and 2']},
       {q:'Which position comes after position 5?', opts:['Position 1 (an octave up)','Position 4','Position 6','None — it is the last one']}],
  };
  main.appendChild(quiz(`p${p}-quiz`, quizzes[p]));
  navButtons(main);
}
let _renderTarget = null;
function renderTarget() { return _renderTarget; }

/* ---------- Whole neck ---------- */
function chNeck(main) {
  main = renderTarget();
  main.appendChild(h(`<h2>The whole neck</h2><p class="sub">Five boxes, end to end, each overlapping its neighbours. Learn them one at a time, then join them up.</p>
  <div class="card"><p>Every position shares one "edge" with the next: the top notes of position 1 are the bottom notes of position 2, and so on round to position 5, whose top edge is position 1 again an octave higher. Once the shared notes feel familiar, sliding between boxes stops feeling like a leap.</p>
  <div class="tabs" id="posTabs">${[1,2,3,4,5].map(p => `<button class="small on" data-p="${p}" style="border-color:${POS_COLORS[p]}">Position ${p}</button>`).join('')}
  <button class="small" id="colorMode">Colour by position</button></div></div>`));
  const fb = new Fretboard(22);
  const visible = new Set([1,2,3,4,5]);
  let byPos = false;
  const build = () => {
    const map = new Map();
    const add = (p, s, f, fi) => { if (f < 0) return; const k = s + '-' + f; if (!map.has(k)) map.set(k, {...mk(s, f, fi), ps:[]}); if (!map.get(k).ps.includes(p)) map.get(k).ps.push(p); };
    for (const p of [1,2,3,4,5]) for (const [s, f, fi] of POSITIONS[p].notes) add(p, s, f, fi);
    for (const p of [4,5]) for (const [s, f, fi] of POSITIONS[p].notes) add(p, s, f - 12, fi); // lower-octave copies
    for (const p of [1,2,3]) for (const [s, f, fi] of POSITIONS[p].notes) if (f + 12 <= 22) add(p, s, f + 12, fi); // upper-octave copies
    const list = [...map.values()].map(n => {
      const on = n.ps.some(p => visible.has(p));
      const vp = n.ps.find(p => visible.has(p));
      return {...n, cls:on ? '' : 'faint', color:byPos && on ? POS_COLORS[vp] : null};
    });
    fb.setNotes(list);
  };
  build();
  main.appendChild(fbBlock(fb));
  main.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = +b.dataset.p; visible.has(p) ? visible.delete(p) : visible.add(p); b.classList.toggle('on'); build(); });
  main.querySelector('#colorMode').onclick = e => { byPos = !byPos; e.target.classList.toggle('on', byPos); build(); };
  main.appendChild(h('<h3>Exercises</h3>'));
  const allPat = () => { build(); return fb.notes; };
  const rootsAcross = [[6,5],[4,7],[2,10],[5,12],[3,14],[6,17],[1,17],[4,19],[2,22]].map(([s, f]) => mk(s, f)).sort((a, b) => a.f - b.f);
  main.appendChild(exerciseCard({fb, pattern:allPat, id:'nk-roots', title:'Root ladder', desc:'Walk up the neck on roots only, one per position, in fret order. The landmark tour.', build:() => rootsAcross.map(n => ({...n}))}));
  const hinges = [1,2,3,4].flatMap(p => sharedNotes(p, p + 1).filter(n => n.s === 6 || n.s === 1));
  main.appendChild(exerciseCard({fb, pattern:allPat, id:'nk-edges', title:'Box edges', desc:'Hop along the shared edges, outer strings only: the 6th-string then 1st-string hinge note between each pair of positions.', build:() => hinges.map(n => ({...n}))}));
  main.appendChild(exerciseCard({fb, pattern:allPat, id:'nk-tour', title:'Grand tour', desc:'Position 1 up, position 2 down, position 3 up, position 4 down, position 5 up. 60 notes — take your time.', build:() => [1,2,3,4,5].flatMap(p => p % 2 ? asc(posNotes(p)) : desc(posNotes(p)))}));
  main.appendChild(exerciseCard({fb, pattern:allPat, id:'nk-random', memory:true, title:'Position roulette', desc:'A random position and string is called; play its root… or whatever interval is asked. Dots hidden. 12 prompts.',
    build:() => Array.from({length:12}, () => { const p = 1 + Math.floor(Math.random() * 5); const n = posNotes(p)[Math.floor(Math.random() * 12)]; return {...n, prompt:`Position ${p}, string ${n.s}: play the <span class="tag ${ivClass(n.iv)}">${n.iv}</span>`}; })}));
  navButtons(main);
}

/* ---------- Extensions ---------- */
function chExtensions(main) {
  main = renderTarget();
  main.appendChild(h(`<h2>Extensions</h2><p class="sub">Stop thinking in boxes: slide between positions so your lines travel across the neck.</p>
  <div class="card"><p>An extension borrows a couple of notes per string from neighbouring positions so a single run moves sideways along the neck instead of staying in one box. The lesson's main example chains <b>positions 5, 1 and 2</b> into one pattern; the two-position versions (<b>5–1</b> and <b>1–2</b>) are the stepping stones.</p>
  <ul class="facts"><li>Position 5 is used here in its <b>lower octave</b> (frets 3–5), sitting just below position 1.</li>
  <li>The 5–1–2 run takes <b>♭7, R, ♭3, 4</b> from position 5 (strings 6 and 5), then <b>5, ♭7, R, ♭3, 4</b> through position 1 (strings 5, 4, 3), then <b>5, ♭7, R, ♭3, 4</b> again in position 2 (strings 3, 2, 1). The interval sequence repeats each octave — that's the pattern to memorise.</li>
  <li>Slides happen where a string has three notes; use the index finger to shift. Start and finish on a root.</li></ul>
  <div class="tabs" id="extTabs">${Object.entries(EXTENSIONS).map(([k, e]) => `<button class="small" data-k="${k}">${e.name}</button>`).join('')}</div></div>`));
  const area = document.createElement('div'); main.appendChild(area);
  const showExt = k => {
    main.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    if (activeEx) activeEx.stop();
    allFretboards.clear(); area.innerHTML = '';
    const fb = new Fretboard(22);
    const notes = extNotes(k);
    const mine = new Set(notes.map(n => n.s + '-' + n.f));
    const pattern = () => [...allScaleNotes(22).filter(n => !mine.has(n.s + '-' + n.f)).map(n => ({...n, cls:'faint'})), ...notes];
    fb.setNotes(pattern());
    area.appendChild(fbBlock(fb));
    const b = {fb, pattern};
    const savedReg = exerciseRegistry; exerciseRegistry = [];
    const eg = document.createElement('div'); eg.className = 'exgrid'; area.appendChild(eg);
    eg.appendChild(exerciseCard({...b, id:`ex${k}-up`, title:'Ascend the extension', desc:'Low to high, following the slide.', build:() => asc(notes)}));
    eg.appendChild(exerciseCard({...b, id:`ex${k}-down`, title:'Descend', desc:'High to low — slide back down on the three-note string.', build:() => desc(notes)}));
    eg.appendChild(exerciseCard({...b, id:`ex${k}-r2r`, title:'Root to root', desc:'From the first A to the last A and back.', build:() => rootToRoot(notes)}));
    eg.appendChild(exerciseCard({...b, id:`ex${k}-mem`, memory:true, title:'Memory run', desc:'Up and back with the dots hidden.', build:() => [...asc(notes), ...desc(notes).slice(1)]}));
    exerciseRegistry = savedReg;
  };
  main.querySelectorAll('[data-k]').forEach(b => b.onclick = () => showExt(b.dataset.k));
  // register all extension exercises for the nav counter
  Object.keys(EXTENSIONS).forEach(k => ['up','down','r2r','mem'].forEach(x => exerciseRegistry.push(`ex${k}-${x}`)));
  showExt('5-1');
  navButtons(main);
}

/* ---------- Backing panel (shared) ---------- */
function backingPanel(onChordCb, keys) {
  keys = keys || ['amgf','blues','vamp','pop'];
  const el = h(`<div class="card"><div class="row"><b>Backing track</b>
    <select id="progSel">${keys.map(k => `<option value="${k}">${PROGRESSIONS[k].name}</option>`).join('')}</select>
    <button class="primary" id="playBtn">▶ Play</button>
    <label>Tempo</label><input type="number" id="bpmIn" min="40" max="200" style="width:70px"> bpm
    <label>Volume</label><input type="range" id="volR" min="0" max="1" step="0.05" style="width:100px"></div>
    <div class="chips" id="barChips"></div></div>`);
  const $ = s => el.querySelector(s);
  const drawBars = () => { const p = PROGRESSIONS[$('#progSel').value]; $('#barChips').innerHTML = p.bars.map((c, i) => `<span class="chip" data-i="${i}">${c}</span>`).join(''); };
  $('#progSel').value = keys.includes(store.get('prog', '')) ? store.get('prog') : keys[0]; drawBars();
  $('#progSel').onchange = () => { store.set('prog', $('#progSel').value); drawBars(); if (Seq.backing) Seq.setBacking($('#progSel').value); };
  if (Seq.backing && !keys.includes(Seq.backing)) Seq.setBacking(null);
  $('#bpmIn').value = settings.bpm; $('#bpmIn').onchange = e => setBpm(+e.target.value);
  $('#volR').value = Seq.vol; $('#volR').oninput = e => { Seq.vol = +e.target.value; if (seqOut) seqOut.gain.value = Seq.vol; };
  const upd = () => $('#playBtn').textContent = Seq.backing ? '■ Stop' : '▶ Play';
  $('#playBtn').onclick = () => { Seq.setBacking(Seq.backing ? null : $('#progSel').value); upd(); };
  upd();
  Seq.listeners.add((ch, idx) => {
    el.querySelectorAll('.chip').forEach(c => c.classList.toggle('now', +c.dataset.i === idx));
    onChordCb && onChordCb(ch);
  });
  return el;
}
function setBpm(v) { settings.bpm = Math.max(40, Math.min(220, v || 80)); saveSettings(); document.getElementById('bpmHdr').value = settings.bpm; document.querySelectorAll('#bpmIn').forEach(i => i.value = settings.bpm); }

/* ---------- Making music ---------- */
function chMusic(main) {
  main = renderTarget();
  main.appendChild(h(`<h2>Making music</h2><p class="sub">Where the scale fits, and how a single outside note can make a line sing.</p>
  <div class="card"><p>The chords built from A natural minor are below. Because the pentatonic is a trimmed-down version of that scale, it works over <b>any progression made from these chords</b>. Click a chord to hear it.</p>
  <div class="chips" id="dia">${['Am','Bdim','C','Dm','Em','F','G'].map((c, i) => `<span class="chip" data-c="${c}">${['i','ii°','III','iv','v','VI','VII'][i]} · ${c}</span>`).join('')}</div>
  <h3>What the lesson's song examples show</h3>
  <ul class="facts">
    <li><b>Led Zeppelin — "Stairway to Heaven" (solo opening):</b> played over Am – G – F in <b>position 1</b>. It mixes in one note from outside the pentatonic: the <b>♭6 (F)</b> at fret 8 on string 5, chosen because it is the root of the F chord. That is the big idea: borrow a note from the full minor scale when it lands on a chord tone.</li>
    <li><b>Buddy Guy — "Ain't No Sunshine":</b> a minor-key 1–4–5 blues; the lick sits in <b>position 4</b> over the Am chord.</li>
    <li>The third example in the lesson is a line that uses almost every note of the <b>5–1–2 extension</b> over an Am progression.</li>
  </ul>
  <p class="note">The original lesson links tabs and audio for these — open it <a href="https://appliedguitartheory.com/lessons/a-minor-pentatonic-scale/" target="_blank">here</a> to learn the actual song parts. The licks below are original phrases that practise the same ideas.</p></div>`));
  main.querySelectorAll('[data-c]').forEach(c => c.onclick = () => strum(c.dataset.c));
  const fb = new Fretboard(22);
  let curChord = null;
  const basePattern = () => {
    const sc = allScaleNotes(22).filter(n => n.f >= 0 && n.f <= 22);
    const extra = [];
    if (curChord === 'F') for (let s = 1; s <= 6; s++) for (let f = 1; f <= 22; f++) if (pc(midiOf(s, f)) === 5) extra.push({...mk(s, f), cls:''});
    return [...sc, ...extra].map(n => ({...n, cls:(curChord && CHORDS[curChord].pcs.includes(pc(n.midi)) ? 'chordtone ' : '') + (n.cls || '')}));
  };
  const panel = backingPanel(ch => { curChord = ch; if (!activeEx) fb.setNotes(basePattern()); });
  main.appendChild(panel);
  fb.setNotes(basePattern());
  main.appendChild(h('<p class="sub" style="margin-top:10px">While the track plays, purple rings mark the notes of the current chord. On the F chord the ♭6 (blue) appears — try landing on it.</p>'));
  main.appendChild(fbBlock(fb));
  main.appendChild(h('<h3>Licks</h3><p class="sub">Loop the suggested backing track, start the lick, and play it in time once you have the notes.</p>'));
  const L = (arr) => arr.map(([s, f]) => mk(s, f));
  const licks = [
    {id:'lk-1', title:'Lick 1 · Position 1 descent (over Am vamp)', desc:'A simple falling line from the top of position 1 that lands on the 4th-string root.', notes:L([[1,8],[1,5],[2,8],[2,5],[3,7],[3,5],[4,7]])},
    {id:'lk-2', title:'Lick 2 · The ♭6 move (over Am – G – F)', desc:'Down from the root through the ♭7 and 5, then up a half step to F — the ♭6 on string 5, fret 8. Aim to hit the F when the F chord arrives.', notes:L([[3,7],[3,5],[4,7],[4,5],[5,7],[5,8]])},
    {id:'lk-3', title:'Lick 3 · Position 4 blues phrase (over the minor blues)', desc:'Classic position-4 territory: a call on strings 2 and 1, an answer on string 3, resolving to the root.', notes:L([[2,13],[2,15],[1,12],[2,15],[2,13],[3,14],[3,12],[3,14]])},
    {id:'lk-4', title:'Lick 4 · 5–1–2 extension sweep (over Am vamp)', desc:'Ride the whole extension from the low G to the high D, then drop back to the A on string 2.', notes:[...extNotes('5-1-2'), mk(2,10)]},
    {id:'lk-5', title:'Lick 5 · Resolve to the chord (over Am – F – C – G)', desc:'Short phrase ending on C — the ♭3 of Am and the root of the C chord. Hear how the same note changes colour with the chord.', notes:L([[3,7],[2,5],[2,8],[1,5],[2,8],[2,5],[3,5]])},
  ];
  licks.forEach(lk => main.appendChild(exerciseCard({fb, pattern:() => { const set = new Set(lk.notes.map(n => n.s + '-' + n.f)); return [...basePattern().filter(n => !set.has(n.s + '-' + n.f)).map(n => ({...n, cls:'faint'})), ...lk.notes]; }, id:lk.id, title:lk.title, desc:lk.desc, build:() => lk.notes.map(n => ({...n}))})));
  main.appendChild(quiz('mu-quiz', [
    {q:'Which of these chords is NOT diatonic to A minor?', opts:['E major','Em','Dm','F'], why:'In A natural minor the v chord is Em; E major needs a G♯.'},
    {q:'In the Am – G – F example, which outside note is borrowed and why?', opts:['F, the ♭6 — it is the root of the F chord','B, the 2nd — it adds tension','E♭, the blue note','G♯, the leading tone']},
    {q:'The Buddy Guy example uses which position over Am?', opts:['Position 4','Position 1','Position 3','Position 5']},
  ]));
  navButtons(main);
}

/* ---------- Jam room ---------- */
let jamHandler = null;
function chJam(main) {
  main = renderTarget();
  main.appendChild(h(`<h2>Jam room</h2><p class="sub">Free play over a backing track. The app tracks what you play and how it fits.</p>`));
  const fb = new Fretboard(22);
  let curChord = null;
  const draw = () => fb.setNotes(allScaleNotes(22).map(n => ({...n, cls:curChord && CHORDS[curChord].pcs.includes(pc(n.midi)) ? 'chordtone' : ''})));
  main.appendChild(backingPanel(ch => { curChord = ch; draw(); }));
  draw();
  main.appendChild(fbBlock(fb));
  const stats = h(`<div class="grid2"><div class="card"><div class="row" style="gap:30px">
      <div class="stat" id="jN">0<small>notes</small></div><div class="stat" id="jIn">–<small>in scale</small></div>
      <div class="stat" id="jCt">–<small>on chord tones</small></div><div class="stat" id="jR">0<small>roots</small></div></div>
      <button class="small" id="jReset">Reset</button></div>
    <div class="card"><b>Note trail</b><div class="trail" id="jTrail"></div>
      <div class="note">Ideas: start and end every phrase on a root · land on a purple-ringed chord tone when the chord changes · stay in one position for a whole chorus, then force yourself into the next one · borrow the ♭6 (F) over the F chord.</div></div></div>`);
  main.appendChild(stats);
  let n = 0, inS = 0, ct = 0, rt = 0; const trail = [];
  const upd = () => {
    stats.querySelector('#jN').firstChild.textContent = n;
    stats.querySelector('#jIn').firstChild.textContent = n ? Math.round(inS / n * 100) + '%' : '–';
    stats.querySelector('#jCt').firstChild.textContent = n && Seq.backing ? Math.round(ct / n * 100) + '%' : '–';
    stats.querySelector('#jR').firstChild.textContent = rt;
    stats.querySelector('#jTrail').innerHTML = trail.map(m => `<span class="${inScale(m) || ivOf(m) === '♭6' ? ivClass(ivOf(m)) : 'iv-x'}">${noteName(m)} ${ivOf(m)}</span>`).join('');
  };
  stats.querySelector('#jReset').onclick = () => { n = inS = ct = rt = 0; trail.length = 0; upd(); };
  jamHandler = m => {
    n++; if (inScale(m)) inS++; if (pc(m) === 9) rt++;
    if (curChord && CHORDS[curChord].pcs.includes(pc(m))) ct++;
    trail.push(m); if (trail.length > 24) trail.shift();
    upd();
  };
  noteListeners.add(jamHandler);
  navButtons(main);
}

/* ---------- Final ---------- */
function chFinal(main) {
  main = renderTarget();
  main.appendChild(h(`<h2>Final challenge</h2><p class="sub">Prove you own it: positions from memory, the whole-neck map, and the theory.</p>`));
  const fb = new Fretboard(22);
  fb.setNotes(allScaleNotes(22).map(n => ({...n, cls:'faint'})));
  main.appendChild(fbBlock(fb));
  const randPrompts = k => Array.from({length:k}, () => { const p = 1 + Math.floor(Math.random() * 5); const n = posNotes(p)[Math.floor(Math.random() * 12)]; return {...n, prompt:`Position ${p} · string ${n.s} · <span class="tag ${ivClass(n.iv)}">${n.iv}</span>`}; });
  main.appendChild(exerciseCard({fb, id:'fin-loc', memory:true, title:'Fretboard recall (15)', desc:'Each prompt names a position, a string and an interval. Find it with no dots. Exact pitch required.', build:() => randPrompts(15)}));
  const p = 1 + Math.floor(Math.random() * 5);
  main.appendChild(exerciseCard({fb, id:'fin-pos', memory:true, title:'Any position, cold', desc:'A random position each time: ascend and descend it with dots hidden.', build:() => { const q = 1 + Math.floor(Math.random() * 5); const ns = posNotes(q); return [...asc(ns), ...desc(ns).slice(1)].map((n, i) => ({...n, prompt:`Position ${q}: <span class="tag ${ivClass(n.iv)}">${n.iv}</span>`})); }}));
  main.appendChild(exerciseCard({fb, id:'fin-ext', memory:true, title:'5–1–2 from memory', desc:'The full extension, up and down, dots hidden.', build:() => { const ns = extNotes('5-1-2'); return [...asc(ns), ...desc(ns).slice(1)]; }}));
  main.appendChild(quiz('fin-quiz', [
    {q:'Which position has roots on strings 6, 3 and 1?', opts:['Position 5','Position 1','Position 3','Position 4']},
    {q:'Which position has roots on strings 5 and 3?', opts:['Position 4','Position 2','Position 3','Position 5']},
    {q:'Which three positions make up the lesson\'s main extension?', opts:['5, 1 and 2','1, 2 and 3','3, 4 and 5','2, 3 and 4']},
    {q:'What notes make up A minor pentatonic?', opts:['A C D E G','A B C E G','A C E G B','A D E F G']},
    {q:'Position 3 shares which note on string 2 with position 2?', opts:['A (root) at fret 10','G at fret 8','C at fret 13','D at fret 15']},
    {q:'The ♭6 of A is…', opts:['F','F♯','E♭','G']},
    {q:'Why practise starting and ending on a root?', opts:['To hear every interval in relation to home','It is faster','Roots are easier to fret','To avoid the ♭7']},
  ]));
  navButtons(main);
}

/* ---------- glue: render target ---------- */
// Every chapter writes into _renderTarget (main element or a scratch div while pre-counting)
CHAPTERS.forEach(c => { const r = c.render; c.render = el => { _renderTarget = el; r(el); }; });


/* ============================================================
   PROGRESS BACKUP (export / import)
   ============================================================ */
function collectBackup() {
  const data = {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('amp.')) data[k] = localStorage.getItem(k); } } catch (e) {}
  return {app:'guitar-theory-trainer', version:1, exported:new Date().toISOString(), stars:Object.keys(progress).length, data};
}
async function exportProgress() {
  store.set('lastExport', Date.now());
  const json = JSON.stringify(collectBackup(), null, 1);
  const name = `guitar-trainer-progress-${new Date().toISOString().slice(0, 10)}.json`;
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({suggestedName:name, types:[{description:'Progress backup', accept:{'application/json':['.json']}}]});
      const w = await h.createWritable(); await w.write(json); await w.close();
      alert('Progress saved to ' + h.name); return;
    } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], {type:'application/json'})); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importProgress() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    let b; try { b = JSON.parse(await f.text()); } catch (e) { alert('That file isn\'t a valid backup.'); return; }
    if (!b || b.app !== 'guitar-theory-trainer' || !b.data) { alert('That file isn\'t a Guitar Theory Trainer backup.'); return; }
    if (!confirm(`Restore the backup from ${new Date(b.exported).toLocaleString()} (${b.stars} completed exercises)?\n\nThis replaces the progress and settings in this browser.`)) return;
    try {
      Object.keys(localStorage).filter(k => k.startsWith('amp.')).forEach(k => localStorage.removeItem(k));
      Object.entries(b.data).forEach(([k, v]) => localStorage.setItem(k, v));
    } catch (e) { alert('Could not write to browser storage: ' + e.message); return; }
    location.reload();
  };
  inp.click();
}

/* ============================================================
   RESTART A LESSON / CHAPTER (clears only its exercises)
   ============================================================ */
function restartButton(getIds, label) {
  const b = document.createElement('button');
  b.className = 'small restartbtn'; b.textContent = '↺ Restart lesson';
  b.title = 'Clear the stars and best times for this lesson only';
  b.onclick = () => resetIds(getIds(), label);
  return b;
}
function resetIds(ids, label) {
  const done = [...new Set(ids)].filter(i => progress[i]);
  if (!done.length) { alert(`Nothing to restart — you haven't completed anything in "${label}" yet.`); return; }
  if (!confirm(`Restart "${label}"?\n\nThis clears ${done.length} completed exercise${done.length === 1 ? '' : 's'} and quiz${done.length === 1 ? '' : 'zes'} (stars and best times) in this lesson only. Everything else is kept.\n\nTip: export a backup first if you might want them back.`)) return;
  if (activeEx) activeEx.stop();
  done.forEach(i => delete progress[i]);
  saveProgress();
  show(currentChapter);
}

/* live diagnostics (Setup page) and a paused-audio warning in the header */
setInterval(() => {
  const st = document.getElementById('statusTxt');
  if (ctx && analyser && ctx.state !== 'running' && st && !st.dataset.warn) { st.dataset.warn = 1; st.textContent = 'Audio paused — click anywhere on the page'; }
  if (ctx && ctx.state === 'running' && st && st.dataset.warn) { delete st.dataset.warn; st.textContent = (window.__track && __track.label) || 'Audio input'; }
  const d = document.getElementById('diag'); if (!d || !analyser) return;
  const t = window.__track, ts = t ? t.getSettings() : {};
  const db = r => r > 0 ? (20 * Math.log10(r)).toFixed(1) + ' dBFS' : '−∞ (silence)';
  d.textContent = [
    `Device:        ${t ? t.label : '?'}`,
    `Track:         ${t ? t.readyState : '?'}${t && t.muted ? ' · MUTED by the system' : ''}${t && !t.enabled ? ' · disabled' : ''} · ${ts.channelCount || '?'} ch · ${ts.sampleRate || '?'} Hz`,
    `Audio engine:  ${ctx.state} · ${ctx.sampleRate} Hz · frames analysed ${det.frames || 0}`,
    `Input 1 level: ${db(det.pkL)}`,
    `Input 2 level: ${db(det.pkR)}`,
    `Note gate:     ${db(settings.gate)} · boost ${settings.gain}×`,
  ].join('\n');
}, 400);
