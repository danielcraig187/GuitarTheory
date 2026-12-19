"use strict";
/* ============================================================
   LESSON LIBRARY: registry, navigation, page renderer, widgets
   ============================================================ */
const LESSONS = [], LESSON_BY_ID = {};
const CATEGORIES = ['Getting started', 'Fretboard & intervals', 'Major scale & keys', 'Minor scales', 'Pentatonic & blues', 'Modes', 'Chords & harmony', 'Chord shapes', 'Progressions & keys', 'Triads', 'Arpeggios', 'Songs & application'];
function LESSON(spec) { LESSONS.push(spec); LESSON_BY_ID[spec.id] = spec; }
const SITE = 'https://appliedguitartheory.com/lessons/';
let PAGE_LISTENERS = [];
function pageListen(fn) { noteListeners.add(fn); PAGE_LISTENERS.push(fn); }
function cleanupPage() {
  if (activeEx) activeEx.stop();
  PAGE_LISTENERS.forEach(fn => noteListeners.delete(fn)); PAGE_LISTENERS = [];
  Seq.listeners.clear(); tunerUpdate = null; allFretboards.clear();
  if (rhythmTimer) { clearTimeout(rhythmTimer); rhythmTimer = null; }
}

/* ---------- navigation ---------- */
function lessonProgress(lid) {
  const ids = store.get('lessonEx', {})[lid];
  if (!ids) return null;
  return {done:ids.filter(i => progress[i]).length, total:ids.length};
}
function renderLibraryNav() {
  const nav = document.getElementById('nav');
  const cur = currentChapter;
  const inCourse = !cur.startsWith('L/') && !cur.startsWith('songs') && cur !== 'setup';
  const curLid = cur.startsWith('L/') ? cur.split('/')[1] : null;
  const curCat = curLid ? LESSON_BY_ID[curLid]?.cat : inCourse ? 'First scales' : null;
  const courseIds = CHAPTERS.filter(c => c.id !== 'setup').flatMap(c => chapterExercises[c.id] || []);
  const courseDone = courseIds.filter(i => progress[i]).length;
  let html = `<a href="#setup" class="${cur === 'setup' ? 'active' : ''}">Setup & tuner</a><div class="sect">Learning path</div>`;
  CATEGORIES.forEach((cat, ci) => {
    const ls = LESSONS.filter(l => l.cat === cat);
    const hasCourse = PATH[ci] && PATH[ci][1].includes('COURSE');
    const doneLessons = ls.filter(l => { const p = lessonProgress(l.id); return p && p.total && p.done === p.total; }).length + (hasCourse && courseIds.length && courseDone === courseIds.length ? 1 : 0);
    const total = ls.length + (hasCourse ? 1 : 0);
    html += `<details ${cat === curCat ? 'open' : ''}><summary><span><span class="catnum">${ci + 1}</span>${cat}</span> <small>${doneLessons ? doneLessons + '/' : ''}${total}</small></summary>`;
    const items = PATH[ci] ? PATH[ci][1] : ls.map(l => l.id);
    items.forEach(id => {
      if (id === 'COURSE') {
        const badge = courseIds.length ? `<small class="${courseDone === courseIds.length ? 'done' : ''}">${courseDone}/${courseIds.length}</small>` : '';
        html += `<a class="sub ${inCourse ? 'active' : ''}" href="#theory"><span><span class="lnum">${COURSE_NUM}</span>Deep dive: A minor pentatonic</span>${badge}</a>`;
        if (inCourse) CHAPTERS.filter(c => c.id !== 'setup').forEach(c => { html += `<a class="subsub ${c.id === cur ? 'active' : ''}" href="#${c.id}">${c.title}</a>`; });
        return;
      }
      const l = LESSON_BY_ID[id]; if (!l) return;
      const p = lessonProgress(l.id);
      const badge = p && p.total ? `<small class="${p.done === p.total ? 'done' : ''}">${p.done}/${p.total}</small>` : '';
      const active = l.id === curLid;
      html += `<a class="sub ${active ? 'active' : ''}" href="#L/${l.id}/0"><span><span class="lnum">${l.num || ''}</span>${l.title}</span>${badge}</a>`;
      if (active) {
        const pg = +cur.split('/')[2] || 0;
        l.pages.forEach((pp, i) => { html += `<a class="subsub ${i === pg ? 'active' : ''}" href="#L/${l.id}/${i}">${i + 1}. ${pp.t}</a>`; });
      }
    });
    html += `</details>`;
  });
  if (typeof songsNav === 'function') html += songsNav(cur);
  html += `<div class="navfoot"><button class="small" onclick="exportProgress()">⤓ Export progress</button><button class="small" onclick="importProgress()">⤒ Import</button></div>`;
  nav.innerHTML = html;
  const act = nav.querySelector('a.active'); if (act && act.scrollIntoViewIfNeeded) act.scrollIntoViewIfNeeded();
}

