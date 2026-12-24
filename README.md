# The Christmas Cracker

I’m building a small, playful Christmas experience around a familiar British
tradition: pulling a cracker and seeing what’s inside. The idea is to make it
feel like a real cracker on a candlelit table, while making it easy to share
one with someone else.

## The experience I’m making

- Pull either end of the cracker, or have two people pull opposite ends on one
  phone. The intended controls include dragging and the space bar.
- When the cracker bursts, discover a paper crown, a terrible joke, and a tiny
  playable toy.
- Make a cracker for a friend by adding names, a short description, and a
  wrapping choice. Preview its contents, then share it with a link.
- Turn sound on or off, read the joke aloud, and replay the toy or pull another
  cracker.

The page also includes a way to open a cracker from a short code if someone
receives a code instead of a link.

## Project status

This repository is currently a project shell, not a finished playable app.
`index.html` contains the page structure and interface for the planned
experience, but it references `css/styles.css` and JavaScript files under
`js/` that are not in the repository yet. The page will need those files before
the cracker can be styled or its interactions can run.

## How it’s put together

- `index.html` holds the canvas, interface, dialogs, and cracker-making flow.
- `css/styles.css` is the stylesheet referenced by the page (to be added).
- `js/` is where the page expects its JavaScript modules (to be added).
- The page loads Three.js 0.160.0 from jsDelivr and its display fonts from
  Google Fonts, so those external resources need to be reachable when the app
  is eventually run.

I haven’t added a build system or package manager configuration. Once the
referenced files are in place, the project is intended to be served as a
static website.
