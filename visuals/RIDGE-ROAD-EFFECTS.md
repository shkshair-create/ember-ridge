# Road effects wiring


Import `createRoadEffects` from `./visuals/ridge-road-effects.js`; pass the existing Three.js namespace and tier, and attach `fx.root` to an identity-transform world group. Every physics tick call `fx.wheel(id, worldContact, normalizedSlip)` for each grounded wheel; pass `null` when airborne or restarting that contact. Use grounded slip plus asphalt for tyre smoke, loose surfaces for dust, and throttle-scaled exhaust pulses from the tailpipe. Call `fx.emit(kind, worldPosition, rearwardHeadingRadians, count)` with `tyre`, `dust` or `exhaust` at event points, not every render frame. Heading 0 points toward +Z. Call `fx.update(dt)` once per frame, `fx.resize(canvasHeight)` on resize, `fx.clear()` on respawn and `fx.dispose()` before replacing the tier.


Low caps at 96 skid segments and 32 combined puffs in two draw calls. Begin with the player only on Redmi 8. Thresholds are visual only: preserve physics and controls. Compare uphill and banked road alignment, shader compilation, plume occlusion and sustained frame pacing. Add `visuals/` to the demo artifact; this branch does not change deployment.