/* ---------- page renderer ---------- */
function renderLessonRoute(main, id) {
  const [, lid, pgS] = id.split('/');
  const lesson = LESSON_BY_ID[lid];
  if (!lesson) { location.hash = 'setup'; return; }
  const pg = Math.min(Math.max(+pgS || 0, 0), lesson.pages.length - 1);
  cleanupPage();
  // dry-run every page once to learn the lesson's exercise ids (for progress badges)
  const all = new Set();
  const scratch = document.createElement('div');
  lesson.pages.forEach((p, i) => { exerciseRegistry = []; try { buildPage(scratch, lesson, i); } catch (e) { console.error(lesson.id, i, e); } exerciseRegistry.forEach(x => all.add(x)); scratch.innerHTML = ''; cleanupPage(); });
  const le = store.get('lessonEx', {}); le[lid] = [...all]; store.set('lessonEx', le);
  exerciseRegistry = [];
  buildPage(main, lesson, pg);
}
function buildPage(main, lesson, pg) {
  const page = lesson.pages[pg];
  TONAL = null;
  const head = h(`<h2>${lesson.num ? `<span class="h2num">${lesson.num}</span>` : ''}${lesson.title}</h2>
    <div class="lessonbar"><div class="tabs">${lesson.pages.map((p, i) => `<a href="#L/${lesson.id}/${i}"><button class="small ${i === pg ? 'on' : ''}">${i + 1}. ${p.t}</button></a>`).join('')}</div>
    <a class="orig" href="${SITE}${lesson.url || lesson.id}/" target="_blank">Original lesson ↗</a></div>`);
  head.classList.add('pagehead');
  head.querySelector('.lessonbar').insertBefore(restartButton(() => store.get('lessonEx', {})[lesson.id] || [], lesson.title), head.querySelector('.orig'));
  main.appendChild(head);
  const cols = document.createElement('div'); cols.className = 'cols';
  const L = document.createElement('div'); L.className = 'lesson';
  const W = document.createElement('div'); W.className = 'work';
  cols.append(L, W); main.appendChild(cols);
  if (page.html) L.appendChild(h(`<div class="card prose">${page.html}</div>`));
  if (page.facts) L.appendChild(h(`<div class="card"><ul class="facts">${page.facts.map(f => `<li>${f}</li>`).join('')}</ul></div>`));
  const pid = `${lesson.id}:${pg}`;
  (page.work || []).forEach((w, wi) => {
    const fn = WIDGETS[w.type];
    if (fn) fn(W, w, `${pid}:${wi}`, L); else console.warn('unknown widget', w.type);
  });
  if (!W.children.length) { cols.classList.add('single'); }
  if (page.quiz) L.appendChild(quiz(`${pid}:quiz`, page.quiz));
  // prev / next
  const idx = LESSONS.indexOf(lesson);
  let next = LESSONS[idx + 1], prev = LESSONS[idx - 1];
  // the A minor pentatonic course sits between these two on the path
  if (window.COURSE_NUM && lesson.num === COURSE_NUM - 1) next = {id:null, title:'Deep dive: A minor pentatonic', href:'#theory'};
  if (window.COURSE_NUM && lesson.num === COURSE_NUM + 1) prev = {id:null, title:'Deep dive: A minor pentatonic', href:'#final'};
  const nb = h(`<div class="row navrow" style="margin-top:28px">
    ${pg > 0 ? `<a href="#L/${lesson.id}/${pg - 1}"><button>← ${lesson.pages[pg - 1].t}</button></a>` : prev ? `<a href="${prev.href || '#L/' + prev.id + '/0'}"><button>← ${prev.title}</button></a>` : ''}
    <span style="flex:1"></span>
    ${pg < lesson.pages.length - 1 ? `<a href="#L/${lesson.id}/${pg + 1}"><button class="primary">${lesson.pages[pg + 1].t} →</button></a>` : next ? `<a href="${next.href || '#L/' + next.id + '/0'}"><button class="primary">Next lesson: ${next.title} →</button></a>` : ''}</div>`);
  L.appendChild(nb);
  if (!TONAL && lesson.key) setTonal(mkKey(lesson.key[0], lesson.key[1]));
}
function setTonal(key) {
  TONAL = {pc:key.pc, pcs:key.pcs, label:m => { const rel = relSemi(m, key.pc), d = key.map[rel]; return d ? degLabel(d) : IV_BY_SEMI[rel]; }};
}

/* ---------- exercise builders for a shape ---------- */
const EX_TYPES = {
  roots:{t:'Roots first', d:'Play every root in the shape, low to high. These are your landmarks.', b:n => n.filter(x => x.iv === 'R')},
  up:{t:'Ascend', d:'Every note from the lowest to the highest.', b:n => n},
  down:{t:'Descend', d:'From the top note back down to the lowest.', b:n => n.slice().reverse()},
  r2r:{t:'Root to root and back', d:'From the lowest root up to the highest and back down — hear every note against home.', b:n => rootToRoot(n)},
  updown:{t:'Up and back', d:'Ascend, then descend without stopping.', b:n => [...n, ...n.slice(0, -1).reverse()]},
  mem:{t:'Memory run', d:'Up and back with the dots hidden — only the interval names guide you.', b:n => [...n, ...n.slice(0, -1).reverse()], memory:true},
  strings:{t:'String by string', d:'Play the shape one string at a time from the lowest string up. Every note should ring clearly.', b:n => n.slice().sort((a, b) => b.s - a.s || a.f - b.f)},
  strdown:{t:'Top string down', d:'Same notes, from the highest string down.', b:n => n.slice().sort((a, b) => a.s - b.s || b.f - a.f)},
  shared:{t:'The shared notes', d:'Only the notes both positions have in common — the hinge you slide across. Low string to high.', b:n => n.filter(x => x.shared).sort((a, b) => b.s - a.s || a.f - b.f)},
  find:{t:'Find the chord tones', d:'A chord tone is called — play it in this shape without the dots. 8 prompts.', memory:true,
    b:n => { const degs = [...new Set(n.map(x => x.iv))]; return Array.from({length:8}, () => { const iv = degs[Math.floor(Math.random() * degs.length)]; const c = n.filter(x => x.iv === iv); return {...c[0], alts:c.map(x => x.midi), prompt:`Play a <span class="tag ${c[0].ivc ? 'iv-' + c[0].ivc : 'iv-n'}">${iv}</span> in this shape`, s:undefined}; }); }},
};
function shiftNotes(notes, oct) {
  if (!oct) return notes;
  const sh = notes.map(n => ({...n, f:n.f + 12 * oct, midi:n.midi + 12 * oct}));
  return sh.every(n => n.f >= 0 && n.f <= 22) ? sh : null;
}

/* ---------- chord box (vertical diagram like a chord chart) ---------- */
function chordBoxSVG(sh, size = 1) {
  const v = sh.voicing; if (!v) return '';
  const fretted = v.filter(f => f != null && f > 0), maxF = fretted.length ? Math.max(...fretted) : 0, minF = fretted.length ? Math.min(...fretted) : 1;
  const base = maxF <= 4 ? 1 : minF, rows = Math.max(4, Math.min(5, maxF - base + 1));
  const W = 92, H = 30 + rows * 17 + 6, x = i => 16 + i * 12, y = r => 22 + r * 17;
  let s = `<svg class="chordbox" width="${W * size}" height="${H * size}" viewBox="0 0 ${W} ${H}">`;
  for (let i = 0; i < 6; i++) s += `<line x1="${x(i)}" y1="${y(0)}" x2="${x(i)}" y2="${y(rows)}" stroke="#333" stroke-width="${1 + (5 - i) * 0.18}"/>`;
  for (let r = 0; r <= rows; r++) s += `<line x1="${x(0)}" y1="${y(r)}" x2="${x(5)}" y2="${y(r)}" stroke="#333" stroke-width="${r === 0 && base === 1 ? 4 : 1}"/>`;
  if (base > 1) s += `<text x="4" y="${y(0) + 12}" font-size="10" fill="#555">${base}</text>`;
  v.forEach((f, i) => {
    const n = sh.notes.find(nn => nn.s === 6 - i);
    if (f == null) s += `<text x="${x(i)}" y="15" font-size="11" text-anchor="middle" fill="#777">×</text>`;
    else if (f === 0) s += `<circle cx="${x(i)}" cy="12" r="4" fill="none" stroke="${n && n.iv === 'R' ? 'var(--accent)' : '#333'}" stroke-width="1.6"/>`;
    else s += `<circle cx="${x(i)}" cy="${y(f - base + 0.5)}" r="5.4" fill="${n && n.iv === 'R' ? 'var(--accent)' : 'var(--ink)'}"/>`;
  });
  return s + '</svg>';
}

