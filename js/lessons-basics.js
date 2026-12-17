"use strict";
/* ============================================================
   LESSON TEMPLATES + "Getting started" and "Fretboard & intervals"
   Lesson text is written for this app; theory facts follow the
   Applied Guitar Theory lessons each page links to.
   ============================================================ */
const STEP_MAJ = 'W – W – H – W – W – W – H', STEP_MIN = 'W – H – W – W – H – W – W';
const IV_NAME = {'1':'root', '2':'major 2nd', 'b2':'minor 2nd', '3':'major 3rd', 'b3':'minor 3rd', '4':'perfect 4th', '#4':'augmented 4th', 'b5':'diminished 5th', '5':'perfect 5th', '#5':'augmented 5th', '6':'major 6th', 'b6':'minor 6th', '7':'major 7th', 'b7':'minor 7th', 'bb7':'diminished 7th', '9':'9th'};
function noteTable(root, formula) {
  const k = mkKey(root, formula);
  return `<table><tr><th>Degree</th>${k.degs.map((d, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><td>Interval</td>${k.degs.map(d => `<td>${degLabel(d)}</td>`).join('')}</tr><tr><td>Note</td>${k.degs.map(d => `<td><b>${spell(root, d)}</b></td>`).join('')}</tr></table>`;
}
const scaleNames = (root, formula) => mkKey(root, formula).degs.map(d => spell(root, d)).join(' ');
const pcTargets = (root, formula) => { const k = mkKey(root, formula); return k.degs.map(d => { const nm = spell(root, d); return {midi:48 + (k.pc + parseDeg(d).semis) % 12, pcOnly:true, prompt:`Play <b>${nm}</b> <span class="hint">(${degLabel(d)})</span>`, hint:'any octave'}; }); };
const accCount = (root, formula) => { const names = mkKey(root, formula).degs.map(d => spell(root, d)); const sh = names.filter(n => n.includes('♯')).length, fl = names.filter(n => n.includes('♭')).length; return sh ? `${sh} sharp${sh > 1 ? 's' : ''} (${names.filter(n => n.includes('♯')).join(', ')})` : fl ? `${fl} flat${fl > 1 ? 's' : ''} (${names.filter(n => n.includes('♭')).join(', ')})` : 'no sharps or flats'; };

