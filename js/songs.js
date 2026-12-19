"use strict";
/* ============================================================
   SONG BUILDER — A minor pentatonic
   Seven chord slots, each holding a chord from the key (C major / A minor)
   played as a triad. The fretboard shows A minor pentatonic, with each
   slot's triad ringed in its own colour. Songs save in the browser and
   are included in Export / Import progress.
   ============================================================ */
const SB_CHORDS = [
  {sym:'Am', q:'min', rn:'i'}, {sym:'Bdim', q:'dim', rn:'ii°'}, {sym:'C', q:'maj', rn:'III'}, {sym:'Dm', q:'min', rn:'iv'},
  {sym:'Em', q:'min', rn:'v'}, {sym:'F', q:'maj', rn:'VI'}, {sym:'G', q:'maj', rn:'VII'},
];
const SB_BY_SYM = Object.fromEntries(SB_CHORDS.map(c => [c.sym, c]));
const SB_COLORS = ['#e53935', '#f57c00', '#d4a20a', '#2e9e48', '#1e74d9', '#4b3bb8', '#9c3fd1'];  // red, orange, yellow, green, blue, indigo, violet
const SB_SLOTS = 7;
const SB_BARS = [[0.5, '½ bar'], [1, '1 bar'], [2, '2 bars']];
const PENT_KEY = mkKey('A', 'minpent');
const NATMIN_KEY = mkKey('A', 'minor');

const emptySlot = () => ({chord:'', tri:'', bars:1});
function blankSong(name) {
  return {id:'s' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name, slots:Array.from({length:SB_SLOTS}, emptySlot), notes:'', fullMinor:false, focusOnly:false, updated:Date.now()};
}
function migrateSong(s) {
  if (Array.isArray(s.slots)) { while (s.slots.length < SB_SLOTS) s.slots.push(emptySlot()); s.slots.length = SB_SLOTS; return s; }
  const n = blankSong(s.name || 'Untitled song'); n.id = s.id; n.notes = s.notes || '';
  (s.chords || []).filter(c => SB_BY_SYM[c.sym]).slice(0, SB_SLOTS).forEach((c, i) => { n.slots[i] = {chord:c.sym, tri:'', bars:c.bars >= 2 ? 2 : 1}; });
  return n;
}
let songs = store.get('songs', null);
if (!Array.isArray(songs) || !songs.length) {
  const ex = blankSong('Example: Am F C G');
  ['Am', 'F', 'C', 'G'].forEach((c, i) => { ex.slots[i].chord = c; });
  songs = [ex];
}
songs = songs.map(migrateSong);
store.set('songs', songs);
const saveSongs = () => store.set('songs', songs);
const songById = id => songs.find(s => s.id === id);

/* ---------- every triad shape of a chord, lowest to highest ---------- */
const TRI_CACHE = {};
const triKey = pairs => pairs.map(([s, f]) => s + ':' + f).join(',');
function chordTriads(sym) {
  if (TRI_CACHE[sym]) return TRI_CACHE[sym];
  const c = SB_BY_SYM[sym], root = sym.replace(/m|dim/g, '');
  const out = [], seen = new Set();
  STRING_SETS.forEach(set => Object.keys(INV_ORDER).forEach(inv => [0, 1].forEach(minF => {
    const base = voiceTriad(root, c.q, set, INV_ORDER[inv], false, minF);
    if (!base) return;
    [0, 12, 24].forEach(o => {
      const pairs = base.map(([s, f]) => [s, f + o]);
      if (pairs.some(([, f]) => f > 22)) return;
      const k = triKey(pairs); if (seen.has(k)) return; seen.add(k);
      const midis = pairs.map(([s, f]) => OPEN[s] + f);
      const fs = pairs.map(p => p[1]);
      out.push({key:k, pairs, set:set.join(''), inv, midis, pitch:midis.reduce((a, b) => a + b, 0) / 3, lo:Math.min(...fs), hi:Math.max(...fs)});
    });
  })));
  out.sort((a, b) => a.pitch - b.pitch || a.lo - b.lo);
  return (TRI_CACHE[sym] = out);
}
const INV_SHORT = {root:'root', first:'1st inv', second:'2nd inv'};
const triLabel = t => `Fret ${t.lo === t.hi ? t.lo : t.lo + '–' + t.hi} · str ${t.set.split('').reverse().join('-')} · ${INV_SHORT[t.inv]}`;
function nearestTriad(sym, target) {
  const all = chordTriads(sym);
  let best = all[0], bc = 1e9;
  all.forEach(t => { const c = Math.abs((t.lo + t.hi) / 2 - target) + 0.4 * (t.hi - t.lo); if (c < bc) { bc = c; best = t; } });
  return best;
}
const slotTriad = slot => slot.chord ? (chordTriads(slot.chord).find(t => t.key === slot.tri) || null) : null;

