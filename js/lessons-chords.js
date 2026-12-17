"use strict";
/* ============================================================
   CHORDS CATEGORY — the 20 lessons not already in the library
   (song lessons teach the techniques with original exercises;
    the original pages hold the actual song parts)
   ============================================================ */

/* ---------- helpers ---------- */
// a CAGED form placed nearest to a given fret
function formChordAt(sym, form, near, name) {
  const base = formChord(sym, form); if (!base) return null;
  let best = null;
  [-12, 0, 12].forEach(o => {
    const fr = base.voicing.map(x => x == null ? null : x + o);
    const vals = fr.filter(x => x != null);
    if (vals.some(x => x < 0 || x > 22)) return;
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    if (!best || Math.abs(avg - near) < best.d) best = {d:Math.abs(avg - near), fr};
  });
  return voicingShape(best.fr, sym, name || `${nice(sym)} · ${form} shape`, {form});
}
// keep only some strings of a shape (partial barre chords, triads inside a shape)
function maskShape(sh, keep, name) {
  const v = sh.voicing.map((f, i) => keep.includes(6 - i) ? f : null);
  return voicingShape(v, sh.sym, name);
}
// every diatonic chord of a key in one area of the neck
function positionChords(tonic, formula, near, seventh) {
  return diatonicChords(tonic, formula).map(c => {
    const sym = plainSym(seventh ? c.sym7 : c.sym).replace('m7♭5', 'm7b5');
    let best = null;
    ['E', 'A', 'D', 'C', 'G'].forEach(f => {
      const sh = formChordAt(sym, f, near); if (!sh) return;
      const vals = sh.voicing.filter(x => x != null && x > 0), avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
      const d = Math.abs(avg - near);
      if (!best || d < best.d) best = {d, sh};
    });
    return best && Object.assign(best.sh, {name:`${c.rn} ${seventh ? c.sym7 : c.sym}`});
  }).filter(Boolean);
}
// n-note voicing on given strings, in a given order of chord tones
function voiceN(root, formula, strings, order, maxSpan = 4) {
  const key = mkKey(root, formula), tones = key.degs.map(d => (key.pc + parseDeg(d).semis) % 12);
  let best = null;
  const rec = (i, prevM, frets) => {
    if (i === strings.length) {
      const v = frets.filter(f => f > 0), lo = Math.min(...v), hi = Math.max(...v);
      if (hi - lo > maxSpan || lo < 1) return;
      const sc = lo + (hi - lo) * 0.5;
      if (!best || sc < best.sc) best = {sc, frets:frets.slice()};
      return;
    }
    for (let f = 0; f <= 22; f++) {
      const m = OPEN[strings[i]] + f;
      if (pc(m) !== tones[order[i]] || m <= prevM || (i && m - prevM > 12)) continue;
      if (frets.length && Math.abs(f - frets[0]) > maxSpan) continue;
      frets.push(f); rec(i + 1, m, frets); frets.pop();
    }
  };
  rec(0, -1, []);
  if (!best) return null;
  return shapeFrom(strings.map((s, i) => [s, best.frets[i]]), key, '', {voicing:[6, 5, 4, 3, 2, 1].map(st => { const k = strings.indexOf(st); return k < 0 ? null : best.frets[k]; })});
}
// two-note intervals (double stops) along a pair of strings, diatonic to a key
function dyadRun(root, formula, sLow, sHigh, stepsUp, lo, hi) {
  const key = mkKey(root, formula), pcs = key.degs.map(d => (key.pc + parseDeg(d).semis) % 12);
  const scaleUp = (m, n) => { let x = m; for (let k = 0; k < n; k++) { x++; while (!pcs.includes(pc(x))) x++; } return x; };
  const out = [];
  for (let f = lo; f <= hi; f++) {
    const m = OPEN[sLow] + f; if (!pcs.includes(pc(m))) continue;
    const t = scaleUp(m, stepsUp), f2 = t - OPEN[sHigh];
    if (f2 >= 0 && f2 <= 22 && Math.abs(f2 - f) <= 3) out.push(mkN(sLow, f, key), mkN(sHigh, f2, key));
  }
  return out;
}
// two notes per chord change: the bass then the top string — a proxy for a clean, fast chord change
function changeDrill(syms, reps = 1) {
  const seq = []; for (let r = 0; r < reps; r++) seq.push(...syms);
  return () => seq.flatMap(sym => {
    const sh = typeof sym === 'string' ? (OPEN_CHORDS[sym] ? openChord(sym) : barreFor(sym)) : sym;
    const ns = sh.notes.slice().sort((a, b) => b.s - a.s);
    const lo = ns[0], hi = ns[ns.length - 1];
    return [{...lo, prompt:`<b>${sh.name}</b> — bass note`}, {...hi, prompt:`<b>${sh.name}</b> — top string`}];
  });
}
const chordShapeOf = sym => OPEN_CHORDS[sym] ? openChord(sym) : barreFor(sym);

/* key finder widget */
WIDGETS.keyfinder = (W, spec) => {
  const card = h(`<div class="card keyfind"><b>Key finder</b><p class="sub" style="margin:4px 0">Type the chords of a song (e.g. <i>C Am D G</i>) and see which keys contain them all.</p>
    <input value="${spec.start || 'C Am D G'}"><div class="res"></div></div>`).firstChild;
  W.appendChild(card);
  const inp = card.querySelector('input'), res = card.querySelector('.res');
  const run = () => {
    const syms = inp.value.split(/[\s,–-]+/).filter(Boolean).map(x => x.replace('♯', '#').replace('♭', 'b'));
    const pcsOf = s => { const c = parseChord(s); return c ? c.pcs.sort().join() + '|' + c.root : null; };
    const want = syms.map(pcsOf).filter(Boolean);
    const hits = [];
    CIRCLE_ROOT.forEach(r => {
      const chs = diatonicChords(r, 'major').map(c => pcsOf(plainSym(c.sym)));
      if (want.every(w => chs.includes(w))) hits.push(r);
    });
    res.innerHTML = !want.length ? '' : hits.length ? hits.map(r => { const ch = diatonicChords(r, 'major'); const rm = ch[5].sym.replace('m', '');
      return `<div class="row" style="margin:4px 0"><b style="min-width:220px">${nice(r)} major / ${rm} minor</b>${ch.map(c => `<span class="chip ${syms.some(s => pcsOf(s) === pcsOf(plainSym(c.sym))) ? 'now' : ''}">${c.rn} ${c.sym}</span>`).join('')}</div>`; }).join('')
      + `<p class="note">Highlighted chords are the ones you typed. If two keys fit, listen for where the song feels at rest, check the last chord, and look for the pair of major chords a whole step apart (IV and V).</p>`
      : '<p class="note">No single major/minor key contains all of those — the song may borrow chords, change key, or use a mode.</p>';
  };
  inp.oninput = run; run();
};

