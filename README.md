# Mothwake

[Enter the dream](https://short-matthew-f.github.io/mothwake/)

**Begin flight** follows a river through a moving fractal landscape. The camera flies on its own. Drag to steer sideways or up and down, pinch to zoom, or twist to bank. On keyboards, A and D steer sideways and the up and down arrows change altitude. Tap **Dreamflight** for the three speeds, recentering and your saved moments. The shuffle button seeds a new route. If Quiet motion is on, press play to start.

**Patterns** also offers the six earlier families of mathematical animation. Tap the art to hide or show the controls. Drag to bend it, pinch to zoom, turn two fingers to rotate or use the mouse wheel to zoom. The arrows travel through patterns and the shuffle button grows a variation. Pause at any time. Tap the pattern name for the gallery, recentering and an automatic tour. The journal’s Quiet motion setting starts the drift on a still frame.

The bookmark offers a full-resolution PNG, an eight-second silent loop on browsers with video capture, and a way to keep the last 12 moments in this browser. Saved patterns reopen paused. Resume to keep exploring from that instant. Different screen shapes change the crop. On keyboards use left and right arrows, Space, R for a variation, S to save and Escape to leave.

**Play the story** to enter the original game. The new skies respond to the moth. Turn off Living skies in the journal for the original backgrounds.

You are a moth in a sleeping ocean. Draw a loop around a light to wake it. There are five places to visit, two choices and four memories to keep. Let yourself linger. There is no clock, score or failure state.

Drag with a finger, pen or mouse. On a keyboard use the arrow keys and hold Space over a light. The book or pause button opens the journal. Choose **Hold to wake** for an alternative to circling or **Quiet motion** for slower movement. The game starts with the device's reduced motion preference. The speaker controls game audio only.

Choose **Stay here** after an ending to draw freely across all five scenes. The book on the title screen also lets you paint once you have an ending. Saved dreams and memories stay in this browser. Visit online once for offline use and add the game to your home screen for the full display. Updates wait for the title screen.

## Making it

Dreamflight builds a 3D terrain mesh in WebGL. Fractal noise raises the banks, a continuous transformation folds them into a tunnel, and instanced recursive branches split into petals and shards. The sky and water are procedural shaders. A Canvas 2D wireframe follows the same path if WebGL is unavailable. The other patterns use fragment shaders with Canvas 2D parametric curves as a fallback. Each seed generates geometry and a palette. The sky, moths, animals, plants and particles use original canvas paths. Sound generated the instrumental score. Its tail overlaps the opening to make a one-minute loop, with glass-like impacts added in the browser. Fonts are EB Garamond and DM Sans, with licenses in assets.

Use Node 22 or later. Run `node test.mjs`, `node update-test.mjs` and `node build.mjs`. Serve `_site` from HTTPS or localhost. GitHub Actions builds and publishes the same bundle.

## Playtest v1 · f82fea1f46831fa3

Tests exercised every ending in five viewport sizes, either winding direction, near misses, saving between steps and the hold alternative. Chromium touch events and WebKit pointer controls both reached an ending with the petal and sun choices, rotating to landscape in the second scene and back, pausing and reloading in the garden, and opening the free painting mode. Chromium also reloaded offline. Physical iPhone performance and the experience of discovering the gestures unaided remain open questions.

After the first walkthrough, the repeated horizon made the different worlds feel too similar. The second pass inverted the sea, grew the orchard from the floor and gave the last two scenes their own moving skies. A screenshot also exposed an old heading persisting after a chapter transition. The heading now updates when the world changes.

## Playtest v2 · fb9fe379424acd77

Chromium and WebKit rendered all six fields at phone size. Paused, shuffled, stepped back through history, saved an image and reopened a moment after reloading. Checked portrait and landscape. Chromium touch input also bent, zoomed and rotated a paused pattern, then downloaded and played back a silent movie. WebKit in this test environment offered PNG only. Full story passes in both engines reached the petal and sun ending, then returned from free painting. No physical iPhone was available.

The first story composite made bright gestures compete with two overlapping patterns. Lowered the intensity behind the targets, removed the extra wave lines while the new skies run and added the original backdrop switch. The drift keeps the stronger colors. The video follows a closed orbit so the chosen moment returns at the end.

## Playtest v3 · 05ecdb1a56a3f0f3

Checked portrait and landscape views along the river, inside the tunnel and above the islands. Used Chromium touch events to steer, pinch, rotate, pause and export. Chromium and WebKit both saved and restored a flight and switched patterns. Chromium also ran offline and switched to perspective wireframes after losing WebGL. Node sampled five simulated minutes of camera motion. The browser tests use emulation, with no measurement on a physical iPhone.

The early valley walls kept the view narrow and the first bright reflections competed with the trees. Lowered the ridges, softened the highlights and added a climb that opens a long view over the islands. Heavy scenes slowed down on the software renderer. The flight can now simplify distant branches, terrain and resolution independently of the flat patterns. Recordings on slow renderers may have a low frame rate.
