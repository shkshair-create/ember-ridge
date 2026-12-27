// Original procedural material library. No downloads, keys or texture assets.
export const PALETTES = Object.freeze({
  sunset: Object.freeze({ sky:0x703c59, fog:0x70505e, key:0xffb26d, fill:0x9695c4, exposure:1.05 }),
  neon: Object.freeze({ sky:0x23264b, fog:0x38365c, key:0xea78b8, fill:0x8198ff, exposure:1.0 }),
  night: Object.freeze({ sky:0x151d35, fog:0x242d45, key:0xa9c8ff, fill:0x626aa8, exposure:1.12 })
});
// Low preserves palette, silhouettes and emissive landmarks; quality scales cost, not art direction.
export const RENDER_BUDGETS=Object.freeze({
  low:Object.freeze({pixelRatio:1,shadowMap:512,embers:24,bloom:false,textureSize:64}),
  medium:Object.freeze({pixelRatio:1.35,shadowMap:1024,embers:64,bloom:false,textureSize:128}),
  high:Object.freeze({pixelRatio:1.75,shadowMap:2048,embers:128,bloom:true,textureSize:256})
});
export function createRidgeMaterials(THREE,{tier='low'}={}) {
  const budget=RENDER_BUDGETS[tier]??RENDER_BUDGETS.low;
  const materials=new Set(), textures=new Set(), paints=new Map();
  let disposed=false;
  function standard(params){const m=new THREE.MeshStandardMaterial(params);materials.add(m);return m;}
  function grit(seed,base,strength,repeat){
    const n=budget.textureSize, data=new Uint8Array(n*n*4);let state=seed;
    for(let i=0;i<data.length;i+=4){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const delta=((state>>>24)/255-.5)*strength;
      for(let j=0;j<3;j++)data[i+j]=Math.max(0,Math.min(255,Math.round(base[j]+delta)));
      data[i+3]=255;
    }
    const t=new THREE.DataTexture(data,n,n);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);
    t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
    textures.add(t);return t;
  }
  const surfaces=Object.freeze({
    asphalt:standard({map:grit(12,[61,59,67],36,12),roughness:.91}),
    dirt:standard({map:grit(29,[110,74,55],43,12),roughness:.96}),
    wetAsphalt:standard({map:grit(12,[43,44,53],23,12),roughness:.34}),
    metal:standard({color:0xb5bbc2,metalness:.9,roughness:.29}),
    // Opaque tinted windshield on every tier avoids transparent sorting and refraction cost.
    glass:standard({color:0x263b52,metalness:.14,roughness:.2}),
    rubber:standard({color:0x1b191e,roughness:.94}),
    ember:standard({color:0xff944f,emissive:0xff501d,emissiveIntensity:2.1,roughness:.72})
  });
  function paint(color){
    if(disposed)throw new Error('Ridge material library was disposed');
    if(!Number.isInteger(color)||color<0||color>0xffffff)throw new TypeError('Expected a 24-bit RGB color');
    if(!paints.has(color))paints.set(color,standard({color,roughness:.29,metalness:.28}));
    return paints.get(color);
  }
  return Object.freeze({budget,surfaces,paint,dispose(){
    if(disposed)return;disposed=true;
    for(const m of materials)m.dispose();for(const t of textures)t.dispose();
    materials.clear();textures.clear();paints.clear();
  }});
}
