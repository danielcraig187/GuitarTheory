"use strict";
/* =================== MAJOR SCALE & KEYS =================== */
LESSON({id:'major-scale', title:'The Major Scale: Patterns, Positions & Theory', cat:'Major scale & keys', key:['G', 'major'], pages:[
  {t:'Theory', html:`<p>The <b>major scale</b> is the reference point for nearly all Western music theory: seven notes plus the octave, one of each letter name (a <b>diatonic</b> scale). Learning scales trains your ear, shows you which notes belong in a key, and turns the fretboard from a jumble into a map.</p>
    <p>Its recipe is the step pattern <b>${STEP_MAJ}</b>. In intervals from the root:</p>
    <table><tr><th>Interval</th><td>Unison</td><td>M2</td><td>M3</td><td>P4</td><td>P5</td><td>M6</td><td>M7</td><td>Octave</td></tr><tr><th>Semitones</th><td>0</td><td>2</td><td>4</td><td>5</td><td>7</td><td>9</td><td>11</td><td>12</td></tr></table>
    <p>Examples here use <b>G major</b>: G A B C D E F♯. Every pattern is movable — shift it one fret up and it's A♭ major.</p>`,
   work:[{type:'exercises', key:['G', 'major'], items:[{id:'string', title:'G major up one string', desc:'From G at fret 3 of string 6, follow W-W-H-W-W-W-H up the string.', notes:() => [3, 5, 7, 8, 10, 12, 14, 15].map(f => mkN(6, f, mkKey('G', 'major')))},
     {id:'names', title:'Name the notes', desc:'G A B C D E F♯ G, any octave.', noTab:true, targets:() => pcTargets('G', 'major')}]}]},
  {t:'Five positions', html:`<p>The scale divides into five CAGED-based positions across the neck. Play each from its lowest root, up and down, starting and ending on the root.</p>
    <ul><li><b>Position 1</b> starts on G at the 3rd fret of string 6 and has three roots.</li><li><b>Position 2</b> has its roots on strings 4 and 2 and joins position 1 around frets 4–5.</li>
    <li><b>Position 3</b>: roots on strings 5 and 2. <b>Position 4</b>: roots on strings 5 and 3, spread over five frets. <b>Position 5</b>: three roots (strings 6, 3 and 1) and a small shift.</li></ul>`,
   facts:positionsFacts('G', 'major'), work:[{type:'shapes', shapes:() => scalePositions('G', 'major')}]},
  {t:'Single-octave patterns', html:`<p>Short one-octave patterns are handy for quick runs and for finding the key from any root. Learn one from a root on each of strings 6, 5, 4 and 3. Move the string-6 version to the 5th fret and you're playing A major.</p>`,
   work:[{type:'shapes', shapes:() => [6, 5, 4, 3].map(s => oneOctave('G', 'major', s)), ex:['up', 'down', 'updown', 'mem']}],
   quiz:[{q:'What is the major scale step pattern?', opts:['W W H W W W H', 'W H W W H W W', 'W W W H W W H', 'H W W W H W W']}, {q:'How many semitones from the root to the perfect 5th?', opts:['7', '5', '4', '9']},
     {q:'Move a G major pattern up one fret and you get…', opts:['A♭ major', 'A major', 'G minor', 'F♯ major']}]},
]});

keyScaleLesson({id:'c-major-scale-on-guitar', title:'C Major Scale on Guitar', root:'C', kind:'major', intro:'C major is the only major key with no sharps or flats — every note is a white key on a piano, which makes it the classic starting point for theory. On guitar its five positions run from fret 7 up past fret 20; the lower copies (frets 2–8) are shown by default and the Octave buttons move them up.', songs:'"Let It Be", "Imagine", "Hey Soul Sister" and many more'});
keyScaleLesson({id:'g-major-scale-on-guitar', title:'G Major Scale on Guitar', root:'G', kind:'major', intro:'G major has one sharp, F♯. It sits comfortably in the lower frets — position 1 starts on the 3rd fret of string 6 — and it is one of the most played keys on guitar thanks to the open G, C, D and Em chords.', songs:'"Brown Eyed Girl", "Knockin\' on Heaven\'s Door", "Mother", "Love Me Do"'});
keyScaleLesson({id:'d-major-scale-on-guitar', title:'D Major Scale on Guitar', root:'D', kind:'major', intro:'D major has two sharps, F♯ and C♯. Position 1 starts on the 10th fret of string 6; position 3 (the C shape) sits low on the neck with its root at the 5th fret of string 5.', songs:'"Bad Moon Rising", "Dead Flowers", "Sweet Jane"'});
keyScaleLesson({id:'a-major-scale-on-guitar', title:'A Major Scale on Guitar', root:'A', kind:'major', intro:'A major has three sharps: C♯, F♯ and G♯. Position 1 begins on the 5th fret of string 6 — the same spot as the A minor pentatonic box, which makes the major/minor contrast easy to hear.'});
keyScaleLesson({id:'e-major-scale-on-guitar', title:'E Major Scale on Guitar', root:'E', kind:'major', intro:'E major has four sharps: F♯, G♯, C♯ and D♯. Position 1 starts at the 12th fret of string 6 (the octave of the open E); position 2 wraps round to frets 1–5 near the nut.', songs:'"Brown Eyed Women", "Yellow Ledbetter", "Interstate Love Song", "Melissa"'});