/* ---- Template: a scale in a specific key (C/G/D/A/E major, A/B minor) ---- */
function keyScaleLesson(o) {
  const {root, kind} = o, major = kind === 'major';
  const rel = major ? spell(root, '6') : spell(root, 'b3');
  const par = root;
  const ch = diatonicChords(root, major ? 'major' : 'minor');
  const progs = o.progs || (major ? [
    {name:`I – IV – V  (${ch[0].sym} – ${ch[3].sym} – ${ch[4].sym})`, bars:[ch[0].sym, ch[3].sym, ch[4].sym, ch[4].sym].map(plainSym)},
    {name:`I – vi – IV – V  (${ch[0].sym} – ${ch[5].sym} – ${ch[3].sym} – ${ch[4].sym})`, bars:[ch[0].sym, ch[5].sym, ch[3].sym, ch[4].sym].map(plainSym)},
    {name:`I – V – vi – IV`, bars:[ch[0].sym, ch[4].sym, ch[5].sym, ch[3].sym].map(plainSym)},
    {name:`${ch[0].sym} vamp`, bars:[plainSym(ch[0].sym)]}] : [
    {name:`i – iv – v  (${ch[0].sym} – ${ch[3].sym} – ${ch[4].sym})`, bars:[ch[0].sym, ch[3].sym, ch[4].sym, ch[4].sym].map(plainSym)},
    {name:`i – VI – VII  (${ch[0].sym} – ${ch[5].sym} – ${ch[6].sym})`, bars:[ch[0].sym, ch[5].sym, ch[6].sym, ch[6].sym].map(plainSym)},
    {name:`i – VII – VI – VII`, bars:[ch[0].sym, ch[6].sym, ch[5].sym, ch[6].sym].map(plainSym)},
    {name:`${ch[0].sym} vamp`, bars:[plainSym(ch[0].sym)]}]);
  const modes = major ? ['Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian'] : ['Aeolian', 'Locrian', 'Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian'];
  const names = mkKey(root, kind).degs.map(d => spell(root, d));
  LESSON({id:o.id, url:o.url, cat:o.cat || (major ? 'Major scale & keys' : 'Minor scales'), title:o.title, key:[root, kind], pages:[
    {t:'Notes & formula', html:`<p>${o.intro || ''}</p>
      <h3>The notes</h3><p>${nice(root)} ${kind} contains <b>${names.join(' ')}</b> — ${accCount(root, kind)}.</p>${noteTable(root, kind)}
      <h3>The step pattern</h3><p>Every ${kind} scale follows <b>${major ? STEP_MAJ : STEP_MIN}</b>. On guitar a whole step (W) is two frets and a half step (H) is one fret, so you can build the scale up a single string from any root.</p>
      <p>The intervals from the root are ${mkKey(root, kind).degs.map(d => IV_NAME[d]).join(', ')}.</p>`,
     work:[{type:'exercises', key:[root, kind], items:[
       {id:'names', title:'Say the notes', desc:`Play ${names.join(' – ')} in order, any octave and anywhere on the neck.`, targets:() => pcTargets(root, kind), noTab:true},
       {id:'string', title:`Up one string`, desc:`Build ${nice(root)} ${kind} along a single string from its root using the step pattern — one string, no position.`, notes:() => { let s = 5, f0 = ((parseNote(root).pc - 9) % 12 + 12) % 12; if (f0 < 2) { s = 6; f0 = ((parseNote(root).pc - 4) % 12 + 12) % 12; } const k = mkKey(root, kind); return k.degs.map(d => parseDeg(d).semis).concat(12).map(x => mkN(s, f0 + x, k)); }},
       {id:'oct', title:'One octave from the low root', desc:'A compact one-octave pattern starting on the lowest root on string 6.', notes:() => oneOctave(root, kind, 6).notes},
     ]}],
     quiz:[
       {q:`How many sharps or flats are in ${nice(root)} ${kind}?`, opts:[accCount(root, kind).split(' (')[0], ...['no sharps or flats', '1 sharp', '2 sharps', '3 sharps', '4 sharps', '1 flat'].filter(x => x !== accCount(root, kind).split(' (')[0]).slice(0, 3)]},
       {q:`What is the ${major ? 'relative minor' : 'relative major'} of ${nice(root)} ${kind}?`, opts:[`${rel} ${major ? 'minor' : 'major'}`, `${spell(root, '5')} ${major ? 'minor' : 'major'}`, `${spell(root, '4')} ${major ? 'minor' : 'major'}`, `${nice(root)} ${major ? 'minor' : 'major'}`], why:major ? 'The relative minor starts on the 6th degree.' : 'The relative major starts on the 3rd degree.'},
       {q:`The ${major ? '3rd' : '♭3rd'} note of ${nice(root)} ${kind} is…`, opts:[names[2], names[1], names[3], names[4]]},
     ]},
    {t:'Five positions', html:`<p>The scale is laid out as <b>five overlapping positions</b> based on the CAGED shapes. Each position covers about four or five frets and two octaves, and the roots (orange) tell you where you are.</p>
      <p>Play every position up and down starting from its lowest root, then root to root. Use the <b>Octave</b> buttons to move a shape 12 frets up or down — the fingering is identical.</p>`,
     facts:positionsFacts(root, kind),
     work:[{type:'shapes', shapes:() => scalePositions(root, kind)}]},
    {t:'Connect the neck', html:`<p>Neighbouring positions share notes: the top edge of one box is the bottom edge of the next. Practise the <b>shared notes</b> first, then run through two positions as one long pattern. After position 5 the cycle starts again with position 1, twelve frets higher.</p>
      <p>The "Whole neck" tab shows every ${nice(root)} ${kind} note from the nut to fret 22.</p>`,
     work:[{type:'shapes', start:1, shapes:() => [wholeNeck(root, kind), ...connectShapes(scalePositions(root, kind), true)]}]},
    {t:'Chords & jam', html:`<p>Stacking every other note of the scale gives one chord on each degree. In ${nice(root)} ${kind} those are <b>${ch.map(c => c.sym).join(', ')}</b>.</p>
      <p><b>Relative ${major ? 'minor' : 'major'}:</b> ${rel} ${major ? 'minor' : 'major'} uses exactly the same notes and chords, just centred on ${rel}. <b>Parallel ${major ? 'minor' : 'major'}:</b> ${nice(par)} ${major ? 'minor' : 'major'} shares the root but not the notes.</p>
      <p><b>Modes of this key:</b> ${names.map((n, i) => `${n} ${modes[i]}`).join(', ')}.</p>
      ${o.songs ? `<p><b>Songs often cited in ${nice(root)} ${kind}:</b> ${o.songs}. Listen for where they come to rest — that's the tonal centre.</p>` : ''}
      <p>Make up two-, three- and four-chord progressions from the chart, loop a backing track below and improvise with the positions you know.</p>`,
     work:[{type:'keychart', tonic:root, formula:kind, sevenths:true}, {type:'jam', key:[root, kind], progs}]},
  ]});
}

/* ---- Template: triads on string sets ---- */
function triadLesson(o) {
  const {quality, root} = o;
  const key = chordKey(root, quality), names = key.degs.map(d => spell(root, d));
  const pages = [
    {t:'Theory', html:o.theory + `<p>Example: <b>${nice(root)}${SYM_OF_QUAL[quality] || ''}</b> = ${names.join(' – ')} (${key.degs.map(degLabel).join(' – ')}).</p>`,
     work:[{type:'exercises', key:[root, quality], faint:true, items:[
       {id:'spell', title:'Spell the triad', desc:`Play ${names.join(', ')} — any octave.`, targets:() => key.degs.map(d => ({midi:48 + (key.pc + parseDeg(d).semis) % 12, pcOnly:true, prompt:`Play the <b>${degLabel(d)}</b> (${spell(root, d)})`, hint:'any octave'})), noTab:true},
       {id:'keys', title:'Triads in other keys', desc:'Random roots: play the requested chord tone, any octave. 10 prompts.', noTab:true,
        targets:() => Array.from({length:10}, () => { const r = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'F#'][Math.floor(Math.random() * 10)], k = chordKey(r, quality), d = k.degs[Math.floor(Math.random() * k.degs.length)]; return {midi:48 + (k.pc + parseDeg(d).semis) % 12, pcOnly:true, prompt:`The <b>${degLabel(d)}</b> of ${nice(r)}${SYM_OF_QUAL[quality]}`, hint:'any octave'}; })},
     ]}], quiz:o.quiz},
    {t:'String sets', html:`<p>Each group of three adjacent strings holds ${o.inversions === 1 ? 'one shape that simply repeats' : 'three shapes — root position, 1st inversion and 2nd inversion'}. ${o.inversions === 1 ? '' : 'They follow each other up the neck in a repeating cycle, so after the third shape the first one returns 12 frets higher.'}</p>
      <p>Shapes are shown for <b>${nice(root)}${SYM_OF_QUAL[quality] || ''}</b> but are fully movable: slide them so the orange root lands on any note.</p>${o.sets || ''}`,
     work:[{type:'shapes', shapes:() => triadShapes(root, quality), ex:['strings', 'strdown', 'mem'], title:'Triad shapes'}]},
  ];
  if (o.extraPages) pages.push(...o.extraPages);
  LESSON({id:o.id, url:o.url, cat:'Triads', title:o.title, key:[root, quality], pages});
}

/* ---- Template: CAGED arpeggio lesson ---- */
function arpLesson(o) {
  const {quality, root} = o, key = chordKey(root, quality), names = key.degs.map(d => spell(root, d));
  const sym = `${nice(root)}${SYM_OF_QUAL[quality]}`;
  LESSON({id:o.id, url:o.url, cat:'Arpeggios', title:o.title, key:[root, quality], pages:[
    {t:'Formula', html:o.theory + `<p><b>${sym}</b> = ${names.join(' – ')} (${key.degs.map(degLabel).join(' – ')}).</p>
      <p>An arpeggio is a chord played one note at a time. Practise each shape ascending and descending, always finishing on the root you started from, then use it over the matching chord.</p>`,
     work:[{type:'exercises', key:[root, quality], items:[
       {id:'spell', title:`Spell ${sym}`, desc:'Play each chord tone in order, any octave.', noTab:true, targets:() => key.degs.map(d => ({midi:48 + (key.pc + parseDeg(d).semis) % 12, pcOnly:true, prompt:`<b>${degLabel(d)}</b> — ${spell(root, d)}`, hint:'any octave'}))},
       ...(o.extraEx || [])]}], quiz:o.quiz},
    {t:'Five shapes', html:`<p>Each CAGED shape takes the chord tones from one position of the ${['min', 'min7', 'm7b5', 'dim'].includes(quality) ? 'minor' : 'major'} scale. Learn them one at a time, then notice how each shape's top edge is the next shape's bottom edge.</p>${o.shapesNote || ''}`,
     work:[{type:'shapes', shapes:() => arpPositions(root, quality), ex:['roots', 'up', 'down', 'r2r', 'find']}]},
    {t:'Diagonal patterns', html:`<p>Diagonal patterns cross several positions as you climb, two or three notes per string. They're the way to move between shapes and cover two octaves or more in one sweep. Start from the root on string 6, 5 or 4.</p>`,
     work:[{type:'shapes', shapes:() => [6, 5, 4].map(s => arpDiagonal(root, quality, s)), ex:['up', 'down', 'updown']}]},
    ...(o.extraPages || []),
  ]});
}

