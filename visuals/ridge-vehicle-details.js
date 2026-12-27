// Optional visual-only overlay for createRidgeVehicleFactory; caller owns factory/materials.
export function createRidgeVehicleDetails(T,lib,{tier='low'}={}){
  const box=new T.BoxGeometry(1,1,1),dummy=new T.Object3D(),active=new Set();
  const accent=new T.MeshStandardMaterial({color:0xffd198,metalness:.23,roughness:.56});
  const dark=lib.surfaces.rubber,metal=lib.surfaces.metal;let dead=false;
  function add(vehicle,{role='player'}={}){
    if(dead)throw new Error('Vehicle detail factory disposed');
    if(!vehicle?.body?.isGroup)throw new TypeError('Expected vehicle factory result');
    const group=new T.Group(), batches=[];vehicle.body.add(group);
    const rib=[[-.44,.904,-.99,.026,.016,.77],[.44,.904,-.99,.026,.016,.77],
      [-.52,.561,-1.775,.32,.034,.03],[.52,.561,-1.775,.32,.034,.03]];
    const trim=[[0,.606,-1.765,.57,.115,.025],[-.822,.65,.36,.015,.075,.39],[.822,.65,.36,.015,.075,.39]];
    const marks=role==='traffic'?[[0,.813,1.47,.36,.035,.03]]:role==='police'?[
      [-.818,.72,.14,.018,.043,.74],[.818,.72,.14,.018,.043,.74]]:[[0,.905,-.88,.08,.022,.74],[0,.853,1.22,.08,.02,.41]];
    if(tier!=='low'){
      for(const side of [-1,1]){
        rib.push([side*.823,.748,.39,.018,.025,.23],[side*.67,.825,1.11,.042,.019,.3]);
        trim.push([side*.36,.913,-1.15,.13,.025,.21],[side*.47,.9,-.52,.041,.026,.31]);
      }
    }
    if(tier==='high'){
      for(let i=0;i<7;i++)rib.push([(i-3)*.083,.606,-1.783,.018,.085,.022]);
      trim.push([-.61,.433,1.78,.15,.073,.14],[.61,.433,1.78,.15,.073,.14]);
      marks.push([-.29,1.335,.3,.051,.02,.8],[.29,1.335,.3,.051,.02,.8]);
    }
    function batch(rows,mat){
      const mesh=new T.InstancedMesh(box,mat,rows.length);rows.forEach(([x,y,z,w,h,d],i)=>{
        dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      });mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);batches.push(mesh);
    }
    batch(rib,metal);batch(trim,dark);batch(marks,accent);
    const handle={group,dispose(){if(!active.delete(handle))return;group.removeFromParent();for(const m of batches)m.dispose();group.clear();}};
    active.add(handle);return handle;
  }
  return {add,dispose(){if(dead)return;dead=true;for(const h of active)h.dispose();box.dispose();accent.dispose();}};
}