/* ---------- widgets ---------- */
const WIDGETS = {};

/* Shape explorer: tabs of shapes, sticky 22-fret board, exercises for the selected shape */
WIDGETS.shapes = (W, spec, wid) => {
  const shapes = typeof spec.shapes === 'function' ? spec.shapes() : spec.shapes;
  if (!shapes.length) return;
  const types = spec.ex || (shapes[0].voicing ? ['strings', 'strdown', 'mem'] : ['roots', 'up', 'down', 'r2r', 'mem']);
  const fb = new Fretboard(22);
  const block = fbBlock(fb);
  const top = document.createElement('div'); top.className = 'shapetop';
  if (spec.title) top.appendChild(h(`<h3 style="margin:2px 0 6px">${spec.title}</h3>`));
  const tabs = document.createElement('div'); tabs.className = 'shapetabs' + (spec.boxes ? ' boxes' : '');
  top.appendChild(tabs);
  const info = document.createElement('div'); info.className = 'fbbar shapeinfo';
  top.appendChild(info);
  if (spec.boxes && shapes.length > 9) { W.appendChild(top); } else block.insertBefore(top, block.firstChild);
  W.appendChild(block);
  const exArea = document.createElement('div'); exArea.className = 'exgrid'; W.appendChild(exArea);
  let cur = 0, oct = 0;
  const idOf = (i, t) => `${wid}:${i}:${t}`;
  const typesOf = sh => sh.ex || types;
  shapes.forEach((sh, i) => typesOf(sh).forEach(t => exerciseRegistry.push(idOf(i, t))));
  // tabs, grouped
  let lastGroup = null, row = null;
  shapes.forEach((sh, i) => {
    if (sh.group !== lastGroup || !row) {
      row = document.createElement('div'); row.className = 'tabgroup';
      if (sh.group) row.appendChild(h(`<span class="glabel">${sh.group}</span>`).firstChild);
      tabs.appendChild(row); lastGroup = sh.group;
    }
    const b = document.createElement('button'); b.className = 'small shapebtn';
    b.innerHTML = spec.boxes && sh.voicing ? `${chordBoxSVG(sh)}<span>${sh.name}</span>` : sh.name;
    b.onclick = () => select(i);
    row.appendChild(b);
  });
  const curNotes = () => shiftNotes(shapes[cur].notes, oct) || shapes[cur].notes;
  const pattern = () => {
    const ns = curNotes(), set = new Set(ns.map(n => n.s + '-' + n.f));
    const faint = spec.faint === false ? [] : keyNotesAll(shapes[cur].key).filter(n => !set.has(n.s + '-' + n.f)).map(n => ({...n, cls:'faint'}));
    return [...faint, ...ns];
  };
  function select(i, keepOct) {
    cur = i; if (!keepOct) oct = 0;
    const sh = shapes[i];
    tabs.querySelectorAll('.shapebtn').forEach((b, j) => b.classList.toggle('on', j === i));
    fb.scalePcs = sh.pcs; setTonal(sh.key);
    fb.setNotes(pattern());
    const ns = curNotes(), [lo, hi] = spanOf(ns);
    const canUp = !!shiftNotes(sh.notes, oct + 1), canDn = !!shiftNotes(sh.notes, oct - 1);
    info.innerHTML = `<b>${sh.name}</b>${sh.caged ? ' · ' + sh.caged : ''} · frets ${lo}–${hi}${ns.some(n => n.iv === 'R') ? ' · roots: ' + rootsDesc(ns) : ''}
      ${canUp || canDn ? `<span style="margin-left:auto"></span><button class="small" data-o="-1" ${canDn ? '' : 'disabled'}>Octave ↓</button><button class="small" data-o="1" ${canUp ? '' : 'disabled'}>Octave ↑</button>` : ''}`;
    info.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { oct += +b.dataset.o; select(cur, true); });
    if (activeEx) activeEx.stop();
    exArea.innerHTML = '';
    const saved = exerciseRegistry;
    typesOf(sh).forEach(t => {
      const T = EX_TYPES[t];
      exArea.appendChild(exerciseCard({id:idOf(i, t), title:T.t, desc:T.d, fb, pattern, memory:T.memory, build:() => T.b(curNotes())}));
    });
    exerciseRegistry = saved;
  }
  select(spec.start || 0);
};

/* Custom exercise list on its own board: items [{id,title,desc,notes:()=>[...], pc:bool, tab:bool, memory:bool, show:()=>notes}] */
WIDGETS.exercises = (W, spec, wid) => {
  const fb = new Fretboard(22);
  if (spec.title) W.appendChild(h(`<h3>${spec.title}</h3>`));
  const block = fbBlock(fb); W.appendChild(block);
  const key = spec.key ? mkKey(spec.key[0], spec.key[1]) : null;
  if (key) { fb.scalePcs = key.pcs; setTonal(key); }
  const base = () => key && spec.faint !== false ? keyNotesAll(key).map(n => ({...n, cls:'faint'})) : [];
  fb.setNotes(base());
  const grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid);
  spec.items.forEach((it, i) => {
    const pattern = () => {
      const ns = it.show ? it.show() : it.notes ? it.notes() : [];
      const set = new Set(ns.map(n => n.s + '-' + n.f));
      return [...base().filter(n => !set.has(n.s + '-' + n.f)), ...ns];
    };
    grid.appendChild(exerciseCard({id:`${wid}:${it.id || i}`, title:it.title, desc:it.desc, fb, pattern, memory:it.memory, showTab:it.tab, noTab:it.noTab,
      build:() => (it.targets ? it.targets() : it.notes()).map(n => ({...n, pcOnly:it.pc || n.pcOnly}))}));
  });
};

