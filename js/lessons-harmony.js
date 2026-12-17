"use strict";
/* helpers for harmony lessons */
const plainName = n => n.replace('♯', '#').replace('♭', 'b');
function barreFor(sym, prefer) {
  for (const f of prefer || ['E', 'A', 'D']) { const c = formChord(sym, f); if (c) return c; }
  return null;
}
function voiceLead(syms, set) {
  let prev = null;
  return syms.map(sym => {
    const p = parseSym(sym);
    let best = null;
    for (const inv of ['root', 'first', 'second']) {
      const pairs = voiceTriad(p.root, p.quality, set, INV_ORDER[inv], false, 1);
      if (!pairs) continue;
      const avg = pairs.reduce((a, x) => a + x[1], 0) / 3;
      const d = prev == null ? avg : Math.abs(avg - prev);
      if (!best || d < best.d) best = {d, pairs, inv, avg};
    }
    prev = best.avg;
    return shapeFrom(best.pairs, chordKey(p.root, p.quality), `${nice(sym)} (${INV_NAME[best.inv]})`, {group:'Voice-led triads'});
  });
}
function diatonicSpread(tonic, formula, set) {
  let lo = 1;
  return diatonicChords(tonic, formula).map(c => {
    const pairs = voiceTriad(plainName(c.root), c.q, set, SPREAD_ORDER.root, true, lo);
    if (!pairs) return null;
    lo = Math.min(...pairs.map(p => p[1]));
    return shapeFrom(pairs, chordKey(plainName(c.root), c.q), `${c.rn} ${c.sym}`, {group:`Bass on string ${set[0]}`});
  }).filter(Boolean);
}
const shapeSeq = shapes => shapes.flatMap(sh => sh.notes.slice().sort((a, b) => b.s - a.s));
function keyFrom(shapes, root, formula) { const k = mkKey(root, formula); return shapes.flatMap(sh => sh.notes.slice().sort((a, b) => b.s - a.s).map(n => mkN(n.s, n.f, k))); }

/* =================== CHORDS & HARMONY =================== */
LESSON({id:'chord-formula-basics', title:'Chord Formula Basics', cat:'Chords & harmony', key:['G', 'maj'], pages:[
  {t:'Formulas', html:`<p>A <b>chord formula</b> lists a chord's notes as intervals from the root, numbered against the major scale. The formula never changes — only the root does — so one formula lets you build that chord in every key, and tells you exactly which note to change to get a different chord.</p>
    <p>Example: <b>Gadd9</b> is 1 – 3 – 5 – 9 → G B D A. A <b>9th</b> chord keeps the 7th (five notes); an <b>add9</b> skips it.</p>
    <table><tr><th>Chord</th><th>Formula</th><th>In G</th></tr>
    ${[['Major', '1 3 5'], ['Minor', '1 b3 5'], ['Major 7', '1 3 5 7'], ['Minor 7', '1 b3 5 b7'], ['Dominant 7', '1 3 5 b7'], ['Major 9', '1 3 5 7 9'], ['Minor 9', '1 b3 5 b7 9'], ['Add 9', '1 3 5 9'], ['Minor add 9', '1 b3 5 9'], ['Sus 2', '1 2 5'], ['Sus 4', '1 4 5']].map(([n, f]) => `<tr><td>${n}</td><td>${f.split(' ').map(degLabel).join(' – ')}</td><td>${f.split(' ').map(d => spell('G', d)).join(' ')}</td></tr>`).join('')}</table>`,
   work:[{type:'shapes', boxes:true, title:'G chords built from the formulas', shapes:() => [openChord('G', 'G'), formChord('Gm', 'E', 'Gm'), formChord('Gmaj7', 'E', 'Gmaj7'), formChord('Gm7', 'E', 'Gm7'), formChord('G7', 'E', 'G7'), voicingShape('320203', 'Gadd9', 'Gadd9'), voicingShape('300033', 'Gsus2', 'Gsus2'), openChord('Gsus4', 'Gsus4')], ex:['strings', 'find']},
     {type:'exercises', items:[{id:'build', title:'Build chords from formulas', desc:'A chord type and root are named; play the requested tone (any octave). 10 prompts.', noTab:true, targets:() => Array.from({length:10}, () => {
       const F = [['', '1 3 5'], ['m', '1 b3 5'], ['maj7', '1 3 5 7'], ['m7', '1 b3 5 b7'], ['7', '1 3 5 b7'], ['sus2', '1 2 5'], ['sus4', '1 4 5'], ['add9', '1 3 5 9']][Math.floor(Math.random() * 8)];
       const r = ['C', 'D', 'E', 'F', 'G', 'A', 'Bb', 'Eb'][Math.floor(Math.random() * 8)], degs = F[1].split(' '), d = degs[Math.floor(Math.random() * degs.length)];
       return {midi:48 + (parseNote(r).pc + parseDeg(d).semis) % 12, pcOnly:true, prompt:`<b>${nice(r)}${F[0]}</b>: play the ${degLabel(d)}`, hint:'any octave'}; })}]}],
   quiz:[{q:'Formula for a dominant 7 chord?', opts:['1 3 5 ♭7', '1 3 5 7', '1 ♭3 5 ♭7', '1 3 ♭5 ♭7']}, {q:'What separates a 9 chord from an add9?', opts:['The 9 chord includes the 7th', 'The add9 includes the 7th', 'Nothing', 'The 9 chord has no 3rd']},
     {q:'Sus4 formula?', opts:['1 4 5', '1 2 5', '1 3 4', '1 4 ♭7']}]},
]});