LESSON({id:'beginner-guitar-scales', title:'Beginner Guitar Scales You Should Know', cat:'Major scale & keys', key:['G', 'major'], pages:[
  {t:'Five scales worth your time', html:`<p>Practice time is limited, so start with scales that pay back fastest: they're used across every style, they pair up as relative major/minor (sharing notes), and they sit in comfortable keys.</p>
    <ul><li><b>G major</b> — G A B C D E F♯.</li><li><b>E minor pentatonic</b> — E G A B D, the relative minor pentatonic of G major.</li><li><b>C major</b> — C D E F G A B, no sharps or flats.</li>
    <li><b>A minor pentatonic</b> — A C D E G, the relative minor of C major and the most-played box in rock and blues.</li><li><b>D major</b> — D E F♯ G A B C♯.</li></ul>
    <p>Learn position 1 of each well — ascending and descending, root to root — before adding the other positions from the dedicated lessons.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majorPos('G', 1), {name:'G major'}), Object.assign(minPentPos('E', 1), {name:'E minor pentatonic'}), Object.assign(majorPos('C', 1), {name:'C major'}), Object.assign(minPentPos('A', 1), {name:'A minor pentatonic'}), Object.assign(majorPos('D', 1), {name:'D major'})]}],
   quiz:[{q:'E minor pentatonic is the relative of…', opts:['G major', 'E major', 'C major', 'D major']}, {q:'Which of these has no sharps or flats?', opts:['C major', 'G major', 'D major', 'E minor pentatonic']}]},
]});

const NPS_TEXT = (scale, key, steps) => `<p><b>3 notes per string</b> (3NPS) patterns put exactly three scale notes on every string. Because a seven-note scale doesn't divide into five boxes evenly, you get <b>seven</b> patterns — one starting on each scale degree.</p>
  <p><b>Pros:</b> totally regular picking (three per string, every string) — ideal for speed, legato and sequences. <b>Cons:</b> some strings span five frets, so they need a bigger stretch than CAGED shapes, and there are more patterns to learn.</p>
  <p>Shown in <b>${key}</b>; slide them to change key. Fingering: index on the first note of each string, pinky on the third; when the string spans five frets use index–middle–pinky. Practise each pattern up and down with a metronome.</p>`;
LESSON({id:'3-notes-per-string-major-scale-patterns', title:'3 Notes Per String Major Scale Patterns', cat:'Major scale & keys', key:['F', 'major'], pages:[
  {t:'Seven patterns', html:NPS_TEXT('major', 'F major'), work:[{type:'shapes', shapes:() => [0, 1, 2, 3, 4, 5, 6].map(i => nps3('F', 'major', i)), ex:['up', 'down', 'updown', 'mem']}],
   quiz:[{q:'How many 3NPS patterns does a major scale have?', opts:['7', '5', '6', '3']}, {q:'Fingering for a string that spans five frets?', opts:['Index, middle, pinky', 'Index, ring, pinky', 'Middle, ring, pinky', 'Index only']}]},
]});

/* =================== MINOR SCALES =================== */
LESSON({id:'natural-minor-scale', title:'Minor Scale on Guitar: Patterns, Positions & Theory', cat:'Minor scales', key:['G', 'minor'], pages:[
  {t:'Formula', html:`<p>The <b>natural minor scale</b> is a seven-note diatonic scale with a darker, sadder colour than major. Its intervals are <b>R 2 ♭3 4 5 ♭6 ♭7</b> — the major scale with the 3rd, 6th and 7th lowered — and its step pattern is <b>${STEP_MIN}</b>.</p>
    <table><tr><th>Degree</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr><tr><th>G major</th><td>G</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F♯</td></tr><tr><th>G minor</th><td>G</td><td>A</td><td>B♭</td><td>C</td><td>D</td><td>E♭</td><td>F</td></tr></table>
    <p>Examples here are in <b>G minor</b>; the same patterns give A, B or E minor once moved.</p>`,
   work:[{type:'exercises', key:['G', 'minor'], items:[{id:'names', title:'G minor by name', desc:'G A B♭ C D E♭ F, any octave.', noTab:true, targets:() => pcTargets('G', 'minor')}]}]},
  {t:'Five positions', html:`<p>Five CAGED-based positions cover the neck, each spanning two octaves. Adjacent positions share notes, and after position 5 the pattern repeats. Ascend and descend each one, starting and ending on the root.</p>`,
   facts:positionsFacts('G', 'minor'), work:[{type:'shapes', shapes:() => scalePositions('G', 'minor')}]},
  {t:'Connect & single octave', html:`<p>Join the positions through their shared notes, then learn the compact one-octave shapes with roots on strings 6, 5, 4 and 3 — handy for quick runs in any key.</p>`,
   work:[{type:'shapes', shapes:() => [...connectShapes(scalePositions('G', 'minor'), true), ...[6, 5, 4, 3].map(s => Object.assign(oneOctave('G', 'minor', s), {group:'One octave', ex:['up', 'down', 'mem']}))]}],
   quiz:[{q:'Which degrees are lowered compared with major?', opts:['3, 6 and 7', '2, 3 and 6', '3 and 7 only', '6 only']}, {q:'Natural minor step pattern?', opts:['W H W W H W W', 'W W H W W W H', 'W H W W W H W', 'H W W H W W W']}]},
]});

keyScaleLesson({id:'a-minor-scale-on-guitar-positions-theory', title:'A Minor Scale on Guitar', root:'A', kind:'minor', intro:'A minor is all natural notes — A B C D E F G — the relative minor of C major. Position 1 is the familiar box at the 5th fret, built from the A minor pentatonic plus B and F.', songs:'"Stairway to Heaven", "Fade to Black", "One"'});
keyScaleLesson({id:'b-minor-scale-on-guitar-positions-theory', title:'B Minor Scale on Guitar', root:'B', kind:'minor', intro:'B minor has two sharps, F♯ and C♯ — the same as its relative major, D. Position 1 starts on the low B at the 7th fret of string 6.'});

LESSON({id:'harmonic-minor-scale', title:'The Harmonic Minor Scale', cat:'Minor scales', key:['D', 'harmonic'], pages:[
  {t:'Intervals', html:`<p>The <b>harmonic minor</b> is natural minor with a <b>raised 7th</b>: <b>R 2 ♭3 4 5 ♭6 7</b>. That one change creates a big gap (three semitones) between the ♭6 and the 7 — the exotic, classical sound you hear in pieces like Bach's <i>Toccata and Fugue in D minor</i>.</p>
    <p>D natural minor: D E F G A B♭ C. <b>D harmonic minor: D E F G A B♭ C♯.</b> The raised 7th (blue on the fretboard) is a <b>leading tone</b> — a half step below the root, pulling hard toward home.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(natMinPos('D', 1), {name:'D natural minor'}), Object.assign(harmonicPos('D', 1), {name:'D harmonic minor'})], ex:['up', 'down', 'r2r']}]},
  {t:'Five positions', html:`<p>The five positions are the natural minor shapes with every ♭7 pushed up one fret. Start and end each on the root — that makes the leading tone resolve and the scale's character obvious.</p>`,
   work:[{type:'shapes', shapes:() => [...scalePositions('D', 'harmonic'), wholeNeck('D', 'harmonic', ['7'])]}]},
  {t:'Harmonising', html:`<p>Building triads on each degree gives <b>Dm, Edim, Faug, Gm, A, B♭, C♯dim</b>: i, ii°, III+, iv, <b>V</b>, VI, vii°.</p>
    <p>Compared with natural minor (i, ii°, III, iv, v, VI, VII) the big win is the <b>major V chord</b> (A major, containing the leading tone C♯). V → i is the strongest resolution in a minor key, and it's why minor-key songs so often use a major V even when the melody is natural minor.</p>`,
   work:[{type:'keychart', tonic:'D', formula:'harmonic', sevenths:true}, {type:'jam', key:['D', 'harmonic'], progs:[{name:'i – iv – V – i  (Dm – Gm – A – Dm)', bars:['Dm', 'Gm', 'A', 'Dm']}, {name:'i – VI – V  (Dm – B♭ – A)', bars:['Dm', 'Bb', 'A', 'A']}, {name:'Dm – A vamp', bars:['Dm', 'A']}]}],
   quiz:[{q:'Harmonic minor differs from natural minor by…', opts:['a raised 7th', 'a raised 6th', 'a lowered 2nd', 'a raised 3rd']}, {q:'The V chord in D harmonic minor is…', opts:['A major', 'A minor', 'A diminished', 'A augmented']},
     {q:'Which chord is augmented in harmonic minor?', opts:['III', 'V', 'VI', 'iv']}]},
]});