/* Key chart with diatonic triads / sevenths and chord-tone exercises */
WIDGETS.keychart = (W, spec, wid, L) => {
  const box = document.createElement('div'); box.className = 'card';
  const keys = spec.choose ? spec.choose : null;
  let tonic = spec.tonic, formula = spec.formula || 'major';
  const draw = () => {
    const ch = diatonicChords(tonic, formula), notes = mkKey(tonic, formula).degs.map(d => spell(tonic, d));
    box.innerHTML = `<div class="row" style="margin:0 0 6px"><b style="font-size:20px">${nice(tonic)} ${FORMULA_NAMES[formula] || formula}</b>
      ${keys ? `<select class="kc-sel">${keys.map(k => `<option ${k[0] === tonic && k[1] === formula ? 'selected' : ''} value="${k[0]}|${k[1]}">${nice(k[0])} ${FORMULA_NAMES[k[1]] || k[1]}</option>`).join('')}</select>` : ''}
      <span style="color:var(--muted)">Notes: ${notes.join(' ')}</span></div>
      <table class="keychart"><tr><th>Degree</th>${ch.map(c => `<th>${c.rn}</th>`).join('')}</tr>
      <tr><td>Triad</td>${ch.map(c => `<td><span class="chip" data-c="${plainSym(c.sym)}">${c.sym}</span></td>`).join('')}</tr>
      <tr><td>Notes</td>${ch.map(c => `<td class="small">${c.notes.join(' ')}</td>`).join('')}</tr>
      ${spec.sevenths ? `<tr><td>7th chord</td>${ch.map(c => `<td><span class="chip" data-c="${plainSym(c.sym7).replace('m7♭5', 'm7b5')}">${c.sym7}</span></td>`).join('')}</tr>` : ''}
      ${spec.functions && formula === 'major' ? `<tr><td>Function</td>${ch.map(c => `<td class="fn fn-${c.func[0]}">${c.func}</td>`).join('')}</tr>` : ''}</table>
      <div class="note" style="margin-bottom:0">Click a chord to hear it. Upper-case numerals are major chords, lower-case are minor, ° is diminished, + is augmented.</div>`;
    box.querySelectorAll('[data-c]').forEach(c => c.onclick = () => strum(c.dataset.c));
    const sel = box.querySelector('.kc-sel'); if (sel) sel.onchange = () => { [tonic, formula] = sel.value.split('|'); draw(); rebuildEx(); };
  };
  (spec.left ? L : W).appendChild(box);
  const grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid);
  const ids = ['roots', 'tones', 'third'];
  if (!spec.noEx) ids.forEach(t => exerciseRegistry.push(`${wid}:${t}`));
  function rebuildEx() {
    grid.innerHTML = '';
    if (spec.noEx) return;
    const saved = exerciseRegistry;
    const ch = () => diatonicChords(tonic, formula);
    const pcN = name => parseNote(name).pc;
    const tgt = (name, prompt) => ({midi:48 + pcN(name), pcOnly:true, prompt, hint:'any octave'});
    grid.appendChild(exerciseCard({id:`${wid}:roots`, title:'Chord roots in order', desc:`Play the root of each chord in ${nice(tonic)}, I to vii — any octave, anywhere.`,
      build:() => ch().map(c => tgt(c.root, `<b>${c.rn}</b> — play the root of ${c.sym}`)), noTab:true}));
    grid.appendChild(exerciseCard({id:`${wid}:tones`, title:'Spell every chord', desc:'Root, 3rd, 5th of each chord in turn (any octave). You are building the chords note by note.',
      build:() => ch().flatMap(c => c.notes.map((n, i) => tgt(n, `${c.sym}: play the <b>${['root', '3rd', '5th'][i]}</b>`))), noTab:true}));
    grid.appendChild(exerciseCard({id:`${wid}:third`, title:'Random chord, random tone', desc:'10 random prompts like "the 3rd of the iv chord". Answer with any octave.',
      build:() => Array.from({length:10}, () => { const c = ch()[Math.floor(Math.random() * 7)], i = Math.floor(Math.random() * 3); return tgt(c.notes[i], `The <b>${['root', '3rd', '5th'][i]}</b> of the <b>${c.rn}</b> chord`); }), noTab:true}));
    exerciseRegistry = saved;
  }
  draw(); rebuildEx();
};
const FORMULA_NAMES = {major:'major', minor:'minor', harmonic:'harmonic minor', dorian:'Dorian', mixolydian:'Mixolydian', majpent:'major pentatonic', minpent:'minor pentatonic'};

/* Jam: backing track + key board with chord-tone rings + live stats */
WIDGETS.jam = (W, spec, wid) => {
  const keys = spec.progs.map((p, i) => { const k = `${wid}:${i}`; PROGRESSIONS[k] = {name:p.name, bars:p.bars}; return k; });
  const key = mkKey(spec.key[0], spec.key[1]);
  const fb = new Fretboard(22); fb.scalePcs = key.pcs;
  let curChord = null;
  const draw = () => fb.setNotes(keyNotesAll(key).map(n => ({...n, cls:curChord && CHORDS[curChord] && CHORDS[curChord].pcs.includes(pc(n.midi)) ? 'chordtone' : ''})));
  if (spec.title) W.appendChild(h(`<h3>${spec.title}</h3>`));
  W.appendChild(backingPanel(ch => { curChord = ch; draw(); }, keys));
  const wrap = document.createElement('div'); wrap.appendChild(labelBar(fb)); wrap.appendChild(fb.wrap); W.appendChild(wrap);
  draw();
  const st = h(`<div class="card row" style="gap:34px"><div class="stat j-n">0<small>notes</small></div><div class="stat j-k">–<small>in ${nice(key.root)} ${FORMULA_NAMES[spec.key[1]] || spec.key[1]}</small></div><div class="stat j-c">–<small>on chord tones</small></div>
    <div class="note" style="flex:1;margin:0">${spec.tip || 'Purple rings mark the notes of the chord that is playing. Aim for them when the chord changes, and start and end phrases on a root.'}</div></div>`);
  W.appendChild(st);
  let n = 0, k = 0, c = 0;
  pageListen(m => {
    if (!st.isConnected) return;
    n++; if (key.pcs.includes(pc(m))) k++; if (curChord && CHORDS[curChord].pcs.includes(pc(m))) c++;
    st.querySelector('.j-n').firstChild.textContent = n;
    st.querySelector('.j-k').firstChild.textContent = Math.round(k / n * 100) + '%';
    st.querySelector('.j-c').firstChild.textContent = Seq.backing ? Math.round(c / n * 100) + '%' : '–';
  });
};