LESSON({id:'major-scale-chords', title:'Major Scale Chords', cat:'Chords & harmony', key:['G', 'major'], pages:[
  {t:'The formula', html:`<p>Build a triad (root, 3rd, 5th) on every note of a major scale and the qualities always come out in the same order: <b>Major – minor – minor – Major – Major – minor – diminished</b>, or <b>I ii iii IV V vi vii°</b>.</p>
    <p>That's why knowing the formula lets you spot the key of a song, write progressions, and transpose anything. In <b>G major</b>: G, Am, Bm, C, D, Em, F♯°. The famous I – IV – V is G – C – D.</p>
    <h3>Four triad qualities</h3><table><tr><th>Quality</th><th>Stack</th><th>Formula</th></tr><tr><td>Major</td><td>M3 + m3</td><td>R 3 5</td></tr><tr><td>Minor</td><td>m3 + M3</td><td>R ♭3 5</td></tr><tr><td>Augmented</td><td>M3 + M3</td><td>R 3 ♯5</td></tr><tr><td>Diminished</td><td>m3 + m3</td><td>R ♭3 ♭5</td></tr></table>
    <p>Stack every other scale note: G-B-D, A-C-E, B-D-F♯, C-E-G, D-F♯-A, E-G-B, F♯-A-C.</p>`,
   work:[{type:'keychart', tonic:'G', formula:'major', sevenths:true}]},
  {t:'On the fretboard', html:`<p>Map the key with barre shapes: chords with roots on <b>string 6</b> (E-form) and <b>string 5</b> (A-form) cover the whole key within a few frets. Play each chord one string at a time and listen to the quality change.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => diatonicChords('G', 'major').map(c => Object.assign(barreFor(plainSym(c.sym), c.q === 'dim' ? ['A'] : ['E', 'A']), {name:`${c.rn} ${c.sym}`, group:'Barre shapes in G'}))},
     {type:'jam', key:['G', 'major'], progs:[{name:'G – C – D  (I – IV – V)', bars:['G', 'C', 'D', 'D']}, {name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}, {name:'Am – D – G  (ii – V – I)', bars:['Am', 'D', 'G', 'G']}]}],
   quiz:[{q:'The quality pattern of major-scale triads is…', opts:['M m m M M m dim', 'm dim M m m M M', 'M M m m M m dim', 'M m M m M m dim']}, {q:'The vi chord in G major is…', opts:['Em', 'E', 'Bm', 'Am']}, {q:'A diminished triad stacks…', opts:['two minor 3rds', 'two major 3rds', 'a minor then a major 3rd', 'a 4th and a 5th']}]},
]});

LESSON({id:'how-to-build-minor-scale-chords', title:'Minor Scale Chords: Building Chords in the Minor Keys', cat:'Chords & harmony', key:['G', 'minor'], pages:[
  {t:'G minor chords', html:`<p>The process is the same as for major keys: stack thirds on each degree of the scale. Measured in semitones from the root to the 5th, major and minor triads span 7, augmented 8 and diminished 6.</p>
    <p>G natural minor (G A B♭ C D E♭ F) gives <b>Gm, A°, B♭, Cm, Dm, E♭, F</b>. The pattern for every natural minor key is <b>i ii° III iv v VI VII</b>.</p>
    <table><tr><th>Quality</th><th>Formula</th></tr><tr><td>Minor</td><td>R ♭3 5</td></tr><tr><td>Diminished</td><td>R ♭3 ♭5</td></tr><tr><td>Major</td><td>R 3 5</td></tr></table>
    <p><b>Relative scales:</b> G minor's chords are exactly B♭ major's chords, starting from a different place — minor-key chords are always the relative major's chords reordered.</p>`,
   work:[{type:'keychart', tonic:'G', formula:'minor', sevenths:true}, {type:'shapes', boxes:true, shapes:() => diatonicChords('G', 'minor').map(c => Object.assign(barreFor(plainSym(c.sym), c.q === 'dim' ? ['A'] : ['E', 'A']), {name:`${c.rn} ${c.sym}`}))}],
   quiz:[{q:'Minor key chord pattern?', opts:['i ii° III iv v VI VII', 'I ii iii IV V vi vii°', 'i ii III iv V VI vii°', 'i II iii iv v VI VII']}, {q:'G minor\'s relative major is…', opts:['B♭ major', 'G major', 'D major', 'E♭ major']}, {q:'The III chord in G minor is…', opts:['B♭', 'Bm', 'B♭m', 'B']}]},
]});

LESSON({id:'chord-functions-major-keys', title:'Chord Functions in the Major Keys', cat:'Chords & harmony', key:['G', 'major'], pages:[
  {t:'Families', html:`<p>Every chord in a key does a job — its <b>function</b>. There are three families:</p>
    <ul><li><b>Tonic</b> (home, at rest): <b>I, iii, vi</b>.</li><li><b>Subdominant</b> (moving away): <b>ii, IV</b>.</li><li><b>Dominant</b> (tension, wants to resolve home): <b>V, vii°</b>.</li></ul>
    <p>V and vii° are dominant because they contain the <b>7th degree</b> — the leading tone, a half step below the root that pulls up to it. Play a G major scale and stop on F♯: you can almost hear the G it wants.</p>
    <p>Good progressions travel <b>tonic → subdominant → dominant → tonic</b>, and chords in the same family can stand in for each other (Em or Bm for G, Am for C).</p>`,
   work:[{type:'keychart', tonic:'G', formula:'major', functions:true, sevenths:true}]},
  {t:'Hear the functions', html:`<p>Loop these and listen for "home", "away" and "pull". The first two follow T → S → D → T; the third swaps tonic substitutes in.</p>`,
   work:[{type:'jam', key:['G', 'major'], progs:[{name:'G – C – D – G  (T S D T)', bars:['G', 'C', 'D', 'G']}, {name:'G – Am – D – G  (T S D T)', bars:['G', 'Am', 'D', 'G']}, {name:'Em – C – D – G  (tonic substitute start)', bars:['Em', 'C', 'D', 'G']}, {name:'G – Bm – C – D', bars:['G', 'Bm', 'C', 'D']}]},
     {type:'exercises', items:[{id:'fn', title:'Function drill', desc:'Play the root of a chord from the named family (any matching chord counts).', noTab:true, targets:() => Array.from({length:9}, () => {
       const fam = [['Tonic', [0, 2, 5]], ['Subdominant', [1, 3]], ['Dominant', [4, 6]]][Math.floor(Math.random() * 3)], ch = diatonicChords('G', 'major');
       return {midi:48 + parseNote(plainName(ch[fam[1][0]].root)).pc, alts:fam[1].flatMap(i => [-12, 0, 12, 24].map(o => 48 + parseNote(plainName(ch[i].root)).pc + o)), pcOnly:false, prompt:`In G: the root of any <b>${fam[0]}</b> chord`, hint:fam[1].map(i => ch[i].rn).join(' / ')}; })}]}],
   quiz:[{q:'Which chords have tonic function?', opts:['I, iii, vi', 'I, IV, V', 'ii, IV', 'V, vii°']}, {q:'Why is vii° a dominant chord?', opts:['It contains the leading tone', 'It is diminished', 'It is the 7th chord', 'It shares the root with V']}, {q:'In G major the subdominant chords are…', opts:['Am and C', 'C and D', 'Em and Bm', 'D and F♯°']}]},
]});

const ALL_KEYS_MAJ = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], ALL_KEYS_MIN = ['A', 'A#', 'Bb', 'B', 'C', 'C#', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'G', 'G#'];
LESSON({id:'guitar-chord-key-chart', title:'Guitar Chord Key Chart', cat:'Chords & harmony', key:['C', 'major'], pages:[
  {t:'Major & minor keys', html:`<p>A <b>chord key chart</b> lists the diatonic chords of each key. Use the selector to pick any of the 14 major or 14 minor keys and the chart fills in.</p>
    <ul><li>Major keys: <b>I ii iii IV V vi vii°</b>. Minor keys: <b>i ii° III iv v VI VII</b>.</li><li>Upper-case numerals are major chords, lower-case are minor.</li>
    <li>The <b>vi</b> chord of a major key and the <b>III</b> chord of a minor key point to the relative key — same key signature, same chords.</li></ul>
    <p>Every chart is built the same way: take the key's scale, stack thirds, and let the intervals decide each chord's quality.</p>`,
   work:[{type:'keychart', tonic:'C', formula:'major', sevenths:true, choose:[...ALL_KEYS_MAJ.map(k => [k, 'major']), ...ALL_KEYS_MIN.map(k => [k, 'minor'])]}],
   quiz:[{q:'In a major key, which chord points to the relative minor?', opts:['vi', 'ii', 'iii', 'IV']}, {q:'The chords of E♭ major are…', opts:['E♭ Fm Gm A♭ B♭ Cm D°', 'E♭ F G A♭ B♭ C D', 'E♭m F° G♭ A♭m B♭m C♭ D♭', 'E♭ Fm G A♭ B♭ C D°']}, {q:'Minor keys use which numeral for the 3rd chord?', opts:['III (major)', 'iii (minor)', 'iii°', 'III+']}]},
]});