LESSON({id:'3-notes-per-string-minor-scale-patterns', title:'3 Notes Per String Minor Scale Patterns', cat:'Minor scales', key:['F', 'minor'], pages:[
  {t:'Seven patterns', html:NPS_TEXT('minor', 'F minor') + `<p>The natural minor recipe is still <b>${STEP_MIN}</b> with intervals R 2 ♭3 4 5 ♭6 ♭7. Pattern 1 starts on the root on string 6; follow the root locations to step from one pattern to the next, and combine them with the minor CAGED shapes you already know.</p>`,
   work:[{type:'shapes', shapes:() => [0, 1, 2, 3, 4, 5, 6].map(i => nps3('F', 'minor', i)), ex:['up', 'down', 'updown', 'mem']}],
   quiz:[{q:'Which pattern starts with the root on string 6?', opts:['Pattern 1', 'Pattern 3', 'Pattern 5', 'Pattern 7']}, {q:'Each string in a 3NPS pattern holds…', opts:['exactly 3 notes', '2 or 3 notes', '4 notes', 'one octave']}]},
]});

LESSON({id:'relative-major-relative-minor-scales', title:'Relative Minor and Relative Major Scales', cat:'Minor scales', key:['C', 'major'], pages:[
  {t:'Same notes, new home', html:`<p>Every major scale has a <b>relative minor</b> that uses exactly the same notes, chords and key signature — and every minor has a relative major. The only difference is which note feels like home (the <b>tonal centre</b>).</p>
    <ul><li><b>Relative minor</b> = the <b>6th</b> degree of the major scale. C major → <b>A minor</b>; G major → <b>E minor</b>; A major → <b>F♯ minor</b>.</li>
    <li><b>Relative major</b> = the <b>3rd</b> degree of the minor scale. B minor → <b>D major</b>.</li>
    <li>On the neck: the relative minor's root is <b>3 frets below</b> the major root on the same string; the relative major is 3 frets above the minor root.</li></ul>
    <p>C major's chords — C, Dm, Em, F, G, Am, Bdim — are A minor's chords too, just reordered: Am, Bdim, C, Dm, Em, F, G.</p>`,
   work:[{type:'shapes', title:'Same shape, different root', shapes:() => [Object.assign(majorPos('C', 1), {name:'C major (position 1)'}), Object.assign(natMinPos('A', 2), {name:'A minor (same notes)'}), Object.assign(majPentPos('C', 1), {name:'C major pentatonic'}), Object.assign(minPentPos('A', 2), {name:'A minor pentatonic (same notes)'})], ex:['roots', 'up', 'r2r']}]},
  {t:'Hear the difference', html:`<p>Play the same notes over two backing tracks. Over C major the notes resolve to C; over A minor exactly the same notes resolve to A. Try ending phrases on C, then on A, and listen to the mood change.</p>`,
   work:[{type:'keychart', tonic:'C', formula:'major', choose:[['C', 'major'], ['A', 'minor'], ['G', 'major'], ['E', 'minor'], ['D', 'major'], ['B', 'minor'], ['A', 'major'], ['F#', 'minor']]},
     {type:'jam', key:['C', 'major'], progs:[{name:'C major: C – F – G – C', bars:['C', 'F', 'G', 'C']}, {name:'A minor: Am – Dm – Em – Am', bars:['Am', 'Dm', 'Em', 'Am']}, {name:'C major: C – Am – F – G', bars:['C', 'Am', 'F', 'G']}, {name:'A minor: Am – F – G – Am', bars:['Am', 'F', 'G', 'Am']}]}],
   quiz:[{q:'The relative minor of G major is…', opts:['E minor', 'G minor', 'D minor', 'B minor']}, {q:'The relative major of B minor is…', opts:['D major', 'B major', 'G major', 'E major']},
     {q:'On one string, the relative minor root is how far from the major root?', opts:['3 frets lower', '3 frets higher', '5 frets lower', '2 frets lower']}]},
]});

