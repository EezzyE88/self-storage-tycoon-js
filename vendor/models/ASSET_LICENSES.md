# Third-party assets (VA-01R2 hybrid approach)

All assets below are free ($0) and were checked before integration on Dec 17 2026 (PT).
Policy: only CC0 (public domain) art, or MIT code from the already-vendored three.js release.

## 3D models: street cars (CC0 1.0)

- Source: https://github.com/kayquer/rally-cars-low-poly-3d-models
- Commit: 70d382085dd75faba353426650068d952a760d0a
- Author: Kayque Rotondo
- License: CC0 1.0 Universal. The full legal text is in the repo's LICENSE file, copied unchanged to `cars/LICENSE-CC0-kayquer.txt`. No attribution is required; it is given anyway.
- Files (byte-identical to the source, from `models/`):

| File | Bytes | SHA-256 |
|---|---|---|
| cars/street_hatchback_cocada.glb | 159408 | a8e3d9e75e4772265b5a5bd050903a4e353fbc697a4ed9c546f88aede268ba2b |
| cars/street_hatchback_brigadeiro.glb | 165840 | 99192adc96b85b740d6ec039859992626a9001b2754466459e3febcaa28fa6eb |
| cars/street_wagon_rapadura.glb | 173032 | 592cf43bdadae2c127c5774a52759f5e511f5c80aac3512a925096f36182b0a4 |
| cars/street_minivan_pudim.glb | 164272 | 497274002320142051e3ec5db94024733e1fc0ec6e3744ca60a79b2533cd8e71 |

## Code: glTF loader (MIT, three.js r170)

From npm three@0.170.0, the same release as `vendor/three.module.min.js`. License text: `jsm/LICENSE-three.txt`.

| File | SHA-256 |
|---|---|
| jsm/loaders/GLTFLoader.js | 45139faddd5aaf48ed2d62203d976e5cbd703db1a592de40527f9f6cf58abd44 |
| jsm/utils/BufferGeometryUtils.js | c25b7930e570e9ec56173cd3b866ec8d2e10016630db3937efb439daf1cedbf6 |

## Evaluated and rejected

- Vuena/free-low-poly-characters-cc0: CC0, but blocky, cartoonish fantasy characters. Rejected as cartoonish and a style mismatch.
- NoLimitNexus/game-models (Quaternius/KayKit mirror): no license file in the mirror, and a cartoon style. Rejected.
- fabien-michel/sweethome3d-textures-ambientcg: holds only previews and build scripts, no texture files. Not usable.
- Poly Haven, ambientCG and Sonniss: blocked by this environment's network rules. Not evaluated.

yard.glb — Original Living Facility models authored for Self Storage Tycoon
using Blender 4.3.2 and its glTF exporter. No third-party meshes or textures.
Covered by the same terms as the original game artwork, separate from the CC0 cars.