function chordsInKeyLesson(o) {
  const ch = diatonicChords(o.root, 'minor');
  LESSON({id:o.id, title:o.title, cat:'Chords & harmony', key:[o.root, 'minor'], pages:[
    {t:'The chords', html:`<p>Natural minor keys always follow <b>i ii° III iv v VI VII</b>: minor, diminished, major, minor, minor, major, major — built by stacking thirds.</p>
      <p>${nice(o.root)} minor's notes are <b>${scaleNames(o.root, 'minor')}</b>, so its chords are <b>${ch.map(c => c.sym).join(', ')}</b>.</p>${o.extra || ''}`,
     work:[{type:'keychart', tonic:o.root, formula:'minor', sevenths:true}, {type:'shapes', boxes:true, title:`${nice(o.root)} minor chord shapes`, shapes:o.shapes}]},
    {t:'Across the fretboard', html:`<p><b>Horizontal:</b> play the chords in order moving up the neck, roots on one string — the run on the right climbs on strings 1-2-3. <b>Positional:</b> stay in one area and find every chord there.</p>
      <p>Then put them into progressions: ${o.progs.map(p => `<b>${p.name}</b>`).join(', ')}.</p>`,
     work:[{type:'exercises', key:[o.root, 'minor'], items:[
       {id:'horiz', title:'Chord scale up the neck (strings 1-2-3)', desc:'Each diatonic triad in root position, i to VII, climbing the neck. String by string.', notes:() => chordScaleNotes(o.root, 'minor', [3, 2, 1])},
       {id:'horiz4', title:'Chord scale on strings 2-3-4', desc:'Same idea, one string group lower.', notes:() => chordScaleNotes(o.root, 'minor', [4, 3, 2])}]},
      {type:'jam', key:[o.root, 'minor'], progs:o.progs}]},
  ]});
}
chordsInKeyLesson({id:'e-minor-chord-scale', title:'Chords in the Key of E Minor', root:'E', shapes:() => ['Em', 'F#dim', 'G', 'Am', 'Bm', 'C', 'D'].map(c => openChord(c) ),
  progs:[{name:'i – iv – v  (Em – Am – Bm)', bars:['Em', 'Am', 'Bm', 'Bm']}, {name:'i – VII – iv  (Em – D – Am)', bars:['Em', 'D', 'Am', 'Am']}, {name:'i – III – VII – VI  (Em – G – D – C)', bars:['Em', 'G', 'D', 'C']}]});
chordsInKeyLesson({id:'chords-in-f-sharp-minor', title:'Chords in F Sharp Minor', root:'F#', shapes:() => [openChord('F#m'), openChord('G#dim'), openChord('A'), openChord('Bm'), openChord('C#m'), openChord('D'), openChord('E')].filter(Boolean),
  extra:'<p>Play through the chord scale — F♯m to E and back — until the sound of the key is in your ear.</p>',
  progs:[{name:'F♯m – D – E – F♯m', bars:['F#m', 'D', 'E', 'F#m']}, {name:'F♯m – Bm – C♯m', bars:['F#m', 'Bm', 'C#m', 'C#m']}, {name:'F♯m – A – E – D', bars:['F#m', 'A', 'E', 'D']}]});

LESSON({id:'chord-voicings-for-guitar', title:'Chord Voicings for Guitar', cat:'Chords & harmony', key:['G', 'maj'], pages:[
  {t:'What a voicing is', html:`<p>A <b>voicing</b> is which notes of a chord you play and in what order from low to high. G major is always G, B and D — but G–B–D on strings 4-3-2, B–D–G, D–G–B, a six-string open G or a high triad all sound different.</p>
    <p>Three tools change a voicing: <b>inversions</b> (which chord tone is lowest), <b>doubling</b> (repeating a note — the open G doubles the root three times), and <b>omission</b> (leaving notes out). The 5th is the safe note to drop; bigger chords (7ths, 9ths) routinely lose notes to fit under four fingers.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [...triadShapes('G', 'maj', {sets:[[4, 3, 2]]}).map(s => Object.assign(s, {name:'G triad · ' + s.name, group:'Inversions on strings 2-4'})),
     Object.assign(openChord('G'), {name:'Open G (doubled roots)', group:'Doubling & omission'}), Object.assign(formChord('Gmaj7', 'E'), {name:'Gmaj7 from fret 3, no 5th', group:'Doubling & omission'}), Object.assign(voicingShape([3, null, 3, 4, null, null], 'G7', 'G7 shell (R ♭7 3)'), {group:'Doubling & omission'})]}]},
  {t:'Voicings in progressions', html:`<p>Pick voicings so each chord's notes move as little as possible to the next — <b>voice leading</b>. The lesson's example voices D – A – G (I – IV – V in D) as triads with a descending top melody. A similar idea runs through rootless Em7 – D – Am7 triads.</p>
    <p>Try the voice-led triads on the right over the backing track, then apply different voicings to progressions you already play and compare.</p>`,
   work:[{type:'shapes', shapes:() => [...voiceLead(['D', 'A', 'G', 'D'], [3, 2, 1]), ...voiceLead(['Em', 'D', 'Am'], [3, 2, 1]).map(s => Object.assign(s, {group:'Em – D – Am on strings 1-3'}))], ex:['strings', 'strdown']},
     {type:'jam', key:['D', 'major'], progs:[{name:'D – A – G – D', bars:['D', 'A', 'G', 'D']}, {name:'Em7 – D – Am7', bars:['Em7', 'D', 'Am7', 'Am7']}]}],
   quiz:[{q:'Which chord tone is the usual one to leave out?', opts:['The 5th', 'The 3rd', 'The root', 'The 7th']}, {q:'A G triad with B as the lowest note is…', opts:['1st inversion', 'root position', '2nd inversion', 'a spread triad']}]},
]});

LESSON({id:'slash-chords-on-guitar', title:'Slash Chords on Guitar', cat:'Chords & harmony', key:['C', 'major'], pages:[
  {t:'What they are', html:`<p>A <b>slash chord</b> names a chord and a different bass note: <b>C/B</b> is read "C over B" — a C chord with B in the bass. Often it's simply an inversion (C/E, C/G); sometimes the bass note isn't in the chord at all (C/B, G/A).</p>
    <p>Strum it normally, or sound the bass note first and then the rest — great when you play alone and want the bass line to be heard.</p>
    <h3>Passing chords and bass lines</h3><p>Slash chords smooth the path between chords that are far apart. In <i>Have You Ever Seen the Rain?</i> the chorus walks <b>C → C/B → Am → Am/G → F</b>: the chords barely change but the bass steps down the C major scale, C B A G F. Going up works too: <b>G → G/A → Cadd9</b> gives the bass G A C.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('C'), openChord('C/B'), openChord('Am'), openChord('Am/G'), Object.assign(openChord('Fmaj7'), {name:'F (Fmaj7)'}), openChord('G'), openChord('G/A'), openChord('Cadd9')], ex:['strings']},
     {type:'exercises', key:['C', 'major'], items:[{id:'bass', title:'Walk the bass line', desc:'The bass notes alone: C B A G F on strings 5 and 6.', notes:() => seqNotes([[5, 3], [5, 2], [5, 0], [6, 3], [6, 1]], mkKey('C', 'major'))},
       {id:'up', title:'G → G/A → Cadd9 bass', desc:'G A C, rising.', notes:() => seqNotes([[6, 3], [5, 0], [5, 3]], mkKey('C', 'major'))}]},
     {type:'jam', key:['C', 'major'], progs:[{name:'C – C/B – Am – Am/G – F', bars:['C', 'C/B', 'Am', 'Am/G', 'F', 'F', 'G', 'G']}, {name:'G – G/A – Cadd9', bars:['G', 'G/A', 'Cadd9', 'Cadd9']}]}],
   quiz:[{q:'"C/B" means…', opts:['a C chord with B in the bass', 'C or B', 'a C chord without B', 'B major over C']}, {q:'C → C/B → Am → Am/G → F has a bass line that…', opts:['walks down the C major scale', 'stays on C', 'walks up chromatically', 'jumps in 5ths']}]},
]});

