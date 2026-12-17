"use strict";
/* ============================================================
   THEORY ENGINE
   Correct note spelling, scale/mode positions, 3-notes-per-string,
   triads on string sets, CAGED arpeggios, chord shapes.
   ============================================================ */
const LETTERS = 'CDEFGAB', NAT_PC = [0, 2, 4, 5, 7, 9, 11], DEG_SEMI = [0, 2, 4, 5, 7, 9, 11];
const ACC_SYM = {'-2':'𝄫', '-1':'♭', '0':'', '1':'♯', '2':'𝄪'};

function parseNote(n) {
  n = String(n).replace('♯', '#').replace('♭', 'b');
  const li = LETTERS.indexOf(n[0].toUpperCase());
  let acc = 0;
  for (const c of n.slice(1)) { if (c === '#') acc++; else if (c === 'b') acc--; }
  return {li, acc, pc:(NAT_PC[li] + acc + 24) % 12};
}
function parseDeg(d) {
  d = String(d); if (d === 'R') d = '1';
  let acc = 0, i = 0;
  while ('b#♭♯'.includes(d[i])) { acc += (d[i] === 'b' || d[i] === '♭') ? -1 : 1; i++; }
  const num = parseInt(d.slice(i), 10), step = (num - 1) % 7, oct = Math.floor((num - 1) / 7);
  return {num, step, semis:DEG_SEMI[step] + acc + 12 * oct, acc};
}
function spell(root, deg) {
  const r = parseNote(root), d = parseDeg(deg);
  const li = (r.li + d.step) % 7, target = (r.pc + d.semis) % 12;
  let acc = ((target - NAT_PC[li]) % 12 + 18) % 12 - 6;
  return LETTERS[li] + (ACC_SYM[acc] ?? '');
}
const nice = s => String(s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b5/g, '♭5');
function degLabel(deg) { if (deg === '1' || deg === 'R') return 'R'; return String(deg).replace(/b/g, '♭').replace(/#/g, '♯'); }
const relSemi = (m, pcRoot) => ((m - pcRoot) % 12 + 12) % 12;

const FORMULAS = {
  major:'1 2 3 4 5 6 7', minor:'1 2 b3 4 5 b6 b7', harmonic:'1 2 b3 4 5 b6 7', melodic:'1 2 b3 4 5 6 7',
  ionian:'1 2 3 4 5 6 7', dorian:'1 2 b3 4 5 6 b7', phrygian:'1 b2 b3 4 5 b6 b7', lydian:'1 2 3 #4 5 6 7',
  mixolydian:'1 2 3 4 5 6 b7', aeolian:'1 2 b3 4 5 b6 b7', locrian:'1 b2 b3 4 b5 b6 b7',
  minpent:'1 b3 4 5 b7', majpent:'1 2 3 5 6', blues:'1 b3 4 b5 5 b7', majblues:'1 2 b3 3 5 6', chromatic:'1 b2 2 b3 3 4 b5 5 b6 6 b7 7',
  maj:'1 3 5', min:'1 b3 5', dim:'1 b3 b5', aug:'1 3 #5', sus2:'1 2 5', sus4:'1 4 5',
  maj7:'1 3 5 7', dom7:'1 3 5 b7', min7:'1 b3 5 b7', m7b5:'1 b3 b5 b7', maj6:'1 3 5 6', dim7:'1 b3 b5 bb7',
};
const QUAL_OF_SYM = {'':'maj', m:'min', dim:'dim', '°':'dim', aug:'aug', '+':'aug', sus2:'sus2', sus4:'sus4', maj7:'maj7', '7':'dom7', m7:'min7', m7b5:'m7b5', '6':'maj6'};
const SYM_OF_QUAL = {maj:'', min:'m', dim:'dim', aug:'aug', sus2:'sus2', sus4:'sus4', maj7:'maj7', dom7:'7', min7:'m7', m7b5:'m7♭5', maj6:'6'};

/* A key = root name + formula; maps semitone offsets to degree labels */
function mkKey(root, formula, hl) {
  const r = parseNote(root), degs = (FORMULAS[formula] || formula).split(' ');
  const map = {};
  degs.forEach(d => { map[parseDeg(d).semis % 12] = d; });
  return {root, pc:r.pc, degs, map, formula, hl:hl || [], pcs:Object.keys(map).map(k => (+k + r.pc) % 12)};
}
function mkN(s, f, key, extra) {
  const m = OPEN[s] + f, rel = relSemi(m, key.pc), deg = key.map[rel];
  return Object.assign({s, f, midi:m, iv:deg ? degLabel(deg) : IV_BY_SEMI[rel], name:deg ? spell(key.root, deg) : NAMES[pc(m)],
    ivc:rel === 0 ? 'R' : deg && key.hl.includes(deg) ? 'hl' : 'n', deg}, extra || {});
}
const sortNotes = list => list.slice().sort((a, b) => a.midi - b.midi || b.s - a.s);
function keyNotesAll(key, lo = 0, hi = 22) {
  const out = [];
  for (let s = 1; s <= 6; s++) for (let f = lo; f <= hi; f++) if (key.pcs.includes(pc(OPEN[s] + f))) out.push(mkN(s, f, key));
  return out;
}
function spanOf(list) { const fs = list.map(n => n.f ?? n[1]); return [Math.min(...fs), Math.max(...fs)]; }
function rootsDesc(notes) {
  const rs = notes.filter(n => n.iv === 'R').sort((a, b) => b.s - a.s);
  return rs.map(n => `string ${n.s} fret ${n.f}`).join(', ');
}

/* ---------- reference shapes in A (minor pentatonic & natural minor), transposed to any key ---------- */
const A_PENT = {};
for (const k of [1, 2, 3, 4, 5]) A_PENT[k] = POSITIONS[k].notes.map(([s, f]) => [s, f]);
const A_NATMIN = {
  1:[[6,5],[6,7],[6,8],[5,5],[5,7],[5,8],[4,5],[4,7],[3,4],[3,5],[3,7],[2,5],[2,6],[2,8],[1,5],[1,7],[1,8]],
  2:[[6,7],[6,8],[6,10],[5,7],[5,8],[5,10],[4,7],[4,9],[4,10],[3,7],[3,9],[3,10],[2,8],[2,10],[1,7],[1,8],[1,10]],
  3:[[6,10],[6,12],[6,13],[5,10],[5,12],[4,9],[4,10],[4,12],[3,9],[3,10],[3,12],[2,10],[2,12],[2,13],[1,10],[1,12],[1,13]],
  4:[[6,12],[6,13],[6,15],[5,12],[5,14],[5,15],[4,12],[4,14],[4,15],[3,12],[3,14],[2,12],[2,13],[2,15],[1,12],[1,13],[1,15]],
  5:[[6,15],[6,17],[5,14],[5,15],[5,17],[4,14],[4,15],[4,17],[3,14],[3,16],[3,17],[2,15],[2,17],[2,18],[1,15],[1,17]],
};
function transposeShape(list, rootPc, basePc = 9) {
  const sh = ((rootPc - basePc) % 12 + 12) % 12;
  let out = list.map(([s, f]) => [s, f + sh]);
  let mn = Math.min(...out.map(x => x[1]));
  while (mn > 12) { out = out.map(([s, f]) => [s, f - 12]); mn -= 12; }
  return out;
}
function fingerize(notes) {
  const [lo, hi] = spanOf(notes), span = hi - lo;
  notes.forEach(n => {
    const o = n.f - lo;
    n.finger = span <= 3 ? o + 1 : (o === 0 ? 1 : o === 1 ? 2 : o === 2 ? (span === 4 ? 2 : 3) : o === 3 ? 3 : 4);
    if (n.f === 0) n.finger = 0;
  });
  return notes;
}
const posName = k => 'Position ' + k;
const relMinorRoot = root => spell(root, '6');
const relMajorRoot = root => spell(root, 'b3');

function shapeFrom(pairs, key, name, extra) {
  const notes = fingerize(sortNotes(pairs.map(([s, f]) => mkN(s, f, key))));
  return Object.assign({name, notes, key, pcs:key.pcs}, extra || {});
}
// The scale families
function minPentPos(root, k, hl) { const key = mkKey(root, 'minpent', hl); return shapeFrom(transposeShape(A_PENT[k], key.pc), key, posName(k)); }
function natMinPos(root, k, formula = 'minor', hl) { const key = mkKey(root, formula, hl); return shapeFrom(transposeShape(A_NATMIN[k], key.pc), key, posName(k)); }
function majPentPos(root, k, hl) {
  const key = mkKey(root, 'majpent', hl), rel = (key.pc + 9) % 12, j = k % 5 + 1;
  return shapeFrom(transposeShape(A_PENT[j], rel), key, posName(k));
}
function majorPos(root, k, formula = 'major', hl) {
  const key = mkKey(root, formula, hl), rel = (key.pc + 9) % 12, j = k % 5 + 1;
  return shapeFrom(transposeShape(A_NATMIN[j], rel), key, posName(k), {caged:['', 'E shape', 'D shape', 'C shape', 'A shape', 'G shape'][k]});
}
function alterShape(shape, formula, moves, hl) {
  // move notes of given degrees by a fret delta (e.g. b7 -> 7 for harmonic minor)
  const key = mkKey(shape.key.root, formula, hl);
  const pairs = shape.notes.map(n => [n.s, n.f + (moves[n.deg] || 0)]);
  return shapeFrom(pairs, key, shape.name, {caged:shape.caged});
}
function addInWindow(shape, formula, addDeg, hl) {
  const key = mkKey(shape.key.root, formula, hl);
  const [lo, hi] = spanOf(shape.notes), pairs = shape.notes.map(n => [n.s, n.f]);
  const addPc = (key.pc + parseDeg(addDeg).semis) % 12, seen = new Set(shape.notes.map(n => n.midi));
  for (let s = 6; s >= 1; s--) for (let f = lo; f <= hi; f++) {
    const m = OPEN[s] + f;
    if (pc(m) === addPc && !seen.has(m)) { pairs.push([s, f]); seen.add(m); }
  }
  return shapeFrom(pairs, key, shape.name);
}
const harmonicPos = (root, k) => alterShape(natMinPos(root, k), 'harmonic', {'b7':1}, ['7']);
const bluesPos = (root, k) => addInWindow(minPentPos(root, k), 'blues', 'b5', ['b5']);
const majBluesPos = (root, k) => addInWindow(majPentPos(root, k), 'majblues', 'b3', ['b3']);

const MODE_PARENT = {ionian:'1', dorian:'b7', phrygian:'b6', lydian:'5', mixolydian:'4', aeolian:'b3', locrian:'b2'};
function modePositions(root, mode, hl) {
  const parent = spell(root, MODE_PARENT[mode]);
  const key = mkKey(root, mode, hl);
  const shapes = [1, 2, 3, 4, 5].map(k => majorPos(parent, k));
  // position 1 = the parent shape whose lowest 6th-string note is the mode's root
  let start = shapes.findIndex(sh => { const s6 = sh.notes.filter(n => n.s === 6).sort((a, b) => a.f - b.f); return s6.length && pc(s6[0].midi) === key.pc; });
  if (start < 0) start = shapes.findIndex(sh => sh.notes.some(n => n.s === 6 && pc(n.midi) === key.pc));
  return [0, 1, 2, 3, 4].map(i => {
    const sh = shapes[(start + i) % 5];
    return Object.assign(shapeFrom(sh.notes.map(n => [n.s, n.f]), key, posName(i + 1)), {parentPos:(start + i) % 5 + 1});
  });
}
function scalePositions(root, kind) {
  const ks = [1, 2, 3, 4, 5];
  switch (kind) {
    case 'major': return ks.map(k => majorPos(root, k));
    case 'minor': return ks.map(k => natMinPos(root, k));
    case 'harmonic': return ks.map(k => harmonicPos(root, k));
    case 'minpent': return ks.map(k => minPentPos(root, k));
    case 'majpent': return ks.map(k => majPentPos(root, k));
    case 'blues': return ks.map(k => bluesPos(root, k));
    case 'majblues': return ks.map(k => majBluesPos(root, k));
    default: return modePositions(root, kind, MODE_HL[kind]);
  }
}
const MODE_HL = {dorian:['6'], mixolydian:['b7'], lydian:['#4'], phrygian:['b2'], locrian:['b5'], aeolian:['b6'], ionian:['7']};

/* ---------- 3 notes per string ---------- */
function nps3(root, formula, startIdx) {
  const key = mkKey(root, formula);
  const degPcs = key.degs.map(d => (key.pc + parseDeg(d).semis) % 12);
  let f0 = 1; while (pc(OPEN[6] + f0) !== degPcs[startIdx]) f0++;
  let m = OPEN[6] + f0;
  const next = x => { for (let y = x + 1; ; y++) if (degPcs.includes(pc(y))) return y; };
  let pairs = [];
  for (let s = 6; s >= 1; s--) for (let k = 0; k < 3; k++) { pairs.push([s, m - OPEN[s]]); m = next(m); }
  if (Math.max(...pairs.map(p => p[1])) > 22) pairs = pairs.map(([s, f]) => [s, f - 12]);
  const sh = shapeFrom(pairs, key, 'Position ' + (startIdx + 1));
  // index, middle, pinky when the string spans 5 frets; index, middle/ring, pinky otherwise
  for (let s = 1; s <= 6; s++) {
    const ns = sh.notes.filter(n => n.s === s).sort((a, b) => a.f - b.f);
    if (ns.length === 3) { ns[0].finger = 1; ns[2].finger = 4; ns[1].finger = (ns[2].f - ns[0].f >= 4) ? 2 : (ns[1].f - ns[0].f === 1 ? 2 : 3); }
  }
  return sh;
}

/* ---------- triads on string sets ---------- */
const STRING_SETS = [[3, 2, 1], [4, 3, 2], [5, 4, 3], [6, 5, 4]];
const SPREAD_SETS = [[6, 4, 3], [5, 3, 2], [4, 2, 1]];
const INV_ORDER = {root:[0, 1, 2], first:[1, 2, 0], second:[2, 0, 1]};
const SPREAD_ORDER = {root:[0, 2, 1], first:[1, 0, 2], second:[2, 1, 0]};
const INV_NAME = {root:'root position', first:'1st inversion', second:'2nd inversion'};
function chordKey(root, quality) { return mkKey(root, FORMULAS[quality] ? quality : quality); }
function voiceTriad(root, quality, strings, order, spread, minFret = 1) {
  const key = chordKey(root, quality);
  const tones = key.degs.map(d => (key.pc + parseDeg(d).semis) % 12);
  let best = null;
  for (let f0 = 0; f0 <= 22; f0++) {
    const m0 = OPEN[strings[0]] + f0;
    if (pc(m0) !== tones[order[0]]) continue;
    for (let f1 = Math.max(0, f0 - 5); f1 <= f0 + 5; f1++) {
      const m1 = OPEN[strings[1]] + f1;
      if (pc(m1) !== tones[order[1]] || m1 <= m0) continue;
      for (let f2 = Math.max(0, f0 - 5); f2 <= f0 + 5; f2++) {
        const m2 = OPEN[strings[2]] + f2;
        if (pc(m2) !== tones[order[2]] || m2 <= m1) continue;
        if (!spread && m2 - m0 >= 12) continue;
        if (spread && (m2 - m0 < 12 || m2 - m0 >= 24)) continue;
        const fr = [f0, f1, f2], lo = Math.min(...fr), hi = Math.max(...fr);
        if (hi - lo > (spread ? 5 : 4) || lo < minFret || hi > 22) continue;
        const score = (hi - lo) * 0.5 + lo;
        if (!best || score < best.score) best = {score, fr};
      }
    }
  }
  if (!best) return null;
  return strings.map((s, i) => [s, best.fr[i]]);
}
function triadShapes(root, quality, opts = {}) {
  const sets = opts.spread ? SPREAD_SETS : (opts.sets || STRING_SETS);
  const orders = opts.spread ? SPREAD_ORDER : INV_ORDER;
  const key = chordKey(root, quality), out = [];
  sets.forEach(set => {
    const group = (opts.spread ? `Bass on string ${set[0]}` : `Strings ${set.slice().reverse().join('-')}`);
    const shapes = Object.keys(orders).map(inv => {
      const pairs = voiceTriad(root, quality, set, orders[inv], opts.spread);
      return pairs ? shapeFrom(pairs, key, INV_NAME[inv], {group, inv, voicing:[6, 5, 4, 3, 2, 1].map(st => { const q = pairs.find(x => x[0] === st); return q ? q[1] : null; })}) : null;
    }).filter(Boolean).sort((a, b) => spanOf(a.notes)[0] - spanOf(b.notes)[0]);
    out.push(...shapes);
  });
  return out;
}

/* ---------- arpeggios ---------- */
const ARP_BASE = {
  maj:['major', {}], maj7:['major', {}], maj6:['major', {}], dom7:['major', {'7':-1}], aug:['major', {'5':1}],
  min:['minor', {}], min7:['minor', {}], m7b5:['minor', {'5':-1}], dim:['minor', {'5':-1}], sus2:['major', {}], sus4:['major', {}],
};
const CAGED_MAJ = ['', 'E shape', 'D shape', 'C shape', 'A shape', 'G shape'];
const CAGED_MIN = ['', 'Em shape', 'Dm shape', 'Cm shape', 'Am shape', 'Gm shape'];
function arpPositions(root, quality) {
  const [base, moves] = ARP_BASE[quality];
  const key = chordKey(root, quality);
  return [1, 2, 3, 4, 5].map(k => {
    const sc = base === 'major' ? majorPos(root, k) : natMinPos(root, k);
    const pairs = sc.notes.map(n => [n.s, n.f + (moves[n.deg] || 0)]).filter(([s, f]) => key.pcs.includes(pc(OPEN[s] + f)));
    const names = base === 'major' ? CAGED_MAJ : CAGED_MIN;
    return shapeFrom(pairs, key, names[k], {pos:k});
  });
}
function arpDiagonal(root, quality, startString) {
  const key = chordKey(root, quality);
  let f = 0; while (pc(OPEN[startString] + f) !== key.pc) f++;
  let m = OPEN[startString] + f;
  const tones = [];
  const nT = key.pcs.length * 2 + 1;
  for (let x = m; tones.length < nT && x < m + 36; x++) if (key.pcs.includes(pc(x))) tones.push(x);
  const pairs = []; let s = startString, prevF = f, count = 0, first = f;
  for (const t of tones) {
    let placed = false;
    while (s >= 1 && !placed) {
      const fr = t - OPEN[s];
      const okHere = fr >= 0 && fr <= 22 && fr >= prevF - 4 && fr <= prevF + 5 && (count < 2 || (count < 3 && fr - first <= 4));
      if (okHere) { pairs.push([s, fr]); if (count === 0) first = fr; prevF = fr; count++; placed = true; }
      else { s--; count = 0; }
    }
    if (!placed) break;
  }
  return shapeFrom(pairs, key, `Diagonal from string ${startString}`, {ordered:true});
}

/* ---------- chord shapes ---------- */
const OPEN_CHORDS = {
  C:'x32010', A:'x02220', G:'320003', E:'022100', D:'xx0232', Am:'x02210', Em:'022000', Dm:'xx0231', F:'133211', Bm:'x24432',
  A7:'x02020', D7:'xx0212', E7:'020100', G7:'320001', C7:'x32310', B7:'x21202',
  Cmaj7:'x32000', Fmaj7:'xx3210', Gmaj7:'320002', Dmaj7:'xx0222', Amaj7:'x02120', Emaj7:'021100',
  Am7:'x02010', Em7:'020000', Dm7:'xx0211', Bm7:'x20202',
  Asus2:'x02200', Asus4:'x02230', Dsus2:'xx0230', Dsus4:'xx0233', Esus4:'022200', Gsus4:'330013', Csus2:'x30013', Gsus2:'300033',
  Cadd9:'x32033', Eb:'xx1343', 'C/B':'x20010', 'Am/G':'3x2210', 'G/B':'x20003', 'D/F#':'200232', 'C/G':'332010', 'G/A':'x00003',
  Bdim:'x2343x', 'F#m':'244222', 'C#m':'x46654', 'G#dim':'xx643x', 'F#dim':'xx421x', E5:'022xxx', A5:'x022xx',
};
// movable templates (strings 6..1, offsets from the root fret, null = not played)
const TPL = {
  E:{maj:[0,2,2,1,0,0], min:[0,2,2,0,0,0], dom7:[0,2,0,1,0,0], maj7:[0,null,1,1,0,null], min7:[0,2,0,0,0,0], m7b5:[0,null,0,0,-1,null], maj6:[0,null,-1,1,0,null], sus4:[0,2,2,2,0,0]},
  A:{maj:[null,0,2,2,2,0], min:[null,0,2,2,1,0], dom7:[null,0,2,0,2,0], maj7:[null,0,2,1,2,0], min7:[null,0,2,0,1,0], m7b5:[null,0,1,0,1,null], maj6:[null,0,2,2,2,2], sus2:[null,0,2,2,0,0], sus4:[null,0,2,2,3,0], dim:[null,0,1,2,1,null], aug:[null,0,3,2,2,1]},
  D:{maj:[null,null,0,2,3,2], min:[null,null,0,2,3,1], dom7:[null,null,0,2,1,2], maj7:[null,null,0,2,2,2], min7:[null,null,0,2,1,1], m7b5:[null,null,0,1,1,1], maj6:[null,null,0,2,0,2], sus2:[null,null,0,2,3,0], sus4:[null,null,0,2,3,3]},
  C:{maj:[null,0,-1,-3,-2,-3], min:[null,0,-2,-3,-2,0]},
  G:{maj:[0,-1,-3,-3,-3,0], min:[0,-2,-3,-3,0,0]},
};
const FORM_STRING = {E:6, G:6, A:5, C:5, D:4};
function parseSym(sym) {
  const mm = /^([A-G][#b♯♭]?)(.*?)(?:\/([A-G][#b♯♭]?))?$/.exec(sym);
  const qs = mm[2].replace('♭', 'b');
  const quality = QUAL_OF_SYM[qs] || ({'maj':'maj', 'min':'min', 'mmaj7':'min', 'add9':'maj', 'madd9':'min', '5':'maj'})[qs] || 'maj';
  return {root:mm[1].replace('♯', '#').replace('♭', 'b'), quality, bass:mm[3], q:qs};
}
function chordFormula(sym) {
  const p = parseSym(sym);
  const extra = {add9:'1 3 5 9', madd9:'1 b3 5 9', '5':'1 5', 'sus':'1 4 5', '9':'1 3 5 b7 9', 'm9':'1 b3 5 b7 9', 'maj9':'1 3 5 7 9'}[p.q];
  return extra || FORMULAS[p.quality];
}
function voicingShape(frets, sym, name, extra) {
  const p = parseSym(sym), key = mkKey(p.root, chordFormula(sym));
  const arr = typeof frets === 'string' ? frets.split('').map(c => c === 'x' ? null : parseInt(c, 36)) : frets;
  const pairs = []; arr.forEach((f, i) => { if (f != null) pairs.push([6 - i, f]); });
  const sh = shapeFrom(pairs, key, name || nice(sym), Object.assign({voicing:arr, sym}, extra || {}));
  return sh;
}
function openChord(sym, name) { return voicingShape(OPEN_CHORDS[sym], sym, name); }
function formChord(sym, form, name) {
  const p = parseSym(sym), t = TPL[form][p.quality];
  if (!t) return null;
  const rootPc = parseNote(p.root).pc, s = FORM_STRING[form];
  let r = ((rootPc - OPEN[s] % 12) % 12 + 12) % 12;
  let fr = t.map(x => x == null ? null : x + r);
  if (fr.some(x => x != null && x < 0)) fr = fr.map(x => x == null ? null : x + 12);
  if (fr.some(x => x != null && x > 20)) fr = fr.map(x => x == null ? null : x - 12);
  return voicingShape(fr, sym, name || `${nice(sym)} · ${form}-form`, {form});
}

/* ---------- keys & harmony ---------- */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
function triadQuality(semis3, semis5) {
  if (semis3 === 4 && semis5 === 7) return 'maj';
  if (semis3 === 3 && semis5 === 7) return 'min';
  if (semis3 === 3 && semis5 === 6) return 'dim';
  if (semis3 === 4 && semis5 === 8) return 'aug';
  return 'maj';
}
function seventhQuality(q, s7) {
  if (q === 'maj') return s7 === 11 ? 'maj7' : 'dom7';
  if (q === 'min') return s7 === 10 ? 'min7' : 'mmaj7';
  if (q === 'dim') return s7 === 10 ? 'm7b5' : 'dim7';
  return 'aug';
}
function diatonicChords(tonic, formula) {
  const key = mkKey(tonic, formula), degs = key.degs;
  const semis = degs.map(d => parseDeg(d).semis), names = degs.map(d => spell(tonic, d));
  return degs.map((d, i) => {
    const s3 = ((semis[(i + 2) % 7] - semis[i]) % 12 + 12) % 12, s5 = ((semis[(i + 4) % 7] - semis[i]) % 12 + 12) % 12, s7 = ((semis[(i + 6) % 7] - semis[i]) % 12 + 12) % 12;
    const q = triadQuality(s3, s5), q7 = seventhQuality(q, s7);
    let rn = ROMAN[i]; if (q === 'min' || q === 'dim') rn = rn.toLowerCase();
    if (q === 'dim') rn += '°'; if (q === 'aug') rn += '+';
    const sym = names[i] + SYM_OF_QUAL[q];
    return {deg:i + 1, rn, root:names[i], q, sym, sym7:names[i] + SYM_OF_QUAL[q7], q7,
      notes:[names[i], names[(i + 2) % 7], names[(i + 4) % 7]], func:(formula === 'major' ? ['Tonic', 'Subdominant', 'Tonic', 'Subdominant', 'Dominant', 'Tonic', 'Dominant'][i] : null)};
  });
}
const plainSym = s => s.replace(/♯/g, '#').replace(/♭/g, 'b').replace('°', 'dim');

/* Circle of fifths data */
const CIRCLE_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯/G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
const CIRCLE_MIN = ['Am', 'Em', 'Bm', 'F♯m', 'C♯m', 'G♯m', 'D♯m/E♭m', 'B♭m', 'Fm', 'Cm', 'Gm', 'Dm'];
const CIRCLE_SIG = ['no ♯/♭', '1♯', '2♯', '3♯', '4♯', '5♯', '6♯/6♭', '5♭', '4♭', '3♭', '2♭', '1♭'];
const CIRCLE_ROOT = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