/* Circle of fifths */
WIDGETS.circle = (W, spec, wid) => {
  const card = document.createElement('div'); card.className = 'card circlecard';
  const R1 = 210, R2 = 150, R3 = 95, C = 230;
  let svg = `<svg viewBox="0 0 460 460" class="circle">`;
  for (let i = 0; i < 12; i++) {
    const a0 = (i - 0.5) / 12 * 2 * Math.PI - Math.PI / 2, a1 = (i + 0.5) / 12 * 2 * Math.PI - Math.PI / 2;
    const p = (r, a) => `${C + r * Math.cos(a)},${C + r * Math.sin(a)}`;
    svg += `<path data-i="${i}" class="seg" d="M${p(R1, a0)} A${R1},${R1} 0 0 1 ${p(R1, a1)} L${p(R2, a1)} A${R2},${R2} 0 0 0 ${p(R2, a0)}Z"/>`;
    svg += `<path data-i="${i}" data-m="1" class="seg in" d="M${p(R2, a0)} A${R2},${R2} 0 0 1 ${p(R2, a1)} L${p(R3, a1)} A${R3},${R3} 0 0 0 ${p(R3, a0)}Z"/>`;
    const am = i / 12 * 2 * Math.PI - Math.PI / 2;
    svg += `<text x="${C + 180 * Math.cos(am)}" y="${C + 180 * Math.sin(am) + 7}" class="maj">${CIRCLE_MAJ[i]}</text>`;
    svg += `<text x="${C + 123 * Math.cos(am)}" y="${C + 123 * Math.sin(am) + 5}" class="min">${CIRCLE_MIN[i]}</text>`;
    svg += `<text x="${C + 226 * Math.cos(am)}" y="${C + 226 * Math.sin(am) + 4}" class="sig">${CIRCLE_SIG[i]}</text>`;
  }
  svg += `<text x="${C}" y="${C - 6}" class="ctr">Clockwise: up a 5th</text><text x="${C}" y="${C + 14}" class="ctr">Anticlockwise: up a 4th</text></svg>`;
  card.innerHTML = `<div class="circlewrap">${svg}<div class="circleinfo"></div></div>`;
  W.appendChild(card);
  const infoEl = card.querySelector('.circleinfo');
  const pick = (i, minor) => {
    card.querySelectorAll('.seg').forEach(s => s.classList.toggle('on', +s.dataset.i === i));
    const root = CIRCLE_ROOT[i], ch = diatonicChords(root, 'major');
    strum(plainSym(minor ? ch[5].sym : ch[0].sym));
    infoEl.innerHTML = `<h3 style="margin-top:0">${nice(root)} major · ${ch[5].sym.replace('m', '')} minor</h3>
      <div>Key signature: <b>${CIRCLE_SIG[i]}</b></div>
      <div>Neighbours: <b>${CIRCLE_MAJ[(i + 11) % 12]}</b> (IV) and <b>${CIRCLE_MAJ[(i + 1) % 12]}</b> (V)</div>
      <div class="chips" style="margin-top:10px">${ch.map(c => `<span class="chip" data-c="${plainSym(c.sym)}">${c.rn} ${c.sym}</span>`).join('')}</div>
      <p class="note">The three majors (I, IV, V) sit side by side on the outer ring, and the three minors (ii, iii, vi) sit right under them on the inner ring.</p>`;
    infoEl.querySelectorAll('[data-c]').forEach(c => c.onclick = () => strum(c.dataset.c));
  };
  card.querySelectorAll('.seg').forEach(s => s.onclick = () => pick(+s.dataset.i, !!s.dataset.m));
  pick(0);
};

/* Tuner with tuning choice */
WIDGETS.tuner = (W, spec, wid) => {
  const card = h(`<div class="card"><div class="row"><b>Tuning</b><select class="tsel"><option value="0">Standard — E A D G B E</option><option value="-1">E♭ — E♭ A♭ D♭ G♭ B♭ E♭</option></select>
    <span class="note" style="margin:0">Choosing E♭ here also tells every exercise in the app that your guitar is a half step down.</span></div>
    <div class="tuner"><div class="big t-note">–</div><div class="scale"><div class="needle t-needle"></div></div><div class="t-txt" style="color:var(--muted)">Play one open string at a time</div></div>
    <div class="row t-refs" style="justify-content:center"></div></div>`).firstChild;
  W.appendChild(card);
  const sel = card.querySelector('.tsel'); sel.value = String(settings.tuneOff || 0);
  const refs = () => {
    const off = settings.tuneOff || 0;
    card.querySelector('.t-refs').innerHTML = 'Reference tones: ' + [6, 5, 4, 3, 2, 1].map(s => `<button class="small" data-r="${OPEN[s] + off}">${s}: ${octFlat(OPEN[s] + off)}</button>`).join('');
    card.querySelectorAll('[data-r]').forEach(b => b.onclick = () => pluck(+b.dataset.r, 0, 0.6));
  };
  sel.onchange = () => { settings.tuneOff = +sel.value; saveSettings(); refs(); };
  refs();
  tunerUpdate = (m, cents) => {
    if (!card.isConnected) return;
    const n = card.querySelector('.t-note');
    if (m == null) { n.textContent = '–'; return; }
    n.textContent = octFlat(m);
    card.querySelector('.t-needle').style.left = (50 + Math.max(-50, Math.min(50, cents))) + '%';
    const off = settings.tuneOff || 0, s = Object.keys(OPEN).find(k => OPEN[k] + off === m);
    card.querySelector('.t-txt').textContent = (Math.abs(cents) < 5 ? 'In tune ' : cents < 0 ? 'Flat — tighten ' : 'Sharp — loosen ') + (s ? `(string ${s}) ` : '(not an open-string note for this tuning) ') + `${cents >= 0 ? '+' : ''}${cents.toFixed(0)}¢`;
  };
};
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const octFlat = m => FLATS[pc(m)] + (Math.floor(m / 12) - 1);