LESSON({id:'sus-chords', title:'Sus Chords on Guitar', cat:'Chords & harmony', key:['D', 'maj'], pages:[
  {t:'What sus chords are', html:`<p>A <b>suspended</b> chord replaces the 3rd with a <b>2nd (sus2: 1 2 5)</b> or a <b>4th (sus4: 1 4 5)</b>. With no 3rd it's neither major nor minor — open, unresolved, waiting.</p>
    <p>Written <b>Dsus2</b>, <b>Dsus4</b> (sometimes just Dsus). A sus4 usually resolves <b>down</b> to the 3rd; a sus2 resolves <b>up</b>. Think <i>Crazy Little Thing Called Love</i> (D to Dsus4) or <i>Tangerine</i> (Am – Asus4 – Asus2, D – Dsus4 – Dsus2).</p>
    <p>Sus chords can also replace a chord that wouldn't fit the key: A – B – C♯m sounds richer as A – Bsus2 – C♯m. Just remember sus chords don't always belong to a key's diatonic set.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => ['Dsus2', 'D', 'Dsus4', 'Asus2', 'A', 'Asus4', 'Esus4', 'E', 'Gsus4', 'Csus2'].map(c => openChord(c)).map(s => Object.assign(s, {group:'Open-position'}))}]},
  {t:'Movable shapes', html:`<p>The CAGED forms give movable sus chords: the <b>E form</b> makes a barre sus4, the <b>A form</b> gives both a sus2 and a sus4 barre, and the <b>D form</b> gives compact sus2/sus4 shapes on the top four strings.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [formChord('Gsus4', 'E'), formChord('Csus2', 'A'), formChord('Csus4', 'A'), formChord('Fsus2', 'D'), formChord('Fsus4', 'D'), formChord('Bsus2', 'A')]},
     {type:'jam', key:['D', 'major'], progs:[{name:'D – Dsus4 – D – Dsus2', bars:['D', 'Dsus4', 'D', 'Dsus2']}, {name:'Am – Asus4 – Asus2 – Am', bars:['Am', 'Asus4', 'Asus2', 'Am']}, {name:'A – Bsus2 – C♯m', bars:['A', 'Bsus2', 'C#m', 'C#m']}]}],
   quiz:[{q:'What does a sus chord replace?', opts:['The 3rd', 'The 5th', 'The root', 'The 7th']}, {q:'Sus4 usually resolves…', opts:['down to the 3rd', 'up to the 5th', 'up to the 3rd', 'to the 7th']}, {q:'Dsus2 contains…', opts:['D E A', 'D G A', 'D F♯ A', 'D E G']}]},
]});

LESSON({id:'seventh-chords', title:'Seventh Chords (Dominant 7th)', cat:'Chords & harmony', key:['G', 'dom7'], pages:[
  {t:'Dominant 7th', html:`<p>A <b>seventh chord</b> is a triad plus a 7th — four notes: root, 3rd, 5th, 7th. The <b>dominant 7th</b> is a major triad plus a <b>minor 7th</b>: <b>1 3 5 ♭7</b>.</p>
    <p>It lives on the <b>5th degree</b> of the major scale. In C major, start from G and take every other note: G – B – D – F = <b>G7</b>. The B–F tritone inside it is what makes it pull so hard back to C.</p>
    <p>Use G7 anywhere you'd play a plain G as the V chord.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('G7'), formChord('G7', 'E'), formChord('G7', 'A'), formChord('G7', 'D'), openChord('A7'), openChord('C7'), openChord('D7'), openChord('E7'), openChord('B7')]},
     {type:'jam', key:['C', 'major'], progs:[{name:'C – F – G7 – C', bars:['C', 'F', 'G7', 'C']}, {name:'C – Am – Dm – G7', bars:['C', 'Am', 'Dm', 'G7']}]}],
   quiz:[{q:'Dominant 7 formula?', opts:['1 3 5 ♭7', '1 3 5 7', '1 ♭3 5 ♭7', '1 ♭3 ♭5 ♭7']}, {q:'In C major the dominant 7 chord is…', opts:['G7', 'C7', 'F7', 'D7']}, {q:'G7\'s notes?', opts:['G B D F', 'G B D F♯', 'G B♭ D F', 'G B D E']}]},
]});

LESSON({id:'major-7th-chords', title:'Major 7th Guitar Chords', cat:'Chords & harmony', key:['C', 'maj7'], pages:[
  {t:'Formula & shapes', html:`<p>A <b>major 7th</b> chord is a major triad plus a <b>major 7th</b>: <b>1 3 5 7</b> — soft, dreamy, jazzy.</p>
    <p>In a major key, the triads on degrees 1, 4 and 5 are major and 2, 3, 6 minor, 7 diminished. Adding the scale's 7th on top turns degrees <b>1 and 4</b> into major 7ths. In C: <b>Cmaj7</b> = C E G B and <b>Fmaj7</b> = F A C E.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('Cmaj7'), openChord('Fmaj7'), openChord('Gmaj7'), openChord('Amaj7'), openChord('Dmaj7'), formChord('Cmaj7', 'A'), formChord('Gmaj7', 'E'), formChord('Fmaj7', 'D')]},
     {type:'jam', key:['C', 'major'], progs:[{name:'Cmaj7 – Fmaj7', bars:['Cmaj7', 'Fmaj7']}, {name:'Cmaj7 – Am7 – Dm7 – G7', bars:['Cmaj7', 'Am7', 'Dm7', 'G7']}]}],
   quiz:[{q:'Major 7 formula?', opts:['1 3 5 7', '1 3 5 ♭7', '1 ♭3 5 7', '1 3 ♯5 7']}, {q:'Which degrees of a major key give major 7 chords?', opts:['1 and 4', '1 and 5', '2 and 6', '4 and 5']}, {q:'Fmaj7 notes?', opts:['F A C E', 'F A C E♭', 'F A♭ C E♭', 'F A C D']}]},
]});

