// Original pooled 3D ember effect. The caller supplies its existing Three.js namespace.
import { RENDER_BUDGETS } from './ridge-materials.js';
export function createRidgeEmbers(T,{tier='low',seed=73}={}){
  const cap=(RENDER_BUDGETS[tier]??RENDER_BUDGETS.low).embers;
  const xyz=new Float32Array(cap*3), life=new Float32Array(cap), max=new Float32Array(cap), vel=new Float32Array(cap*3), fade=new Float32Array(cap);
  const geometry=new T.BufferGeometry();
  const pos=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage), alpha=new T.BufferAttribute(fade,1).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',pos);geometry.setAttribute('aFade',alpha);
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uScale:{value:1}},vertexShader:
    'attribute float aFade; varying float vFade; uniform float uScale; void main(){vFade=aFade;vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;gl_PointSize=clamp((28.0/max(1.0,-p.z))*uScale,1.0,7.0*uScale);}',fragmentShader:
    'varying float vFade; void main(){float f=max(0.0,1.0-2.0*length(gl_PointCoord-vec2(0.5)));float a=f*f*vFade;if(a<0.015)discard;gl_FragColor=vec4(1.0,0.27+0.42*f,0.06+0.21*f,a);}' });
  const object=new T.Points(geometry,material);object.frustumCulled=false;object.visible=false;
  let state=seed>>>0,cursor=0,dead=false;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  function emit(x,y,z,count=5){
    if(dead||![x,y,z,count].every(Number.isFinite))return;
    for(let i=0;i<Math.min(cap,Math.max(0,Math.floor(count)));i++){
      const k=cursor++%cap,j=k*3;xyz[j]=x;xyz[j+1]=y;xyz[j+2]=z;vel[j]=(rand()-.5)*2;vel[j+1]=.65+rand()*1.7;vel[j+2]=(rand()-.5)*1.9;life[k]=max[k]=.35+rand()*.9;fade[k]=1;
    }
    cursor%=cap;
  }
  function update(dt){
    if(dead||!Number.isFinite(dt))return;dt=Math.max(0,Math.min(.05,dt));let alive=false;
    for(let k=0;k<cap;k++){
      if(life[k]<=0)continue;
      life[k]=Math.max(0,life[k]-dt);fade[k]=life[k]/max[k];const j=k*3;
      xyz[j]+=vel[j]*dt;xyz[j+1]+=vel[j+1]*dt;xyz[j+2]+=vel[j+2]*dt;vel[j+1]-=.42*dt;
      alive||=life[k]>0;
    }
    object.visible=alive;if(alive){pos.needsUpdate=true;alpha.needsUpdate=true;}
  }
  return {object,capacity:cap,emit,update,setPixelRatio(dpr){if(Number.isFinite(dpr))material.uniforms.uScale.value=Math.min(2,Math.max(1,dpr));},dispose(){if(dead)return;dead=true;object.removeFromParent();geometry.dispose();material.dispose();}};
}