/* =================== GETTING STARTED =================== */
LESSON({id:'how-to-tune-a-guitar', title:'How to Tune a Guitar', cat:'Getting started', key:['E', 'minor'], pages:[
  {t:'Standard tuning', html:`<p>Tune before every session — it takes a minute and trains your ear to hear when something is off.</p>
    <p><b>Standard tuning</b>, from the thickest string (6) to the thinnest (1), is <b>E A D G B E</b>. Neighbouring strings are a perfect 4th apart, except G to B, which is a major 3rd. That one odd gap is why so many shapes bend by a fret when they cross from string 3 to string 2.</p>
    <h3>With a tuner</h3><p>Pluck one open string and read three things: the note name, whether it is flat or sharp, and how many cents away it is. Tighten the string to raise the pitch, loosen it to lower it. Go from string 6 to string 1, then check all six again — changing one string's tension nudges the others.</p>`,
   work:[{type:'tuner'}, {type:'exercises', items:[{id:'open', title:'Open strings check', desc:'Once tuned, play each open string from 6 to 1. Each must register as the right note.', notes:() => [6, 5, 4, 3, 2, 1].map(s => mkN(s, 0, mkKey('E', 'chromatic')))}]}]},
  {t:'Tuning by ear', html:`<p>No tuner? Tune the strings to each other. Start from the low E (assume it's right, or match it to a reference tone).</p>
    <ul><li>Fret string 6 at the <b>5th fret</b> — that note is A. Tune open string 5 to match it.</li>
    <li>String 5 at fret 5 gives D for string 4; string 4 at fret 5 gives G for string 3.</li>
    <li>Exception: string 3 at the <b>4th fret</b> gives B for string 2 (the major-3rd gap).</li>
    <li>String 2 at fret 5 gives E for string 1.</li></ul>
    <p>The comparer on the right measures both notes and shows how many cents apart they are. Within about 5 cents is in tune.</p>`,
   work:[{type:'compare', title:'Relative tuning', desc:'Measure the fretted note first, then the open string. A positive result means the open string is sharp (loosen it); negative means flat (tighten it).', steps:[
     {label:'String 5 (A)', a:'string 6, fret 5', b:'open string 5'}, {label:'String 4 (D)', a:'string 5, fret 5', b:'open string 4'},
     {label:'String 3 (G)', a:'string 4, fret 5', b:'open string 3'}, {label:'String 2 (B)', a:'string 3, fret 4', b:'open string 2'}, {label:'String 1 (E)', a:'string 2, fret 5', b:'open string 1'}]}]},
  {t:'Intonation', html:`<p>A guitar can be perfectly in tune open and still go sour higher up. That's intonation. Check each string by comparing the <b>open string</b> with the note at the <b>12th fret</b> — it should be exactly an octave higher.</p>
    <ul><li>12th fret <b>sharp</b> → move that string's saddle back, away from the neck (longer string).</li>
    <li>12th fret <b>flat</b> → move the saddle forward, toward the neck.</li></ul><p>Retune the open string after every adjustment and measure again.</p>`,
   work:[{type:'compare', title:'Intonation check (open vs 12th fret)', desc:'The 12th-fret note should be exactly 1200 cents (one octave) above the open string. The result shows how far off it is.', steps:[6, 5, 4, 3, 2, 1].map(s => ({label:`String ${s}`, a:`open string ${s}`, b:`string ${s}, fret 12`, semis:12, advice:c => c > 0 ? '12th fret is sharp — move the saddle back' : '12th fret is flat — move the saddle forward'}))}],
   quiz:[{q:'Which pair of strings is NOT a perfect 4th apart?', opts:['G and B (strings 3 and 2)', 'A and D', 'D and G', 'B and high E']},
     {q:'To tune open string 2 by ear, fret string 3 at…', opts:['the 4th fret', 'the 5th fret', 'the 7th fret', 'the 3rd fret']},
     {q:'The 12th fret reads sharp compared with the open string. You should…', opts:['Move the saddle back, away from the neck', 'Move the saddle toward the neck', 'Tighten the string', 'Raise the action']}]},
]});