LESSON({id:'minor-7th-chords', title:'Minor 7th Guitar Chords', cat:'Chords & harmony', key:['A', 'min7'], pages:[
  {t:'Formula & shapes', html:`<p>A <b>minor 7th</b> chord is a minor triad plus a <b>minor 7th</b>: <b>1 ♭3 5 ♭7</b>. In a major key the minor 7ths sit on degrees <b>2, 3 and 6</b>. In C major: <b>Dm7</b> (D F A C), <b>Em7</b> (E G B D), <b>Am7</b> (A C E G).</p>
    <p>Use a minor 7th anywhere you'd play the plain minor chord — it's a little smoother and more open.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [openChord('Am7'), openChord('Em7'), openChord('Dm7'), openChord('Bm7'), formChord('Am7', 'E'), formChord('Dm7', 'A'), formChord('Em7', 'D'), formChord('Gm7', 'E')]},
     {type:'jam', key:['C', 'major'], progs:[{name:'Am7 – Dm7', bars:['Am7', 'Dm7']}, {name:'Dm7 – Em7 – Am7', bars:['Dm7', 'Em7', 'Am7', 'Am7']}, {name:'Cmaj7 – Em7 – Dm7 – G7', bars:['Cmaj7', 'Em7', 'Dm7', 'G7']}]}],
   quiz:[{q:'Minor 7 formula?', opts:['1 ♭3 5 ♭7', '1 3 5 ♭7', '1 ♭3 ♭5 ♭7', '1 ♭3 5 7']}, {q:'Em7 notes?', opts:['E G B D', 'E G♯ B D', 'E G B D♯', 'E G B♭ D']}, {q:'Minor 7 chords in a major key are on degrees…', opts:['2, 3 and 6', '1, 4 and 5', '2, 5 and 7', '3, 6 and 7']}]},
]});

LESSON({id:'minor-caged-system', title:'Minor CAGED System', cat:'Chords & harmony', key:['D', 'min'], pages:[
  {t:'Five minor forms', html:`<p>The <b>minor CAGED system</b> mirrors the major one with the five open minor shapes — <b>Cm, Am, Gm, Em, Dm</b> — as movable forms. Slide any form so its root lands where you need it.</p>
    <ul><li><b>Cm form</b> up 2 frets (root at fret 5, string 5) = Dm.</li><li><b>Am form</b> with the root at fret 3 = Cm; at fret 5 = Dm.</li>
    <li><b>Gm form</b> is awkward as a full chord, so drop strings 5 and 6 and use the top four.</li><li><b>Em form</b> up 3 frets = Gm barre; at fret 10 = Dm.</li><li><b>Dm form</b> up 2 frets (root at fret 2, string 4) = Em; at fret 12 = Dm again.</li></ul>
    <p>Here's <b>D minor</b> in all five forms, low to high.</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => [formChord('Dm', 'C', 'Dm · Cm form'), formChord('Dm', 'A', 'Dm · Am form'), voicingShape([null, null, 7, 7, 10, 10], 'Dm', 'Dm · Gm form (top 4)'), formChord('Dm', 'E', 'Dm · Em form'), voicingShape([null, null, 12, 14, 15, 13], 'Dm', 'Dm · Dm form')]}]},
  {t:'Connected', html:`<p>The forms link in a cycle — <b>Cm → Am → Gm → Em → Dm → Cm</b> — each sharing a root or 5th with its neighbour (Cm and Am share the 5th-string root, for instance). Learn the <b>root-note pattern</b> first, then hang chords, minor scales and minor arpeggios on the same five spots.</p>`,
   work:[{type:'shapes', start:1, shapes:() => [wholeNeck('D', 'min'), ...arpPositions('D', 'min').map(s => Object.assign(s, {name:s.name + ' arpeggio'})), ...scalePositions('D', 'minor').map((s, i) => Object.assign(s, {name:`${CAGED_MIN[i + 1]} scale`}))]},
     {type:'jam', key:['D', 'minor'], progs:[{name:'Dm – B♭ – C – Dm', bars:['Dm', 'Bb', 'C', 'Dm']}, {name:'Dm – Gm – Am', bars:['Dm', 'Gm', 'Am', 'Am']}]}],
   quiz:[{q:'The Am form with its root at fret 3 of string 5 is…', opts:['Cm', 'Bm', 'Dm', 'C♯m']}, {q:'The minor CAGED cycle order is…', opts:['Cm Am Gm Em Dm', 'Am Cm Dm Em Gm', 'Em Dm Cm Am Gm', 'Cm Dm Em Gm Am']}]},
]});

/* =================== TRIADS =================== */
triadLesson({id:'major-triads-guitar', title:'Major Triads on Guitar', quality:'maj', root:'G',
  theory:`<p>A <b>triad</b> is the 1st, 3rd and 5th of a scale — the skeleton of every chord. There are four qualities (major, minor, augmented, diminished); this lesson is about <b>major</b>.</p>
    <p>A major triad is <b>root, major 3rd, perfect 5th</b>: a major 3rd (4 semitones = 4 frets) with a minor 3rd (3 semitones) stacked on top, 7 semitones in total.</p>`,
  quiz:[{q:'Major triad formula?', opts:['R 3 5', 'R ♭3 5', 'R 3 ♯5', 'R 4 5']}, {q:'How many semitones from root to 5th?', opts:['7', '6', '8', '5']}, {q:'Shapes per string group?', opts:['3', '4', '1', '5']}],
  extraPages:[{t:'CAGED & songs', html:`<p>Every CAGED chord form contains triads: the C form holds four, the A, G and E forms three each, and the D form three. Spotting the triad inside a big chord shows you which smaller piece to play.</p>
    <p><b>Use them:</b> take an easy song and replace each full chord with a triad — then try each chord in a different position up the neck.</p>`,
    work:[{type:'shapes', boxes:true, shapes:() => [formChord('G', 'E'), formChord('G', 'D'), formChord('G', 'C'), formChord('G', 'A'), openChord('G', 'G · G form')]}, {type:'jam', key:['G', 'major'], progs:[{name:'G – C – D – G', bars:['G', 'C', 'D', 'G']}, {name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}]}]}]});
triadLesson({id:'minor-triads-guitar', title:'Minor Triads on Guitar', quality:'min', root:'G',
  theory:`<p>A <b>minor triad</b> is the root, minor 3rd and perfect 5th of the minor scale. It stacks a <b>minor 3rd (3 semitones)</b> under a <b>major 3rd (4 semitones)</b> — the reverse of a major triad — reaching the same perfect 5th (7 semitones).</p>`,
  quiz:[{q:'Minor triad formula?', opts:['R ♭3 5', 'R 3 5', 'R ♭3 ♭5', 'R 2 5']}, {q:'Compared with major, the stacked 3rds are…', opts:['reversed (m3 then M3)', 'both major', 'both minor', 'the same']}],
  extraPages:[{t:'Minor CAGED', html:`<p>Learn the five minor forms by taking each major CAGED shape and lowering its 3rd one fret: <b>Cm, Am, Gm, Em, Dm</b>. Then substitute minor triads for full minor chords in songs you know, trying each position.</p>`,
    work:[{type:'shapes', boxes:true, shapes:() => [formChord('Gm', 'E'), formChord('Gm', 'D'), formChord('Gm', 'C'), formChord('Gm', 'A'), formChord('Gm', 'G')]}, {type:'jam', key:['G', 'minor'], progs:[{name:'Gm – Cm – Dm', bars:['Gm', 'Cm', 'Dm', 'Dm']}, {name:'Gm – E♭ – F – Gm', bars:['Gm', 'Eb', 'F', 'Gm']}]}]}]});
triadLesson({id:'diminished-triads-on-guitar', title:'Diminished Triads on Guitar', quality:'dim', root:'B',
  theory:`<p>A <b>diminished triad</b> is <b>root, minor 3rd, diminished 5th</b> — two minor 3rds stacked (3 + 3 = 6 semitones to the ♭5). It's the chord built on the <b>7th degree</b> of a major scale (B° in C major) and is most often used as a <b>passing chord</b> between two others.</p>`,
  quiz:[{q:'Diminished triad formula?', opts:['R ♭3 ♭5', 'R ♭3 5', 'R 3 ♭5', 'R ♭3 ♯5']}, {q:'In a major key, the diminished triad is on degree…', opts:['7', '2', '5', '3']}],
  extraPages:[{t:'Use it', html:`<p>Learn each string set up and down the neck, then slot a diminished triad between two chords a whole step apart: <b>C – C♯° – Dm</b>, or as vii° → I: <b>B° – C</b>. Write a few progressions of your own with it.</p>`,
    work:[{type:'jam', key:['C', 'major'], progs:[{name:'C – C♯dim – Dm – G', bars:['C', 'C#dim', 'Dm', 'G']}, {name:'Bdim – C', bars:['Bdim', 'C']}, {name:'F – F♯dim – C/G – A7', bars:['F', 'F#dim', 'C/G', 'A7']}]}]}]});
triadLesson({id:'augmented-triads-on-guitar', title:'Augmented Triads on Guitar', quality:'aug', root:'D', inversions:1,
  theory:`<p>An <b>augmented triad</b> stacks two <b>major 3rds</b> (4 + 4 = 8 semitones) — a major triad with a raised 5th: <b>R 3 ♯5</b>.</p>
    <p>It's <b>symmetrical</b>: every note is a major 3rd from the next, so its inversions are the same shape moved up four frets. Each string group really has only one shape, and any note of the chord can be called the root.</p>`,
  sets:'<p>The three "inversions" on each string group are identical shapes four frets apart — that\'s the symmetry at work.</p>',
  quiz:[{q:'Augmented triad formula?', opts:['R 3 ♯5', 'R ♭3 ♭5', 'R 3 5', 'R 4 ♯5']}, {q:'Why do its inversions look identical?', opts:['It is built from equal major 3rds', 'It has no 3rd', 'It is diminished', 'It uses open strings']}],
  extraPages:[{t:'Example', html:`<p>A classic use: hold a major chord and push the 5th up chromatically — <b>D → D+ → D6 → D7</b> — then land on the next chord (Em7). Eddie Money's <i>Baby Hold On</i> rocks between D and D+ this way.</p>`,
    work:[{type:'jam', key:['D', 'major'], progs:[{name:'D – D+ – D6 – D7 – Em7', bars:['D', 'Daug', 'D6', 'D7', 'Em7', 'Em7', 'A', 'A']}, {name:'D – D+', bars:['D', 'Daug']}]}]}]});
triadLesson({id:'sus2-triads', title:'Sus2 Triads on Guitar', quality:'sus2', root:'D',
  theory:`<p>A <b>sus2 triad</b> swaps a major triad's 3rd for a <b>major 2nd</b>: <b>R 2 5</b>. Without a 3rd it's neither major nor minor — airy and open.</p>`,
  quiz:[{q:'Sus2 formula?', opts:['R 2 5', 'R 4 5', 'R ♭3 5', 'R 2 4']}, {q:'Sus2 triads are…', opts:['neither major nor minor', 'always major', 'always minor', 'diminished']}],
  extraPages:[{t:'Use it', html:`<p>Use sus2 triads where you'd use sus2 chords — often switching with the major and sus4 triads over the same root (the bass stays on the tonic while the top moves).</p>`,
    work:[{type:'jam', key:['D', 'major'], progs:[{name:'D – Dsus2 – D – Dsus4', bars:['D', 'Dsus2', 'D', 'Dsus4']}, {name:'Asus2 – A – Dsus2 – D', bars:['Asus2', 'A', 'Dsus2', 'D']}]}]}]});
triadLesson({id:'sus4-triads-on-guitar', title:'Sus4 Triads on Guitar', quality:'sus4', root:'D',
  theory:`<p>A <b>sus4 triad</b> is <b>R 4 5</b> — the 3rd of a major triad raised a half step to the 4th. On the fretboard that means: take any major triad shape and move the 3rd up one fret.</p>`,
  quiz:[{q:'Sus4 formula?', opts:['R 4 5', 'R 2 5', 'R 3 4', 'R 4 ♭7']}, {q:'To turn a major triad shape into sus4…', opts:['raise the 3rd one fret', 'lower the 3rd one fret', 'raise the 5th', 'lower the root']}],
  extraPages:[{t:'Use it', html:`<p>Use sus4 triads like sus4 chords — the 4th wants to fall back to the 3rd. Pair them with the major and sus2 triads over a tonic.</p>`,
    work:[{type:'shapes', shapes:() => [...triadShapes('D', 'maj', {sets:[[3, 2, 1]]}).map(s => Object.assign(s, {group:'D major (strings 1-2-3)'})), ...triadShapes('D', 'sus4', {sets:[[3, 2, 1]]}).map(s => Object.assign(s, {group:'Dsus4 (3rd raised a fret)'}))], ex:['strings']},
      {type:'jam', key:['D', 'major'], progs:[{name:'D – Dsus4 – D', bars:['D', 'Dsus4', 'D', 'D']}, {name:'A – Asus4 – A – Asus2', bars:['A', 'Asus4', 'A', 'Asus2']}]}]}]});

LESSON({id:'spread-triads', title:'Spread Triads', cat:'Triads', key:['G', 'maj'], pages:[
  {t:'Building them', html:`<p>A <b>spread</b> (open-voiced) triad takes a closed triad and moves its middle note up an octave, so the three notes skip a string. The sound is wider and more piano-like — a favourite of players like Eric Johnson and David Gilmour.</p>
    <p>G major: closed root position G–B–D becomes <b>R–5–3</b> (G–D–B); 1st inversion becomes <b>3–R–5</b>; 2nd inversion becomes <b>5–3–R</b>.</p>
    <p>Shapes are grouped by the bass string (6, 5 or 4), with root, 1st and 2nd inversions for each. Fingerings vary — find what fits your hand.</p>`,
   work:[{type:'shapes', shapes:() => [...triadShapes('G', 'maj', {spread:true}).map(s => Object.assign(s, {group:'G major · ' + s.group})), ...triadShapes('G', 'min', {spread:true}).map(s => Object.assign(s, {group:'G minor · ' + s.group}))], ex:['strings', 'strdown', 'mem']}]},
  {t:'Exercises', html:`<p><b>Harmonise G major up the neck</b> with spread triads (G, Am, Bm, C, D, Em, F♯°), bass on string 6, then 5, then 4. Then stay in first position and play all the chords across the string groups.</p>`,
   work:[{type:'shapes', shapes:() => [...diatonicSpread('G', 'major', [6, 4, 3]), ...diatonicSpread('G', 'major', [5, 3, 2]), ...diatonicSpread('G', 'major', [4, 2, 1])], ex:['strings', 'strdown']},
     {type:'exercises', key:['G', 'major'], items:[{id:'h6', title:'Whole chord scale, bass on string 6', desc:'All seven spread triads in a row.', notes:() => keyFrom(diatonicSpread('G', 'major', [6, 4, 3]), 'G', 'major')},
       {id:'h5', title:'Whole chord scale, bass on string 5', desc:'All seven, one group higher.', notes:() => keyFrom(diatonicSpread('G', 'major', [5, 3, 2]), 'G', 'major')}]}],
   quiz:[{q:'A spread triad is made by…', opts:['moving the middle note up an octave', 'doubling the root', 'removing the 5th', 'adding a 7th']}, {q:'Root-position spread triad order (low to high)?', opts:['R 5 3', 'R 3 5', '3 R 5', '5 R 3']}]},
]});

/* =================== ARPEGGIOS =================== */
LESSON({id:'major-minor-guitar-arpeggios', title:'Major & Minor Arpeggios on Guitar', cat:'Arpeggios', key:['G', 'maj'], pages:[
  {t:'What & how', html:`<p>An <b>arpeggio</b> is a chord played one note at a time, up or down. A <b>major arpeggio</b> is the root, 3rd and 5th of the major scale; a <b>minor arpeggio</b> lowers the 3rd by a half step.</p>
    <h3>Technique</h3><ul><li><b>Straight / alternate picking</b> — down-up as normal; start here.</li><li><b>Sweep picking</b> — one continuous stroke across strings (advanced; the neoclassical and metal sound).</li>
    <li><b>Rolling</b> — when two adjacent strings need the same fret, roll the fingertip across rather than barring, so the notes don't ring together.</li></ul>
    <p>Play each shape up and down, ending on the root you started from. 3- and 4-note fragments of each shape make good warm-ups.</p>`,
   work:[{type:'shapes', shapes:() => [arpOneOct('G', 'maj', 6), arpOneOct('G', 'min', 6), arpOneOct('G', 'maj', 5), arpOneOct('G', 'min', 5)], ex:['up', 'down', 'updown']}]},
  {t:'Major CAGED shapes', html:`<p>The five <b>major</b> arpeggio shapes come straight from the C, A, G, E and D chord forms. Notice where the 3rd and 5th sit — for example, the C shape has a 3rd and 5th on string 6, and the E shape a 3rd on string 5.</p>`,
   work:[{type:'shapes', shapes:() => arpPositions('G', 'maj'), ex:['roots', 'up', 'down', 'r2r', 'find']}]},
  {t:'Minor CAGED shapes', html:`<p>The five <b>minor</b> shapes: <b>Cm</b> and <b>Am</b> (roots on string 5), <b>Gm</b> and <b>Em</b> (roots on string 6, sharing a root), and <b>Dm</b> (root on string 4). Each is its major neighbour with the 3rd a fret lower.</p>`,
   work:[{type:'shapes', shapes:() => arpPositions('G', 'min'), ex:['roots', 'up', 'down', 'r2r', 'find']}, {type:'jam', key:['G', 'major'], progs:[{name:'G – Em', bars:['G', 'Em']}, {name:'G – C – D', bars:['G', 'C', 'D', 'D']}, {name:'Gm – Cm', bars:['Gm', 'Cm']}]}],
   quiz:[{q:'Major arpeggio notes?', opts:['R 3 5', 'R ♭3 5', 'R 3 5 7', 'R 2 5']}, {q:'Sweep picking is…', opts:['one continuous pick stroke across strings', 'alternate picking', 'hammer-ons only', 'strumming']}, {q:'"Rolling" is used when…', opts:['two adjacent strings need the same fret', 'you change position', 'you bend', 'you play open strings']}]},
]});
function arpOneOct(root, q, s) { const sh = oneOctave(root, q, s); return Object.assign(sh, {name:`${nice(root)}${SYM_OF_QUAL[q]} · root on string ${s}`}); }

LESSON({id:'major-minor-dominant-7th-arpeggios', title:'Major 7th, Minor 7th & Dominant 7th Arpeggios', cat:'Arpeggios', key:['G', 'dom7'], pages:[
  {t:'Formulas', html:`<p>Seventh arpeggios add a fourth note to the triad — perfect for blues (I – IV – V with dominant 7ths) and jazzier changes.</p>
    <table><tr><th>Arpeggio</th><th>Formula</th><th>In G</th></tr><tr><td>Major 7th</td><td>R 3 5 7</td><td>G B D F♯</td></tr><tr><td>Dominant 7th</td><td>R 3 5 ♭7</td><td>G B D F</td></tr><tr><td>Minor 7th</td><td>R ♭3 5 ♭7</td><td>G B♭ D F</td></tr></table>
    <p>Each comes in five CAGED shapes. Some are awkward to finger (the major 7 G shape, the minor 7 C and D shapes, the dominant 7 A shape) — rearrange fingers freely. Minor 7 shapes look a lot like the minor pentatonic, minus the 4th.</p>`,
   work:[{type:'shapes', shapes:() => [...arpPositions('G', 'maj7').map(s => Object.assign(s, {group:'Gmaj7'})), ...arpPositions('G', 'dom7').map(s => Object.assign(s, {group:'G7'})), ...arpPositions('G', 'min7').map(s => Object.assign(s, {group:'Gm7'}))], ex:['roots', 'up', 'down', 'r2r', 'find']}]},
  {t:'Over changes', html:`<p>Apply them to a two-chord vamp first, then to three chords. Over a blues, switch to the dominant 7 arpeggio of each chord as it arrives.</p>`,
   work:[{type:'jam', key:['G', 'dom7'], tip:'Over each chord, aim for its 3rd and ♭7 — the notes that define a dominant 7th.', progs:[{name:'G7 – C7', bars:['G7', 'C7']}, {name:'Gmaj7 – Cmaj7', bars:['Gmaj7', 'Cmaj7']}, {name:'Am7 – D7 – Gmaj7', bars:['Am7', 'D7', 'Gmaj7', 'Gmaj7']}, {name:'G7 12-bar blues', bars:['G7', 'G7', 'G7', 'G7', 'C7', 'C7', 'G7', 'G7', 'D7', 'C7', 'G7', 'D7']}]},
     {type:'shapes', shapes:() => [6, 5, 4].map(s => Object.assign(arpDiagonal('G', 'dom7', s), {name:'G7 diagonal from string ' + s})), ex:['up', 'down']}],
   quiz:[{q:'Dominant 7 arpeggio?', opts:['R 3 5 ♭7', 'R 3 5 7', 'R ♭3 5 ♭7', 'R ♭3 ♭5 ♭7']}, {q:'A minor 7 arpeggio is minor pentatonic without…', opts:['the 4th', 'the ♭3', 'the 5th', 'the ♭7']}]},
]});

arpLesson({id:'major-6-arpeggios-for-guitar', title:'Major 6 Arpeggios for Guitar', quality:'maj6', root:'G',
  theory:`<p>A <b>major 6</b> arpeggio adds a <b>major 6th</b> to the major triad: <b>R 3 5 6</b>. It's sweet and a little vintage — think swing and western-swing licks. Examples use <b>G6</b>, but every shape is movable.</p>`,
  shapesNote:'<p>The lesson places them at: C shape and A shape with the root at fret 10 of string 5; G shape with the root at fret 15 of string 6 (or fret 3 using open strings); E shape at fret 3 of string 6; D shape at fret 5 of string 4. Use them over major 6 chords and plain major chords alike.</p>',
  quiz:[{q:'Major 6 formula?', opts:['R 3 5 6', 'R 3 5 7', 'R ♭3 5 6', 'R 3 6 7']}, {q:'G6 contains…', opts:['G B D E', 'G B D F', 'G B D F♯', 'G B♭ D E']}]});

arpLesson({id:'minor-7-flat-5-arpeggios', title:'Minor 7 Flat 5 Arpeggios', quality:'m7b5', root:'A',
  theory:`<p>A <b>minor 7♭5</b> (half-diminished, ø) is a minor 7 chord with a flattened 5th: <b>R ♭3 ♭5 ♭7</b>. It's tense and restless — the vii chord of a major key and the ii chord of a minor key, so it shows up in minor ii–V–i progressions and moody blues.</p>`,
  shapesNote:'<p>Root strings for the five shapes: shape 1 on string 6, shape 2 on string 4, shapes 3 and 4 on string 5, shape 5 on string 6. Use them to target chord tones in minor-key progressions.</p>',
  quiz:[{q:'Minor 7♭5 formula?', opts:['R ♭3 ♭5 ♭7', 'R ♭3 5 ♭7', 'R ♭3 ♭5 ♭♭7', 'R 3 ♭5 ♭7']}, {q:'Another name for m7♭5?', opts:['Half-diminished', 'Fully diminished', 'Augmented', 'Dominant']}],
  extraPages:[{t:'In context', html:`<p>Hear it where it lives: <b>Bm7♭5 – E7 – Am</b> (ii – V – i in A minor). Play the Bm7♭5 arpeggio over the first bar.</p>`,
    work:[{type:'jam', key:['A', 'harmonic'], progs:[{name:'Bm7♭5 – E7 – Am – Am', bars:['Bm7b5', 'E7', 'Am', 'Am']}, {name:'Am7♭5 vamp', bars:['Am7b5']}]}]}]});

LESSON({id:'practicing-arpeggios-with-the-circle-of-fifths', title:'Practicing Arpeggios with the Circle of Fifths', cat:'Arpeggios', key:['C', 'maj'], pages:[
  {t:'The idea', html:`<p>Use the circle of fifths as a practice route: <b>C – G – D – A – E – B – G♭ – D♭ – A♭ – E♭ – B♭ – F</b>, each a 5th above the last (outer ring only).</p>
    <p>On the fretboard a 5th is close by: one string higher and two frets up (from string 6 to 5, 5 to 4, or 4 to 3). So you can run through all twelve keys on <b>two neighbouring strings</b>, alternating between two arpeggio shapes and barely moving your hand.</p>`,
   work:[{type:'circle'}]},
  {t:'Strings 5 & 6', html:`<p>Alternate the <b>A shape</b> (root on string 5) and the <b>E shape</b> (root on string 6). Start on C at fret 3 of string 5, then G at fret 3 of string 6, D at fret 5 of string 5… Play a 3-note ascending arpeggio (R 3 5) for each key, then a 4-note version (R 3 5 R).</p>`,
   work:[{type:'exercises', items:circleArpItems([5, 6], 'C')}]},
  {t:'Strings 4–5 & 3–4', html:`<p><b>Strings 4 & 5:</b> alternate the A shape (root string 5) and the D shape (root string 4), starting from C. <b>Strings 3 & 4:</b> alternate the D shape (root string 4) and G shape (root string 3), starting from F.</p>`,
   work:[{type:'exercises', items:[...circleArpItems([5, 4], 'C', 'b'), ...circleArpItems([4, 3], 'F', 'c')]}],
   quiz:[{q:'Going round the circle clockwise, each arpeggio is…', opts:['a 5th above the last', 'a 4th above', 'a half step above', 'the relative minor']}, {q:'On strings 5 & 6, the next key after C (string 5) is played…', opts:['on string 6 at the same fret', 'on string 4', 'two frets higher on string 5', 'on string 3']}]},
]});
function circleArpItems(strings, start, tag = 'a') {
  const order = ['C', 'G', 'D', 'A', 'E', 'B', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const i0 = order.indexOf(start), seq = [...order.slice(i0), ...order.slice(0, i0)];
  const build = n => () => seq.flatMap((r, i) => { const sh = oneOctave(r, 'maj', strings[i % 2]); return sh.notes.slice(0, n).map(x => ({...x, prompt:`<b>${nice(r)}</b>: ${x.iv}`})); });
  return [{id:`${tag}3`, title:`3-note arpeggios · strings ${strings.join(' & ')}`, desc:`R 3 5 for each key round the circle, alternating root strings ${strings.join(' and ')}.`, notes:build(3)},
          {id:`${tag}4`, title:`4-note arpeggios · strings ${strings.join(' & ')}`, desc:'R 3 5 R for every key.', notes:build(4)}];
}