/* =================== CHORD SHAPES =================== */
LESSON({id:'movable-chord-shapes', title:'Movable Chord Shapes', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'Major & minor', html:`<p>The fretboard is a grid, so any chord shape without open strings can slide anywhere: the G major barre at fret 3 becomes <b>A</b> at fret 5 and <b>B</b> at fret 7. Learn the shape once, play it in twelve keys.</p>
    <p>The <b>CAGED</b> system gives five movable major shapes — the open C, A, G, E and D chords turned into barre shapes — and the minor CAGED system does the same for minor. Here they're all shown as G and G minor.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [...['E', 'A', 'D', 'C', 'G'].map(f => Object.assign(formChordAt('G', f, 6), {group:'G major'})), ...['E', 'A', 'D', 'C', 'G'].map(f => Object.assign(formChordAt('Gm', f, 6), {group:'G minor'}))]}]},
  {t:'7th, sus shapes', html:`<p><b>Major 7th</b> shapes have roots on strings 6, 5 and 4. Lower the 7th one fret and you have a <b>dominant 7th</b>; lower the 3rd as well and you have a <b>minor 7th</b>. Seeing them as one shape with moving parts makes them easy to remember.</p>
    <p><b>Sus4</b> raises the 3rd to the 4th; <b>sus2</b> lowers it to the 2nd. There are three common movable shapes of each.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [...['E', 'A', 'D'].map(f => Object.assign(formChordAt('Gmaj7', f, 6), {group:'Major 7th'})), ...['E', 'A', 'D'].map(f => Object.assign(formChordAt('G7', f, 6), {group:'Dominant 7th'})), ...['E', 'A', 'D'].map(f => Object.assign(formChordAt('Gm7', f, 6), {group:'Minor 7th'})),
     ...['E', 'A', 'D'].map(f => formChordAt('Gsus4', f, 6)).filter(Boolean).map(s => Object.assign(s, {group:'Sus4'})), ...['A', 'D'].map(f => formChordAt('Gsus2', f, 6)).map(s => Object.assign(s, {group:'Sus2'}))]}],
   quiz:[{q:'G barre chord at fret 3 moved to fret 7 is…', opts:['B', 'A', 'C', 'B♭']}, {q:'Major 7 shape → dominant 7 shape:', opts:['lower the 7th one fret', 'lower the 3rd one fret', 'raise the 5th', 'lower the root']}, {q:'Dominant 7 → minor 7:', opts:['lower the 3rd one fret', 'lower the 7th', 'raise the 3rd', 'drop the 5th']}]},
]});

LESSON({id:'barre-chords', title:'Barre Chords', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'Root on string 6', html:`<p>In a <b>barre chord</b> your index finger lies across several strings like a capo, and the other fingers form an open-chord shape on top. Because nothing is open, the whole shape is movable. G at fret 3 slides up two frets to A.</p>
    <p>From the 6th-string major shape, the others follow:</p><ul><li><b>Minor</b>: lift the middle finger (the 3rd drops a half step).</li><li><b>Major 7th</b>: reshuffle fingers 2–4 to put the major 7th on string 4.</li>
    <li><b>Dominant 7th</b>: lift the pinky from the major shape.</li><li><b>Minor 7th</b>: lift the middle finger from the dominant 7th.</li></ul>`,
   work:[{type:'shapes', boxes:true, shapes:() => ['G', 'Gm', 'Gmaj7', 'G7', 'Gm7'].map(s => formChordAt(s, 'E', 4))}]},
  {t:'Root on string 5', html:`<p>The 5th-string major shape barres five strings, with fingers 2–4 (or a ring-finger barre) on strings 4–2. For <b>minor</b>, the 3rd on string 2 drops a half step. Major 7th, dominant 7th and minor 7th follow the same "change one note" logic.</p>
    <h3>Easier versions and tips</h3><ul><li>Leave out the bass root (string 6 or 5) and you get an easier inversion that still works in a band.</li><li>Thumb on the back of the neck, around the middle — not wrapped over.</li>
    <li>Fret close to the fret wire and roll the index slightly onto its bony edge.</li><li>Start around frets 5–9, where the strings need less pressure, then work down toward the nut.</li></ul>`,
   work:[{type:'shapes', boxes:true, shapes:() => [...['C', 'Cm', 'Cmaj7', 'C7', 'Cm7'].map(s => formChordAt(s, 'A', 4)), Object.assign(maskShape(formChordAt('G', 'E', 4), [5, 4, 3, 2, 1], 'G without the 6th string'), {group:'Without the bass root'}), Object.assign(maskShape(formChordAt('C', 'A', 4), [4, 3, 2, 1], 'C without the 5th string'), {group:'Without the bass root'})]},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – C – D – G (barre)', bars:['G', 'C', 'D', 'G']}, {name:'Am – F – C – G', bars:['Am', 'F', 'C', 'G']}]}],
   quiz:[{q:'From a 6th-string major barre, how do you make it minor?', opts:['Lift the middle finger', 'Lift the pinky', 'Move the barre up a fret', 'Mute string 6']}, {q:'Where should the thumb sit?', opts:['Behind the neck, around the middle', 'Wrapped over the top', 'Under the headstock', 'Anywhere']}, {q:'Best frets to start practising barres?', opts:['Around 5–9', 'Fret 1', 'Above 15', 'Open position']}]},
]});

LESSON({id:'easy-barre-chord-alternatives', title:'Easy Barre Chord Alternatives', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'6th-string root', html:`<p>Full barre chords sound big but they're tiring, especially for beginners or over a long song. The alternatives below keep the <b>same position</b> on the neck — some are smaller barres, some are the triads hiding inside the full shape.</p>
    <p>Fewer strings is often <i>better</i> in a band: the bass player covers the low end, and a lighter voicing sits nicely in the mix.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => { const G = formChordAt('G', 'E', 4), Gm = formChordAt('Gm', 'E', 4); return [
     Object.assign(G, {name:'G full barre', group:'Major'}), Object.assign(maskShape(G, [5, 4, 3, 2, 1], 'Strings 1–5'), {group:'Major'}), Object.assign(maskShape(G, [4, 3, 2, 1], 'Strings 1–4 (mini barre)'), {group:'Major'}), Object.assign(maskShape(G, [3, 2, 1], 'Triad, strings 1–3'), {group:'Major'}), Object.assign(maskShape(G, [4, 3, 2], 'Triad, strings 2–4'), {group:'Major'}),
     Object.assign(Gm, {name:'Gm full barre', group:'Minor'}), Object.assign(maskShape(Gm, [5, 4, 3, 2, 1], 'Strings 1–5'), {group:'Minor'}), Object.assign(maskShape(Gm, [4, 3, 2, 1], 'Strings 1–4'), {group:'Minor'}), Object.assign(maskShape(Gm, [3, 2, 1], 'Triad, strings 1–3'), {group:'Minor'}), Object.assign(maskShape(Gm, [4, 3, 2], 'Triad, strings 2–4'), {group:'Minor'})]; }}]},
  {t:'5th-string root', html:`<p>The 5th-string shapes are smaller already, so the alternatives are 3–4 note versions. Choose by context: full shapes for solo strumming, lighter ones in a band or for fast changes.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => { const C = formChordAt('C', 'A', 4), Cm = formChordAt('Cm', 'A', 4); return [
     Object.assign(C, {name:'C full barre', group:'Major'}), Object.assign(maskShape(C, [5, 4, 3, 2], 'Strings 2–5'), {group:'Major'}), Object.assign(maskShape(C, [4, 3, 2], 'Triad, strings 2–4'), {group:'Major'}), Object.assign(maskShape(C, [3, 2, 1], 'Triad, strings 1–3'), {group:'Major'}),
     Object.assign(Cm, {name:'Cm full barre', group:'Minor'}), Object.assign(maskShape(Cm, [5, 4, 3, 2], 'Strings 2–5'), {group:'Minor'}), Object.assign(maskShape(Cm, [4, 3, 2], 'Triad, strings 2–4'), {group:'Minor'}), Object.assign(maskShape(Cm, [3, 2, 1], 'Triad, strings 1–3'), {group:'Minor'}), Object.assign(voicingShape('xx1013', 'Cm', 'Cm, strings 1–4 (no barre)'), {group:'Minor'})]; }},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}, {name:'Am – F – C – G', bars:['Am', 'F', 'C', 'G']}]}],
   quiz:[{q:'Why use a smaller voicing in a band?', opts:['The bass covers the low end and it sits better in the mix', 'It is louder', 'It changes the key', 'It is required for minor chords']}, {q:'A triad from the top three strings of a G barre contains…', opts:['G, B and D', 'G and D only', 'G, B, D and F', 'G, C and D']}]},
]});