LESSON({id:'e-flat-tuning-on-guitar', title:'E Flat Tuning on Guitar', cat:'Getting started', pages:[
  {t:'What it is', html:`<p><b>E♭ tuning</b> (also called half-step down) lowers every string by one semitone: <b>E♭ A♭ D♭ G♭ B♭ E♭</b> instead of E A D G B E. All the intervals between strings stay the same, so every chord shape and scale pattern works unchanged — it all just sounds a half step lower.</p>
    <h3>Why players use it</h3><ul><li>It gives a singer a little more room at the top of their range.</li><li>It lets a song sit in a key that suits the band, while you keep using open-chord shapes.</li><li>Lower tension makes bends easier and the tone a bit thicker.</li><li>Many players simply like the sound — plenty of blues and rock guitarists tune this way.</li></ul>
    <p>Example: a song in C minor can use the open "E♭ major" chord shape (strings 4–1: frets 1, 3, 4, 3) that sits comfortably in standard tuning, or you can tune down and play familiar shapes.</p>`,
   work:[{type:'tuner'}]},
  {t:'Tune down', html:`<p><b>With a tuner:</b> pick E♭ in the tuner on the right and lower each string a half step until it reads in tune. Tune <i>up</i> to the note from slightly below — it holds better.</p>
    <p><b>By ear:</b> lower string 6 until its <b>6th fret</b> matches the open A string (that makes string 6 an E♭). Then tune the rest relative to it exactly as in standard tuning: fret 5 for each string, except fret 4 on string 3 to tune string 2.</p>
    <p>Once you're down, the app's exercises keep working: the tuning choice tells the note detector that your guitar is a half step low, so frets still grade as frets.</p>`,
   work:[{type:'compare', title:'Relative tuning (works in any tuning)', desc:'Measure the fretted note, then the open string — they should match.', steps:[
     {label:'String 5', a:'string 6, fret 5', b:'open string 5'}, {label:'String 4', a:'string 5, fret 5', b:'open string 4'}, {label:'String 3', a:'string 4, fret 5', b:'open string 3'},
     {label:'String 2', a:'string 3, fret 4', b:'open string 2'}, {label:'String 1', a:'string 2, fret 5', b:'open string 1'}]},
     {type:'exercises', items:[{id:'open', title:'Open strings in your current tuning', desc:'Play each open string, 6 to 1. Graded against the tuning chosen in the tuner.', notes:() => [6, 5, 4, 3, 2, 1].map(s => mkN(s, 0, mkKey('E', 'chromatic')))},
       {id:'eb', title:'The open E♭ shape', desc:'Strings 4 to 1 at frets 1, 3, 4, 3 — the E♭ major chord, one string at a time.', notes:() => openChord('Eb').notes}]}],
   quiz:[{q:'In E♭ tuning, the open 5th string is…', opts:['A♭', 'A', 'G', 'B♭']}, {q:'Do chord shapes change in E♭ tuning?', opts:['No — same shapes, everything sounds a half step lower', 'Yes, every shape moves up a fret', 'Only barre chords change', 'Only the G–B fingerings change']},
     {q:'Tuning by ear, string 6 is right when its ___ fret matches open string 5 (still at A).', opts:['6th', '5th', '4th', '7th']}]},
]});

LESSON({id:'how-to-use-a-guitar-capo', title:'How to Use a Guitar Capo', cat:'Getting started', pages:[
  {t:'Why a capo', html:`<p>A capo clamps across all the strings and acts as a <b>movable nut</b>. Every open string — and every open-chord shape — is raised by one semitone per fret.</p>
    <p>That lets you keep the ringing open shapes you know in keys that would otherwise need barre chords. Example from the lesson: a song in <b>B</b> uses B, F♯ and E. With the capo at fret 4, you play the familiar <b>G, D and Cadd9</b> shapes and they sound as B, F♯ and Eadd9.</p>
    <h3>Chord charts and capos</h3><p>Song charts usually write the <i>shapes</i> relative to the capo, not the chords you hear. "Capo 4: G – D – C" means G-shape, D-shape and C-shape with the capo on.</p>
    <p>Songs commonly played with a capo include <i>Free Fallin'</i>, <i>Landslide</i>, <i>Into the Mystic</i> and <i>Closer to Fine</i>.</p>`,
   work:[{type:'capo', capo:4}]},
  {t:'Placing it', html:`<ul><li>Put the capo <b>just behind the fret</b> (toward the fret you're "replacing" the nut with), not in the middle of the space — mid-fret placement pulls strings sharp.</li>
    <li>Press <b>straight down</b>; don't drag the strings sideways, especially the 6th.</li>
    <li>Open the capo, set it on the back of the neck first, then close it over the strings.</li></ul>
    <h3>Fixing the tuning</h3><p>Check the tuning with the capo on. If a string reads <b>sharp</b>, gently bend it in front of the capo (toward the bridge). If it's <b>flat</b>, bend it behind the capo (toward the nut). Then retune if it's still off.</p>`,
   work:[{type:'tuner'}],
   quiz:[{q:'A G-shape chord with a capo at fret 2 sounds as…', opts:['A', 'G', 'B', 'F♯']}, {q:'Where should the capo sit?', opts:['Just behind the fret', 'In the middle between frets', 'On top of the fret wire', 'It doesn\'t matter']},
     {q:'A chart says "Capo 3: Em – C – G – D". The first chord you hear is…', opts:['Gm', 'Em', 'F♯m', 'G']}]},
]});

LESSON({id:'how-to-read-guitar-tabs', title:'How to Read Guitar Tabs', cat:'Getting started', pages:[
  {t:'The basics', html:`<p><b>Tablature</b> shows where to put your fingers rather than which pitches to play. Six horizontal lines are the six strings — the <b>low E is the bottom line</b>, high e the top, just as you look down at the guitar. A number on a line is the fret to play on that string; 0 is the open string.</p>
    <p>Read left to right. Numbers stacked vertically are played together (a chord or double stop); numbers in a row are played one after another.</p>
    <p>The exercises on the right show only tab — no dots. Turn on <b>Tab</b> on any exercise in the app to read it this way.</p>`,
   work:[{type:'exercises', items:[
     {id:'single', title:'Single notes', desc:'Read the tab and play each note. The highlighted number is the next note.', tab:true, memory:true, notes:() => seqNotes([[6, 3], [6, 5], [5, 2], [5, 3], [5, 5], [4, 2], [4, 4], [4, 5]], mkKey('G', 'major'))},
     {id:'scale', title:'A major scale in tab', desc:'G major from the 3rd fret of string 6 up to string 4.', tab:true, memory:true, notes:() => seqNotes([[6, 3], [6, 5], [5, 2], [5, 3], [5, 5], [4, 2], [4, 4], [4, 5]], mkKey('G', 'major'))},
     {id:'riff', title:'Short riff', desc:'Open strings and low frets — read it, then play it at an even pace.', tab:true, memory:true, notes:() => seqNotes([[6, 0], [6, 3], [5, 0], [5, 2], [6, 3], [6, 0], [5, 2], [5, 0]], mkKey('E', 'minpent'))},
     {id:'chord', title:'Stacked numbers (played one at a time)', desc:'An open C chord written as a stack — here you pick it string by string, low to high.', tab:true, memory:true, notes:() => openChord('C').notes.slice().sort((a, b) => b.s - a.s)},
   ]}]},
  {t:'Symbols', html:`<table><tr><th>Mark</th><th>Meaning</th></tr>
    <tr><td>7b9</td><td><b>Bend</b> — pick fret 7 and bend until it sounds like fret 9</td></tr>
    <tr><td>7b9r7</td><td><b>Bend and release</b> back to the fretted note</td></tr>
    <tr><td>pb9</td><td><b>Pre-bend</b> — bend before picking, then pick</td></tr>
    <tr><td>5h7</td><td><b>Hammer-on</b> — pick 5, hammer onto 7 without picking</td></tr>
    <tr><td>7p5</td><td><b>Pull-off</b> — pick 7, pull off to sound 5</td></tr>
    <tr><td>5/7, 7\\5</td><td><b>Slide</b> up or down</td></tr>
    <tr><td>~~~</td><td><b>Vibrato</b></td></tr>
    <tr><td>P.M. - - -</td><td><b>Palm mute</b> for the length of the dashes</td></tr>
    <tr><td>⊓  V</td><td><b>Down-stroke / up-stroke</b> picking</td></tr></table>
    <p>Many tabs also carry rhythm: a time signature (4/4 is four beats per bar), note stems for note lengths, and bar lines with bar numbers.</p>`,
   work:[{type:'exercises', items:[
     {id:'ham', title:'Hammer-on and pull-off line', desc:'5h7 on string 3, then 7p5 — the detector hears each new note even without a pick attack.', tab:true, memory:true, notes:() => seqNotes([[3, 5], [3, 7], [3, 7], [3, 5], [2, 5], [2, 8], [2, 5]], mkKey('A', 'minpent'))},
     {id:'slide', title:'Slides', desc:'Slide 5 → 7 on string 4, then 7 → 9 on string 3.', tab:true, memory:true, notes:() => seqNotes([[4, 5], [4, 7], [3, 7], [3, 9]], mkKey('A', 'minpent'))},
   ]}],
   quiz:[{q:'In tab, the bottom line is…', opts:['the low E string (6th)', 'the high E string', 'the A string', 'the first fret']}, {q:'"5h7" means…', opts:['pick fret 5, hammer on to fret 7', 'bend from 5 to 7', 'slide from 5 to 7', 'play 5 and 7 together']},
     {q:'Two numbers stacked vertically are…', opts:['played at the same time', 'played one after the other', 'a bend', 'a slide']}]},
]});

