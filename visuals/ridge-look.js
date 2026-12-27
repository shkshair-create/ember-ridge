// Optional post-processing: pass the same Three.js namespace and addon classes used by the game.
import { PALETTES } from './ridge-materials.js';
const bloomSettings=Object.freeze({sunset:[.25,.29,1.08],neon:[.38,.34,.92],night:[.31,.31,.98]});
export function createRidgeLook(T,{renderer,scene,camera,tier='low',palette='sunset',addons=null,keyLight=null,fillLight=null}){
  const previous={tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,space:renderer.outputColorSpace,sky:scene.background,fog:scene.fog?.color.clone(),key:keyLight?.color.clone(),fill:fillLight?.color.clone()};
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;
  let composer,bloom,renderPass,outputPass,dead=false;
  const size=new T.Vector2();
  const full=addons?.EffectComposer&&addons?.RenderPass&&addons?.UnrealBloomPass&&addons?.OutputPass;
  if(tier==='high'&&full){
    try{
      renderer.getSize(size);
      composer=new addons.EffectComposer(renderer);composer.setPixelRatio(Math.min(1.25,renderer.getPixelRatio()));
      renderPass=new addons.RenderPass(scene,camera);bloom=new addons.UnrealBloomPass(size,.25,.29,1.08);outputPass=new addons.OutputPass();
      composer.addPass(renderPass);composer.addPass(bloom);composer.addPass(outputPass);composer.setSize(size.x,size.y);
    }catch{
      renderPass?.dispose?.();bloom?.dispose?.();outputPass?.dispose?.();composer?.dispose?.();composer=bloom=renderPass=outputPass=null;
    }
  }
  function setPalette(name){
    if(dead)return;const chosen=Object.hasOwn(PALETTES,name)?name:'sunset',p=PALETTES[chosen];
    renderer.toneMappingExposure=p.exposure;scene.background=new T.Color(p.sky);
    scene.fog?.color.setHex(p.fog);keyLight?.color.setHex(p.key);fillLight?.color.setHex(p.fill);
    if(bloom)[bloom.strength,bloom.radius,bloom.threshold]=bloomSettings[chosen];
  }
  setPalette(palette);
  return {setPalette,get bloomEnabled(){return !!composer&&!dead;},resize(w,h){if(composer&&!dead){composer.setPixelRatio(Math.min(1.25,renderer.getPixelRatio()));composer.setSize(Math.max(1,w),Math.max(1,h));}},render(dt){if(dead)return;if(composer)composer.render(dt);else renderer.render(scene,camera);},dispose(){
    if(dead)return;dead=true;renderPass?.dispose?.();bloom?.dispose?.();outputPass?.dispose?.();composer?.dispose?.();
    renderer.toneMapping=previous.tone;renderer.toneMappingExposure=previous.exposure;renderer.outputColorSpace=previous.space;scene.background=previous.sky;
    if(previous.fog)scene.fog?.color.copy(previous.fog);if(previous.key)keyLight?.color.copy(previous.key);if(previous.fill)fillLight?.color.copy(previous.fill);
  }};
}