LESSON({id:'power-chords-on-guitar', title:'Power Chords on Guitar', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'What and how', html:`<p>A <b>power chord</b> is just the <b>root and 5th</b> (often with the root doubled an octave up). Written <b>G5</b>, <b>C5</b>. With no 3rd it's neither major nor minor — which is exactly why it sounds so solid with distortion, and why it fits over almost anything. C major is C–E–G; C5 is just C and G.</p>
    <ul><li><b>3-note shape</b>: root on string 6 or 5 (identical shapes), fingers 1–3–4. With the root on string 4, the top note moves up a fret because of the G–B tuning.</li><li><b>2-note shape</b>: root and 5th only, fingers 1–3 or 1–4.</li></ul>
    <p>Classic power-chord riffs include <i>Smoke on the Water</i>, <i>Iron Man</i> and <i>I Wanna Be Sedated</i>.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [voicingShape('355xxx', 'G5', 'G5 · root string 6'), voicingShape('x355xx', 'C5', 'C5 · root string 5'), voicingShape('xx356x', 'F5', 'F5 · root string 4'), voicingShape('35xxxx', 'G5', 'G5 · 2 notes'), voicingShape('x35xxx', 'C5', 'C5 · 2 notes')]},
    {type:'exercises', items:[{id:'roots', title:'Move it around: G5 – C5 – D5 – G5', desc:'Same 3-note shape, roots on strings 6 and 5. Play each chord low to high.', notes:() => [voicingShape('355xxx', 'G5'), voicingShape('x355xx', 'C5'), voicingShape('x577xx', 'D5'), voicingShape('355xxx', 'G5')].flatMap(s => s.notes.slice().sort((a, b) => b.s - a.s))},
      {id:'e5', title:'Open E5 – G5 – A5', desc:'Open-string power chords mixed with fretted ones.', notes:() => [voicingShape('022xxx', 'E5'), voicingShape('355xxx', 'G5'), voicingShape('x022xx', 'A5')].flatMap(s => s.notes.slice().sort((a, b) => b.s - a.s))}]}],
   quiz:[{q:'A power chord contains…', opts:['root and 5th', 'root, 3rd and 5th', 'root and 3rd', 'root and 4th']}, {q:'Why is it neither major nor minor?', opts:['It has no 3rd', 'It has no 5th', 'It is played low', 'It uses open strings']}, {q:'Root on string 4: the top note is…', opts:['one fret higher than the other shapes', 'the same', 'one fret lower', 'on string 1']}]},
]});

LESSON({id:'inverted-power-chords', title:'Inverted Power Chords', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'Three versions', html:`<p>An <b>inverted power chord</b> puts the <b>5th in the bass</b> and the root on top. It's darker and heavier than the regular shape — a staple of rock and metal riffing.</p>
    <ul><li><b>2 notes</b>: the 5th with the root above it — two strings, same fret (strings 6&5 or 5&4).</li><li><b>3 notes</b>: add the 5th again on top (doubled 5th).</li><li><b>4 notes</b>: double both root and 5th — the heaviest of the three.</li></ul>
    <p>Add overdrive and they really come alive.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [voicingShape('33xxxx', 'C5', 'C5/G · 2 notes (strings 6–5)'), voicingShape('x55xxx', 'G5', 'G5/D · 2 notes (strings 5–4)'), voicingShape('x557xx', 'G5', 'G5/D · 3 notes'), voicingShape('x5578x', 'G5', 'G5/D · 4 notes'), voicingShape('3355xx', 'C5', 'C5/G · 4 notes')]},
    {type:'exercises', items:[{id:'cmp', title:'Regular vs inverted', desc:'G5 root-position, then G5 with D in the bass — hear the difference.', notes:() => [voicingShape('355xxx', 'G5'), voicingShape('x557xx', 'G5')].flatMap(s => s.notes.slice().sort((a, b) => b.s - a.s))}]}],
   quiz:[{q:'In an inverted power chord, the bass note is…', opts:['the 5th', 'the root', 'the 3rd', 'the octave']}, {q:'The 4-note version doubles…', opts:['both the root and the 5th', 'only the root', 'the 3rd', 'nothing']}]},
]});