LESSON({id:'how-to-read-guitar-chord-diagrams', title:'How to Read Guitar Chord Diagrams', cat:'Getting started', pages:[
  {t:'Reading a diagram', html:`<p>A chord diagram is a picture of the neck standing upright, facing you. <b>Vertical lines are strings</b> — low E on the left, high e on the right — and <b>horizontal lines are frets</b>, with the thick bar at the top being the nut.</p>
    <ul><li><b>Filled dot</b> — fret this note.</li><li><b>○ above a string</b> — play it open.</li><li><b>× above a string</b> — don't play it (mute or skip it).</li>
    <li>A number beside the top fret (e.g. "5") means the diagram starts at that fret instead of the nut.</li><li>A curved line or a row of the same finger number across strings is a <b>barre</b>.</li></ul>
    <h3>Three ways to label the dots</h3><p><b>Fingers</b> (1 index, 2 middle, 3 ring, 4 pinky, T thumb) tell you how to hold it. <b>Note names</b> tell you what you're playing. <b>Intervals</b> (R, ♭3, 3, 5…) tell you what each note does in the chord — the most useful once you start building chords yourself. Roots are orange.</p>`,
   work:[{type:'shapes', boxes:true, title:'Read the diagram, then play it', shapes:() => [openChord('A', 'A (open)'), openChord('Am', 'Am (open)'), openChord('E', 'E (open)'), openChord('C', 'C (open)'), formChord('A', 'E', 'A (barre, 5th fret)'), formChord('Bm', 'A', 'Bm (barre)')], ex:['strings', 'mem']}],
   quiz:[{q:'An × above a string means…', opts:['don\'t play that string', 'play it open', 'barre that string', 'use the thumb']}, {q:'In a vertical chord diagram the leftmost line is…', opts:['the low E string', 'the high E string', 'the nut', 'the first fret']},
     {q:'Finger number 3 is…', opts:['the ring finger', 'the middle finger', 'the pinky', 'the index finger']}]},
]});

LESSON({id:'how-to-read-scale-diagrams', title:'How to Read Scale Diagrams', cat:'Getting started', key:['G', 'major'], pages:[
  {t:'Orientation & notation', html:`<p>Scale diagrams come two ways. <b>Vertical</b> diagrams stand the neck upright like a chord chart: low E on the left, frets numbered down the side. <b>Horizontal</b> diagrams — like every fretboard in this app — show the neck as you see it looking down at the guitar on your lap: <b>low E at the bottom</b>, high e on top, frets numbered along the bottom.</p>
    <p>Dots can be labelled with <b>intervals</b> (R, 2, 3, 4, 5, 6, 7 and their ♭/♯ versions), <b>note names</b>, or <b>fingers</b>. Use the label buttons above the fretboard to switch between them. Intervals are the most powerful: they stay the same in every key, so one shape teaches you all twelve.</p>
    <h3>Limits</h3><p>A diagram shows where the notes are, not the order, rhythm or picking. Tab (or the exercises here) fills that in.</p>`,
   work:[{type:'shapes', title:'G major — position 1, in all three notations', shapes:() => [majorPos('G', 1), majorPos('C', 1), majorPos('D', 1)].map((s, i) => Object.assign(s, {name:['G major', 'C major', 'D major'][i] + ' · position 1'})), ex:['roots', 'up', 'down', 'mem']}],
   quiz:[{q:'In a horizontal diagram, the low E string is…', opts:['at the bottom', 'at the top', 'on the left', 'on the right']}, {q:'Which labels stay the same in every key?', opts:['Intervals', 'Note names', 'Fret numbers', 'None of them']},
     {q:'What can\'t a scale diagram tell you?', opts:['The rhythm and order to play the notes', 'Which frets to use', 'Where the roots are', 'Which strings to use']}]},
]});

