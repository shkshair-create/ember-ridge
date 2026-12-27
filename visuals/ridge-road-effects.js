// Original road effects; caller supplies wheel contact and exhaust world positions.
const sizes={low:[96,32],medium:[240,80],high:[480,160]};
export function createRoadEffects(T,{tier='low',seed=101}={}){
 const [marks,puffs]=sizes[tier]??sizes.low,root=new T.Group();
 const strip=new T.PlaneGeometry(1,1);strip.rotateX(-Math.PI/2);
 const rubber=new T.MeshBasicMaterial({color:0x17151a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const tracks=new T.InstancedMesh(strip,rubber,marks);tracks.count=0;tracks.frustumCulled=false;tracks.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(tracks);
 const xyz=new Float32Array(puffs*3),rgb=new Float32Array(puffs*3),v=new Float32Array(puffs*3),age=new Float32Array(puffs),ttl=new Float32Array(puffs),shape=new Float32Array(puffs*2);
 const geom=new T.BufferGeometry(),attr=(name,array,n)=>{const a=new T.BufferAttribute(array,n).setUsage(T.DynamicDrawUsage);geom.setAttribute(name,a);return a;};
 const pos=attr('position',xyz,3),col=attr('aTint',rgb,3),life=attr('aShape',shape,2);
 const smokeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:220}},vertexShader:'attribute vec3 aTint; attribute vec2 aShape; varying vec3 vTint; varying float vFade; uniform float scale; void main(){vTint=aTint;vFade=aShape.x;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(aShape.y*scale/max(1.,-p.z),1.,64.);}',fragmentShader:'varying vec3 vTint; varying float vFade; void main(){vec2 q=gl_PointCoord-0.5;float a=1.-smoothstep(0.08,0.5,length(q));a*=vFade;if(a<0.012)discard;gl_FragColor=vec4(vTint,a);}' });
 const smoke=new T.Points(geom,smokeMat);smoke.frustumCulled=false;smoke.visible=false;root.add(smoke);
 const pose=new T.Object3D(), prior=Array(4).fill(null);let mark=0,puff=0,dead=false,state=seed>>>0;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
 function wheel(id,p,slip){
  if(dead||!Number.isInteger(id)||id<0||id>=4)return;
  if(!valid(p)||!Number.isFinite(slip)||Math.abs(slip)<.27){prior[id]=null;return;}
  const a=prior[id];if(!a){prior[id]={x:p.x,y:p.y,z:p.z};return;}
  const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz),dy=p.y-a.y;
  if(d<.16&&Math.abs(dy)<.35)return;
  if(d<3&&d>=.16&&Math.abs(dy)<.55){pose.position.set((p.x+a.x)/2,(p.y+a.y)/2+.023,(p.z+a.z)/2);pose.rotation.set(-Math.atan2(dy,d),Math.atan2(dx,dz),0,'YXZ');pose.scale.set(.12+Math.min(.08,Math.abs(slip)*.05),1,Math.hypot(d,dy)+.045);pose.updateMatrix();tracks.setMatrixAt(mark,pose.matrix);mark=(mark+1)%marks;tracks.count=Math.min(marks,tracks.count+1);tracks.instanceMatrix.needsUpdate=true;}
  a.x=p.x;a.y=p.y;a.z=p.z;
 }
 const tints={dust:[.54,.40,.28],tyre:[.72,.71,.69],exhaust:[.58,.60,.63]};
 function emit(kind,p,heading=0,count=1){
  if(dead||!Object.hasOwn(tints,kind)||!valid(p)||!Number.isFinite(heading)||!Number.isFinite(count))return;
  const tint=tints[kind],e=kind==='exhaust';
  for(let i=0;i<Math.min(8,Math.max(0,Math.floor(count)));i++){
   const k=puff++%puffs,j=k*3;xyz[j]=p.x;xyz[j+1]=p.y;xyz[j+2]=p.z;rgb.set(tint,j);
   v[j]=Math.sin(heading)*(e?1.1:.45)+(rand()-.5)*.65;v[j+1]=(e?.24:.4)+rand()*.4;v[j+2]=Math.cos(heading)*(e?1.1:.45)+(rand()-.5)*.65;
   age[k]=0;ttl[k]=(e?.65:1)+rand()*.55;shape[2*k]=e?.18:.31;shape[2*k+1]=e?.25:.42;
  }puff%=puffs;
 }
 function update(dt){if(dead||!Number.isFinite(dt))return;dt=Math.max(0,Math.min(.08,dt));let alive=false;
  for(let k=0;k<puffs;k++){if(!ttl[k]||age[k]>=ttl[k])continue;age[k]=Math.min(ttl[k],age[k]+dt);const f=age[k]/ttl[k],j=k*3;xyz[j]+=v[j]*dt;xyz[j+1]+=v[j+1]*dt;xyz[j+2]+=v[j+2]*dt;shape[2*k]*=Math.exp(-dt*1.8);if(f>=1)shape[2*k]=0;shape[2*k+1]+=dt*.58;alive||=f<1;}
  smoke.visible=alive;if(alive)pos.needsUpdate=col.needsUpdate=life.needsUpdate=true;
 }
 return {root,wheel,emit,update,resize(height){if(Number.isFinite(height))smokeMat.uniforms.scale.value=Math.min(450,Math.max(120,height*.55));},clear(){prior.fill(null);tracks.count=mark=puff=0;ttl.fill(0);shape.fill(0);smoke.visible=false;},dispose(){if(dead)return;dead=true;root.removeFromParent();tracks.dispose();strip.dispose();rubber.dispose();geom.dispose();smokeMat.dispose();}};
}

