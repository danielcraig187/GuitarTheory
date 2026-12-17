/* ============================================================
   HEADER WIRING & BOOT
   ============================================================ */
document.getElementById('connectBtn').onclick = () => connectPreferred();
document.addEventListener('pointerdown', () => { if (ctx && ctx.state === 'suspended') ctx.resume(); });
document.getElementById('metroBtn').onclick = e => { Seq.setMetro(!Seq.metro); e.target.classList.toggle('on', Seq.metro); };
document.getElementById('bpmHdr').value = settings.bpm;
document.getElementById('bpmHdr').onchange = e => setBpm(+e.target.value);
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space' && activeEx) { e.preventDefault(); activeEx.stop(); }
});

precount();
show(location.hash.slice(1) || currentChapter);
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
  setStatus(false, 'This browser blocks audio input here — use Chrome/Edge, or run "Start Trainer.bat"');
} else {
  // auto-reconnect if permission was granted before
  try {
    navigator.permissions && navigator.permissions.query({name:'microphone'}).then(p => { if (p.state === 'granted') connectPreferred(); }).catch(() => {});
  } catch (e) {}
}

/* ---- slide-out lesson menu on narrower screens ---- */
document.getElementById('menuBtn').onclick = () => document.body.classList.toggle('navopen');
document.getElementById('navShade').onclick = () => document.body.classList.remove('navopen');
document.getElementById('nav').addEventListener('click', e => { if (e.target.closest('a[href^="#"]') && !e.target.closest('summary')) document.body.classList.remove('navopen'); });

/* ---- installable app (works when served over https, e.g. Vercel) ---- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---- keep the screen awake while the guitar is connected ---- */
let wakeLock = null;
async function keepAwake() {
  try { if (analyser && 'wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) {}
}
document.addEventListener('visibilitychange', keepAwake);
setInterval(keepAwake, 5000);

/* ---- header height, so the pinned fretboard sits right under it ---- */
function setHdrH() { document.documentElement.style.setProperty('--hdrH', document.querySelector('header').offsetHeight + 'px'); }
setHdrH(); addEventListener('resize', setHdrH);
