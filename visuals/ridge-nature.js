// Original standalone 3D scenery. No textures, downloads or dependencies beyond caller's Three.js.
const PRESETS=Object.freeze({low:[9,30,5],medium:[15,65,8],high:[23,110,12]});
export function buildRidgeNature(T,{tier='low',seed=41}={}){
  const [peaks,trees,clouds]=PRESETS[tier]??PRESETS.low;
  let state=seed>>>0;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const root=new T.Group(), owned=[], track=o=>(owned.push(o),o);
  const flat=(color,roughness=.95)=>track(new T.MeshStandardMaterial({color,roughness,flatShading:true}));
  const rock=flat(0x66616f),pine=flat(0x334c41),wood=flat(0x4d3834),sand=flat(0x9a7564),sea=flat(0x355c71,.4),mist=flat(0x9fa1ad);
  const dummy=new T.Object3D();
  function batch(geo,material,items){
    const mesh=new T.InstancedMesh(track(geo),material,items.length);
    items.forEach(([x,y,z,sx,sy,sz,ry],i)=>{dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,ry,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);return mesh;
  }
  const ridges=Array.from({length:peaks},(_,i)=>{const h=22+rand()*42;return[-115+i*230/(peaks-1),h*.44,-125-rand()*80,25+rand()*33,h,26+rand()*45,rand()*6.28];});
  batch(new T.ConeGeometry(1,1,5,1),rock,ridges);
  const trunks=[],crowns=[];
  for(let i=0;i<trees;i++){
    const z=20-rand()*155,x=-38-rand()*43,k=0.7+rand()*1.3,a=rand()*6.28;
    trunks.push([x,k*.48,z,k*.25,k*.96,k*.25,a]);
    crowns.push([x,k*1.42,z,k*.85,k*1.86,k*.85,a],[x,k*2.06,z,k*.6,k*1.56,k*.6,a]);
  }
  batch(new T.CylinderGeometry(.6,1,1,5),wood,trunks);batch(new T.ConeGeometry(1,1,5),pine,crowns);
  batch(new T.BoxGeometry(1,1,1),sand,[[54,-.21,-64,38,.42,175,.12]]);
  batch(new T.BoxGeometry(1,1,1),sea,[[130,-.52,-85,128,.16,420,.04]]);
  const cloudBits=[];for(let i=0;i<clouds;i++){
    const x=-150+rand()*300,y=38+rand()*22,z=-150-rand()*80;
    for(let j=0;j<3;j++)cloudBits.push([x+(j-1)*8,y+rand()*2,z+rand()*6,13+rand()*8,3+rand()*3,6+rand()*4,rand()*6.28]);
  }
  batch(new T.IcosahedronGeometry(1,tier==='high'?1:0),mist,cloudBits);
  let disposed=false;return{root,dispose(){if(disposed)return;disposed=true;root.removeFromParent();root.clear();for(const asset of owned)asset.dispose();}};
}
