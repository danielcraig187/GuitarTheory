"use strict";
/* ============================================================
   SONG BUILDER
   Type a song's chords, pick a shape for each chord, and overlay
   a scale for soloing. Songs are saved in the browser (and go into
   Export / Import progress with everything else).
   ============================================================ */
const SONG_SCALES = [
  ['minpent', 'Minor pentatonic'], ['blues', 'Minor blues'], ['majpent', 'Major pentatonic'], ['majblues', 'Major blues'],
  ['minor', 'Natural minor'], ['major', 'Major'], ['dorian', 'Dorian'], ['mixolydian', 'Mixolydian'], ['harmonic', 'Harmonic minor'],
  ['none', 'No scale'],
];
const SONG_ROOTS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
const TRIAD_OF = {maj:'maj', min:'min', dim:'dim', aug:'aug', sus2:'sus2', sus4:'sus4', dom7:'maj', maj7:'maj', min7:'min', m7b5:'dim', maj6:'maj'};
const SHAPE_STYLES = [['mixed', 'Any shape'], ['full', 'Full chords'], ['triad', 'Triads'], ['top', 'Triads, top 3 strings']];

let songs = store.get('songs', null);
if (!Array.isArray(songs)) {
  songs = [{id:'s' + Date.now().toString(36), name:'Example: Am F C G', chords:[{sym:'Am', bars:1, v:'auto'}, {sym:'F', bars:1, v:'auto'}, {sym:'C', bars:1, v:'auto'}, {sym:'G', bars:1, v:'auto'}],
    key:{root:'A', scale:'minpent'}, region:5, style:'full', showScale:true, showTones:true, notes:'', updated:Date.now()}];
  store.set('songs', songs);
}
const saveSongs = () => store.set('songs', songs);
const songById = id => songs.find(s => s.id === id);

