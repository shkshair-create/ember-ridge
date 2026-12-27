# Solid props wiring

Pass the existing Three.js namespace and real-material library into `createRidgeProps(THREE, materials, {tier, cones, fences, stands})`. Each item is `{x,y,z,heading}` in metres; add the returned root to a world group. Supply separate physics shapes only through the gameplay lane. Instance limits scale with tier; Low keeps all prop categories and receives shadows without casting additional ones. Use a factory per active region, not each frame.

For the player and nearby cars, pass the base vehicle factory result to `createRidgeVehicleMotion(THREE, vehicle, materials, {role,tier})`; call `update(dt,{acceleration,roughness})` with acceleration in metres/sec² and roughness from 0 to 1. Only the exhaust and mudflaps move; collision and controls are unchanged. On Redmi 8 start with the player only. Dispose both factories before their borrowed material library, and include `visuals/` in the demo artifact.
