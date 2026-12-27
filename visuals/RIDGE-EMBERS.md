# Ridge ember integration

Import `createRidgeEmbers` from `./visuals/ridge-embers.js` and include `ridge-materials.js` in the same deployed directory. Create a single pool with `const fx = createRidgeEmbers(THREE, { tier: quality }); scene.add(fx.object);`. Call `fx.emit(x, y, z, 5)` for a short burst at world coordinates, then `fx.update(deltaSeconds)` before render. Call `fx.setPixelRatio(renderer.getPixelRatio())` on resize. Call `fx.dispose()` on teardown or before changing tiers.

Low keeps the same amber glow and life curve at 24 points, without bloom. Medium caps at 64 and High at 128. Emit on small timed bursts rather than each frame; avoid bursts in front of the camera or over gameplay cues. Disable or limit automatic bursts for reduced-motion users. Verify shader compile, depth occlusion, particle expiry and sustained frame pacing on Redmi 8.