/* Compare two notes in cents (relative tuning, intonation) */
WIDGETS.compare = (W, spec, wid) => {
  const card = document.createElement('div'); card.className = 'card';
  card.innerHTML = `<h3 style="margin-top:0">${spec.title || 'Compare two notes'}</h3><p class="sub" style="margin:4px 0">${spec.desc || ''}</p>`;
  spec.steps.forEach((st, i) => {
    const r = h(`<div class="cmp"><div class="cmp-l">${st.label}</div>
      <button class="small" data-w="a">① Listen: ${st.a}</button><span class="cmp-a">–</span>
      <button class="small" data-w="b">② Listen: ${st.b}</button><span class="cmp-b">–</span>
      <span class="cmp-r"></span></div>`).firstChild;
    const vals = {};
    r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      if (!analyser) { r.querySelector('.cmp-r').textContent = 'Connect your guitar first.'; return; }
      const w = b.dataset.w; b.textContent = 'Listening… play and let it ring';
      const samples = [], t0 = performance.now();
      const iv = setInterval(() => {
        if (det.cur != null && det.freq) samples.push(det.freq);
        if (performance.now() - t0 > 1600) {
          clearInterval(iv);
          b.textContent = (w === 'a' ? '① Listen: ' + st.a : '② Listen: ' + st.b);
          if (samples.length < 5) { r.querySelector('.cmp-' + w).textContent = 'nothing heard'; return; }
          samples.sort((x, y) => x - y); vals[w] = samples[samples.length >> 1];
          r.querySelector('.cmp-' + w).textContent = vals[w].toFixed(1) + ' Hz';
          if (vals.a && vals.b) {
            const cents = 1200 * Math.log2(vals.b / vals.a) - 100 * (st.semis || 0);
            const ok = Math.abs(cents) < 6;
            r.querySelector('.cmp-r').innerHTML = `<b style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${cents >= 0 ? '+' : ''}${cents.toFixed(0)}¢</b> ${ok ? 'matched' : (st.advice ? st.advice(cents) : cents > 0 ? 'second note is sharp' : 'second note is flat')}`;
          }
        }
      }, 30);
    });
    card.appendChild(r);
  });
  W.appendChild(card);
};

/* Capo: shape + capo fret -> sounding chord */
WIDGETS.capo = (W, spec, wid) => {
  const shapesList = ['G', 'C', 'D', 'Em', 'Am', 'E', 'A', 'Cadd9', 'Dm'];
  const card = h(`<div class="card"><div class="row"><b>Capo</b><select class="cp-f">${[0,1,2,3,4,5,6,7,8,9].map(f => `<option value="${f}">${f ? 'fret ' + f : 'no capo'}</option>`).join('')}</select>
    <b>Chord shape</b><select class="cp-s">${shapesList.map(s => `<option>${s}</option>`).join('')}</select>
    <span class="cp-out" style="font-size:22px;font-weight:700"></span></div>
    <table class="keychart cp-table"></table></div>`).firstChild;
  W.appendChild(card);
  const fb = new Fretboard(22);
  const blk = fbBlock(fb); W.appendChild(blk);
  const grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid);
  const fSel = card.querySelector('.cp-f'), sSel = card.querySelector('.cp-s');
  fSel.value = spec.capo || 4; sSel.value = 'G';
  const sounding = (sym, capo) => { const p = parseSym(sym); const r = (parseNote(p.root).pc + capo) % 12; return FLATS[r].replace('G♭', 'F♯').replace('D♭', 'C♯') + sym.slice(p.root.length); };
  const shapeNotes = () => {
    const capo = +fSel.value, sym = sSel.value, sh = openChord(sym), p = parseSym(sym);
    const key = mkKey(FLATS[(parseNote(p.root).pc + capo) % 12].replace('♭', 'b'), chordFormula(sym));
    return sh.voicing.map((f, i) => f == null ? null : mkN(6 - i, f + capo, key)).filter(Boolean).sort((a, b) => b.s - a.s);
  };
  const upd = () => {
    const capo = +fSel.value;
    card.querySelector('.cp-out').innerHTML = `→ sounds as <span style="color:var(--accent)">${sounding(sSel.value, capo)}</span>`;
    fb.setNotes(shapeNotes()); fb.setCapo(capo);
    card.querySelector('.cp-table').innerHTML = `<tr><th>Capo</th>${['G', 'C', 'D', 'Em', 'Am'].map(s => `<th>${s} shape</th>`).join('')}</tr>` +
      [0, 1, 2, 3, 4, 5, 7].map(c => `<tr class="${c === capo ? 'on' : ''}"><td>${c || 'none'}</td>${['G', 'C', 'D', 'Em', 'Am'].map(s => `<td>${sounding(s, c)}</td>`).join('')}</tr>`).join('');
  };
  fSel.onchange = upd; sSel.onchange = upd; upd();
  const saved = exerciseRegistry; exerciseRegistry = saved;
  grid.appendChild(exerciseCard({id:`${wid}:play`, title:'Play the shape with the capo on', desc:'Clamp the capo where shown and play the chord one string at a time, low to high. You are graded on the real pitches.', fb, build:() => shapeNotes()}));
  grid.appendChild(exerciseCard({id:`${wid}:song`, title:'Capo 4: the G–D–Cadd9 move', desc:'With the capo at fret 4, play the roots of the G, D and Cadd9 shapes (string 6 fret 3, string 4 open, string 5 fret 3 — all relative to the capo). They sound as B, F♯ and E.',
    build:() => [mk2(6, 7), mk2(4, 4), mk2(5, 7)], fb}));
  function mk2(s, f) { const k = mkKey('B', 'major'); return mkN(s, f, k); }
};

