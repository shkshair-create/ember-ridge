# Ridge vehicle detail integration

Import `createRidgeVehicleDetails` from `./visuals/ridge-vehicle-details.js`. Pass the same Three.js namespace and materials library as `createRidgeVehicleFactory`; create one detail factory per tier. For the player and near rivals, call `details.add(vehicle, { role })` using the base factory result; police and traffic roles use their own markings. Store the returned handle and dispose it when despawning or swapping tiers; dispose the factory before disposing its borrowed materials. Publish the modules under `visuals/`.

Decorations are local to the visual group and do not affect collision or wheel pivots. Low preserves hood lines, lower trim and identity markings. Medium adds handles and vents; High adds grille slats, exhaust details and roof lines. Each detailed car adds three draw calls; on Redmi 8 Low start with player only, keep distant cars on base geometry, and verify frame pacing and no overlapping surfaces on live models.
