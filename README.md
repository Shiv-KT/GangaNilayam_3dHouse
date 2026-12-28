# ShivaGanga Nilayam | గంగా నిలయం

An interactive 3D walkthrough of a house that is still being built: open parking on the ground, two floors and a terrace.

https://shiv-kt.github.io/GangaNilayam_3dHouse/index.html - interactive 'HTML demo' link

This is a concept model. Some sizes are estimates, and nothing in it is a structural design.

## Open it

- `start-here.html` is the welcome page. Pick a floor to look inside, or choose **Step inside** for the 3D model.
- `index.html` is the 3D model. It needs an internet connection, because it loads three.js 0.160.1 and a font.

## Controls

| Action | Mouse and keyboard | Touch |
|---|---|---|
| Look round | Drag | Drag |
| Walk | W A S D, arrow keys, or click the floor | Pad, or tap the floor |
| Jump to a room | Room buttons or the mini plan | Same |

The bar at the bottom switches between surroundings, whole building, cutaway and walking, and between morning, afternoon, evening, night and a rainy day. There is also a guided tour, from the parking through both floors to the terrace.

## Change it

Edit the files in `source/`, then run `python build.py` to rebuild `index.html`. No packages are needed. `start-here.html` holds its own copy of the wall data, so update that too if the plan changes.

Stay on three.js 0.160.x. Later versions do not include `three.min.js`.