LESSON({id:'parallel-scales', title:'Parallel Scales', cat:'Minor scales', key:['C', 'major'], pages:[
  {t:'Same root, different notes', html:`<p><b>Parallel</b> scales share a <b>tonic</b> but not their notes: C major and C minor, A minor and A major. Compare that with <b>relative</b> scales (G major and E minor), which share notes but not the tonic.</p>
    <table><tr><th></th><th>Relative</th><th>Parallel</th></tr><tr><td>Same notes?</td><td>Yes</td><td>No</td></tr><tr><td>Same root?</td><td>No</td><td>Yes</td></tr><tr><td>Example</td><td>G major / E minor</td><td>C major / C minor</td></tr></table>
    <h3>Building the parallel minors of C major (C D E F G A B)</h3>
    <ul><li><b>Natural minor</b>: lower 3, 6, 7 → C D E♭ F G A♭ B♭</li><li><b>Harmonic minor</b>: lower 3 and 6 → C D E♭ F G A♭ B</li><li><b>Melodic minor</b>: lower only the 3 going up → C D E♭ F G A B (and natural minor coming down)</li></ul>`,
   work:[{type:'shapes', title:'C major and its parallel minors (position 1)', shapes:() => [Object.assign(majorPos('C', 1), {name:'C major'}), Object.assign(natMinPos('C', 1, 'minor', ['b3', 'b6', 'b7']), {name:'C natural minor'}), Object.assign(alterShape(natMinPos('C', 1), 'harmonic', {'b7':1}, ['b3', 'b6']), {name:'C harmonic minor'}), Object.assign(alterShape(natMinPos('C', 1), 'melodic', {'b7':1, 'b6':1}, ['b3']), {name:'C melodic minor (ascending)'})], ex:['up', 'down', 'r2r']}]},
  {t:'Using parallel keys', html:`<p><b>Key changes:</b> switching to the parallel key keeps the same home note but flips the mood — <i>While My Guitar Gently Weeps</i> moves between A minor verses and A major sections.</p>
    <p><b>Borrowed chords:</b> taking a chord from the parallel key adds colour — <i>Soulshine</i> borrows an A♭ major from B♭ minor. In C major, the classic borrowings from C minor are A♭, B♭ and Fm.</p>`,
   work:[{type:'jam', key:['C', 'major'], tip:'The borrowed chords (A♭, B♭, Fm) come from C minor — try E♭ or A♭ over them.', progs:[{name:'C – A♭ – B♭ – C  (borrowed ♭VI and ♭VII)', bars:['C', 'Ab', 'Bb', 'C']}, {name:'C – F – Fm – C  (borrowed iv)', bars:['C', 'F', 'Fm', 'C']}, {name:'Am – Am – A – A  (parallel switch)', bars:['Am', 'Am', 'A', 'A']}]}],
   quiz:[{q:'C major and C minor are…', opts:['parallel', 'relative', 'enharmonic', 'modes of each other']}, {q:'C harmonic minor is…', opts:['C D E♭ F G A♭ B', 'C D E♭ F G A♭ B♭', 'C D E♭ F G A B', 'C D E F G A♭ B♭']},
     {q:'Melodic minor ascending lowers only…', opts:['the 3rd', 'the 3rd and 6th', 'the 7th', 'the 6th and 7th']}]},
]});

