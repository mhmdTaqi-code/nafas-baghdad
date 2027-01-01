# نَفَس · Nafas, Baghdad

[جولة بالعربية](https://mhmdtaqi.me/nafas/model.html?lang=ar) · [English tour](https://mhmdtaqi.me/nafas/model.html?lang=en) · [تنزيل المشروع كاملاً · Download ZIP](https://github.com/mhmdTaqi-code/nafas-baghdad/archive/refs/heads/main.zip)

![Nafas on the Rusafa bank of the Tigris](img/projects/nafas/site-mobile.webp)

جولة ثلاثية الأبعاد في مشروع نَفَس بالرصافة، من شارع الرشيد إلى ضفّة دجلة. نزّل الملف المضغوط وفكّه، ثم افتح الطرفية داخل المجلّد وشغّل الأمر أدناه. افتح [الجولة المحلية](http://127.0.0.1:8080/) بمتصفّح حديث. استخدم أزرار الشاشة أو مفاتيح WASD للمشي واسحب لتغيير اتجاه النظر. من داخل المبنى افتح الخريطة حتى تشوف موقعك على مخطّط الطابق.

## Run locally

Extract the ZIP or clone the repository. Start a static server in the directory containing this file. Python 3 is sufficient.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

On Windows you can use `py -m http.server 8080 --bind 127.0.0.1`. Open [the English tour](http://127.0.0.1:8080/?lang=en), [the heritage centre](http://127.0.0.1:8080/?lang=en#walk/heritage) or [the elevation](http://127.0.0.1:8080/nafas/?lang=en). Use a browser with WebGL 2, import maps, WebAssembly and DecompressionStream. Opening the HTML directly from disk prevents the scene requests.

Drag to turn, pinch or scroll to zoom the model, and use the on-screen pad or WASD to walk. Open the map for a live floor plan. The interface supports Arabic and English. The tour runs locally with staged geometry, local textures and footstep sounds. Portfolio pages, the full drawing gallery and links to other projects open on mhmdtaqi.me.

[Panorama hall · قاعة البانوراما](http://127.0.0.1:8080/nafas/model.html?lang=ar#inside/panorama)

## Work on the tour

The browser reads the source modules directly. No credentials, package installation or build step are needed.

* `nafas/model.js` runs the camera, navigation and input loop. `stops.js` lists viewpoints and initial positions.
* `nafas/site.js`, `stream.js` and `joinery.js` load the district silhouette, then nearby geometry. `nafas/data/` includes the packed scene, walk grids, floor maps and texture assets. Serve the .bin files as static files with their bytes intact.
* `nafas/guide.js`, `floorplans.js` and `here.js` handle floor selection, position and map interaction. `nafas/index.html` is the companion elevation.
* `tour/` contains the shared rendering, type and sound dependencies. The download includes the playable web model. Original architectural authoring files and site administration are outside this repository.

## Credits and licenses

Urban design team at Al-Nahrain University — Ahmed Hashim, Tabarak Mohammed, Hawraa Haider, Rawan Jabbar, Mohammad Taqi and Yaseen Abduljabbar. Supervised by Dr. Nada Azzam.

Original viewer code is released under the [MIT license](LICENSE). Architectural drawings, renders, the project design and media retain their respective authors’ rights and are provided for running the included tour. The code license does not relicense these works. Some building heights, finishes and furnishings are illustrative. The distant skyline includes generated imagery.

* [Three.js and OrbitControls](tour/LICENSE) and [meshoptimizer](nafas/LICENSE-meshoptimizer.md) use MIT. [IBM Plex Sans Arabic](tour/fonts/OFL.txt) uses the SIL Open Font License.
* Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via Geofabrik Iraq, under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Supplementary [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) under [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/).
* [Iraqi flag artwork](https://commons.wikimedia.org/wiki/File:Flag_of_Iraq.svg) from Wikimedia Commons, public domain.
