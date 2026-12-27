# Ridge look integration

Import `createRidgeLook` from `./visuals/ridge-look.js`; publish that file and `ridge-materials.js`. Give it the existing Three.js namespace, renderer, scene, camera, tier, palette and optional key/fill lights. Pass same-version EffectComposer, RenderPass, UnrealBloomPass and OutputPass classes on High only. Use `look.render(dt)` instead of a second renderer call and pass CSS-pixel dimensions to `look.resize(w,h)` after the renderer resize. Switch palette with `look.setPalette(name)`. Dispose before replacing the controller.

Low and Medium keep the same ACES exposure, fog and light colors with no composer or bloom. On High, verify emissive trim blooms without obscuring the road; compare the same camera position on Redmi 8 Low and desktop High. Do not run this alongside the old composer.