/* =================== PENTATONIC & BLUES =================== */
LESSON({id:'minor-pentatonic-scale', title:'Minor Pentatonic Scale on Guitar', cat:'Pentatonic & blues', key:['G', 'minpent'], pages:[
  {t:'Building it', html:`<p>The <b>minor pentatonic</b> is probably the most-used scale in rock and blues. It's natural minor with the <b>2nd and ♭6th removed</b> — the two notes most likely to clash — leaving <b>R ♭3 4 5 ♭7</b>. Fewer notes, fewer wrong notes, which is why it's so easy to solo with. Over major chords it adds a bluesy tension.</p>
    <p>Examples are in <b>G minor pentatonic</b>: G B♭ C D F. Move everything up two frets and you have A minor pentatonic.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(natMinPos('G', 1), {name:'G natural minor'}), Object.assign(minPentPos('G', 1), {name:'G minor pentatonic'})], ex:['up', 'down', 'r2r']}]},
  {t:'Five positions', html:`<ul><li><b>Position 1</b> — roots on strings 6, 4 and 1 (a triangle). The most common shape of all.</li><li><b>Position 2</b> — roots on strings 4 and 2. Use middle and pinky on strings 6, 2 and 1 to avoid shifting.</li>
    <li><b>Position 3</b> — roots on strings 5 and 2, with two small shifts.</li><li><b>Position 4</b> — roots on strings 5 and 3; middle finger on string 2.</li><li><b>Position 5</b> — roots on strings 6, 3 and 1; middle and pinky.</li></ul>
    <p>Play each from its root, across and back. Then link them: the shared edges join all five into one map.</p>`,
   work:[{type:'shapes', shapes:() => [...scalePositions('G', 'minpent'), ...connectShapes(scalePositions('G', 'minpent'), true)]}]},
  {t:'Jam', html:`<p>Movable patterns mean one set of shapes for every key. Loop a backing track and stay in one position for a whole chorus before moving to the next.</p>`,
   work:[{type:'jam', key:['G', 'minpent'], progs:[{name:'Gm vamp', bars:['Gm']}, {name:'Minor blues: Gm – Cm – Dm', bars:['Gm', 'Gm', 'Gm', 'Gm', 'Cm', 'Cm', 'Gm', 'Gm', 'Dm', 'Cm', 'Gm', 'Dm']}, {name:'G7 blues shuffle (major blues)', bars:['G7', 'G7', 'G7', 'G7', 'C7', 'C7', 'G7', 'G7', 'D7', 'C7', 'G7', 'D7']}]}],
   quiz:[{q:'Which two notes of natural minor are removed?', opts:['2 and ♭6', '♭3 and ♭7', '4 and 5', '2 and 4']}, {q:'Position 1 has roots on strings…', opts:['6, 4 and 1', '5 and 3', '4 and 2', '5 and 2']}]},
]});

LESSON({id:'major-pentatonic-scale', title:'Major Pentatonic Scale', cat:'Pentatonic & blues', key:['G', 'majpent'], pages:[
  {t:'Theory', html:`<p>The <b>major pentatonic</b> keeps five notes of the major scale: <b>R 2 3 5 6</b>. It drops the 4th and 7th — the two notes a half step away from their neighbours — so the scale has <b>no semitones at all</b>. Nothing rubs, which is why it sounds so open and sweet in country, rock and pop.</p>
    <p>In <b>G</b>: G A B D E. Compare it with the full G major scale on the right — the C and F♯ disappear.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majorPos('G', 1), {name:'G major'}), Object.assign(majPentPos('G', 1), {name:'G major pentatonic'})], ex:['up', 'down', 'r2r']}]},
  {t:'Five shapes', html:`<p>The default fingering uses fingers 1–3 or 1–4. Some strings feel better with middle and pinky (2–4): strings 1, 2, 4 in position 1; 4, 5, 6 in position 2; string 2 in position 3; strings 1, 2, 4, 6 in position 4.</p>
    <ul><li>Position 1: roots on strings 6, 4, 1</li><li>Position 2: roots on 4, 2</li><li>Position 3: roots on 5, 2</li><li>Position 4: roots on 5, 3</li><li>Position 5: roots on 6, 3, 1 — the most common box (it's the minor pentatonic position 1 of E minor)</li></ul>
    <p><b>Transposing:</b> move every shape by the distance between roots — G to A is two frets up.</p>`,
   work:[{type:'shapes', shapes:() => [...scalePositions('G', 'majpent'), ...connectShapes(scalePositions('G', 'majpent'), true)]}]},
  {t:'Jam', html:`<p>Major pentatonic works over major chords and major-key progressions. Start and end every phrase on the root.</p>`,
   work:[{type:'jam', key:['G', 'majpent'], progs:[{name:'G – C – D – G', bars:['G', 'C', 'D', 'G']}, {name:'G – Em – C – D', bars:['G', 'Em', 'C', 'D']}, {name:'G vamp', bars:['G']}]}],
   quiz:[{q:'Major pentatonic formula?', opts:['R 2 3 5 6', 'R ♭3 4 5 ♭7', 'R 2 3 4 5', 'R 3 5 6 7']}, {q:'Which major-scale degrees are removed?', opts:['4 and 7', '2 and 6', '3 and 7', '4 and 6']},
     {q:'G major pentatonic moved up two frets is…', opts:['A major pentatonic', 'B major pentatonic', 'G minor pentatonic', 'A minor pentatonic']}]},
]});

