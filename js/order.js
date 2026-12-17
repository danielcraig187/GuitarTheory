"use strict";
/* ============================================================
   LEARNING PATH — the order lessons appear in the sidebar
   'COURSE' = the A minor pentatonic deep-dive chapters
   ============================================================ */
const PATH = [
  ['First steps', ['how-to-tune-a-guitar', 'how-to-read-guitar-chord-diagrams', 'easy-guitar-chords-for-beginners', 'improve-chord-changes', 'how-to-read-guitar-tabs', 'how-to-use-a-guitar-capo', 'e-flat-tuning-on-guitar']],
  ['Rhythm & first riffs', ['power-chords-on-guitar', 'inverted-power-chords', 'triplets-on-guitar']],
  ['The fretboard', ['learning-notes-on-guitar-fretboard', 'intervals-on-guitar', 'how-to-read-scale-diagrams', 'fretboard-mapping']],
  ['First scales', ['beginner-guitar-scales', 'minor-pentatonic-scale', 'COURSE', 'major-pentatonic-scale', 'c-major-pentatonic-scale-patterns-theory', 'blues-scale', 'major-blues-scale']],
  ['Major scale & keys', ['major-scale', 'c-major-scale-on-guitar', 'g-major-scale-on-guitar', 'd-major-scale-on-guitar', 'a-major-scale-on-guitar', 'e-major-scale-on-guitar', 'circle-of-fifths', '3-notes-per-string-major-scale-patterns']],
  ['Minor scales', ['natural-minor-scale', 'relative-major-relative-minor-scales', 'a-minor-scale-on-guitar-positions-theory', 'b-minor-scale-on-guitar-positions-theory', 'parallel-scales', 'harmonic-minor-scale', '3-notes-per-string-minor-scale-patterns']],
  ['Building chords', ['chord-formula-basics', 'major-triads-guitar', 'minor-triads-guitar', 'major-scale-chords', 'how-to-build-minor-scale-chords', 'chord-functions-major-keys', 'guitar-chord-key-chart', 'guitar-number-system-chord-progressions', 'how-to-determine-the-key-of-a-song']],
  ['Fuller chords', ['barre-chords', 'easy-barre-chord-alternatives', 'movable-chord-shapes', 'caged-guitar-theory-system', 'minor-caged-system', 'seventh-chords', 'major-7th-chords', 'minor-7th-chords', 'sus-chords', 'slash-chords-on-guitar', 'learning-guitar-chord-inversions', 'chord-voicings-for-guitar']],
  ['Triads deep-dive', ['diminished-triads-on-guitar', 'augmented-triads-on-guitar', 'sus2-triads', 'sus4-triads-on-guitar', 'spread-triads', 'guitar-double-stops']],
  ['Playing in keys', ['e-minor-chord-scale', 'chords-in-f-sharp-minor', 'play-chord-progressions-by-position', 'major-scale-positional-harmonization-exercise', 'minor-scale-positional-harmonization-exercise', '7th-chords-harmonization-exercise']],
  ['Arpeggios', ['major-minor-guitar-arpeggios', 'major-minor-dominant-7th-arpeggios', 'major-6-arpeggios-for-guitar', 'minor-7-flat-5-arpeggios', 'practicing-arpeggios-with-the-circle-of-fifths', 'applying-arpeggios-to-guitar-solos-and-fills']],
  ['Modes', ['guitar-modes', 'dorian-mode-guitar', 'mixolydian-mode-on-guitar']],
  ['Songs & application', ['caged-system-soloing-exercise', 'easy-songs-for-guitar', 'jimi-hendrix-little-wing-intro-tab', 'snow-riff-red-hot-chili-peppers']],
];
(function applyPath() {
  const ordered = [], num = {};
  let n = 0;
  PATH.forEach(([cat, ids]) => ids.forEach(id => {
    n++;
    if (id === 'COURSE') { num.COURSE = n; return; }
    const l = LESSON_BY_ID[id];
    if (!l) { console.warn('path: unknown lesson', id); return; }
    l.cat = cat; l.num = n; ordered.push(l);
  }));
  LESSONS.filter(l => !ordered.includes(l)).forEach(l => { console.warn('path: lesson not placed', l.id); ordered.push(l); });
  LESSONS.length = 0; LESSONS.push(...ordered);
  CATEGORIES.length = 0; CATEGORIES.push(...PATH.map(p => p[0]));
  window.COURSE_NUM = num.COURSE;
})();
