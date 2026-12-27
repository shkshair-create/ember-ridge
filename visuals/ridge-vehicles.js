// Original low-poly vehicle visuals. Y is up, local -Z is forward.
const roles=Object.freeze({player:[0xef6236,1,1,.86],rival:[0x4089ca,1,.94,.79],traffic:[0x999385,.96,1.04,1.07],police:[0x203555,1.02,1.07,.98]});
export function createRidgeVehicleFactory(T,lib){
  const box=new T.BoxGeometry(1,1,1), tire=new T.CylinderGeometry(.34,.34,.22,12), hub=new T.CylinderGeometry(.18,.18,.24,12);
  const cabin=new T.BufferGeometry();
  const p=[-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5,-.39,1,-.22,.39,1,-.22,.42,1,.36,-.42,1,.36];
  cabin.setAttribute('position',new T.Float32BufferAttribute(p,3));cabin.setIndex([0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0,4,7,6,4,6,5,0,1,2,0,2,3]);
  const glazing=cabin.toNonIndexed();glazing.computeVertexNormals();cabin.dispose();
  const mk=(color,intensity)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.48});
  const white=mk(0xffdba8,1.25),red=mk(0xff2334,1.1),blue=mk(0x448cff,1.6);
  let disposed=false;
  function create(role='player',color){
    if(disposed)throw new Error('Vehicle factory disposed');
    const spec=Object.hasOwn(roles,role)?roles[role]:roles.player;
    const [paint,width,length,height]=spec,body=new T.Group(),wheels=[];
    const shell=lib.paint(color??paint),{glass,metal,rubber}=lib.surfaces;
    const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1,parent=body)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;};
    add(box,shell,0,.61,0,1.62,.38,3.35).castShadow=true;
    add(box,shell,0,.82,-.94,1.53,.15,1.14);
    add(box,shell,0,.81,1.11,1.49,.13,.68);
    add(glazing,glass,0,.79,.17,1.37,.49,1.66);
    add(box,shell,0,1.29,.28,1.14,.075,1.04);
    for(const side of [-1,1]){
      add(box,white,side*.56,.68,-1.687,.39,.11,.035);
      add(box,red,side*.58,.67,1.687,.34,.09,.035);
      add(box,rubber,side*.88,.96,-.33,.23,.1,.17);
      add(box,rubber,side*.81,.47,0,.11,.14,1.09);
      for(const z of [-1.08,1.08]){
        const axle=new T.Group();axle.position.set(side*.83,.34,z);body.add(axle);wheels.push(axle);
        add(tire,rubber,0,0,0,1,1,1,axle).rotation.z=Math.PI/2;
        add(hub,metal,side*.013,0,0,1,1,1,axle).rotation.z=Math.PI/2;
      }
    }
    add(box,rubber,0,.49,-1.7,1.43,.12,.12);
    add(box,rubber,0,.49,1.7,1.43,.12,.12);
    if(role==='player'||role==='rival')add(box,rubber,0,.99,1.4,1.4,.07,.24);
    if(role==='police'){
      add(box,rubber,0,1.35,.28,.83,.09,.27);
      add(box,red,-.22,1.42,.28,.35,.09,.23);add(box,blue,.22,1.42,.28,.35,.09,.23);
    }
    body.scale.set(width,height,length);
    return {body,wheels};
  }
  // Call only after removing all vehicle groups from the scene. The caller owns lib.
  return {create,dispose(){if(disposed)return;disposed=true;for(const item of [box,tire,hub,glazing,white,red,blue])item.dispose();}};
}