LESSON({id:'learning-guitar-chord-inversions', title:'Learning Guitar Chord Inversions', cat:'Chord shapes', key:['G', 'maj'], pages:[
  {t:'Triad inversions', html:`<p>An <b>inversion</b> is the same chord with a different note in the bass. Triads are stacked 3rds — root, 3rd, 5th. With G major (G B D):</p>
    <ul><li><b>Root position</b>: root in the bass — G B D.</li><li><b>1st inversion</b>: 3rd in the bass — B D G.</li><li><b>2nd inversion</b>: 5th in the bass — D G B.</li></ul>
    <p>Minor triads work the same way with a minor 3rd. Inversions give you new sounds for the same chord and often an easier route between chords.</p>`,
   work:[{type:'shapes', shapes:() => [...triadShapes('G', 'maj', {sets:[[6, 5, 4], [5, 4, 3], [4, 3, 2]]}).map(s => Object.assign(s, {group:'G · ' + s.group})), ...triadShapes('G', 'min', {sets:[[6, 5, 4], [5, 4, 3], [4, 3, 2]]}).map(s => Object.assign(s, {group:'Gm · ' + s.group}))], ex:['strings', 'strdown', 'mem']}]},
  {t:'Four-note chords', html:`<p>More notes, more inversions. A <b>major 7th</b> chord has a root position plus <b>three</b> inversions (3rd, 5th or 7th in the bass). The same goes for 9, add9 and other four-note chords. Below are Gmaj7 voicings on the top four strings with each chord tone in turn as the lowest note.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [['Root position (R in bass)', [0, 2, 3, 1]], ['1st inversion (3 in bass)', [1, 3, 0, 2]], ['2nd inversion (5 in bass)', [2, 0, 1, 3]], ['3rd inversion (7 in bass)', [3, 1, 2, 0]]].map(([n, o]) => { const sh = voiceN('G', 'maj7', [4, 3, 2, 1], o, 5); return sh && Object.assign(voicingShape(sh.voicing, 'Gmaj7', 'Gmaj7 · ' + n)); }).filter(Boolean)},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – G/B – C – D', bars:['G', 'G/B', 'C', 'D']}, {name:'Gmaj7 – Cmaj7', bars:['Gmaj7', 'Cmaj7']}]}],
   quiz:[{q:'1st inversion puts which note in the bass?', opts:['The 3rd', 'The 5th', 'The root', 'The 7th']}, {q:'How many inversions (besides root position) does a 7th chord have?', opts:['3', '2', '1', '4']}]},
]});

LESSON({id:'caged-guitar-theory-system', title:'The CAGED System', cat:'Chord shapes', key:['C', 'major'], pages:[
  {t:'Five shapes', html:`<p>The <b>CAGED system</b> carves the neck into five areas using the open chord shapes <b>C, A, G, E and D</b>. Each shape becomes movable as a barre: the C form up 2 frets is D; the A form barred at fret 2 is B; the G form at fret 6 is B♭; the E form at fret 2 is F♯; the D form up 3 frets is F.</p>
    <p>Here's <b>C major in all five forms</b>, from the nut up.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('C', 'C · C form (open)'), formChordAt('C', 'A', 4, 'C · A form'), formChordAt('C', 'G', 7, 'C · G form'), formChordAt('C', 'E', 9, 'C · E form'), formChordAt('C', 'D', 12, 'C · D form')]}]},
  {t:'Connections & roots', html:`<p>The shapes always come in the order <b>C → A → G → E → D → C</b>, each overlapping the next:</p>
    <ul><li>C and A share the root on string 5.</li><li>A and G link through strings 4–2.</li><li>G and E share the root on string 6.</li><li>E's root on string 4 is D's root.</li><li>D links back to C through strings 3–1.</li></ul>
    <p>Learn the <b>root notes</b> first — they anchor everything. Then hang the major scale, major pentatonic and major arpeggio on each shape.</p>`,
   work:[{type:'shapes', shapes:() => [wholeNeck('C', 'maj'), ...arpPositions('C', 'maj').map(s => Object.assign(s, {name:s.name + ' · arpeggio', group:'Arpeggio'})), ...scalePositions('C', 'major').map(s => Object.assign(s, {name:s.caged + ' · scale', group:'Major scale'})), ...scalePositions('C', 'majpent').map((s, i) => Object.assign(s, {name:['E', 'D', 'C', 'A', 'G'][i] + ' shape · pentatonic', group:'Major pentatonic'}))], start:1},
     {type:'exercises', items:[{id:'roots', title:'Root anchor tour', desc:'Every C root from the nut to fret 22, low string first in each area.', notes:() => [[5, 3], [3, 5], [2, 1], [6, 8], [4, 10], [1, 8], [5, 15], [3, 17], [2, 13], [6, 20], [4, 22]].map(([s, f]) => mkN(s, f, mkKey('C', 'major')))}]}],
   quiz:[{q:'The CAGED order up the neck is…', opts:['C A G E D', 'C G A D E', 'E A D G C', 'A C D E G']}, {q:'The A form barred at fret 2 is…', opts:['B', 'A', 'C♯', 'B♭']}, {q:'Which two shapes share the 6th-string root?', opts:['G and E', 'C and A', 'A and G', 'D and C']}]},
]});

LESSON({id:'guitar-double-stops', title:'Guitar Double Stops', cat:'Chord shapes', key:['A', 'major'], pages:[
  {t:'Where they come from', html:`<p>A <b>double stop</b> (a dyad) is two notes played together — somewhere between a single-note line and a chord. They add texture to both rhythm and lead; Hendrix used them everywhere.</p>
    <p>The notes come from the scale, harmonised at a fixed interval: <b>3rds, 4ths, 5ths, 6ths or octaves</b>. Shown in <b>A major</b> on the right. Play each pair as two picked notes first (the app hears one note at a time), then strike them together.</p>`,
   work:[{type:'exercises', key:['A', 'major'], items:[
     {id:'3rds', title:'3rds on strings 3 & 2', desc:'A major in 3rds — low note then high note, up the neck.', notes:() => dyadRun('A', 'major', 3, 2, 2, 2, 14)},
     {id:'4ths', title:'4ths on strings 4 & 3', desc:'Diatonic 4ths.', notes:() => dyadRun('A', 'major', 4, 3, 3, 2, 14)},
     {id:'6ths', title:'6ths on strings 4 & 2', desc:'The classic soul / country sound — skip a string.', notes:() => dyadRun('A', 'major', 4, 2, 5, 2, 14)},
     {id:'oct', title:'Octaves, strings 5 & 3', desc:'Two strings apart, two frets up.', notes:() => [2, 4, 6, 7, 9, 11, 12].flatMap(f => [mkN(5, f, mkKey('A', 'major')), mkN(3, f + 2, mkKey('A', 'major'))])}]}]},
  {t:'Pentatonic & triads', html:`<p><b>Pentatonic double stops</b>: in A minor pentatonic position 1, pairs on neighbouring strings give instant blues-rock vocabulary. <b>Triad double stops</b>: take a major or minor triad and leave one note out.</p>
    <p><b>Techniques</b>: pick both, hybrid-pick (pick + finger), slide into them, bend one note, or hammer-on/pull-off inside the pair. Songs that lean on them include <i>Little Wing</i>, <i>Wait Until Tomorrow</i>, <i>Endless Parade</i>, <i>You Could Be Mine</i> and <i>Shine On You Crazy Diamond</i>.</p>`,
   work:[{type:'exercises', key:['A', 'minpent'], items:[
     {id:'pent', title:'A minor pentatonic pairs', desc:'Adjacent-string pairs from position 1, low string to high.', notes:() => { const p = minPentPos('A', 1).notes, out = []; [4, 3, 2].forEach(s => { const a = p.filter(n => n.s === s), b = p.filter(n => n.s === s - 1); a.forEach((n, i) => { if (b[i]) out.push(n, b[i]); }); }); return out; }},
     {id:'tri', title:'Triad double stops (A major)', desc:'Top two notes of each A major triad on strings 1-2-3, up the neck.', notes:() => triadShapes('A', 'maj', {sets:[[3, 2, 1]]}).flatMap(t => t.notes.filter(n => n.s <= 2).sort((a, b) => b.s - a.s))}]},
     {type:'jam', key:['A', 'minpent'], progs:[{name:'A7 vamp', bars:['A7']}, {name:'Am – G – D – Am', bars:['Am', 'G', 'D', 'Am']}]}],
   quiz:[{q:'A double stop is…', opts:['two notes played together', 'a chord with a doubled root', 'a bend', 'a repeated note']}, {q:'Which interval pair skips a string on strings 4 & 2?', opts:['6ths', '3rds', '4ths', 'unisons']}]},
]});

/* =================== PROGRESSIONS & KEYS =================== */
LESSON({id:'guitar-number-system-chord-progressions', title:'The Guitar Number System & Chord Progressions', cat:'Progressions & keys', key:['A', 'major'], pages:[
  {t:'Numbers, not names', html:`<p>Call chords by their <b>scale degree</b> instead of their letter and every progression becomes portable. In A major: <b>I ii iii IV V vi vii°</b> = A, Bm, C♯m, D, E, F♯m, G♯°. Upper case = major, lower case = minor, ° = diminished.</p>
    <p>To <b>transpose</b>, change the I chord and keep the numbers. I–IV–V is A–D–E in A, G–C–D in G, E–A–B in E.</p>
    <p><b>Minor keys</b> are the relative minor renumbered from the 6th degree: i ii° III iv v VI VII.</p>`,
   work:[{type:'keychart', tonic:'A', formula:'major', sevenths:true, choose:[...['A', 'G', 'C', 'D', 'E', 'F'].map(k => [k, 'major']), ...['D', 'A', 'E'].map(k => [k, 'minor'])]},
     {type:'exercises', items:[{id:'num', title:'Play by number', desc:'A key and a numeral are named — play that chord\'s root. 10 prompts across keys.', noTab:true, targets:() => Array.from({length:10}, () => { const k = ['A', 'G', 'C', 'D', 'E'][Math.floor(Math.random() * 5)], ch = diatonicChords(k, 'major'), i = Math.floor(Math.random() * 7); return {midi:48 + parseNote(plainName(ch[i].root)).pc, pcOnly:true, prompt:`Key of <b>${k}</b>: the <b>${ch[i].rn}</b> chord`, hint:'any octave'}; })}]}]},
  {t:'By CAGED position', html:`<p>Map a key's chords onto one position of the neck and you can play any progression without jumping around: position 1 is around the E form, 2 the D form, 3 the C form, 4 the A form and 5 the G form. Below: every chord of <b>A major</b> found near each position.</p>
    <p>Then play <b>I–IV–V</b> in A position 1, A position 3 and G position 2, and loop the backing tracks by number: I–ii in A, i–VII–VI–iv in D minor (the <i>Comfortably Numb</i> sequence), and the doo-wop I–vi–IV–V.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [5, 7, 10, 12, 15].flatMap((near, i) => positionChords('A', 'major', near).map(s => Object.assign(s, {group:`Position ${i + 1}`}))), ex:['strings']},
     {type:'jam', key:['A', 'major'], progs:[{name:'I – ii in A  (A – Bm)', bars:['A', 'Bm']}, {name:'i – VII – VI – iv in D minor', bars:['Dm', 'C', 'Bb', 'Gm']}, {name:'Doo-wop I – vi – IV – V in A', bars:['A', 'F#m', 'D', 'E']}, {name:'I – IV – V in A', bars:['A', 'D', 'E', 'E']}]}],
   quiz:[{q:'In A major, the iii chord is…', opts:['C♯m', 'C♯', 'Bm', 'D']}, {q:'I–IV–V in E is…', opts:['E – A – B', 'E – A – C♯m', 'E – B – A', 'E – G – A']}, {q:'Minor-key numbering starts from the major key\'s…', opts:['6th degree', '3rd degree', '5th degree', '2nd degree']}]},
]});

const IVV_POS = [[['G', 'E', 3], ['C', 'A', 3], ['D', 'C', 5]], [['G', 'D', 6], ['C', 'G', 7], ['D', 'A', 6]], [['G', 'C', 9], ['C', 'E', 9], ['D', 'G', 9]], [['G', 'A', 11], ['C', 'D', 11], ['D', 'E', 11]], [['G', 'G', 13], ['C', 'C', 13], ['D', 'D', 13]]];
LESSON({id:'play-chord-progressions-by-position', title:'Playing Chord Progressions by Position', cat:'Progressions & keys', key:['G', 'major'], pages:[
  {t:'I–IV–V in five positions', html:`<p>Instead of jumping between the shapes you know, play every chord of a progression in <b>one area of the neck</b>. Take <b>I–IV–V in G</b> (G, C, D) through all five CAGED positions:</p>
    <table><tr><th>Position</th><th>G</th><th>C</th><th>D</th></tr>
    <tr><td>1</td><td>E shape, fret 3 (string 6)</td><td>A shape, fret 3 (string 5)</td><td>C shape, fret 5 (string 5)</td></tr>
    <tr><td>2</td><td>D shape, fret 5 (string 4)</td><td>G shape, fret 8 (string 6)</td><td>A shape, fret 5 (string 5)</td></tr>
    <tr><td>3</td><td>C shape, fret 10 (string 5)</td><td>E shape, fret 8 (string 6)</td><td>G shape, fret 10 (string 6)</td></tr>
    <tr><td>4</td><td>A shape, fret 10 (string 5)</td><td>D shape, fret 10 (string 4)</td><td>E shape, fret 10 (string 6)</td></tr>
    <tr><td>5</td><td>G shape, fret 15 (or open)</td><td>C shape, fret 15 (or open)</td><td>D shape, fret 12 (or open)</td></tr></table>`,
   work:[{type:'shapes', boxes:true, shapes:() => IVV_POS.flatMap((p, i) => p.map(([c, f, n]) => Object.assign(formChordAt(c, f, n + 1), {group:`Position ${i + 1}`}))), ex:['strings']},
     {type:'exercises', key:['G', 'major'], items:IVV_POS.map((p, i) => ({id:`p${i + 1}`, title:`Position ${i + 1}: G – C – D`, desc:'All three chords, one string at a time, without leaving the position.', notes:() => p.flatMap(([c, f, n]) => formChordAt(c, f, n + 1).notes.slice().sort((a, b) => b.s - a.s).map(x => mkN(x.s, x.f, mkKey('G', 'major'))))}))}]},
  {t:'Any chord, any progression', html:`<p>Once you can find I, IV and V in a position, add the rest of the key. Here's every chord of G major in position 1. Take songs you already know and play their progressions by position.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => positionChords('G', 'major', 4)}, {type:'jam', key:['G', 'major'], progs:[{name:'G – C – D', bars:['G', 'C', 'D', 'D']}, {name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}, {name:'Em – C – G – D', bars:['Em', 'C', 'G', 'D']}]}],
   quiz:[{q:'In position 1, the C chord uses which shape?', opts:['A shape at fret 3', 'E shape at fret 8', 'C shape open', 'G shape at fret 8']}, {q:'Why play by position?', opts:['Smaller moves and more voicing choices', 'It changes the key', 'It only uses open strings', 'It avoids barre chords']}]},
]});

LESSON({id:'how-to-determine-the-key-of-a-song', title:'How to Determine the Key of a Song', cat:'Progressions & keys', key:['G', 'major'], pages:[
  {t:'Finding the key', html:`<p>A song's <b>key</b> is its tonic — the note and chord that feel like home. In C major, home is the C chord.</p>
    <p>On sheet music the <b>key signature</b> tells you: no sharps or flats means C major (or its relative, A minor). Without one, use these clues:</p>
    <ul><li><b>The last chord</b> is very often the key — often, not always.</li><li><b>Map the chords to a key chart.</b> C, Am, D and G all live in <b>G major</b>.</li>
    <li><b>Use your ear.</b> The same chords also fit the relative minor (E minor). Sadder and centred on Em → E minor; brighter and centred on G → G major.</li>
    <li><b>Look for patterns.</b> Two major chords a whole step apart (C and D) are almost always IV and V — pointing to G major (or E minor).</li></ul>
    <p>It takes practice, and some songs borrow chords or change key, so they won't fit perfectly.</p>`,
   work:[{type:'keyfinder', start:'C Am D G'}, {type:'keychart', tonic:'G', formula:'major', choose:[...ALL_KEYS_MAJ.map(k => [k, 'major'])], noEx:true}],
   quiz:[{q:'C, Am, D and G belong to…', opts:['G major / E minor', 'C major / A minor', 'D major / B minor', 'A minor only']}, {q:'Two major chords a whole step apart are usually…', opts:['IV and V', 'I and ii', 'V and vi', 'iii and IV']}, {q:'A, D, E and F♯m point to…', opts:['A major', 'D major', 'E major', 'F♯ minor only']}, {q:'Dm, C, B♭ and A fit best in…', opts:['D minor (harmonic V)', 'C major', 'F major only', 'B♭ major']}]},
]});

function harmonizeLesson(o) {
  LESSON({id:o.id, title:o.title, cat:'Progressions & keys', key:[o.root, o.formula], pages:[
    {t:'The scale & its chords', html:o.html, work:[{type:'keychart', tonic:o.root, formula:o.formula, sevenths:true, noEx:true}, {type:'shapes', shapes:() => [Object.assign(o.pos(), {name:`${nice(o.root)} ${o.formula} · position 1`})], ex:['roots', 'up', 'down']}]},
    {t:'The exercise', html:o.exHtml,
     work:[{type:'exercises', key:[o.root, o.formula], items:[
       {id:'run', title:'Harmonised run', desc:'Each note is named with the chord built on it. Play the note and hear the chord in your head (use Listen to hear the line).', notes:() => { const ch = diatonicChords(o.root, o.formula); const ns = o.order(o.pos().notes); return ns.map(n => { const i = mkKey(o.root, o.formula).degs.indexOf(n.deg); const c = ch[i]; return {...n, prompt:`<b>${o.seventh ? c.sym7 : c.sym}</b> <span class="hint">(${c.rn})</span> — play its root`}; }); }},
       {id:'name', title:'Which chord lives here?', desc:'Random notes from the position; play the root of the named chord in this position. 10 prompts.', memory:true, targets:() => { const ch = diatonicChords(o.root, o.formula), ns = o.pos().notes; return Array.from({length:10}, () => { const i = Math.floor(Math.random() * 7), c = ch[i], cands = ns.filter(n => n.deg === mkKey(o.root, o.formula).degs[i]); return {...cands[0], alts:cands.map(x => x.midi), s:undefined, prompt:`Root of <b>${o.seventh ? c.sym7 : c.sym}</b> in this position`}; }); }}]},
      {type:'shapes', boxes:true, title:'The chords in this position', shapes:() => positionChords(o.root, o.formula, o.near, o.seventh), ex:['strings']}]},
  ]});
}
harmonizeLesson({id:'major-scale-positional-harmonization-exercise', title:'Major Scale Positional Harmonization Exercise', root:'G', formula:'major', near:3,
  html:`<p>This exercise welds four skills together: knowing a scale <b>position</b>, recognising <b>intervals</b>, always knowing where the <b>root</b> is, and <b>diatonic harmony</b> — which chord belongs on which note.</p><p>G major, first position. Its chords by degree: 1 G, 2 Am, 3 Bm, 4 C, 5 D, 6 Em, 7 F♯m7♭5.</p>`,
  exHtml:`<p>Start on the lowest note of the position — F♯ at fret 2 of string 6, the 7th degree — and climb through the scale. On each note, name the chord built on it (F♯m7♭5, G, Am, Bm…). The root G is at fret 3 of string 6; the run ends on the 2nd degree at fret 5 of string 1.</p><p>Then repeat in the other positions and keys.</p>`,
  pos:() => majorPos('G', 1), order:n => n});
harmonizeLesson({id:'minor-scale-positional-harmonization-exercise', title:'Minor Scale Positional Harmonization Exercise', root:'G', formula:'minor', near:4,
  html:`<p>The same exercise in a minor key: position identity, intervals, root awareness and diatonic harmony.</p><p>G minor, position 1. Chords by degree: i Gm, ii° Am7♭5, III B♭, iv Cm, v Dm, VI E♭, VII F.</p>`,
  exHtml:`<p>Start on the root at fret 3 of string 6 (Gm). The next note, fret 5 (the 2nd), carries Am7♭5 — and so on through the scale up to the ♭3 at fret 6 of string 1.</p>`,
  pos:() => natMinPos('G', 1), order:n => n.filter(x => x.midi >= OPEN[6] + 3)});
harmonizeLesson({id:'7th-chords-harmonization-exercise', title:'7th Chords Harmonization Exercise', root:'G', formula:'major', near:4, seventh:true,
  html:`<p>Harmonise a major scale with four-note chords and you get <b>7th chords</b>: degrees 1 and 4 are <b>major 7</b>, 2, 3 and 6 are <b>minor 7</b>, 5 is <b>dominant 7</b> and 7 is <b>half-diminished (m7♭5)</b>.</p><p>In G major: Gmaj7, Am7, Bm7, Cmaj7, D7, Em7, F♯m7♭5. Any major scale works the same way.</p>`,
  exHtml:`<p>Run the scale from the root in position 1 and name the 7th chord on each note. Then play each chord shape from the same position and use them in progressions — notice the quality pattern repeats in every key.</p>`,
  pos:() => majorPos('G', 1), order:n => n.filter(x => x.midi >= OPEN[6] + 3)});

LESSON({id:'improve-chord-changes', title:'Guitar Exercises for Faster Chord Changes', cat:'Progressions & keys', key:['G', 'major'], pages:[
  {t:'Fingering & pivots', html:`<p>Slow changes usually come from awkward fingering, not slow fingers. Each drill on the right asks for each chord's <b>bass note then its top string</b> — the app can only hear single notes, and those two notes prove the whole shape is down and ringing. Your time is saved, so you can watch it drop.</p>
    <ul><li><b>Exercise 1 — fine-tune one shape.</b> Make open D, hold 3 seconds, release, repeat ten times. Let the ring finger lead.</li>
    <li><b>Exercise 2 — pivot fingers.</b> Keep a finger planted between chords: the ring finger on fret 3 of string 2 for D → Cadd9 → G; the index finger for C → Am.</li></ul>`,
   work:[{type:'shapes', boxes:true, shapes:() => ['D', 'Cadd9', 'G', 'C', 'Am'].map(c => openChord(c))},
     {type:'exercises', items:[{id:'d', title:'D on, D off ×10', desc:'Make the D shape, play its bass and top string, release, repeat.', notes:changeDrill(['D'], 10), noTab:true},
       {id:'dc', title:'D ↔ Cadd9 (ring-finger pivot)', desc:'Ring finger stays on fret 3 of string 2.', notes:changeDrill(['D', 'Cadd9'], 4), noTab:true},
       {id:'cam', title:'C ↔ Am (index pivot)', desc:'Index finger stays on fret 1 of string 2.', notes:changeDrill(['C', 'Am'], 4), noTab:true},
       {id:'dcg', title:'D – Cadd9 – G', desc:'Ring finger pivot through all three.', notes:changeDrill(['D', 'Cadd9', 'G'], 3), noTab:true}]}]},
  {t:'Simplify & speed', html:`<ul><li><b>Exercise 3 — simplify.</b> C → F is hard because of the full F barre. Drop the F's 6th string and barre only strings 1–2 (small F), or play both as triads: a C triad with the index barred across strings 2–4, an F triad from the D form on strings 1–3.</li>
    <li><b>Exercise 4 — speed drills.</b> Five passes of each: G–D–G–C (open), C–Am–F–G (barre), G–Bm–C–D (all barre).</li></ul>
    <p>Stay relaxed, fret with fingertips, start slow and vary the repetitions. Faster comes from cleaner, not from rushing.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('C'), voicingShape('xx3211', 'F', 'F (small, no 6th string)'), voicingShape([null, null, 5, 5, 5, null], 'C', 'C triad (index barre)'), voicingShape([null, null, null, 5, 6, 5], 'F', 'F triad (D form)')]},
     {type:'exercises', items:[{id:'cf', title:'C ↔ small F', desc:'The simplified change.', notes:changeDrill([openChord('C'), voicingShape('xx3211', 'F', 'F (small)')], 4), noTab:true},
       {id:'s1', title:'Speed: G – D – G – C (open) ×5', desc:'', notes:changeDrill(['G', 'D', 'G', 'C'], 5), noTab:true},
       {id:'s2', title:'Speed: C – Am – F – G (barre) ×5', desc:'', notes:changeDrill([formChordAt('C', 'A', 4), formChordAt('Am', 'E', 5), formChordAt('F', 'E', 1), formChordAt('G', 'E', 3)], 5), noTab:true},
       {id:'s3', title:'Speed: G – Bm – C – D (barre) ×5', desc:'', notes:changeDrill([formChordAt('G', 'E', 3), formChordAt('Bm', 'A', 2), formChordAt('C', 'A', 3), formChordAt('D', 'A', 5)], 5), noTab:true}]},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – D – G – C', bars:['G', 'D', 'G', 'C']}, {name:'C – Am – F – G', bars:['C', 'Am', 'F', 'G']}, {name:'G – Bm – C – D', bars:['G', 'Bm', 'C', 'D']}]}],
   quiz:[{q:'A pivot finger is…', opts:['a finger that stays down between two chords', 'the thumb', 'a barre', 'the finger that moves most']}, {q:'An easier C → F change drops F\'s…', opts:['6th string (full barre)', 'top string', 'root', '3rd']}]},
]});

/* =================== SONGS & APPLICATION =================== */
LESSON({id:'caged-system-soloing-exercise', title:'CAGED System Soloing Exercise', cat:'Songs & application', key:['G', 'minor'], pages:[
  {t:'Chords + pentatonics', html:`<p>The progression is <b>i – v – iv – i in G minor</b>: Gm, Dm, Cm, Gm. Play it in one area: <b>Gm</b> as an E-minor shape (fret 3), <b>Dm</b> and <b>Cm</b> as A-minor shapes (frets 5 and 3).</p>
    <p>Every minor chord shape sits inside a <b>minor pentatonic</b> box of the same root, in the same place. So for each chord you can strum it, then play a short pentatonic phrase from right there, without moving.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(formChordAt('Gm', 'E', 4), {group:'Gm', name:'Gm chord (Em shape)'}), Object.assign(minPentPos('G', 1), {group:'Gm', name:'G minor pentatonic'}),
     Object.assign(formChordAt('Dm', 'A', 6), {group:'Dm', name:'Dm chord (Am shape)'}), Object.assign(minPentPos('D', 4), {group:'Dm', name:'D minor pentatonic'}),
     Object.assign(formChordAt('Cm', 'A', 4), {group:'Cm', name:'Cm chord (Am shape)'}), Object.assign(minPentPos('C', 4), {group:'Cm', name:'C minor pentatonic'})], ex:['strings', 'up', 'down']}]},
  {t:'Chord, then lick', html:`<p>For each chord: play it one string at a time, then improvise (or use the short phrase in the exercise) from its pentatonic box. Make up new phrases for each chord, apply the idea to all the CAGED shapes, and then loop the backing track.</p>`,
   work:[{type:'exercises', key:['G', 'minor'], items:[['Gm', 'E', 4, 'G', 1], ['Dm', 'A', 6, 'D', 4], ['Cm', 'A', 4, 'C', 4]].map(([c, f, n, r, p]) => ({id:c, title:`${c}: chord then phrase`, desc:'The chord low to high, then a five-note descending phrase from the matching pentatonic box ending on the root.',
     notes:() => { const ch = formChordAt(c, f, n).notes.slice().sort((a, b) => b.s - a.s); const pn = minPentPos(r, p).notes; const top = pn.filter(x => x.s <= 3).slice(-5).reverse(); const rootN = pn.filter(x => x.iv === 'R' && x.s >= 2 && x.s <= 4)[0]; return [...ch, ...top, ...(rootN ? [rootN] : [])]; }}))},
     {type:'jam', key:['G', 'minpent'], progs:[{name:'Gm – Dm – Cm – Gm', bars:['Gm', 'Dm', 'Cm', 'Gm']}, {name:'Gm – Cm', bars:['Gm', 'Cm']}]}],
   quiz:[{q:'In G minor, Dm is which chord?', opts:['v', 'iv', 'VII', 'ii°']}, {q:'Each minor chord shape sits inside…', opts:['the minor pentatonic box of the same root', 'the major scale of the root', 'the blues scale a 4th up', 'nothing in particular']}]},
]});

