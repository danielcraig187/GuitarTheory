# Guitar Theory Trainer

A practice app built around the Applied Guitar Theory lesson
<https://appliedguitartheory.com/lessons/a-minor-pentatonic-scale/>.
It listens to your guitar through your M-Audio interface and grades what you play.
For personal, non-commercial use only.

## Run it as a desktop app (recommended)
- Double-click **Guitar Trainer App.bat**. The first time it downloads the app engine (Electron, about 100 MB, needs Node.js) and puts a
  **Guitar Theory Trainer** shortcut on your desktop. After that, use the shortcut.
- The app has its own window, its own audio engine and automatic microphone access — no browser tabs or permission prompts.
- Its progress is separate from the browser version: use **Export progress** in the browser and **Import** in the app to carry it over.

## Run it in a browser
- Double-click **Start Trainer.bat**. It serves the folder on `http://localhost:8765` if Python is installed (Chrome then remembers the mic permission and your progress), otherwise it opens `index.html` directly.
- Use **Chrome or Edge**. Allow microphone access when asked.
- Close the console window to stop the local server.

## First time
1. Guitar into the interface's instrument (Hi-Z / Inst) input, interface on USB.
2. Open **Setup & tuner** → *Enable guitar input*. The app auto-picks an M-Audio device; change it in the Device list if needed.
3. Channel: *Input 1 / Left* for most M-Audio units.
4. Raise the gain until strums go well past the white line on the meter. Adjust the note gate if noise triggers notes.
5. Tune with the built-in tuner. Monitor through the interface's direct-monitor knob (no delay).

## What's inside
**Lesson library** — one lesson for each of the 61 Guitar Theory lessons on appliedguitartheory.com (plus the original deep dive), grouped as:
Getting started · Fretboard & intervals · Major scale & keys · Minor scales · Pentatonic & blues · Modes · Chords & harmony · Triads · Arpeggios.
Every lesson links to the original page. Text is written for this app; shapes are generated from music theory (scale positions, 3-notes-per-string,
triads on every string set, CAGED arpeggios and chords), so every shape is playable and graded on your guitar.
Tools inside lessons: shape explorer with chord diagrams and octave shift, key charts with chord functions, circle of fifths, tuner (standard / E♭),
relative-tuning and intonation comparer, capo transposer, triplet timing trainer, note-name and interval drills, tab reader, and backing tracks per lesson.

**Deep dive: A minor pentatonic** — the original course:
Building the scale → Positions 1–5 → the whole neck → extensions (5–1, 1–2, 5–1–2) →
making music (key chords, ♭6 idea, original licks, synthesized backing tracks) → jam room → final challenge.
Every exercise listens for each note in turn and gives stars (3 = no mistakes). Progress is saved in the browser.

## Tips
- Memory mode (Setup) hides the target dots everywhere.
- *Lenient* octave matching helps if the detector ever reads a note an octave off.
- Mouse input mode lets you try everything without a guitar.
- Space stops the current exercise. Metronome and tempo are in the top bar.


## Song builder (A minor pentatonic)

Open it from **Tools → Song builder** at the bottom of the menu.

- There are seven chord slots. Each holds a chord from A minor / C major: Am, Bdim, C, Dm, Em, F or G.
- Each chord is played as a triad. ▼ and ▲ step to the next lower or higher triad, or you can pick one from the list.
- Each chord can last ½, 1 or 2 bars.
- **Play chords** and **Play arpeggios** play the progression at the bpm in the header. Tick **Loop** to repeat it.
- The fretboard shows A minor pentatonic, with each slot's triad ringed in that slot's colour.
- **Chords & lyrics** is a notes box saved with each song.
- Songs save automatically, and are included in Export / Import progress.