LESSON({id:'c-major-pentatonic-scale-patterns-theory', title:'C Major Pentatonic Scale', cat:'Pentatonic & blues', key:['C', 'majpent'], pages:[
  {t:'Notes & formula', html:`<p><b>C major pentatonic</b> = <b>C D E G A</b>: degrees 1, 2, 3, 5 and 6 of C major. It shares every note with A minor pentatonic — same boxes, different home.</p>`,
   work:[{type:'exercises', key:['C', 'majpent'], items:[{id:'names', title:'C D E G A', desc:'Any octave.', noTab:true, targets:() => pcTargets('C', 'majpent')}]}]},
  {t:'Five positions', html:`<ul><li><b>P1</b>: root at fret 8 of string 6; roots on strings 6, 4, 1.</li><li><b>P2</b>: root at fret 10 of string 4; roots on 4 and 2.</li>
    <li><b>P3</b>: root at fret 15 of string 5 (or an octave lower with open strings — the default here); roots on 5 and 2.</li><li><b>P4</b>: root at fret 3 of string 5; roots on 5 and 3.</li><li><b>P5</b>: root at fret 8 of string 6; roots on 6, 3, 1.</li></ul>`,
   work:[{type:'shapes', shapes:() => scalePositions('C', 'majpent')}]},
  {t:'Extended scale', html:`<p>Positions link through shared notes — P2 hands over to P3 around frets 12 and 13, for example. Linking all five gives a <b>three-octave</b> run from position 1 up the neck.</p>
    <p>The lesson applies it to the chords of <i>Let It Be</i> (C – G – Am – F): the same five notes fit every chord.</p>`,
   work:[{type:'shapes', start:1, shapes:() => [wholeNeck('C', 'majpent'), ...connectShapes(scalePositions('C', 'majpent'), true)]}, {type:'jam', key:['C', 'majpent'], progs:[{name:'C – G – Am – F', bars:['C', 'G', 'Am', 'F']}, {name:'C – F – C – G', bars:['C', 'F', 'C', 'G']}]}],
   quiz:[{q:'C major pentatonic shares its notes with…', opts:['A minor pentatonic', 'C minor pentatonic', 'E minor pentatonic', 'G major pentatonic']}, {q:'Position 1 root is at…', opts:['fret 8, string 6', 'fret 3, string 5', 'fret 10, string 4', 'fret 5, string 6']}]},
]});

LESSON({id:'blues-scale', title:'The Blues Scale on Guitar', cat:'Pentatonic & blues', key:['A', 'blues'], pages:[
  {t:'Theory', html:`<p>The <b>blues scale</b> is a six-note (hexatonic) scale: the minor pentatonic plus one extra note, the <b>♭5</b> — the "blue note". In A: <b>A C D E♭ E G</b>.</p>
    <p>The ♭5 is a passing note: it creates tension between the 4th and 5th and wants to move on, so slide through it or bend into it rather than landing on it. It works over both minor and dominant-7 blues progressions.</p>
    <p>Compare the pentatonic and the blues scale on the right — the blue note is shown in blue.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(minPentPos('A', 1), {name:'A minor pentatonic'}), Object.assign(bluesPos('A', 1), {name:'A blues scale'})], ex:['up', 'down', 'r2r']}]},
  {t:'Five positions', html:`<p>Each position is a minor pentatonic box with the blue note added. Start each one on the root to set the key centre.</p>`,
   work:[{type:'shapes', shapes:() => scalePositions('A', 'blues')}]},
  {t:'In G & jam', html:`<p>Same patterns, new root: <b>G blues</b> = G B♭ C D♭ D F. Adjacent positions still share notes. Then jam over a blues.</p>`,
   work:[{type:'shapes', shapes:() => scalePositions('G', 'blues')}, {type:'jam', key:['A', 'blues'], progs:[{name:'A7 12-bar blues', bars:['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7']}, {name:'A minor blues', bars:['Am', 'Am', 'Am', 'Am', 'Dm', 'Dm', 'Am', 'Am', 'Em', 'Dm', 'Am', 'Em']}, {name:'Am vamp', bars:['Am']}]}],
   quiz:[{q:'The blue note is…', opts:['♭5', '♭3', '♭7', '♭2']}, {q:'How many notes in the blues scale?', opts:['6', '5', '7', '8']}, {q:'A blues scale notes?', opts:['A C D E♭ E G', 'A C D E G', 'A B C D E G', 'A C♯ D E G']}]},
]});

LESSON({id:'major-blues-scale', title:'Major Blues Scale', cat:'Pentatonic & blues', key:['A', 'majblues'], pages:[
  {t:'Theory', html:`<p>The <b>major blues scale</b> is the major pentatonic plus a <b>♭3</b> — the blue note in a major context. In A: <b>A B C C♯ E F♯</b>. Sliding or hammering from the ♭3 to the 3 is the classic country-blues and Southern-rock move.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majPentPos('A', 1), {name:'A major pentatonic'}), Object.assign(majBluesPos('A', 1), {name:'A major blues'})], ex:['up', 'down', 'r2r']}]},
  {t:'Positions in A', html:`<p>Five positions, following the pentatonic position system, each with the ♭3 added (blue).</p>`, work:[{type:'shapes', shapes:() => scalePositions('A', 'majblues')}]},
  {t:'G major blues & jam', html:`<p>Same five patterns from a G root: G A B♭ B D E.</p>`,
   work:[{type:'shapes', shapes:() => scalePositions('G', 'majblues')}, {type:'jam', key:['A', 'majblues'], progs:[{name:'A – D – E  (I–IV–V)', bars:['A', 'A', 'D', 'D', 'A', 'A', 'E', 'D']}, {name:'A7 12-bar', bars:['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7']}]}],
   quiz:[{q:'Major blues = major pentatonic plus…', opts:['♭3', '♭5', '♭7', '4']}, {q:'A major blues notes?', opts:['A B C C♯ E F♯', 'A C D E♭ E G', 'A B C♯ E F♯', 'A B C D E F♯']}]},
]});