LESSON({id:'applying-arpeggios-to-guitar-solos-and-fills', title:'Applying Arpeggios to Solos and Fills', cat:'Songs & application', key:['B', 'min'], pages:[
  {t:'Partial arpeggios', html:`<p>In real solos and fills, players rarely run whole arpeggio shapes — they grab <b>3 or 4 notes</b> of one, right where the chord changes. Full patterns mostly turn up in sweep-picking styles.</p>
    <p>The lesson studies three classics: <i>Hotel California</i> (a 3-note Bm arpeggio from the Em shape over Bm, then 3-note F♯ from the C shape over F♯), <i>Sultans of Swing</i> (a swept Dm7 fill, and A major into D minor across an A–Dm change) and <i>Touch of Grey</i> (B major from the C shape into F♯ across a B–F♯ change). Their actual parts are on the original page.</p>
    <p>The exercises use the same shapes and chord changes with fragments of my own.</p>`,
   work:[{type:'exercises', items:[
     {id:'bmf', title:'Bm → F♯ fragments', desc:'3 notes of Bm (Em shape) then 3 of F♯ (C shape).', notes:() => [...arpPositions('B', 'min')[0].notes.slice(0, 3), ...arpPositions('F#', 'maj')[2].notes.slice(2, 5)]},
     {id:'dm7', title:'Dm7 4-note fill', desc:'Four ascending notes of Dm7 from the Em-shape area — try sweeping the first three.', notes:() => arpPositions('D', 'min7')[0].notes.filter(n => n.s <= 4).slice(0, 4)},
     {id:'adm', title:'A → Dm', desc:'A major fragment into D minor (Em shape) across the change.', notes:() => [...arpPositions('A', 'maj')[0].notes.slice(3, 6), ...arpPositions('D', 'min')[0].notes.slice(2, 5)]},
     {id:'bf', title:'B → F♯', desc:'B major (C shape) into F♯ major.', notes:() => [...arpPositions('B', 'maj')[2].notes.slice(1, 4), ...arpPositions('F#', 'maj')[0].notes.slice(2, 5)]},
   ]}, {type:'jam', key:['B', 'minor'], progs:[{name:'Bm – F♯', bars:['Bm', 'F#']}, {name:'Dm – A', bars:['Dm', 'Dm', 'A', 'A']}, {name:'B – F♯', bars:['B', 'F#']}]}],
   quiz:[{q:'In fills, players usually use…', opts:['3–4 notes of an arpeggio', 'the full 2-octave shape', 'only the root', 'chromatic runs']}, {q:'Over an F♯ chord, which arpeggio fits?', opts:['F♯ major', 'F♯ minor', 'B minor', 'G major']}]},
]});