/* ---------- page ---------- */
let songPageCleanup = null;
function renderSongsRoute(main, id) {
  let song = songById(id.split('/')[1]) || songs[0];
  if (!song) { newSong(); return; }
  TONAL = null;
  let sel = Math.max(0, song.slots.findIndex(s => s.chord)), saveT = null, playStop = null, playingSlot = -1;

  const head = h(`<h2>Song builder · A minor pentatonic</h2><p class="sub">Up to seven chords from the key of A minor / C major, each played as a triad. The scale stays on the neck so you can see which notes of every chord sit inside A minor pentatonic.</p>`);
  head.classList.add('pagehead'); main.appendChild(head);
  const cols = document.createElement('div'); cols.className = 'cols songpage';
  const L = document.createElement('div'); L.className = 'lesson songctl';
  const W = document.createElement('div'); W.className = 'work';
  cols.append(L, W); main.appendChild(cols);

  L.innerHTML = `
    <div class="card">
      <div class="row"><b>Song</b><select class="songsel"></select></div>
      <div class="row" style="margin-top:10px"><button class="small primary new">+ New song</button><button class="small dup">Duplicate</button><button class="small del">Delete</button><span class="savestate"></span></div>
      <label class="fld" style="margin-top:12px">Name<input class="name"></label>
    </div>
    <div class="card">
      <label class="fld">Chords &amp; lyrics<textarea class="notes" rows="16" spellcheck="false" placeholder="[Verse]&#10;Am            F&#10;Words of the first line…&#10;C             G&#10;Words of the second line…"></textarea></label>
      <p class="note">Write the chords above the lyrics, plus anything else to remember (strumming, structure, capo). It saves with the song.</p>
    </div>`;

  const fb = new Fretboard(22);
  const block = fbBlock(fb); block.classList.add('songfb');
  const slotsEl = h(`<div class="sbslots"></div>`).firstChild;
  const ctl = h(`<div class="row sbctl">
      <button class="small primary pchord">▶ Play chords</button><button class="small primary parp">▶ Play arpeggios</button><button class="small stop" disabled>■ Stop</button>
      <label><input type="checkbox" class="loop"> Loop</label>
      <span class="note" style="margin:0">Tempo: the bpm at the top</span>
      <span style="flex:1"></span>
      <label><input type="checkbox" class="focusOnly"> Ring only the selected chord</label>
      <label><input type="checkbox" class="fullMinor"> Add B &amp; F (full A minor)</label>
    </div>`).firstChild;
  block.insertBefore(ctl, block.firstChild);
  block.insertBefore(slotsEl, block.firstChild);
  W.appendChild(block);
  W.appendChild(h(`<p class="note">Pale dots are A minor pentatonic (pale orange = A). The selected chord's triad is shown as solid dots in its slot's colour, labelled from the chord's own root, with a band joining its three notes. The other chords are ringed and banded in their colours. A small grey dot inside a ring is a chord note outside the pentatonic scale (B in G and Bdim, F in Dm and F): treat those with care when you solo over that chord.</p>`));

  const q = s => L.querySelector(s);
  const touch = () => {
    song.updated = Date.now(); clearTimeout(saveT); q('.savestate').textContent = 'Saving…';
    saveT = setTimeout(() => { saveSongs(); q('.savestate').textContent = 'Saved ✓'; renderNav(); }, 400);
  };
  const fillSongSel = () => { q('.songsel').innerHTML = songs.map(s => `<option value="${s.id}" ${s.id === song.id ? 'selected' : ''}>${escapeHTML(s.name || 'Untitled song')}</option>`).join(''); };

  // a newly chosen chord starts on the triad nearest the slot before (or after)
  function defaultTri(i) {
    let ref = null;
    for (let k = i - 1; k >= 0 && !ref; k--) ref = slotTriad(song.slots[k]);
    for (let k = i + 1; k < SB_SLOTS && !ref; k++) ref = slotTriad(song.slots[k]);
    return nearestTriad(song.slots[i].chord, ref ? (ref.lo + ref.hi) / 2 : 5).key;
  }

  function drawSlots() {
    slotsEl.innerHTML = '';
    song.slots.forEach((slot, i) => {
      const t = slotTriad(slot), all = slot.chord ? chordTriads(slot.chord) : [], idx = t ? all.indexOf(t) : -1;
      const el = h(`<div class="sbslot ${i === sel ? 'sel' : ''} ${i === playingSlot ? 'playing' : ''} ${slot.chord ? '' : 'empty'}" style="--c:${SB_COLORS[i]}">
        <div class="sbtop"><span class="sw"></span><b>${i + 1}</b>
          <select class="csel"><option value="">— no chord —</option>${SB_CHORDS.map(c => `<option value="${c.sym}" ${c.sym === slot.chord ? 'selected' : ''}>${nice(c.sym)}  (${c.rn})</option>`).join('')}</select></div>
        ${slot.chord ? `<div class="trirow"><button class="small down" title="Next lower triad" ${idx <= 0 ? 'disabled' : ''}>▼</button>
            <select class="tsel">${all.map(x => `<option value="${x.key}" ${t && x.key === t.key ? 'selected' : ''}>${triLabel(x)}</option>`).join('')}</select>
            <button class="small up" title="Next higher triad" ${idx >= all.length - 1 ? 'disabled' : ''}>▲</button></div>
          <div class="trinote">${t ? t.pairs.slice().sort((a, b) => b[0] - a[0]).map(([s, f]) => NAMES[pc(OPEN[s] + f)]).join(' · ') + ` <span>${idx + 1}/${all.length}</span>` : ''}</div>` : '<div class="trinote">Pick a chord</div>'}
        <div class="barsrow">${SB_BARS.map(([v, l]) => `<button class="small bars ${slot.bars === v ? 'on' : ''}" data-b="${v}">${l}</button>`).join('')}</div>
      </div>`).firstChild;
      el.addEventListener('click', e => { if (e.target.closest('select,button')) return; sel = i; drawAll(); strumTri(t); });
      el.querySelector('.csel').onchange = e => {
        slot.chord = e.target.value; slot.tri = slot.chord ? defaultTri(i) : ''; sel = i; touch(); drawAll(); strumTri(slotTriad(slot));
      };
      const step = d => { const n = all[idx + d]; if (!n) return; slot.tri = n.key; sel = i; touch(); drawAll(); strumTri(n); };
      if (slot.chord) {
        el.querySelector('.down').onclick = () => step(-1);
        el.querySelector('.up').onclick = () => step(1);
        el.querySelector('.tsel').onchange = e => { slot.tri = e.target.value; sel = i; touch(); drawAll(); strumTri(slotTriad(slot)); };
      }
      el.querySelectorAll('.bars').forEach(b => b.onclick = () => { slot.bars = +b.dataset.b; sel = i; touch(); drawAll(); });
      slotsEl.appendChild(el);
    });
  }

  function drawBoard() {
    const list = new Map();
    // the scale sits quietly underneath so the chords stand out
    keyNotesAll(PENT_KEY).forEach(n => list.set(n.s + '-' + n.f, Object.assign(n, {cls:n.iv === 'R' ? 'pale proot' : 'pale'})));
    if (song.fullMinor) keyNotesAll(NATMIN_KEY).forEach(n => { if (!list.has(n.s + '-' + n.f)) list.set(n.s + '-' + n.f, Object.assign(n, {cls:'pale extra'})); });
    const shown = song.slots.map((slot, i) => ({i, t:slotTriad(slot), slot})).filter(x => x.t && (!song.focusOnly || x.i === sel));
    // notes of the other chords that fall outside the scale still need a dot to ring
    shown.forEach(({t}) => t.pairs.forEach(([s, f]) => { const k = s + '-' + f; if (!list.has(k)) list.set(k, Object.assign(mkN(s, f, NATMIN_KEY), {cls:'pale outside'})); }));
    // the selected chord: solid dots in its colour, labelled from the chord's own root
    const cur = shown.find(x => x.i === sel);
    if (cur) {
      const c = SB_BY_SYM[cur.slot.chord], ck = mkKey(cur.slot.chord.replace(/m|dim/g, ''), c.q);
      cur.t.pairs.forEach(([s, f]) => list.set(s + '-' + f, Object.assign(mkN(s, f, ck), {color:SB_COLORS[sel], cls:'chordsel'})));
    }
    fb.setNotes([...list.values()]);
    // shape bands behind the dots join each triad's three notes
    if (fb.bandLayer) fb.bandLayer.remove();
    fb.bandLayer = svgEl('g', {class:'sbbands'});
    fb.svg.insertBefore(fb.bandLayer, fb.dotLayer);
    const order = shown.slice().sort((a, b) => (a.i === sel) - (b.i === sel));
    order.forEach(({i, t}) => {
      const pts = t.pairs.slice().sort((a, b) => a[0] - b[0]).map(([s, f]) => `${fb.x(f)},${fb.y(s)}`).join(' ');
      svgEl('polyline', {points:pts, fill:'none', stroke:SB_COLORS[i], 'stroke-width':i === sel ? 34 : 26, 'stroke-linecap':'round', 'stroke-linejoin':'round', opacity:i === sel ? 0.3 : 0.16}, fb.bandLayer);
    });
    // rings for the other chords (outside the selected chord's dot where they share a note)
    if (fb.ringLayer) fb.ringLayer.remove();
    fb.ringLayer = svgEl('g', {class:'sbrings'}, fb.svg);
    const stack = new Map();
    if (cur) cur.t.pairs.forEach(([s, f]) => stack.set(s + '-' + f, 1));
    shown.filter(x => x.i !== sel).forEach(({i, t}) => t.pairs.forEach(([s, f]) => {
      const k = s + '-' + f, n = stack.get(k) || 0; stack.set(k, n + 1);
      if (n > 2) return;
      svgEl('circle', {cx:fb.x(f), cy:fb.y(s), r:14 + n * 4.5, fill:'none', stroke:SB_COLORS[i], 'stroke-width':3.5, opacity:i === playingSlot ? 1 : 0.95}, fb.ringLayer);
    }));
  }
  const drawAll = () => { drawSlots(); drawBoard(); };

  /* ---------- sound ---------- */
  function strumTri(t) { if (!t) return; ensureCtx(); t.midis.slice().sort((a, b) => a - b).forEach((m, k) => pluck(m, ctx.currentTime + k * 0.03, 0.36)); }
  function stopPreview() {
    if (playStop) playStop(); playStop = null; playingSlot = -1;
    ctl.querySelector('.stop').disabled = true; drawAll();
  }
  function preview(mode) {
    stopPreview();
    const seq = song.slots.map((s, i) => ({i, t:slotTriad(s), bars:s.bars})).filter(x => x.t);
    if (!seq.length) return;
    ensureCtx();
    const beat = 60 / settings.bpm, timers = [];
    let t0 = ctx.currentTime + 0.15, stopped = false;
    const runOnce = () => {
      let t = t0;
      seq.forEach(({i, t:tri, bars}) => {
        const beats = bars * 4, notes = tri.midis.slice().sort((a, b) => a - b);
        if (mode === 'chord') {
          for (let b = 0; b < beats; b += 2) notes.forEach((m, k) => pluck(m, t + b * beat + k * 0.03, b === 0 ? 0.38 : 0.26));
        } else {
          const pat = [0, 1, 2, 1];
          for (let e = 0; e < beats * 2; e++) pluck(notes[pat[e % 4]], t + e * beat / 2, e % 4 === 0 ? 0.36 : 0.28);
        }
        const at = t;
        timers.push(setTimeout(() => { if (stopped) return; playingSlot = i; sel = i; drawAll(); }, Math.max(0, (at - ctx.currentTime) * 1000)));
        t += beats * beat;
      });
      const end = t;
      timers.push(setTimeout(() => {
        if (stopped) return;
        if (ctl.querySelector('.loop').checked) { t0 = end; runOnce(); } else stopPreview();
      }, Math.max(0, (end - ctx.currentTime) * 1000 - 120)));
    };
    runOnce();
    playStop = () => { stopped = true; timers.forEach(clearTimeout); };
    ctl.querySelector('.stop').disabled = false;
  }
  ctl.querySelector('.pchord').onclick = () => preview('chord');
  ctl.querySelector('.parp').onclick = () => preview('arp');
  ctl.querySelector('.stop').onclick = stopPreview;
  songPageCleanup = () => { if (playStop) playStop(); playStop = null; };

  /* ---------- fields ---------- */
  ctl.querySelector('.focusOnly').checked = !!song.focusOnly;
  ctl.querySelector('.fullMinor').checked = !!song.fullMinor;
  ctl.querySelector('.focusOnly').onchange = e => { song.focusOnly = e.target.checked; touch(); drawBoard(); };
  ctl.querySelector('.fullMinor').onchange = e => { song.fullMinor = e.target.checked; touch(); drawBoard(); };
  fillSongSel();
  q('.name').value = song.name; q('.notes').value = song.notes || '';
  q('.songsel').onchange = e => { location.hash = 'songs/' + e.target.value; };
  q('.new').onclick = () => newSong();
  q('.dup').onclick = () => { const c = JSON.parse(JSON.stringify(song)); c.id = blankSong('').id; c.name = song.name + ' (copy)'; c.updated = Date.now(); songs.push(c); saveSongs(); location.hash = 'songs/' + c.id; };
  let delArm = 0;
  q('.del').onclick = () => {
    const b = q('.del');
    if (Date.now() - delArm > 4000) { delArm = Date.now(); b.textContent = 'Really delete?'; b.classList.add('danger'); setTimeout(() => { b.textContent = 'Delete'; b.classList.remove('danger'); }, 4000); return; }
    songs = songs.filter(s => s.id !== song.id); saveSongs();
    if (!songs.length) { newSong(); return; }
    location.hash = 'songs/' + songs[0].id;
  };
  q('.name').oninput = e => { song.name = e.target.value; touch(); fillSongSel(); };
  q('.notes').oninput = e => { song.notes = e.target.value; touch(); };

  // older or migrated songs: give any chord without a shape a nearby triad
  let fixed = false;
  song.slots.forEach((s, i) => { if (s.chord && !slotTriad(s)) { s.tri = defaultTri(i); fixed = true; } });
  if (fixed) saveSongs();
  drawAll();
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]); }
function newSong() {
  const s = blankSong('New song');
  songs.push(s); saveSongs();
  location.hash = 'songs/' + s.id;
  setTimeout(() => { const n = document.querySelector('.songctl .name'); if (n) { n.focus(); n.select(); } }, 60);
}
function songsNav(cur) {
  const on = cur.startsWith('songs');
  let html = `<div class="sect">Tools</div><a class="${on ? 'active' : ''}" href="#songs${songs[0] ? '/' + songs[0].id : ''}"><span>🎼 Song builder</span><small>${songs.length}</small></a>`;
  if (on) {
    const curId = cur.split('/')[1] || (songs[0] && songs[0].id);
    songs.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).forEach(s => {
      html += `<a class="subsub ${s.id === curId ? 'active' : ''}" href="#songs/${s.id}">${escapeHTML(s.name || 'Untitled song')}</a>`;
    });
  }
  return html;
}