LESSON({id:'easy-guitar-chords-for-beginners', title:'Easy Guitar Chords for Beginners', cat:'Getting started', pages:[
  {t:'Eight open chords', html:`<p>A <b>chord</b> is three or more notes played together. The basic ones are built from a scale's root, 3rd and 5th. A capital letter on its own means a <b>major</b> chord (G, C); add a lower-case <b>m</b> for <b>minor</b> (Am, Em).</p>
    <p>These eight open-position chords use open strings, sit in the first three frets and cover a huge number of songs: <b>G, A, Am, C, D, Dm, E, Em</b>.</p>
    <p>Pick one, play it string by string until every note rings, then move to the next. The interval labels show what each note is doing — notice how Am, Dm and Em differ from A, D and E by a single note (the 3rd).</p>`,
   work:[{type:'shapes', boxes:true, shapes:() => ['G', 'A', 'Am', 'C', 'D', 'Dm', 'E', 'Em'].map(c => openChord(c)), ex:['strings', 'strdown', 'mem']}]},
  {t:'Practice tips', html:`<ul><li>Fret with your <b>fingertips</b>, just behind the fret wire, so you don't touch the neighbouring strings.</li>
    <li>Make the shape, hold it a moment, let go, and make it again — repeat until your fingers land together.</li>
    <li><b>Chord-switching drill:</b> strum one chord, switch to a second, switch back. Once that's smooth, cycle three, then four chords.</li></ul>
    <p>The backing track below plays common changes using these chords — strum along, or play the chord tones one at a time.</p>`,
   work:[{type:'jam', key:['G', 'major'], progs:[{name:'G – C – D – G', bars:['G', 'C', 'D', 'G']}, {name:'Am – C – G – D', bars:['Am', 'C', 'G', 'D']}, {name:'E – A – E – D (A major-ish)', bars:['E', 'A', 'E', 'D']}, {name:'Em – C – G – D', bars:['Em', 'C', 'G', 'D']}, {name:'Dm – Am – C – G', bars:['Dm', 'Am', 'C', 'G']}]}],
   quiz:[{q:'What turns A into Am?', opts:['Lowering the 3rd (C♯ → C)', 'Raising the root', 'Adding a 7th', 'Muting string 5']}, {q:'Which chord here uses all six strings?', opts:['G', 'D', 'C', 'Dm']},
     {q:'Where should a fretting fingertip sit?', opts:['Just behind the fret wire', 'Directly on top of the fret wire', 'Midway between frets', 'Anywhere']}]},
]});

LESSON({id:'triplets-on-guitar', title:'Triplets on Guitar', cat:'Getting started', key:['A', 'minpent'], pages:[
  {t:'What triplets are', html:`<p>A <b>triplet</b> fits three evenly spaced notes into the space of one beat — 12 notes in a bar of 4/4, 9 in a bar of 3/4. In tab they're shown as three notes joined together with a small "3" bracket.</p>
    <p>The secret is the metronome: count "<b>1</b>-trip-let <b>2</b>-trip-let", landing every third note exactly on a click. Triplets feel faster than they are, so start slow.</p>
    <p>The trainer on the right counts you in with four clicks, then listens. It measures how evenly your notes fall on the triplet grid. It ignores the fixed delay of your audio interface and only judges your evenness.</p>
    <h3>Picking</h3><p>Use <b>alternate picking</b> (down-up-down, up-down-up) so each beat starts on a different stroke — that's normal for triplets. When you change strings mid-triplet, <b>economy picking</b> (continuing in the same direction across the string change) can smooth things out.</p>`,
   work:[{type:'rhythm', patterns:[
     {id:'p1', name:'Picking 1 — open low E', desc:'Three notes per click on the open 6th string. No fretting hand — just even picking.', bpm:60, notes:() => [mkN(6, 0, mkKey('E', 'minor'))]},
     {id:'p2', name:'Picking 2 — string 6 → 5 → 6', desc:'Open E, open A, open E as one triplet, repeating.', bpm:60, notes:() => [mkN(6, 0, mkKey('E', 'minor')), mkN(5, 0, mkKey('E', 'minor')), mkN(6, 0, mkKey('E', 'minor'))]},
     {id:'p3', name:'Picking 3 — across a G chord', desc:'Hold an open G chord and pick strings 6, 4, 3 as a repeating triplet.', bpm:60, notes:() => [mkN(6, 3, mkKey('G', 'maj')), mkN(4, 0, mkKey('G', 'maj')), mkN(3, 0, mkKey('G', 'maj'))]},
     {id:'p4', name:'Picking 4 — all six strings', desc:'Hold an open G and pick all six strings low to high as a continuous triplet stream. Keep it even across the string changes.', bpm:55, notes:() => openChord('G').notes.slice().sort((a, b) => b.s - a.s)},
   ]}]},
  {t:'Chromatic & scale triplets', html:`<p><b>Chromatic triplets</b> work your fretting hand: one finger per fret, frets 5-6-7-8 on a string, then the next string. Grouped in threes, the accent lands on a different finger each beat — great for coordination.</p>
    <p><b>Scale triplets</b> run A minor pentatonic in groups of three. The first version repeats a note per group; the second plays three different notes per group (1-2-3, 2-3-4…). The last one sweeps through positions 5, 1 and 2.</p>`,
   work:[{type:'rhythm', board:true, key:['A', 'minpent'], patterns:[
     {id:'c1', name:'Chromatic 1', desc:'Frets 5-6-7-8 on string 6, then string 5, in a continuous triplet stream.', bpm:55, notes:() => [6, 5].flatMap(s => [5, 6, 7, 8].map(f => mkN(s, f, mkKey('A', 'chromatic'))))},
     {id:'c2', name:'Chromatic 2 — all strings', desc:'Same 4-fret pattern across all six strings, up and back.', bpm:55, beats:16, notes:() => { const k = mkKey('A', 'chromatic'), up = [6, 5, 4, 3, 2, 1].flatMap(s => [5, 6, 7, 8].map(f => mkN(s, f, k))); return [...up, ...up.slice().reverse()]; }},
     {id:'s1', name:'Scale 1 — pentatonic in threes', desc:'Position 1 of A minor pentatonic, grouped 1-2-3, 2-3-4, 3-4-5…', bpm:55, beats:12, notes:() => { const n = posNotes(1); const out = []; for (let i = 0; i + 2 < n.length; i++) out.push(n[i], n[i + 1], n[i + 2]); return out; }},
     {id:'s2', name:'Scale 2 — extended 5-1-2', desc:'The 5–1–2 extension (frets 3 to 10) played straight through as triplets.', bpm:55, beats:8, notes:() => extNotes('5-1-2')},
   ]}],
   quiz:[{q:'How many triplet notes fill one bar of 4/4?', opts:['12', '8', '9', '16']}, {q:'In a triplet stream with alternate picking, beat 2 starts with…', opts:['an up-stroke', 'a down-stroke', 'a hammer-on', 'a rest']},
     {q:'Triplets in tab are marked with…', opts:['a bracketed 3 over three notes', 'a T', 'three dots', 'an arrow']}]},
]});