LESSON({id:'easy-songs-for-guitar', title:'Easy Songs for Guitar', cat:'Songs & application', key:['G', 'major'], pages:[
  {t:'The chords you need', html:`<p>Songs keep you motivated. The lesson collects 52 beginner songs — grouped by how many open chords each one uses rather than by difficulty — with chord diagrams, a listening link and easier alternatives where a chord is tricky (F especially).</p>
    <p>A small set of chords covers almost all of them: <b>G, C, D, Em, Am, F, A, E, Bm</b>, plus <b>Cadd9</b> and <b>Em7</b>. Along the way they introduce barre alternatives, slash chords, sus chords, the capo and palm muting.</p>
    <p>Learn every shape on the right until it rings cleanly, then drill the common changes. Open the original lesson for the song list.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => ['G', 'C', 'D', 'Em', 'Am', 'F', 'A', 'E', 'Bm', 'Cadd9', 'Em7'].map(c => openChord(c))}]},
  {t:'Practise like a song', html:`<p>Learn about one song a week. Once you know it, try it with CAGED shapes or triads further up the neck, and work on strumming dynamics and rhythm variations — the same chords can sound completely different.</p>`,
   work:[{type:'exercises', items:[{id:'c1', title:'G – C – D', desc:'Bass note then top string of each chord.', notes:changeDrill(['G', 'C', 'D'], 3), noTab:true}, {id:'c2', title:'G – Em – C – D', desc:'', notes:changeDrill(['G', 'Em', 'C', 'D'], 3), noTab:true},
     {id:'c3', title:'Am – F – C – G', desc:'', notes:changeDrill(['Am', 'F', 'C', 'G'], 3), noTab:true}, {id:'c4', title:'G – Cadd9 – Em7 – D', desc:'', notes:changeDrill(['G', 'Cadd9', 'Em7', 'D'], 3), noTab:true}]},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – C – D – G', bars:['G', 'C', 'D', 'G']}, {name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}, {name:'C – G – Am – F', bars:['C', 'G', 'Am', 'F']}, {name:'D – A – Bm – G', bars:['D', 'A', 'Bm', 'G']}, {name:'Em – C – G – D', bars:['Em', 'C', 'G', 'D']}, {name:'G – Cadd9 – Em7 – D', bars:['G', 'Cadd9', 'Em7', 'D']}]}]},
]});

LESSON({id:'jimi-hendrix-little-wing-intro-tab', title:'Little Wing (Intro) — the Techniques', cat:'Songs & application', key:['E', 'minor'], pages:[
  {t:'Chords & theory', html:`<p>The <i>Little Wing</i> intro is in <b>E minor</b> and moves through <b>Em, G, Am, Bm, B♭, C and D</b>, plus an <b>F</b> and add9 colours. Most are barre shapes that Hendrix decorates with double-stop licks, pull-offs and pentatonic fills — the chord never stops ringing but the top keeps moving.</p>
    <p><b>Why the F?</b> It isn't in E minor. E minor shares its notes with G major (relative keys), and F is borrowed from <b>G minor</b> — the parallel minor of that relative major. Borrowed chords like this are a big part of the song's colour.</p>
    <p>The add9 section uses the <b>thumb over the neck</b> to fret the bass note, freeing the fingers; barring with the index is the alternative.</p>
    <p>This page teaches the techniques with exercises written for the app. The note-for-note tab is in the original lesson.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [formChordAt('Em', 'E', 12, 'Em (fret 12)'), formChordAt('G', 'E', 3, 'G'), formChordAt('Am', 'E', 5, 'Am'), formChordAt('Bm', 'A', 2, 'Bm'), formChordAt('Bb', 'A', 1, 'B♭'), formChordAt('C', 'A', 3, 'C'), formChordAt('D', 'A', 5, 'D'), formChordAt('F', 'E', 1, 'F (borrowed)')]}]},
  {t:'Embellishments', html:`<p>Hendrix-style embellishment, step by step: hold the chord, and use the fingers you don't need for double stops and hammer-ons from the matching pentatonic box. The exercises work on the building blocks.</p>`,
   work:[{type:'exercises', key:['E', 'minpent'], items:[
     {id:'ds', title:'E minor pentatonic double stops (fret 12)', desc:'Adjacent-string pairs from the box at frets 12–15. Pick each pair as two notes.', notes:() => { const p = minPentPos('E', 1).notes.map(n => ({...n})).map(n => n.f < 12 ? {...n, f:n.f + 12, midi:n.midi + 12} : n), out = []; [3, 2].forEach(s => { const a = p.filter(n => n.s === s), b = p.filter(n => n.s === s - 1); a.forEach((n, i) => { if (b[i]) out.push(n, b[i]); }); }); return out; }},
     {id:'ham', title:'Hammer to the 3rd', desc:'Inside a G barre (fret 3): hammer from A to B on string 3, then pull back — a classic chord decoration.', notes:() => seqNotes([[3, 2], [3, 4], [3, 4], [3, 2], [4, 5]], mkKey('G', 'major'))},
     {id:'chg', title:'Em → G → Am bass + top', desc:'Bass then top string through the first three chords.', notes:changeDrill([formChordAt('Em', 'E', 12), formChordAt('G', 'E', 3), formChordAt('Am', 'E', 5)], 2), noTab:true}]},
     {type:'jam', key:['E', 'minpent'], tip:'Over each chord try a double stop from E minor pentatonic, landing on a chord tone.', progs:[{name:'Em – G – Am – Em', bars:['Em', 'G', 'Am', 'Em']}, {name:'Bm – B♭ – Am – C', bars:['Bm', 'Bb', 'Am', 'C']}, {name:'G – F – C – D', bars:['G', 'F', 'C', 'D']}]}],
   quiz:[{q:'Where does the F chord come from?', opts:['G minor — the parallel minor of the relative major', 'E minor', 'E major', 'A minor']}, {q:'E minor\'s relative major is…', opts:['G major', 'E major', 'C major', 'D major']}]},
]});