/* =================== MODES =================== */
const MODE_INFO = [['Ionian', 'ionian', 'R 2 3 4 5 6 7', 'the major scale itself — bright and resolved'], ['Dorian', 'dorian', 'R 2 ♭3 4 5 6 ♭7', 'minor with a raised 6th — soulful, funky'], ['Phrygian', 'phrygian', 'R ♭2 ♭3 4 5 ♭6 ♭7', 'minor with a ♭2 — dark, Spanish'],
  ['Lydian', 'lydian', 'R 2 3 ♯4 5 6 7', 'major with a ♯4 — dreamy, floating'], ['Mixolydian', 'mixolydian', 'R 2 3 4 5 6 ♭7', 'major with a ♭7 — bluesy rock'], ['Aeolian', 'aeolian', 'R 2 ♭3 4 5 ♭6 ♭7', 'the natural minor scale'], ['Locrian', 'locrian', 'R ♭2 ♭3 4 ♭5 ♭6 ♭7', 'diminished, unstable — rarely a home key']];
LESSON({id:'guitar-modes', title:'Guitar Modes', cat:'Modes', key:['C', 'major'], pages:[
  {t:'What a mode is', html:`<p>A <b>mode</b> is a major scale played from a different starting note, so that note becomes home. C major's seven notes give seven modes — same notes, seven different moods, because the intervals from the new root change.</p>
    <table><tr><th>Mode</th><th>From C major</th><th>Formula</th><th>Character</th></tr>${MODE_INFO.map((m, i) => `<tr><td><b>${m[0]}</b></td><td>${'CDEFGAB'[i]} ${m[0]}</td><td>${m[2]}</td><td>${m[3]}</td></tr>`).join('')}</table>
    <p><b>Major-type</b> modes (major 3rd): Ionian, Lydian, Mixolydian. <b>Minor-type</b> (minor 3rd): Dorian, Phrygian, Aeolian, and Locrian (which also has a ♭5).</p>`,
   work:[{type:'shapes', title:'Each mode of C major from its own root', shapes:() => MODE_INFO.map((m, i) => Object.assign(oneOctave('CDEFGAB'[i], m[1], i === 0 || i === 3 || i === 6 ? 5 : 6, MODE_HL[m[1]]), {name:`${'CDEFGAB'[i]} ${m[0]}`})), ex:['up', 'down', 'r2r']}]},
  {t:'Modes from one root', html:`<p>To <i>hear</i> modes, play them all from the <b>same root</b> — here G. Each one changes just one or two notes against major or natural minor (the characteristic note is blue).</p>
    <p>In songs: <i>Sweet Child O' Mine</i> sits on D Mixolydian (D, C, G — chords of G major centred on D). <i>Franklin's Tower</i> uses A Mixolydian (A, G, D — chords of D major centred on A).</p>`,
   work:[{type:'shapes', shapes:() => MODE_INFO.map(m => Object.assign(oneOctave('G', m[1], 6, MODE_HL[m[1]]), {name:`G ${m[0]}`})), ex:['up', 'down', 'r2r']}, {type:'jam', key:['D', 'mixolydian'], progs:[{name:'D Mixolydian: D – C – G – D', bars:['D', 'C', 'G', 'D']}, {name:'A Mixolydian: A – G – D – A', bars:['A', 'G', 'D', 'A']}, {name:'D Dorian: Dm7 – G', bars:['Dm7', 'G']}, {name:'E Phrygian: Em – F', bars:['Em', 'F']}, {name:'F Lydian: F – G', bars:['F', 'G']}]}],
   quiz:[{q:'Which mode is natural minor?', opts:['Aeolian', 'Dorian', 'Phrygian', 'Locrian']}, {q:'Mixolydian is major with…', opts:['a ♭7', 'a ♯4', 'a ♭3', 'a ♭6']},
     {q:'D Dorian uses the notes of…', opts:['C major', 'D major', 'G major', 'F major']}, {q:'Which mode has a ♯4?', opts:['Lydian', 'Mixolydian', 'Ionian', 'Dorian']}]},
]});

