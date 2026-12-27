// Original procedural PBR surfaces in real-world units; no texture downloads.
const tiers={low:64,medium:128,high:256};
const spec={asphalt:[[71,68,66],.88,0,24,.14],wetAsphalt:[[54,54,55],.32,0,15,.08],steel:[[161,161,158],.32,.92,12,.07],rustedSteel:[[161,161,158],.37,.92,17,.13],rubber:[[39,37,36],.94,0,12,.18],foliage:[[77,93,53],.83,0,25,.1],rock:[[113,105,94],.87,0,41,.24],dirt:[[111,82,61],.91,0,31,.18]};
Object.assign(spec,{paint:[[146,37,21],.27,.12,4,.025],chrome:[[203,204,206],.16,.98,4,.025],rust:[[143,77,47],.93,0,43,.24],plastic:[[48,49,49],.63,0,13,.14],wood:[[111,77,49],.74,0,25,.13],concrete:[[138,134,126],.86,0,29,.18],sand:[[175,147,107],.83,0,28,.13],water:[[38,77,88],.22,0,11,.32],grass:[[86,100,56],.87,0,31,.16],glass:[[92,123,132],.16,0,3,.01]});
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export function createRealRidgeMaterials(T,{tier='low',environment=null,seed=29}={}){
 const n=tiers[tier]??tiers.low,materials=[],textures=[];
 function texture(data,srgb){const t=new T.DataTexture(data,n,n);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;textures.push(t);return t;}
 function material(p,physical=false){const m=physical?new T.MeshPhysicalMaterial(p):new T.MeshStandardMaterial(p);materials.push(m);return m;}
 const surfaces={};
 for(const [name,[base,r,m,s,depth]] of Object.entries(spec)){
  const a=new Uint8Array(n*n*4),rm=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),h=new Float32Array(n*n);
  const tau=Math.PI*2,hash=(x,y)=>((Math.imul(x+seed,1836311903)^Math.imul(y+9,2971215073))>>>0)/4294967295;
  const idx=(x,y)=>((y+n)%n)*n+(x+n)%n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n*tau,v=y/n*tau,i=y*n+x,j=i*4;
   const patch=(Math.sin(3*u+Math.cos(5*v))*.55+Math.cos(4*v-2*u)*.45),fine=hash(x,y)-.5;
   const rust=name==='rustedSteel'?clamp((patch-.06+fine*.16)*2,0,1):0;
   const pool=name==='wetAsphalt'?clamp((patch+.15)*.68,0,1):0;
   const brush=name==='steel'||name==='rustedSteel'?Math.cos(v*26)*.2:0;
   const grain=name==='wood'?Math.sin(19*u+2*Math.sin(v)+.7*Math.sin(3*v))*.52:0;
   const wave=name==='water'?(Math.sin(6*u+3*v)+Math.sin(4*v-3*u))*.42:0;
   const rake=name==='concrete'?Math.sin(24*u+v)*.23:0;
   const dune=name==='sand'?Math.sin(9*u+1.6*Math.sin(2*v))*.38:0;
   const leaf=name==='foliage'?Math.cos(8*u+3*Math.abs(Math.sin(v)))*.11:0;
   const tread=name==='rubber'?Math.max(0,Math.cos(8*v+Math.sin(3*u))-.62)*.45:0;
   const fleck=name==='rock'?fine*Math.abs(patch)*.37:0;
   h[i]=name==='water'?wave+fine*.05:fine*.72+patch*.27+brush+grain+rake+dune+leaf-tread+fleck;
   for(let c=0;c<3;c++)a[j+c]=clamp((1-rust)*base[c]+rust*[138,77,49][c]+s*h[i]-pool*9,0,255);
   a[j+3]=rm[j+3]=255;rm[j]=255;
   rm[j+1]=Math.round(255*clamp(r+patch*.12+fine*.08+rust*.51-pool*.22,.09,1));
   rm[j+2]=Math.round(255*m*(1-rust));
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const j=idx(x,y)*4,nx=(h[idx(x-1,y)]-h[idx(x+1,y)])*depth,ny=(h[idx(x,y-1)]-h[idx(x,y+1)])*depth,k=Math.hypot(nx,ny,1);
   normal[j]=Math.round((nx/k*.5+.5)*255);normal[j+1]=Math.round((ny/k*.5+.5)*255);normal[j+2]=Math.round((1/k*.5+.5)*255);normal[j+3]=255;
  }
  const packed=texture(rm,false),albedo=texture(a,true),micro=texture(normal,false);
  if(name==='glass'){surfaces.glass=material({map:albedo,roughnessMap:packed,normalMap:micro,roughness:1,envMap:environment,envMapIntensity:.9,...(tier==='high'?{transmission:.88,thickness:.045,ior:1.5}:{transparent:true,opacity:.54,depthWrite:false})},tier==='high');continue;}
  const isWet=name==='wetAsphalt',isMetal=m>0;
  surfaces[name]=material({map:albedo,roughnessMap:packed,metalnessMap:packed,normalMap:micro,roughness:1,metalness:1,envMap:environment,envMapIntensity:isMetal?1.1:(isWet||name==='water')?.78:.38,...((isWet||name==='paint')&&tier==='high'?{clearcoat:.36,clearcoatRoughness:.21}:{})},(isWet||name==='paint')&&tier==='high');
 }

 let dead=false;return {surfaces:Object.freeze(surfaces),textureSize:n,dispose(){if(dead)return;dead=true;for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}