/* Rhythm: subdivision timing trainer */
let rhythmTimer = null;
WIDGETS.rhythm = (W, spec, wid) => {
  const fb = spec.board ? new Fretboard(22) : null;
  if (fb) { const b = fbBlock(fb); W.appendChild(b); if (spec.key) { const k = mkKey(spec.key[0], spec.key[1]); fb.scalePcs = k.pcs; fb.setNotes(keyNotesAll(k).map(n => ({...n, cls:'faint'}))); } }
  const grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid);
  spec.patterns.forEach((pt, i) => {
    const id = `${wid}:${pt.id || i}`; exerciseRegistry.push(id);
    const best = progress[id];
    const el = h(`<div class="ex"><div class="top"><span class="ttl">${pt.name}</span><button class="small primary go">Start</button>
      <label style="font-size:15px">BPM <input type="number" class="bpm" value="${pt.bpm || 60}" min="40" max="${pt.max || 110}" style="width:64px"></label>
      <span class="stars">${best ? starStr(best.stars) : starStr(0)}</span></div>
      <div class="desc">${pt.desc}</div>${pt.notes ? `<div class="tabview">${tabHTML(pt.notes(), -1)}</div>` : ''}
      <div class="rh-status feedback"></div><div class="rh-graph"></div></div>`).firstChild;
    grid.appendChild(el);
    el.querySelector('.go').onclick = () => runRhythm(el, pt, id, fb);
  });
};
function runRhythm(el, pt, id, fb) {
  ensureCtx();
  const status = el.querySelector('.rh-status'), graph = el.querySelector('.rh-graph');
  if (!analyser && !settings.mouse) { status.className = 'rh-status feedback bad'; status.textContent = 'Connect your guitar first (button at the top).'; return; }
  const bpm = Math.max(40, Math.min(160, +el.querySelector('.bpm').value || 60)), beat = 60 / bpm, sub = pt.sub || 3, beats = pt.beats || 8;
  const t0 = ctx.currentTime + 0.25, startPlay = t0 + 4 * beat, end = startPlay + beats * beat;
  for (let b = 0; b < 4 + beats; b++) click(t0 + b * beat, b % 4 === 0);
  const offsetMs = performance.now() - ctx.currentTime * 1000;
  const events = [];
  const fn = m => { const t = (performance.now() - offsetMs) / 1000; if (t > startPlay - beat / sub / 2 && t < end) events.push({t, m}); };
  noteListeners.add(fn); PAGE_LISTENERS.push(fn);
  status.className = 'rh-status feedback'; status.textContent = `Count-in: 4 clicks, then play ${sub} notes per click for ${beats} clicks.`;
  if (fb && pt.notes) fb.setNotes(pt.notes());
  const done = () => {
    noteListeners.delete(fn);
    const slot = beat / sub, n = beats * sub;
    const devs = [], used = new Set();
    events.forEach(e => { const k = Math.round((e.t - startPlay) / slot); if (k >= 0 && k < n && !used.has(k)) { used.add(k); devs.push({k, d:(e.t - startPlay - k * slot) * 1000, m:e.m}); } });
    const cover = used.size / n;
    const med = devs.length ? devs.map(d => d.d).sort((a, b) => a - b)[devs.length >> 1] : 0;
    const spread = devs.length ? devs.reduce((a, d) => a + Math.abs(d.d - med), 0) / devs.length : 999;
    let pitchOk = null;
    if (pt.notes) { const ns = pt.notes(); pitchOk = devs.filter(d => d.m === ns[d.k % ns.length].midi).length / Math.max(1, devs.length); }
    const stars = cover >= 0.9 && spread <= 25 ? 3 : cover >= 0.75 && spread <= 45 ? 2 : 1;
    status.className = 'rh-status feedback ' + (stars === 3 ? 'good' : stars === 2 ? '' : 'bad');
    status.innerHTML = `${starStr(stars)} &nbsp;Notes caught: <b>${used.size}/${n}</b> · evenness: <b>±${Math.round(spread)} ms</b>${pitchOk != null ? ` · right notes: <b>${Math.round(pitchOk * 100)}%</b>` : ''} <span style="color:var(--muted)">(your ${Math.round(med)} ms average delay — interface latency — is ignored)</span>`;
    // timeline
    const Wd = 900, Hh = 46;
    let s = `<svg viewBox="0 0 ${Wd} ${Hh}" style="width:100%;max-width:900px">`;
    for (let k = 0; k <= n; k++) { const x = 10 + k / n * (Wd - 20); s += `<line x1="${x}" y1="${k % sub ? 16 : 6}" x2="${x}" y2="${Hh - 6}" stroke="${k % sub ? '#ddd' : '#999'}"/>`; }
    devs.forEach(d => { const x = 10 + (d.k + (d.d - med) / 1000 / slot) / n * (Wd - 20); const off = Math.abs(d.d - med); s += `<circle cx="${x}" cy="${Hh / 2}" r="5" fill="${off < 25 ? 'var(--good)' : off < 50 ? '#e6a400' : 'var(--bad)'}"/>`; });
    graph.innerHTML = s + '</svg>';
    const prev = progress[id] || {stars:0}; progress[id] = {stars:Math.max(prev.stars, stars)}; saveProgress();
    el.querySelector('.stars').textContent = starStr(progress[id].stars); renderNav();
  };
  if (rhythmTimer) clearTimeout(rhythmTimer);
  rhythmTimer = setTimeout(done, (end - ctx.currentTime) * 1000 + 300);
}

