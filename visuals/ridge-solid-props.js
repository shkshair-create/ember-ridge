// Visual geometry only. Author road layout and colliders independently.
export function createRidgeProps(T,library,{tier='low',cones=[],fences=[],stands=[]}={}){
 const root=new T.Group(),objects=[],assets=[],save=o=>(assets.push(o),o),limits=tier==='high'?[72,48,16]:tier==='medium'?[45,28,10]:[24,16,6];
 const box=save(new T.BoxGeometry(1,1,1)), frustum=save(new T.CylinderGeometry(.23,.95,1,tier==='low'?8:12));
 const {rubber,wood,steel,concrete,plastic}=library.surfaces;
 const orange=save(plastic.clone());orange.color.setHex(0xff741e);
 const tape=save(new T.MeshStandardMaterial({color:0xffefd9,roughness:.55,emissive:0x3d3427,emissiveIntensity:.2}));
 const bins=new Map(),dummy=new T.Object3D();
 function add(key,geometry,mat,item,x,y,z,w,h,d){
  const a=Number.isFinite(item.heading)?item.heading:0,cs=Math.cos(a),sn=Math.sin(a);
  if(!bins.has(key))bins.set(key,{geometry,mat,items:[]});
  bins.get(key).items.push([item.x+x*cs+z*sn,item.y+y,item.z-x*sn+z*cs,w,h,d,a]);
 }
 const use=(els,n,fn)=>els.filter(p=>p&&[p.x,p.y,p.z].every(Number.isFinite)).slice(0,n).forEach(fn);
 use(cones,limits[0],p=>{
  add('base',box,rubber,p,0,.042,0,.42,.084,.42);
  add('cone',frustum,orange,p,0,.39,0,.204,.65,.204);
  add('stripe',frustum,tape,p,0,.457,0,.134,.112,.134);
 });
 use(fences,limits[1],p=>{
  for(const x of [-1.22,1.22])add('post',box,steel,p,x,.58,0,.085,1.16,.105);
  for(const y of [.39,.75,1.01])add('rail',box,wood,p,0,y,0,2.46,.14,.07);
 });
 use(stands,limits[2],p=>{
  for(let j=0;j<3;j++)add('stand',box,concrete,p,0,(j+1)*.19,-j*.58,3.2,(j+1)*.38,.59);
  for(const x of [-1.52,1.52])add('post',box,steel,p,x,1.44,-1.44,.1,.6,.1);
  add('standrail',box,steel,p,0,1.75,-1.44,3.15,.07,.085);
 });
 for(const {geometry,mat,items} of bins.values()){
  const object=new T.InstancedMesh(geometry,mat,items.length);
  items.forEach(([x,y,z,w,h,d,a],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=a;dummy.updateMatrix();object.setMatrixAt(i,dummy.matrix);});
  object.instanceMatrix.needsUpdate=true;object.computeBoundingSphere();object.receiveShadow=true;object.castShadow=tier!=='low';root.add(object);objects.push(object);
 }
 let dead=false;return{root,dispose(){if(dead)return;dead=true;root.removeFromParent();for(const o of objects)o.dispose();root.clear();for(const a of assets)a.dispose();}};
}
export function createRidgeVehicleMotion(T,vehicle,library,{role='player',tier='low'}={}){
 const {body}=vehicle,anchor=new T.Group(),geo=new T.CylinderGeometry(.024,.027,.39,8);body.add(anchor);anchor.position.set(-.53,.43,1.63);
 const pipe=new T.Mesh(geo,library.surfaces.steel);pipe.rotation.x=Math.PI/2;anchor.add(pipe);
 const mud=new T.BoxGeometry(.23,.25,.035),flaps=[-.82,.82].map(x=>{const g=new T.Group();g.position.set(x,.53,1.37);body.add(g);const panel=new T.Mesh(mud,library.surfaces.rubber);panel.position.y=-.125;g.add(panel);return g;});
 let t=0,bend=0,dead=false;
 return {update(dt,{acceleration=0,roughness=0}={}){if(dead||!Number.isFinite(dt))return;dt=T.MathUtils.clamp(dt,0,.05);t+=dt;
  const acc=Number.isFinite(acceleration)?acceleration:0,r=Number.isFinite(roughness)?T.MathUtils.clamp(roughness,0,1):0;
  const target=T.MathUtils.clamp(acc*.024,-.18,.27);bend=T.MathUtils.damp(bend,target,9,dt);
  flaps.forEach((f,i)=>{f.rotation.x=bend+Math.sin(t*20+i*.9)*r*(tier==='low'?.018:.045);});
  anchor.rotation.x=Math.sin(t*39)*(.004+r*.014);anchor.rotation.z=role==='traffic'?0:Math.sin(t*24)*r*.009;
 },dispose(){if(dead)return;dead=true;anchor.removeFromParent();for(const f of flaps)f.removeFromParent();geo.dispose();mud.dispose();}};
}