/* =================== FRETBOARD & INTERVALS =================== */
LESSON({id:'learning-notes-on-guitar-fretboard', title:'Easily Learn the Guitar Fretboard Notes', cat:'Fretboard & intervals', pages:[
  {t:'The twelve notes', html:`<p>Music uses <b>twelve notes</b>: A, A♯/B♭, B, C, C♯/D♭, D, D♯/E♭, E, F, F♯/G♭, G, G♯/A♭ — then it repeats an octave higher. Notes with two names (A♯ and B♭) are the same pitch: <b>enharmonic</b>. There's no sharp/flat between <b>B–C</b> and <b>E–F</b>.</p>
    <p>The open strings are <b>E A D G B E</b>. Each fret raises the pitch a half step, and at the <b>12th fret</b> everything starts again an octave higher — so you only need to learn frets 0–11.</p>
    <h3>A practice routine</h3><ul><li>Learn the <b>natural notes</b> (no sharps/flats) one string per day — short sessions of three minutes with a minute's rest, twice a day.</li>
    <li>Then add sharps and flats, then whole groups of notes.</li><li>Use <b>octave shapes</b>: two strings up and two frets up gives the same note an octave higher — three frets up when you cross the G–B pair.</li>
    <li>Finish with random note finding against a metronome: start around 70 bpm and add 5 bpm each time you get through cleanly.</li></ul>`,
   work:[{type:'drill', kind:'notes'}],
   quiz:[{q:'Which pair has no note between them?', opts:['E and F', 'F and G', 'C and D', 'A and B']}, {q:'What happens at the 12th fret?', opts:['The notes repeat an octave higher', 'The tuning changes', 'Sharps become flats', 'Nothing special']},
     {q:'A♯ is the same pitch as…', opts:['B♭', 'A♭', 'B', 'C♭']}]},
]});

LESSON({id:'intervals-on-guitar', title:'Guitar Intervals', cat:'Fretboard & intervals', key:['G', 'chromatic'], pages:[
  {t:'What an interval is', html:`<p>An <b>interval</b> is the distance between two pitches. On guitar it's beautifully simple: <b>one fret = one semitone</b>. Count frets and you've counted the interval.</p>
    <p>Intervals have a number (2nd, 3rd, 4th…) and a <b>quality</b>: perfect, major, minor, augmented (one semitone wider) or diminished (one semitone narrower).</p>
    <table><tr><th>Semitones</th><th>Interval</th><th>Semitones</th><th>Interval</th></tr>
    <tr><td>0</td><td>unison (P1)</td><td>7</td><td>perfect 5th (P5)</td></tr><tr><td>1</td><td>minor 2nd (m2)</td><td>8</td><td>minor 6th (m6)</td></tr>
    <tr><td>2</td><td>major 2nd (M2)</td><td>9</td><td>major 6th (M6)</td></tr><tr><td>3</td><td>minor 3rd (m3)</td><td>10</td><td>minor 7th (m7)</td></tr>
    <tr><td>4</td><td>major 3rd (M3)</td><td>11</td><td>major 7th (M7)</td></tr><tr><td>5</td><td>perfect 4th (P4)</td><td>12</td><td>octave (P8)</td></tr>
    <tr><td>6</td><td colspan="3">augmented 4th / diminished 5th — the tritone</td></tr></table>
    <p>With G on the 3rd fret of string 6 as the root: the 4th fret is a minor 2nd, the 5th fret a major 2nd, and so on. The shapes repeat anywhere on the neck.</p>`,
   work:[{type:'drill', kind:'intervals'}]},
  {t:'Intervals in scales & chords', html:`<p>Every scale and chord is just a list of intervals from a root:</p>
    <table><tr><th>Scale / chord</th><th>Intervals</th></tr>
    <tr><td>Major scale</td><td>R 2 3 4 5 6 7</td></tr><tr><td>Natural minor</td><td>R 2 ♭3 4 5 ♭6 ♭7</td></tr><tr><td>Harmonic minor</td><td>R 2 ♭3 4 5 ♭6 7</td></tr>
    <tr><td>Major chord</td><td>R 3 5</td></tr><tr><td>Minor chord</td><td>R ♭3 5</td></tr><tr><td>Major 7th</td><td>R 3 5 7</td></tr><tr><td>Minor 7th</td><td>R ♭3 5 ♭7</td></tr><tr><td>Dominant 7th</td><td>R 3 5 ♭7</td></tr></table>
    <p>Compare the G major and G minor scales on the right: three notes move down a fret (3, 6 and 7) and the whole mood changes.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majorPos('G', 1), {name:'G major'}), Object.assign(natMinPos('G', 1), {name:'G minor'}), Object.assign(harmonicPos('G', 1), {name:'G harmonic minor'}), formChord('G', 'E', 'G major chord'), formChord('Gm', 'E', 'G minor chord'), formChord('Gmaj7', 'E', 'Gmaj7'), formChord('Gm7', 'E', 'Gm7'), formChord('G7', 'E', 'G7')], ex:['up', 'down', 'find']}],
   quiz:[{q:'How many semitones in a perfect 5th?', opts:['7', '5', '6', '8']}, {q:'A minor 3rd is…', opts:['3 frets', '4 frets', '2 frets', '5 frets']}, {q:'The tritone is…', opts:['6 semitones (♯4/♭5)', '7 semitones', '3 whole steps plus a half', 'an octave']},
     {q:'What separates a major chord from a minor chord?', opts:['The 3rd (major vs minor)', 'The 5th', 'The root', 'The 7th']}]},
]});

LESSON({id:'fretboard-mapping', title:'Fretboard Mapping: Visualizing the Connected Fretboard', cat:'Fretboard & intervals', key:['G', 'major'], pages:[
  {t:'A grid of notes', html:`<p>The fretboard is a <b>grid</b>: strings across, frets along. Because every scale is just a pattern of intervals, its shape doesn't care which key it's in — move it and it becomes another key.</p>
    <p>Take the first G major shape (lowest root at fret 3 of string 6). Slide it up two frets so the root sits at fret 5: now it's <b>A major</b>. Three more frets: <b>C major</b>. Same fingers, new key.</p>
    <p>Relative scales share shapes too: the same five patterns hold G major and E minor — only the root (and therefore the interval labels) change.</p>`,
   work:[{type:'shapes', title:'One shape, three keys', shapes:() => [majorPos('G', 1), majorPos('A', 1), majorPos('C', 1)].map((s, i) => Object.assign(s, {name:['G major', 'A major', 'C major'][i] + ' · position 1'}))}]},
  {t:'Scales, arpeggios, chords', html:`<p>Once you see the grid, the layers stack up:</p><ul><li><b>Scales</b> — five movable major shapes.</li><li><b>Pentatonics</b> — the same boxes with two notes removed.</li>
    <li><b>Arpeggios</b> — take only the chord tones (R, 3, 5) from a pentatonic or scale shape and you get the five G major arpeggio shapes.</li><li><b>Chords</b> — the five CAGED chord forms live inside those arpeggios.</li>
    <li><b>Triads</b> — three-note slices of the chords: four string groups × three voicings.</li></ul>
    <p>Step through the layers for one position on the right and watch the same area of the neck thin out from scale to chord.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majorPos('G', 1), {name:'1 · G major scale'}), Object.assign(majPentPos('G', 1), {name:'2 · G major pentatonic'}), Object.assign(arpPositions('G', 'maj')[0], {name:'3 · G arpeggio (E shape)'}), Object.assign(formChord('G', 'E'), {name:'4 · G chord (E form)'}), Object.assign(triadShapes('G', 'maj', {sets:[[3, 2, 1]]})[0], {name:'5 · G triad (strings 1-2-3)'})], ex:['up', 'down', 'find']}]},
  {t:'The connected fretboard', html:`<p>Put all the positions side by side and the whole neck becomes one connected map: each shape overlaps the next, and after the fifth the first returns 12 frets higher.</p>
    <p>Work the connections in pairs: learn the notes two neighbouring positions share, then run through both as one pattern.</p>`,
   work:[{type:'shapes', start:1, shapes:() => [wholeNeck('G', 'major'), ...connectShapes(scalePositions('G', 'major'), true)]}],
   quiz:[{q:'G major position 1 moved up 2 frets becomes…', opts:['A major', 'B major', 'G♯ major', 'C major']}, {q:'Which notes make a major arpeggio?', opts:['R, 3, 5', 'R, 2, 3', 'R, 4, 5', 'R, ♭3, 5']},
     {q:'G major and E minor…', opts:['share the same shapes and notes', 'share nothing', 'share only the root', 'are a 5th apart']}]},
]});

