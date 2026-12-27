# Real-world material integration




Import `createRealRidgeMaterials` from `./visuals/ridge-real-materials.js`. Create once per tier and pass the renderer’s shared PMREM environment, not a new environment per surface. Use `asphalt` and `wetAsphalt` on the same road UV scale; use `steel` for bare metal, `rustedSteel` only where corrosion is plausible, and `rubber`, `foliage`, `rock`, `dirt` and `glass` for corresponding meshes. Set mesh UV repeats by physical scale; use both broad and near shots to check tiling. This module generates maps; it does not provide live scene reflections or a PMREM source. Wet sheen and metal reflections depend on the provided environment. Use each shared material as read-only and call `dispose()` after detaching the meshes; the caller owns PMREM.




Low retains sRGB color, packed linear roughness/metalness, normals and environment reflections with 64px maps. Use a single-sided windshield mesh and verify transparent ordering; High transmission is optional and should not be used on traffic fleets. Avoid mirroring the entire wet road: keep reflective patches limited and compare dry/wet under sunset, neon and night. Check glass visibility, rubber contrast, natural foliage color, memory and sustained frame pacing on Redmi 8. Demo lane must publish `visuals/` before importing these assets.


The library also includes car paint, chrome, bare rust, plastic, wood, concrete, sand, water and grass. Use directional UVs for wood/concrete and align tread detail with wheel geometry; water is a ripple-normal and environment approximation, not a simulation.


## Visual references


Images were viewed as references only. No pixels or files from them ship in the game.
- Car paint and chrome: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vintage_Car_with_Chrome_(2637251419).jpg)
- Steel/rust material comparison (rendered board, not a photo): [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rusty_metal_sheet_(Amal_Kumar_via_Poly_Haven).png)
- Reflective glass: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Reflections_Car_Window_5.jpg)
- Matte rubber and tread: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tire_tread.jpg)
- Molded plastic grain: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Grey_rough_coarse_synthetic_plastic_seamless_surface_texture.jpg)
- Weathered wood grain: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Weatherworn_planks_on_top_of_wooden_table.jpg)
- Dry asphalt aggregate: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Asphalt_road_texture.jpg)
- Wet asphalt and reflective puddles: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cracked_asphalt_after_rain_at_blue_hour.jpg)
- Raked concrete: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Angled_Concrete_Surface_Texture_DTXR-ST-7.jpg)
- Granite: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cream_granite_rock_seamless_stone_surface_texture.jpg)
- Sand ripples: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sand_ripples%2C_Dakhla_Oasis%2C_Egypt.jpg)
- Reflective water: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Distorting_water_reflections_at_Digermulen_port%2C_Hinn%C3%B8ya%2C_Norway%2C_2015_September.jpg)
- Grass: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Green_grass_in_wheelbarrow_in_a_garden_in_fall_closeup.jpg)
- Leaves: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Backlit_ficus_elastica_leaf_texture_2014_02.jpg)
- Exposed dirt and terrain: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ukraine%2C_Krym%2C_Alushta_-_Passing_between_North_and_South_Demerdzhy_WMID2900411.jpg)
- Real corrosion examples: [pitted vehicle plate](https://commons.wikimedia.org/wiki/File:Ontario_corrosion_695sya.png) and [oxidized metal fragment](https://commons.wikimedia.org/wiki/File:Post-Medieval_Penknife_fragment_(FindID_818181).jpg).