const cleanSym = s => s.trim().replace(/♯/g, '#').replace(/♭/g, 'b');
const SYM_RE = /^[A-G][#b]?(m|min|maj7|maj9|maj|m7b5|m7|m6|m9|mmaj7|dim7|dim|°|ø|aug|\+|sus2|sus4|sus|7sus4|add9|madd9|5|6|7|9)?(\/[A-G][#b]?)?$/;
function parseChordList(text) {
  const out = [], bad = [];
  text.split(/[\s,|]+/).filter(Boolean).forEach(tok => {
    const m = tok.match(/^(.+?)(?:[*x×](\d+))?$/);
    const sym = cleanSym(m[1]), bars = Math.min(16, Math.max(1, +(m[2] || 1)));
    if (SYM_RE.test(sym)) out.push({sym, bars}); else bad.push(tok);
  });
  return {chords:out, bad};
}
const chordText = song => song.chords.map(c => c.sym + (c.bars > 1 ? '*' + c.bars : '')).join(' ');

/* ---------- every useful shape for a chord ---------- */
// Chords without their own shape templates borrow the nearest basic chord's shapes
const SHAPE_Q = {'7sus4':'sus4', sus:'sus4', add9:'', madd9:'m', '9':'7', m9:'m7', maj9:'maj7', m6:'m', mmaj7:'m', dim7:'dim', 'ø':'m7b5', '°':'dim', min:'m', maj:''};
function shapeSym(sym) {
  const m = /^([A-G][#b]?)(.*?)(\/[A-G][#b]?)?$/.exec(sym);
  if (!m) return sym;
  return m[1] + (SHAPE_Q[m[2]] ?? m[2]) + (m[3] || '');
}
const symRootPc = sym => parseNote(/^[A-G][#b]?/.exec(sym)[0]).pc;
const VOICING_CACHE = {};
function songVoicings(sym) {
  if (VOICING_CACHE[sym]) return VOICING_CACHE[sym];
  if (!SYM_RE.test(sym)) return [];
  const out = [], seen = new Set(), base = sym;
  sym = shapeSym(sym);
  let p; try { p = parseSym(sym); } catch (e) { return []; }
  const add = (id, label, frets, kind) => {
    if (!frets || frets.every(f => f == null) || frets.some(f => f != null && (f < 0 || f > 22))) return;
    const k = frets.join(','); if (seen.has(k)) return; seen.add(k);
    const fs = frets.filter(f => f != null), fretted = fs.filter(f => f > 0);
    const lo = fretted.length ? Math.min(...fretted) : 0, hi = Math.max(...fs);
    out.push({id, label, frets, kind, lo, hi, center:fretted.length ? (Math.min(...fs) + hi) / 2 : 0});
  };
  if (/^[A-G][#b]?5$/.test(sym)) {   // power chords
    const r = symRootPc(sym);
    [6, 5].forEach(st => { const f = ((r - OPEN[st]) % 12 + 12) % 12; [0, 12].forEach(o => { const fr = [null, null, null, null, null, null]; fr[6 - st] = f + o; fr[7 - st] = f + o + 2; fr[8 - st] = f + o + 2; add(`p${st}${o ? '+' : ''}`, `Power chord, root on string ${st}`, fr, 'full'); }); });
    out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
    return (VOICING_CACHE[base] = out);
  }
  if (OPEN_CHORDS[base]) add('open', 'Open chord', OPEN_CHORDS[base].split('').map(c => c === 'x' ? null : parseInt(c, 36)), 'full');
  if (OPEN_CHORDS[sym] && sym !== base) add('open', 'Open chord', OPEN_CHORDS[sym].split('').map(c => c === 'x' ? null : parseInt(c, 36)), 'full');
  ['E', 'A', 'D', 'C', 'G'].forEach(form => {
    let sh = null; try { sh = formChord(sym, form); } catch (e) {}
    if (!sh || !sh.voicing) return;
    [0, 12, -12].forEach(o => add(`${form}${o > 0 ? '+' : o < 0 ? '-' : ''}`, `${form}-shape`, sh.voicing.map(f => f == null ? null : f + o), 'full'));
  });
  const tq = TRIAD_OF[p.quality];
  if (tq) STRING_SETS.forEach(set => Object.keys(INV_ORDER).forEach(inv => {
    const pairs = voiceTriad(p.root, tq, set, INV_ORDER[inv], false, 1);
    if (!pairs) return;
    [0, 12].forEach(o => {
      const fr = [null, null, null, null, null, null];
      pairs.forEach(([s, f]) => { fr[6 - s] = f + o; });
      add(`t${set.join('')}${inv}${o ? '+' : ''}`, `Triad, strings ${set.slice().reverse().join('-')}, ${INV_NAME[inv]}`, fr, set[0] === 3 ? 'top' : 'triad');
      out[out.length - 1] && (out[out.length - 1].set = set.join(''));
    });
  }));
  out.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  return (VOICING_CACHE[base] = out);
}
const styleOk = (v, style) => style === 'mixed' || (style === 'full' ? v.kind === 'full' : style === 'triad' ? v.kind !== 'full' : v.kind === 'top');
function pickNear(cands, target, prev) {
  let best = null, bc = 1e9;
  cands.forEach(v => {
    const t = prev ? prev.center * 0.6 + target * 0.4 : target;
    const c = Math.abs(v.center - t) + 0.3 * (v.hi - v.lo) + (prev && v.kind !== prev.kind ? 0.6 : 0) + (prev && v.set && prev.set && v.set !== prev.set ? 1.5 : 0);
    if (c < bc) { bc = c; best = v; }
  });
  return best;
}
// The concrete shape for each chord of a song ('auto' chords follow the one before)
function resolveShapes(song) {
  let prev = null;
  return song.chords.map(c => {
    const all = songVoicings(c.sym);
    let v = c.v !== 'auto' ? all.find(x => x.id === c.v) : null;
    if (!v) { const ok = all.filter(x => styleOk(x, song.style)); v = pickNear(ok.length ? ok : all, song.region, prev); }
    prev = v || prev;
    return v;
  });
}
function arrangeSong(song) {
  let prev = null;
  song.chords.forEach(c => {
    const all = songVoicings(c.sym), ok = all.filter(x => styleOk(x, song.style));
    const v = pickNear(ok.length ? ok : all, song.region, prev);
    c.v = v ? v.id : 'auto'; prev = v || prev;
  });
}

/* ---------- which keys hold all of the song's notes ---------- */
function suggestKeys(song) {
  const chords = song.chords.map(c => CHORDS[c.sym]).filter(Boolean);
  if (!chords.length) return [];
  const need = new Set(chords.flatMap(c => c.pcs));
  const firstRoot = symRootPc(song.chords[0].sym), lastRoot = symRootPc(song.chords[song.chords.length - 1].sym);
  const out = [];
  CIRCLE_ROOT.forEach(r => {
    const k = mkKey(r, 'major');
    if (![...need].every(x => k.pcs.includes(x))) return;
    const minR = relMinorRoot(r), minPc = parseNote(minR).pc;
    const minorLikely = firstRoot === minPc || lastRoot === minPc;
    const majorLikely = firstRoot === k.pc || lastRoot === k.pc;
    out.push({label:`${nice(minR)} minor`, root:minR, scale:'minpent', likely:minorLikely});
    out.push({label:`${nice(r)} major`, root:r, scale:'majpent', likely:majorLikely});
  });
  out.sort((a, b) => b.likely - a.likely);
  if (!out.length) {
    const r = NAMES[firstRoot], minor = /m(?!aj)/.test(song.chords[0].sym);
    out.push({label:`${nice(r)} ${minor ? 'minor blues' : 'Mixolydian'}`, root:r, scale:minor ? 'blues' : 'mixolydian', likely:true, note:true});
  }
  return out.slice(0, 6);
}

/* ---------- page ---------- */
let songPageCleanup = null;
function renderSongsRoute(main, id) {
  let song = songById(id.split('/')[1]) || songs[0];
  if (!song) { newSong(); return; }
  TONAL = null;
  let sel = 0, playing = false, saveT = null;
  const head = h(`<h2>Song builder</h2><p class="sub">Type a song's chords, choose a shape for each, and see where to solo over them. Songs save automatically on this device.</p>`);
  head.classList.add('pagehead'); main.appendChild(head);
  const cols = document.createElement('div'); cols.className = 'cols';
  const L = document.createElement('div'); L.className = 'lesson songctl';
  const W = document.createElement('div'); W.className = 'work';
  cols.append(L, W); main.appendChild(cols);

  L.innerHTML = `
    <div class="card">
      <div class="row"><b>Song</b><select class="songsel"></select></div>
      <div class="row" style="margin-top:10px"><button class="small primary new">+ New song</button><button class="small dup">Duplicate</button><button class="small del">Delete</button><span class="savestate"></span></div>
    </div>
    <div class="card">
      <label class="fld">Name<input class="name"></label>
      <label class="fld">Chords<input class="chords" spellcheck="false" placeholder="e.g. Am F C G"></label>
      <p class="note">Separate chords with spaces. Add <b>*2</b> for a chord that lasts two bars, e.g. <i>Am*2 F C G</i>. Slash chords such as <i>C/G</i> work too (the shape ignores the bass note).</p>
      <p class="note bad chordbad"></p>
    </div>
    <div class="card">
      <b>Soloing scale</b>
      <div class="row" style="margin-top:8px"><select class="kroot">${SONG_ROOTS.map(r => `<option value="${r}">${nice(r)}</option>`).join('')}</select><select class="kscale">${SONG_SCALES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
      <div class="keysug"></div>
      <div class="row" style="margin-top:10px"><label><input type="checkbox" class="showScale"> Show the scale</label><label><input type="checkbox" class="showTones"> Show the current chord's notes everywhere</label></div>
    </div>
    <div class="card">
      <b>Arrange the shapes</b>
      <p class="note" style="margin-top:4px">Pick a style and a part of the neck, then let it choose a shape for every chord that stays close to the last one. Change any single chord afterwards in its card.</p>
      <div class="row"><select class="style">${SHAPE_STYLES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
        <label>Around fret <input type="range" class="region" min="0" max="15" step="1"> <b class="regionv"></b></label>
        <button class="small primary arrange">Arrange</button></div>
    </div>
    <div class="card"><label class="fld">Notes<textarea class="notes" rows="4" placeholder="Strumming pattern, song structure, capo, ideas…"></textarea></label></div>`;

  const fb = new Fretboard(22);
  const block = fbBlock(fb); block.classList.add('songfb');
  const strip = h(`<div class="songstrip"><div class="chipsrow"></div><div class="row"><button class="small prev">◀</button><button class="small next">▶</button><button class="small primary play">▶ Play along</button><span class="note" style="margin:0">uses the bpm at the top</span></div></div>`).firstChild;
  block.insertBefore(strip, block.firstChild);
  W.appendChild(block);
  const cards = document.createElement('div'); cards.className = 'songcards'; W.appendChild(cards);
  const legend = h(`<p class="note">Coloured dots are the shape for the selected chord. Grey dots are the scale. Purple rings mark the selected chord's notes elsewhere on the neck: aim for those when you solo over that chord. Grey labels count from the key's root; coloured and purple labels count from the chord's root.</p>`);
  W.appendChild(legend);

  const q = s => L.querySelector(s);
  const touch = () => {
    song.updated = Date.now(); clearTimeout(saveT);
    q('.savestate').textContent = 'Saving…';
    saveT = setTimeout(() => { saveSongs(); q('.savestate').textContent = 'Saved ✓'; renderNav(); }, 400);
  };
  const fillSongSel = () => { q('.songsel').innerHTML = songs.map(s => `<option value="${s.id}" ${s.id === song.id ? 'selected' : ''}>${escapeHTML(s.name || 'Untitled song')}</option>`).join(''); };

  function draw() {
    const shapes = resolveShapes(song);
    sel = Math.min(sel, Math.max(0, song.chords.length - 1));
    // chip row
    strip.querySelector('.chipsrow').innerHTML = song.chords.length ? song.chords.map((c, i) => `<span class="chip ${i === sel ? 'now' : ''}" data-i="${i}">${nice(c.sym)}${c.bars > 1 ? ` <small>×${c.bars}</small>` : ''}</span>`).join('') : '<span class="note">Type some chords on the left.</span>';
    strip.querySelectorAll('.chip').forEach(ch => ch.onclick = () => { sel = +ch.dataset.i; draw(); strumShape(shapes[sel]); });
    // fretboard
    const list = new Map();
    const key = song.key.scale !== 'none' ? mkKey(song.key.root, song.key.scale) : null;
    fb.scalePcs = key ? key.pcs : null;
    if (key && song.showScale) keyNotesAll(key).forEach(n => list.set(n.s + '-' + n.f, Object.assign(n, {cls:'faint'})));
    const c = song.chords[sel], v = shapes[sel];
    if (c) {
      const ss = shapeSym(c.sym), pcsReal = (CHORDS[c.sym] || {pcs:[]}).pcs;
      let ck = null; try { ck = mkKey(parseSym(ss).root, chordFormula(ss)); } catch (e) {}
      if (ck && song.showTones) { const all = Object.assign({}, ck, {pcs:pcsReal}); keyNotesAll(all).forEach(n => list.set(n.s + '-' + n.f, Object.assign(n, {cls:'faint chordtone'}))); }
      if (v) voicingShape(v.frets, /5$/.test(ss) ? ss.replace(/5$/, '') : ss, v.label).notes.forEach(n => list.set(n.s + '-' + n.f, Object.assign(n, {cls:'songshape'})));
    }
    fb.setNotes([...list.values()]);
    // cards
    cards.innerHTML = '';
    song.chords.forEach((ch, i) => {
      const all = songVoicings(ch.sym), cur = shapes[i];
      const card = h(`<div class="card songcard ${i === sel ? 'sel' : ''}">
        <div class="row"><b class="cname">${nice(ch.sym)}</b><span class="note" style="margin:0">${ch.bars} bar${ch.bars > 1 ? 's' : ''}</span><span style="flex:1"></span><button class="small strum">Strum</button></div>
        <select class="vsel"><option value="auto" ${ch.v === 'auto' ? 'selected' : ''}>Auto (near the last chord)${ch.v === 'auto' && cur ? ' — ' + vText(cur) : ''}</option>
          ${all.map(x => `<option value="${x.id}" ${ch.v === x.id ? 'selected' : ''}>${vText(x)}</option>`).join('')}</select>
        <div class="tabline">${cur ? tabOf(cur) : 'No shape found for this chord.'}</div></div>`).firstChild;
      card.onclick = e => { if (e.target.closest('select,button')) return; sel = i; draw(); };
      card.querySelector('.strum').onclick = () => { sel = i; draw(); strumShape(cur); };
      card.querySelector('.vsel').onchange = e => { ch.v = e.target.value; sel = i; touch(); draw(); strumShape(resolveShapes(song)[i]); };
      cards.appendChild(card);
    });
  }
  const vText = v => `${v.label} · ${v.lo <= 0 || (v.frets.includes(0) && v.lo <= 4) ? 'open position' : 'fret ' + v.lo + (v.hi > v.lo ? '–' + v.hi : '')}`;
  const tabOf = v => '<code>' + v.frets.map((f, i) => `${'EADGBe'[i]}<b>${f == null ? 'x' : f}</b>`).join(' ') + '</code>';
  function strumShape(v) {
    if (!v) return; ensureCtx();
    v.frets.map((f, i) => f == null ? null : OPEN[6 - i] + f).filter(m => m != null).forEach((m, k) => pluck(m, ctx.currentTime + k * 0.035, 0.32));
  }
  function loadFields() {
    fillSongSel();
    q('.name').value = song.name; q('.chords').value = chordText(song); q('.notes').value = song.notes || '';
    q('.kroot').value = SONG_ROOTS.includes(song.key.root) ? song.key.root : 'A'; q('.kscale').value = song.key.scale;
    q('.showScale').checked = song.showScale !== false; q('.showTones').checked = song.showTones !== false;
    q('.style').value = song.style || 'mixed'; q('.region').value = song.region ?? 5; q('.regionv').textContent = q('.region').value;
    drawKeys();
  }
  function drawKeys() {
    const sug = suggestKeys(song);
    q('.keysug').innerHTML = sug.length ? `<p class="note" style="margin:8px 0 4px">${sug[0].note ? 'No single key holds every chord. Try:' : 'Keys that hold all of these chords:'}</p>` +
      sug.map((k, i) => `<span class="chip ${k.root === song.key.root && k.scale === song.key.scale ? 'now' : ''}" data-i="${i}">${k.label}${k.likely && !k.note ? ' ★' : ''}</span>`).join(' ') + (sug.some(k => k.likely && !k.note) ? '<p class="note" style="margin-top:4px">★ starts or ends on that key\'s home chord, so it\'s the likely one.</p>' : '') : '';
    q('.keysug').querySelectorAll('.chip').forEach(ch => ch.onclick = () => { const k = sug[+ch.dataset.i]; song.key = {root:k.root, scale:k.scale}; q('.kroot').value = k.root; q('.kscale').value = k.scale; touch(); drawKeys(); draw(); });
  }

  q('.songsel').onchange = e => { location.hash = 'songs/' + e.target.value; };
  q('.new').onclick = () => newSong();
  q('.dup').onclick = () => { const c = JSON.parse(JSON.stringify(song)); c.id = 's' + Date.now().toString(36); c.name = song.name + ' (copy)'; c.updated = Date.now(); songs.push(c); saveSongs(); location.hash = 'songs/' + c.id; };
  let delArm = 0;
  q('.del').onclick = () => {
    const b = q('.del');
    if (Date.now() - delArm > 4000) { delArm = Date.now(); b.textContent = 'Really delete?'; b.classList.add('danger'); setTimeout(() => { b.textContent = 'Delete'; b.classList.remove('danger'); }, 4000); return; }
    songs = songs.filter(s => s.id !== song.id); saveSongs();
    if (!songs.length) { newSong(); return; }
    location.hash = 'songs/' + songs[0].id;
  };
  q('.name').oninput = e => { song.name = e.target.value; touch(); fillSongSel(); };
  q('.chords').oninput = e => {
    const {chords, bad} = parseChordList(e.target.value);
    q('.chordbad').textContent = bad.length ? `Not recognised: ${bad.join(' ')}` : '';
    song.chords = chords.map((c, i) => { const old = song.chords[i]; return {sym:c.sym, bars:c.bars, v:old && old.sym === c.sym ? old.v : 'auto'}; });
    touch(); drawKeys(); draw();
  };
  q('.notes').oninput = e => { song.notes = e.target.value; touch(); };
  q('.kroot').onchange = e => { song.key.root = e.target.value; touch(); drawKeys(); draw(); };
  q('.kscale').onchange = e => { song.key.scale = e.target.value; touch(); drawKeys(); draw(); };
  q('.showScale').onchange = e => { song.showScale = e.target.checked; touch(); draw(); };
  q('.showTones').onchange = e => { song.showTones = e.target.checked; touch(); draw(); };
  q('.style').onchange = e => { song.style = e.target.value; touch(); };
  q('.region').oninput = e => { song.region = +e.target.value; q('.regionv').textContent = e.target.value; touch(); };
  q('.arrange').onclick = () => { arrangeSong(song); touch(); draw(); };
  strip.querySelector('.prev').onclick = () => { if (!song.chords.length) return; sel = (sel - 1 + song.chords.length) % song.chords.length; draw(); strumShape(resolveShapes(song)[sel]); };
  strip.querySelector('.next').onclick = () => { if (!song.chords.length) return; sel = (sel + 1) % song.chords.length; draw(); strumShape(resolveShapes(song)[sel]); };

  // play along: the backing band follows the song's bars, the fretboard follows the chord
  const playBtn = strip.querySelector('.play');
  const barToChord = () => song.chords.flatMap((c, i) => Array(c.bars).fill(i));
  let follow = null;
  const stopPlay = () => { if (playing) { Seq.setBacking(null); playing = false; } if (follow) Seq.listeners.delete(follow); follow = null; playBtn.textContent = '▶ Play along'; };
  playBtn.onclick = () => {
    if (playing) { stopPlay(); return; }
    if (!song.chords.length) return;
    const map = barToChord();
    PROGRESSIONS.__song = {name:song.name, bars:map.map(i => song.chords[i].sym)};
    follow = (ch, idx) => { if (!playing || idx < 0) return; const i = map[idx % map.length]; if (i !== sel) { sel = i; draw(); } };
    Seq.listeners.add(follow);
    Seq.setBacking('__song'); playing = true; playBtn.textContent = '■ Stop';
  };
  songPageCleanup = () => { stopPlay(); };

  loadFields(); draw();
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]); }
function newSong() {
  const s = {id:'s' + Date.now().toString(36), name:'New song', chords:[], key:{root:'A', scale:'minpent'}, region:5, style:'full', showScale:true, showTones:true, notes:'', updated:Date.now()};
  songs.push(s); saveSongs();
  if (location.hash === '#songs/' + s.id) show('songs/' + s.id); else location.hash = 'songs/' + s.id;
  setTimeout(() => { const n = document.querySelector('.songctl .name'); if (n) { n.focus(); n.select(); } }, 50);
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