LESSON({id:'circle-of-fifths', title:'Circle of Fifths', cat:'Fretboard & intervals', key:['C', 'major'], pages:[
  {t:'Building the circle', html:`<p>Arrange all twelve notes so that each one is a <b>perfect 5th</b> above the one before it and you get a circle: C, G, D, A, E, B, F♯/G♭, D♭, A♭, E♭, B♭, F — and back to C.</p>
    <ul><li><b>Clockwise</b> = up a 5th. Each step clockwise adds one <b>sharp</b> to the key signature.</li>
    <li><b>Anticlockwise</b> = down a 5th (which is up a 4th). Each step adds one <b>flat</b>.</li>
    <li>At the bottom the sharp and flat sides meet: B = C♭, F♯ = G♭, C♯ = D♭ are enharmonic pairs.</li>
    <li>The <b>inner ring</b> holds each major key's <b>relative minor</b> — the 6th degree, three semitones below.</li></ul>
    <h3>Using it</h3><p>Pick a key on the outer ring. The keys either side of it are its IV and V chords; the three minors directly inside are its ii, iii and vi. Together with the diminished vii, that's every chord in the key — C major gives F, C, G / Dm, Am, Em / Bdim.</p>`,
   work:[{type:'circle'}]},
  {t:'Memorise it on the neck', html:`<p>Play the circle on the guitar: every note in order, as fast as you can find it. The fretboard makes it easy — a 5th up is one string higher and two frets up (one string higher at the same fret is a 4th, i.e. anticlockwise).</p>
    <p>Time yourself: aim to get round in under a minute, then start from a different note, and go the other way.</p>`,
   work:[{type:'exercises', items:[
     {id:'cw', title:'Clockwise round the circle', desc:'C G D A E B F♯ D♭ A♭ E♭ B♭ F — any octave.', noTab:true, targets:() => CIRCLE_ROOT.map((r, i) => ({midi:48 + parseNote(r).pc, pcOnly:true, prompt:`<b>${CIRCLE_MAJ[i]}</b>`, hint:'any octave'}))},
     {id:'ccw', title:'Anticlockwise', desc:'C F B♭ E♭ A♭ D♭ G♭ B E A D G.', noTab:true, targets:() => [0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(i => ({midi:48 + parseNote(CIRCLE_ROOT[i]).pc, pcOnly:true, prompt:`<b>${CIRCLE_MAJ[i]}</b>`, hint:'any octave'}))},
     {id:'s6', title:'Circle on strings 5 and 6', desc:'Each note on string 6 or 5 — the 5ths stack as "same fret on the next string up, two frets higher".', noTab:true, targets:() => CIRCLE_ROOT.map((r, i) => { const p = parseNote(r).pc, s = i % 2 ? 5 : 6, f = ((p - OPEN[s]) % 12 + 12) % 12; return {midi:OPEN[s] + f, alts:[OPEN[s] + f + 12], prompt:`<b>${CIRCLE_MAJ[i]}</b> on string ${s}`}; })},
     {id:'rel', title:'Relative minors', desc:'Play the relative minor root for each major key, clockwise.', noTab:true, targets:() => CIRCLE_ROOT.map((r, i) => ({midi:48 + (parseNote(r).pc + 9) % 12, pcOnly:true, prompt:`Relative minor of <b>${CIRCLE_MAJ[i]}</b>`, hint:'any octave'}))},
   ]}],
   quiz:[{q:'Moving one step clockwise…', opts:['goes up a 5th and adds a sharp', 'goes up a 4th and adds a flat', 'goes to the relative minor', 'goes up a semitone']}, {q:'The relative minor of E♭ major is…', opts:['C minor', 'G minor', 'F minor', 'B♭ minor']},
     {q:'How many sharps does A major have?', opts:['3', '2', '4', '1']}, {q:'In C major, which chords sit either side of C on the outer ring?', opts:['F and G (IV and V)', 'Dm and Em', 'Am and Em', 'B♭ and D']}]},
]});