LESSON({id:'dorian-mode-guitar', title:'Dorian Mode on Guitar', cat:'Modes', key:['E', 'dorian'], pages:[
  {t:'Formula', html:`<p><b>Dorian</b> is the second mode of the major scale: <b>R 2 ♭3 4 5 6 ♭7</b>. It's a minor mode — like natural minor but with a <b>raised (major) 6th</b>, which gives it a brighter, soulful minor sound.</p>
    <p><b>E Dorian</b> uses the notes of D major starting from E: E F♯ G A B C♯ D. The C♯ (the 6th, blue) is the note that says "Dorian, not natural minor".</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(natMinPos('E', 1), {name:'E natural minor'}), Object.assign(oneOctave('E', 'dorian', 6, ['6']), {name:'E Dorian (one octave)'})], ex:['up', 'down', 'r2r']}]},
  {t:'Five positions', html:`<p>E Dorian across five CAGED positions. Dorian position 1 is the same shape as D major's position 2 — you already know these fingerings, you're just centring them on E. Move them to any root to transpose, and link them up the neck through their shared notes.</p>`,
   work:[{type:'shapes', shapes:() => [...scalePositions('E', 'dorian'), ...connectShapes(scalePositions('E', 'dorian'), true)]}]},
  {t:'Chords & soloing', html:`<p>Dorian's chords are <b>i, ii, III, IV, v, vi°, VII</b> — in E: Em, F♯m, G, A, Bm, C♯dim, D. Chords containing C♯ (F♯m, A, C♯dim) signal Dorian; the <b>i – IV</b> move (Em to A) is its signature sound.</p>
    <p>Songs built on it: <i>Breathe</i> (Em9 – A), <i>Down by the River</i> (Em7 – A), <i>Wake Up</i> and <i>Mary Jane's Last Dance</i> (Am – G – D).</p>
    <p><b>Soloing</b> — three levels: the minor pentatonic from the root; the pentatonic plus the major 6th; then the full Dorian scale.</p>`,
   work:[{type:'keychart', tonic:'E', formula:'dorian', sevenths:true}, {type:'jam', key:['E', 'dorian'], progs:[{name:'Em7 – A (i – IV)', bars:['Em7', 'A']}, {name:'Am – G – D (A Dorian)', bars:['Am', 'G', 'D', 'D']}, {name:'Dm7 – G (D Dorian)', bars:['Dm7', 'G']}]}],
   quiz:[{q:'Dorian is natural minor with…', opts:['a raised 6th', 'a raised 7th', 'a lowered 2nd', 'a raised 4th']}, {q:'E Dorian uses the notes of…', opts:['D major', 'E major', 'G major', 'A major']}, {q:'The IV chord in E Dorian is…', opts:['A major', 'A minor', 'Am7', 'C major']}]},
]});

LESSON({id:'mixolydian-mode-on-guitar', title:'Mixolydian Mode on Guitar', cat:'Modes', key:['D', 'mixolydian'], pages:[
  {t:'Formula', html:`<p><b>Mixolydian</b> is the fifth mode of the major scale. It's the major scale with a <b>♭7</b>: <b>R 2 3 4 5 6 ♭7</b> — still major (major 3rd), but with a laid-back, bluesy edge. Step pattern: <b>W W H W W H W</b>. Think of the Grateful Dead, Allman Brothers and a lot of classic rock.</p>
    <p><b>D Mixolydian</b> = the notes of G major from D: D E F♯ G A B <b>C</b>. The C natural (blue) is the giveaway.</p>`,
   work:[{type:'shapes', shapes:() => [Object.assign(majorPos('D', 1), {name:'D major'}), Object.assign(oneOctave('D', 'mixolydian', 5, ['b7']), {name:'D Mixolydian (one octave)'})], ex:['up', 'down', 'r2r']}]},
  {t:'Scale patterns', html:`<p>Five movable patterns, all borrowed from G major and centred on D. Connect them through their shared notes to cover the whole neck.</p>`,
   work:[{type:'shapes', shapes:() => [...scalePositions('D', 'mixolydian'), wholeNeck('D', 'mixolydian', ['b7'])]}]},
  {t:'Songs & jam', html:`<p>Mixolydian tunes: <i>Scarlet Begonias</i>, <i>Franklin's Tower</i>, <i>Fire on the Mountain</i>, <i>Sweet Child O' Mine</i>, <i>Can't You See</i>, <i>Jessica</i>. The classic Mixolydian progression is <b>I – ♭VII – IV</b> (D – C – G): all three chords come from G major, but D feels like home.</p>`,
   work:[{type:'jam', key:['D', 'mixolydian'], progs:[{name:'D – C – G – D  (I – ♭VII – IV)', bars:['D', 'C', 'G', 'D']}, {name:'D – C – G – G', bars:['D', 'C', 'G', 'G']}, {name:'D7 vamp', bars:['D7']}]}],
   quiz:[{q:'Mixolydian is the ___ mode of the major scale.', opts:['5th', '2nd', '4th', '6th']}, {q:'Its step pattern is…', opts:['W W H W W H W', 'W W H W W W H', 'W H W W W H W', 'W H W W H W W']}, {q:'D Mixolydian\'s parent major scale is…', opts:['G major', 'D major', 'A major', 'C major']}]},
]});
