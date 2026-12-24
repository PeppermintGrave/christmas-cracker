# The Christmas Cracker

I made this as a little digital version of a British Christmas cracker: a
3D cracker on a candlelit table that you can pull, open, and share with
someone. It is designed to work on a phone or desktop, and two people can
pull opposite ends on the same phone.

## What I can do

- Pull an end by dragging it, or use the space bar or Enter. On a touch screen,
  two people can each take an end.
- Open the cracker to reveal a paper crown, a terrible joke, and a small game.
  The crown has a playful try-it-on gag; the joke can be read aloud; and the
  toy can be replayed.
- Make a cracker for someone by entering their name, my name, and a short
  description, then choosing one of seven wrappings.
- Preview the joke, crown, and toy before sealing the cracker into a shareable
  link. The recipient can open it and send one back. I can also paste in a
  cracker code.
- Toggle sound, pull another cracker, and occasionally get a golden cracker.

The six toy styles are putting, catching, whack-a-mole, stacking, jumping, and
matching pairs. A description can select a locally themed joke and toy. The
code also has an optional Claude content-generation path for a host that
provides an `App.sample` helper with a `.json()` method; this repository does
not configure that service, so the built-in themed presets are used by default.

## Run it locally

I don’t use a build step or package manager for this project. I can serve the
repository as static files with Python:

```sh
python3 -m http.server 8000
```

Then I open <http://localhost:8000>. Three.js is loaded from jsDelivr and the
fonts are loaded from Google Fonts, so those need an internet connection.
WebGL enables the full 3D scene; if it is unavailable, the page falls back to
a simpler flat cracker. Sound starts after the first interaction, as required
by many browsers.

## How I built it

- `index.html` holds the canvas and the interface for pulling, prizes, and
  making a cracker.
- `css/styles.css` provides the responsive candlelit-table theme and interface.
- `js/scene.js` builds and animates the Three.js scene, cracker, table, and
  effects.
- `js/app.js` handles input, the prize flow, the composer, and incoming and
  outgoing links.
- `js/data.js` contains wrapping choices, stock jokes and toys, themed
  presets, and input cleanup.
- `js/codec.js` packs the cracker contents into a compact code in the URL
  hash, so no server-side storage is needed for a shared cracker.
- `js/toys.js` implements the six small games; `js/crown.js` animates the
  paper-crown gag.
- `js/audio.js` synthesizes the sound effects and music with the Web Audio API
  rather than loading audio files.

The app also uses browser speech synthesis when available. I haven’t added a
separate build or test configuration.