/* Drills: note names, intervals, octaves */
WIDGETS.drill = (W, spec, wid) => {
  const fb = new Fretboard(22);
  W.appendChild(fbBlock(fb));
  fb.setNotes([]);
  const grid = document.createElement('div'); grid.className = 'exgrid'; W.appendChild(grid);
  const NATS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], ALL = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
  const noteOnString = (s, pcT) => { const f = ((pcT - OPEN[s]) % 12 + 12) % 12; return {s, f, midi:OPEN[s] + f, alts:[OPEN[s] + f, OPEN[s] + f + 12].filter(x => x - OPEN[s] <= 22)}; };
  const add = (id, title, desc, build, extra) => grid.appendChild(exerciseCard(Object.assign({id:`${wid}:${id}`, title, desc, fb, build, noTab:true, memory:true}, extra || {})));
  if (spec.kind === 'notes') {
    [6, 5, 4, 3, 2, 1].forEach(s => add(`nat${s}`, `Naturals on string ${s}`, `Eight random natural notes (no sharps or flats) on string ${s}. Either octave counts.`,
      () => Array.from({length:8}, () => { const nm = NATS[Math.floor(Math.random() * 7)], t = noteOnString(s, parseNote(nm).pc); return {...t, prompt:`String ${s}: play <b>${nm}</b>`}; })));
    add('all', 'All 12 notes, any string', 'Twelve prompts mixing sharps, flats and strings. Use the open-string notes and the 5th/7th/12th-fret markers as anchors.',
      () => Array.from({length:12}, () => { const s = 1 + Math.floor(Math.random() * 6), p = Math.floor(Math.random() * 12); return {...noteOnString(s, p), prompt:`String ${s}: play <b>${ALL[p]}</b>`}; }));
    add('across', 'One note across all strings', 'Pick up the same note on every string, 6 to 1. A different note each run.',
      () => { const p = Math.floor(Math.random() * 12); return [6, 5, 4, 3, 2, 1].map(s => ({...noteOnString(s, p), prompt:`<b>${ALL[p]}</b> on string ${s}`})); });
    add('oct', 'Octave shapes', 'A note is shown; play the same note an octave higher. Two strings up and two frets up — three frets when the jump crosses the G–B pair.',
      () => Array.from({length:8}, () => { const s = 3 + Math.floor(Math.random() * 4), f = 1 + Math.floor(Math.random() * 9), m = OPEN[s] + f; return {midi:m + 12, prompt:`Octave above <b>${NAMES[pc(m)]}</b> (string ${s}, fret ${f})`, show:[{s, f, midi:m, iv:'R', name:NAMES[pc(m)], ivc:'R'}]}; }), {memory:false});
  }
  if (spec.kind === 'intervals') {
    const IV = [[1, 'm2', 'minor 2nd'], [2, 'M2', 'major 2nd'], [3, 'm3', 'minor 3rd'], [4, 'M3', 'major 3rd'], [5, 'P4', 'perfect 4th'], [6, 'TT', 'tritone (♯4/♭5)'], [7, 'P5', 'perfect 5th'], [8, 'm6', 'minor 6th'], [9, 'M6', 'major 6th'], [10, 'm7', 'minor 7th'], [11, 'M7', 'major 7th'], [12, 'P8', 'octave']];
    const make = set => () => Array.from({length:10}, () => {
      const [semi, ab, full] = set[Math.floor(Math.random() * set.length)];
      const s = [6, 5, 4][Math.floor(Math.random() * 3)], f = 1 + Math.floor(Math.random() * 8), m = OPEN[s] + f;
      return {midi:m + semi, prompt:`From <b>${NAMES[pc(m)]}</b> (string ${s}, fret ${f}) play a <b>${full}</b> up`, show:[{s, f, midi:m, iv:'R', name:NAMES[pc(m)], ivc:'R'}]};
    });
    add('small', '2nds and 3rds', 'Up a minor/major 2nd or 3rd from the orange root. Same string or the next string — any location with the right pitch counts.', make(IV.slice(0, 4)), {memory:false});
    add('mid', '4ths, 5ths and the tritone', 'The "power" intervals. On adjacent strings a 4th is the same fret and a 5th is two frets up (one more across G–B).', make(IV.slice(4, 7)), {memory:false});
    add('big', '6ths, 7ths and the octave', 'The wide intervals, usually two strings up from the root.', make(IV.slice(7)), {memory:false});
    add('mix', 'All intervals', 'Ten random intervals from minor 2nd to octave.', make(IV), {memory:false});
  }
};

/* Plain HTML block in the work column */
WIDGETS.html = (W, spec) => { W.appendChild(h(`<div class="card prose">${spec.html}</div>`)); };
/* Chord boxes gallery (read-only) */
WIDGETS.boxes = (W, spec) => {
  const shapes = spec.shapes();
  W.appendChild(h(`<div class="card"><b>${spec.title || ''}</b><div class="boxgallery">${shapes.map(s => `<div class="bx" data-sym="${s.sym || ''}">${chordBoxSVG(s, 1.4)}<div>${s.name}</div></div>`).join('')}</div></div>`));
  W.querySelectorAll('.bx').forEach(b => b.onclick = () => b.dataset.sym && strum(b.dataset.sym));
};

/* ---------- helpers used by lesson specs ---------- */
function diatonicTriadShapes(tonic, formula, set) {
  return diatonicChords(tonic, formula).map(c => {
    const q = c.q, pairs = voiceTriad(c.root.replace('♯', '#').replace('♭', 'b'), q, set || [3, 2, 1], INV_ORDER.root, false, 1);
    return pairs ? shapeFrom(pairs, chordKey(c.root.replace('♯', '#').replace('♭', 'b'), q), `${c.rn} ${c.sym}`, {group:'Root-position triads'}) : null;
  }).filter(Boolean);
}
function chordScaleNotes(tonic, formula, set) {
  // each diatonic triad voiced on a string set, in order, as one long sequence labelled against the key
  const key = mkKey(tonic, formula);
  return diatonicTriadShapes(tonic, formula, set).flatMap(sh => sh.notes.map(n => mkN(n.s, n.f, key)));
}
function seqNotes(pairs, key) { return pairs.map(([s, f]) => mkN(s, f, key)); }
const FIVE = ['Position 1', 'Position 2', 'Position 3', 'Position 4', 'Position 5'];
function positionsFacts(root, kind) {
  return scalePositions(root, kind).map(sh => { const [lo, hi] = spanOf(sh.notes); return `<b>${sh.name}</b>${sh.caged ? ' (' + sh.caged + ')' : ''}: frets ${lo}–${hi}, roots on ${rootsDesc(sh.notes)}.`; });
}

function connectShapes(shapes, wrap) {
  const out = [], n = shapes.length;
  for (let i = 0; i < (wrap ? n : n - 1); i++) {
    const a = shapes[i].notes, bRaw = shapes[(i + 1) % n].notes;
    let best = null, bo = -1;
    [0, 12, -12].forEach(o => { const c = shiftNotes(bRaw, o); if (!c) return; const ov = c.filter(x => a.some(y => y.s === x.s && y.f === x.f)).length; if (ov > bo) { bo = ov; best = c; } });
    const map = new Map();
    a.forEach(x => map.set(x.s + '-' + x.f, {...x, shared:false}));
    best.forEach(x => { const k = x.s + '-' + x.f; map.set(k, {...x, shared:map.has(k)}); });
    out.push({name:`${shapes[i].name.replace('Position ', 'Pos ')} + ${shapes[(i + 1) % n].name.replace('Position ', '')}`, notes:sortNotes([...map.values()]), key:shapes[i].key, pcs:shapes[i].pcs, ex:['shared', 'up', 'down']});
  }
  return out;
}
function oneOctave(root, formula, s0, hl) {
  const key = mkKey(root, formula, hl);
  let rf = 1; while (pc(OPEN[s0] + rf) !== key.pc) rf++;
  const m0 = OPEN[s0] + rf, pairs = []; let s = s0;
  for (let m = m0; m <= m0 + 12; m++) {
    if (!key.pcs.includes(pc(m))) continue;
    while (s >= 1 && m - OPEN[s] > rf + 3) s--;
    if (s < 1) break;
    pairs.push([s, m - OPEN[s]]);
  }
  return shapeFrom(pairs, key, `Root on string ${s0}`);
}
function wholeNeck(root, formula, hl) { const key = mkKey(root, formula, hl); return {name:'Whole neck', notes:keyNotesAll(key), key, pcs:key.pcs, ex:[]}; }