LESSON({id:'snow-riff-red-hot-chili-peppers', title:'Snow (Hey Oh) Riff — the Techniques', cat:'Songs & application', key:['G#', 'minor'], pages:[
  {t:'Triads & picking', html:`<p>The riff from <i>Snow (Hey Oh)</i> is in <b>G♯ minor</b> and rolls through <b>G♯m, E, B and F♯</b>, each played as a three-note <b>triad</b> taken from a CAGED shape (one F♯ is an inversion) — small voicings that let the notes ring into each other.</p>
    <p>The real lesson is the <b>picking</b>: strict alternate picking, with one deliberate change — two downstrokes in a row after a hammer-on/pull-off — so the pattern stays identical across every chord change. One consistent motion is what makes it fast.</p>
    <p>Listen to the song first. The exercises here use the same four triads with picking patterns written for the app; the riff tab is on the original page.</p>`,
   work:[{type:'shapes', shapes:() => voiceLead(['G#m', 'E', 'B', 'F#'], [3, 2, 1]), ex:['strings', 'strdown']}]},
  {t:'Even 16ths', html:`<p>Build the motion with a timing meter: four notes per click, low–high–middle–high on each triad, one bar per chord. Start slow, keep the picking strictly alternate, and only speed up when the spread stays tight.</p>`,
   work:[{type:'rhythm', board:true, key:['G#', 'minor'], patterns:[
     {id:'16', name:'Triad roll in 16ths', desc:'Low, high, middle, high on each triad — four per click, one bar each of G♯m, E, B, F♯.', sub:4, beats:16, bpm:50, max:100, notes:() => voiceLead(['G#m', 'E', 'B', 'F#'], [3, 2, 1]).flatMap(t => { const n = t.notes.slice().sort((a, b) => b.s - a.s); const cell = [n[0], n[2], n[1], n[2]]; return [...cell, ...cell, ...cell, ...cell]; })},
     {id:'8', name:'Triad roll in 8ths (warm-up)', desc:'Same shapes, two notes per click.', sub:2, beats:16, bpm:60, notes:() => voiceLead(['G#m', 'E', 'B', 'F#'], [3, 2, 1]).flatMap(t => { const n = t.notes.slice().sort((a, b) => b.s - a.s); return [n[0], n[2], n[1], n[2], n[0], n[2], n[1], n[2]]; })}]},
     {type:'jam', key:['G#', 'minor'], progs:[{name:'G♯m – E – B – F♯', bars:['G#m', 'E', 'B', 'F#']}]}],
   quiz:[{q:'The chords are…', opts:['G♯m, E, B, F♯', 'Gm, E♭, B♭, F', 'Em, C, G, D', 'G♯m, C♯m, B, F♯']}, {q:'What keeps the picking uniform across chord changes?', opts:['One consistent alternate-picking pattern', 'Sweep picking', 'Fingerpicking', 'Strumming']}]},
]});
