/** Full-scale coastal facilities: independent of the gallery's miniature models.
 * Original procedural architecture; illustrative, not an engineering/site plan. */
import * as THREE from 'three';
import * as T from './textures.ts';
import {COAST_GLSL,SEA_LEVEL} from '../experience/territory-plan.ts';
export function buildCoastalWorld(quality:'high'|'low'){
 const airport=new THREE.Group(),port=new THREE.Group();airport.name='full_scale_airport';port.name='full_scale_port';
 const hi=quality==='high',unit=new THREE.BoxGeometry(1,1,1),moving:((t:number)=>void)[]=[];
 const M=(color:number,metalness=.05,roughness=.74)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const white=M(0xe9e9e4,.23,.29),dark=M(0x242c34,.1,.65),steel=M(0x657480,.68,.41),navy=M(0x1d384e,.36,.42),glass=M(0x234759,.5,.18),yellow=M(0xeab646,.18,.52),mark=M(0xedece0),red=M(0x923d30,.25,.55);
 const asphaltTex=T.asphaltSurface(),concreteTex=T.concreteSurface();
 const surface=(tex:ReturnType<typeof T.asphaltSurface>,w:number,d:number)=>{const map=tex.map.clone(),normalMap=tex.normal.clone();map.repeat.set(w/9,d/9);normalMap.repeat.copy(map.repeat);map.needsUpdate=normalMap.needsUpdate=true;return new THREE.MeshStandardMaterial({map,normalMap,normalScale:new THREE.Vector2(.38,.38),roughness:.91});};
 const module=T.moduleTexture();module.wrapS=module.wrapT=THREE.RepeatWrapping;
 const group=(p:THREE.Object3D,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
 const B=(p:THREE.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material)=>{const o=new THREE.Mesh(unit,mat);o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o;};
 const plane=(p:THREE.Object3D,w:number,d:number,x:number,y:number,z:number,mat:THREE.Material)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),mat);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o;};
 const line=(p:THREE.Object3D,a:THREE.Vector3,b:THREE.Vector3,r:number,mat:THREE.Material)=>{const dir=b.clone().sub(a);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),6),mat);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());p.add(o);return o;};
 const roof=(p:THREE.Object3D,x:number,y:number,z:number,w:number,d:number)=>{
   const map=module.clone();map.repeat.set(Math.floor(w/1.14),Math.floor(d/2.28));map.needsUpdate=true;
   plane(p,w,d,x,y,z,new THREE.MeshStandardMaterial({map,metalness:.3,roughness:.25,envMapIntensity:1.3}));
 };
 const building=(p:THREE.Object3D,x:number,z:number,w:number,d:number,h:number,hangar=false)=>{
   const clad=T.claddingTexture();clad.wrapS=clad.wrapT=THREE.RepeatWrapping;clad.repeat.set(w/4,h/4);clad.needsUpdate=true;
   const wall=new THREE.MeshStandardMaterial({map:clad,color:0xbec5c7,metalness:.35,roughness:.55});
   B(p,w,h,d,x,h/2+.4,z,wall);B(p,w+.6,.35,d+.6,x,h+.55,z,steel);
   roof(p,x,h+.77,z,w-2,d-2);
   for(let i=0;i<Math.floor(w/12);i++){const xx=x-w/2+6+i*12;B(p,hangar?10:8,hangar?h*.78:h*.52,.18,xx,hangar?h*.4+.4:h*.55,z+d/2+.15,hangar?dark:glass);if(hangar)for(let j=1;j<5;j++)B(p,9.7,.065,.06,xx,.5+j*h*.13,z+d/2+.26,steel);}
 };
 const sphere=(p:THREE.Object3D,r:number,x:number,y:number,z:number,mat:THREE.Material)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat);o.position.set(x,y,z);p.add(o);return o;};
 const airframe=(p:THREE.Object3D,x:number,z:number,heading:number,scale=1)=>{
   const g=group(p,x,0,z);g.rotation.y=heading;g.scale.setScalar(scale);
   // ~24 m business jet, swept wings, rear-mounted turbofans, tapered fuselage and landing gear.
   const profile=[[-12,0],[-11.65,.28],[-10.6,.85],[-8,1.17],[-4,1.28],[5.9,1.28],[8.6,1.18],[10.5,.78],[11.7,.28],[12,0]].map(([z,r])=>new THREE.Vector2(r,z));
   const fus=new THREE.Mesh(new THREE.LatheGeometry(profile,hi?32:20).rotateX(Math.PI/2),white);fus.position.y=2.9;g.add(fus);
   const canopy=new THREE.Mesh(new THREE.SphereGeometry(1.09,20,12).scale(.89,.53,1.35),glass);canopy.position.set(0,3.37,9.65);g.add(canopy);
   const foil=(parent:THREE.Object3D,pts:number[][],y:number,thickness:number)=>{const sh=new THREE.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:thickness,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:1}),white);o.rotation.x=-Math.PI/2;o.position.y=y;parent.add(o);};
   for(const side of [-1,1]){
     foil(g,[[side*.85,3.1],[side*10.6,-2.2],[side*10.3,-3.2],[side*1.03,-3.8]],2.25,.21);
     foil(g,[[side*.25,-8.5],[side*4.1,-10.6],[side*4,-11.15],[side*.25,-10.9]],5.8,.13);
     const engine=new THREE.Mesh(new THREE.LatheGeometry([[-2,0],[-1.85,.65],[-1.2,.83],[1.3,.83],[1.65,.69],[1.8,.56]].map(([z,r])=>new THREE.Vector2(r,z)),20).rotateX(Math.PI/2),white);engine.position.set(side*1.9,3.1,-6.9);g.add(engine);
     const intake=new THREE.Mesh(new THREE.CylinderGeometry(.59,.59,.1,20).rotateX(Math.PI/2),dark);intake.position.set(side*1.9,3.1,-5.08);g.add(intake);
     const fan=sphere(g,.22,side*1.9,3.1,-5.02,steel);fan.scale.z=.25;
     for(let i=0;i<10;i++){const win=sphere(g,.22,side*1.23,3.35,5.8-i*.94,glass);win.scale.set(.25,.93,1.25);}
     B(g,.045,.105,13.4,side*1.18,2.73,-.4,navy);
     const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,14).rotateZ(Math.PI/2),dark);tyre.position.set(side*2.2,.60,-1.45);g.add(tyre);line(g,new THREE.Vector3(side*2.2,1.05,-1.45),new THREE.Vector3(side*1.25,2.25,-1.45),.10,steel);
   }
   const tail=new THREE.Shape();tail.moveTo(-8.0,0);tail.lineTo(-10.5,3.5);tail.lineTo(-11.6,3.5);tail.lineTo(-11.3,0);tail.closePath();const fin=new THREE.Mesh(new THREE.ExtrudeGeometry(tail,{depth:.18,bevelEnabled:false}),white);fin.rotation.y=-Math.PI/2;fin.position.y=2.9;g.add(fin);
   const nose=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.22,12).rotateZ(Math.PI/2),dark);nose.position.set(0,.42,7.5);g.add(nose);line(g,new THREE.Vector3(0,.73,7.5),new THREE.Vector3(0,1.85,7.5),.09,steel);
   return g;
 };
 const battery=(p:THREE.Object3D,x:number,z:number)=>{B(p,6.06,2.6,2.44,x,1.7,z,white);for(let i=0;i<5;i++)B(p,.86,1.85,.08,x-2.32+i*1.14,1.7,z+1.27,steel);};
 const truck=(p:THREE.Object3D,x:number,z:number)=>{const g=group(p,x,0,z);B(g,2.48,2.7,12.1,0,2.0,-4.3,white);B(g,2.48,2.7,2.4,0,1.95,3.5,navy);B(g,2.18,.9,.11,0,2.54,4.76,glass);B(g,2.45,.22,.12,0,1.1,4.78,steel);for(const xx of [-1.25,1.25])for(const zz of [-8,-6.6,3.4]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.50,.50,.26,12).rotateZ(Math.PI/2),dark);o.position.set(xx,.57,zz);g.add(o);}return g;};
 // Airport: long independent runway, parallel taxiway, apron, terminal and FBO hangars.
 const ar=group(airport),hangars=group(airport),terminal=group(airport),apron=group(airport),bess=group(airport);
 plane(ar,54,1550,-125,.17,-665,surface(asphaltTex,54,1550));
 plane(ar,19,1390,-65,.19,-665,surface(asphaltTex,19,1390));
 plane(ar,75,24,-95,.20,24,surface(asphaltTex,75,24));
 plane(ar,75,24,-95,.20,-1280,surface(asphaltTex,75,24));
 plane(ar,250,212,76,.22,-43,surface(concreteTex,250,212));
 for(let i=0;i<38;i++)B(ar,.65,.035,16,-125,.21,-1410+i*40,mark);
 for(const z of [80,-1410])for(let i=0;i<8;i++)B(ar,3.1,.035,21,-146+i*6,.22,z,mark);
 for(const x of [-150,-100])B(ar,.45,.035,1520,x,.215,-665,mark);
 B(ar,.33,.035,1380,-65,.23,-665,yellow);
 for(let i=0;i<28;i++)B(ar,4,.035,.32,-6+i*7,.255,-40,yellow);
 building(hangars,53,-123,92,52,12,true);building(hangars,159,-123,88,52,12,true);
 building(terminal,91,75,155,35,9);B(terminal,145,5.5,.24,91,4.1,92.8,glass);
 for(let i=0;i<19;i++)B(terminal,.19,6,.32,20+i*7.8,4.1,93.05,steel);
 B(terminal,7,26,7,206,13.4,-78,white);B(terminal,14,4.6,13,206,28,-78,glass);B(terminal,15,.65,14,206,30.6,-78,steel);
 for(let i=0;i<5;i++)battery(bess,158+i*7,103);
 airframe(apron,36,-42,Math.PI/2);airframe(apron,84,-37,-Math.PI/2,.91);
 airframe(apron,142,-41,Math.PI/2,1.08);airframe(apron,183,-3,Math.PI,.87);
 const taxi=airframe(apron,-65,-230,0);moving.push(t=>{taxi.position.z=-240+70*Math.sin(t*.018);taxi.rotation.y=Math.cos(t*.018)>=0?0:Math.PI;});
 // Independent landing and departing flight paths. The landing jet flares before contact and decelerates on the runway.
 const landing=airframe(apron,-125,-580,0),departing=airframe(apron,-255,-175,Math.PI,1.02);
 moving.push(t=>{
   const u=((t+10)%58)/58;
   const a=Math.min(1,u/.65),s=a*a*(3-2*a);
   landing.position.set(-125,.22+Math.max(0,1-s)*96,-830+950*s);
   landing.rotation.x=u<.65?-.032*Math.sin(a*Math.PI):0;
   landing.visible=u<.77;
   const v=((t+4)%52)/52;
   departing.position.set(-255-75*v,42+180*v,-140-1250*v);
   departing.rotation.x=-.095;departing.visible=v<.88;
 });
 const shuttle=truck(apron,179,57);shuttle.rotation.y=Math.PI/2;moving.push(t=>{shuttle.position.x=179+14*Math.sin(t*.095);});
 // Port: proper quay, segregated yard cells and a working crane trolley/hoist.
 const yard=group(port),warehouse=group(port),cargo=group(port),vessels=group(port);
 B(yard,720,2.4,310,0,-.65,-8,M(0xb1b7b7));plane(yard,716,306,0,.58,-8,surface(concreteTex,716,306));
 B(yard,720,4.8,4,0,-.5,145,steel);for(let i=0;i<18;i++)B(yard,1.5,1.4,1.5,-340+i*40,1.2,140,dark);
 building(warehouse,-175,-112,180,64,15);building(warehouse,80,-118,195,55,15);
 for(let i=0;i<6;i++)battery(warehouse,207+i*7,-81);
 const colors=[0x9f4a3b,0x385b79,0xd1b580,0x538074,0x8a8e91].map(c=>M(c,.17,.72));
 // Containers use real dimensions with horizontal/vertical separation. Ribbed normal map, no coincident face meshes.
 const rib=T.ribNormal(20,256);for(const m of colors){m.normalMap=rib;m.normalScale.set(.6,.6);}
 const container=(p:THREE.Object3D,x:number,y:number,z:number,c:number,len=12.06)=>{const o=B(p,len,2.59,2.43,x,y+1.295,z,colors[c%colors.length]);return o;};
 for(let row=0;row<10;row++)for(let col=0;col<12;col++)for(let h=0;h<1+(row*3+col)%4;h++){
   const x=-220+col*14.1,z=-54+row*6.1;container(cargo,x,.65+h*2.68,z,row+col+h);
 }
 for(let i=0;i<8;i++){const t=truck(cargo,90+i*17,53);t.rotation.y=Math.PI/2;}
 const railMat=M(0x444e55,.72,.36);for(const z of [114,136])B(yard,670,.09,.24,0,.65,z,railMat);
 for(let i=0;i<3;i++){
   const x=-210+i*185,crane=group(cargo,x,.65,124);
   for(const a of [-1,1])for(const b of [-1,1]){B(crane,1.25,39,1.25,a*10,19.5,b*8,navy);line(crane,new THREE.Vector3(a*10,6,b*8),new THREE.Vector3(-a*10,27,b*8),.32,steel);}
   B(crane,23,3,19,0,39,0,navy);B(crane,2.5,2.5,68,0,42,15,navy);
   line(crane,new THREE.Vector3(0,44,-15),new THREE.Vector3(0,60,4),.47,steel);line(crane,new THREE.Vector3(0,60,4),new THREE.Vector3(0,44,48),.45,steel);
   const trolley=group(crane,0,39.9,20);B(trolley,3.5,2.2,3.8,0,0,0,yellow);
   const cable=B(trolley,.12,1,.12,0,-8,0,steel),load=group(trolley,0,-16,0);container(load,0,-2.6,0,i+1);B(load,12.2,.22,2.5,0,.18,0,yellow);
   // A slow continuous cycle; cable length follows the load, no teleport or stack intersection.
   moving.push(t=>{const phase=(1-Math.cos(t*.12+i*1.8))*.5;const down=8+phase*13;trolley.position.z=7+41*(1-Math.cos(t*.085+i))*.5;load.position.y=-down;cable.position.y=-down*.5;cable.scale.y=down;});
 }
 const ship=(p:THREE.Object3D,x:number,z:number,L:number,W:number)=>{
   const g=group(p,x,0,z);
   // Longitudinal hull loft with a fine tapered bow and rounded bilges.
   const rings=[[-.5,.035],[-.47,.55],[-.40,.92],[-.27,1],[.26,1],[.40,.83],[.47,.47],[.5,.025]];
   const vert:number[]=[],idx:number[]=[],N=hi?16:12;
   // One closed hull + deck topology, with disjoint triangle groups (no duplicate surface).
   for(const [u,w] of rings)for(let i=0;i<N;i++){const th=i/(N-1)*Math.PI;vert.push(u*L,4.8-10.2*Math.sin(th),Math.cos(th)*W*.5*w);}
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+N;idx.push(a,b,a+1,b,b+1,a+1);}
   for(const j of [0,rings.length-1])for(let i=1;i<N-1;i++)idx.push(j*N,j*N+i,j*N+i+1);
   const hullCount=idx.length;
   for(let j=0;j<rings.length-1;j++){const a=j*N,b=(j+1)*N;idx.push(a,a+N-1,b,b,a+N-1,b+N-1);}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vert,3));geo.setIndex(idx);geo.addGroup(0,hullCount,0);geo.addGroup(hullCount,idx.length-hullCount,1);geo.computeVertexNormals();
   const hullMat=new THREE.MeshStandardMaterial({color:0x213745,metalness:.3,roughness:.48,side:THREE.DoubleSide});const deckMat=red.clone();deckMat.side=THREE.DoubleSide;
   const hull=new THREE.Mesh(geo,[hullMat,deckMat]);g.add(hull);
   // Bridge tiers separated in height; no coplanar facade or deck overlays.
   B(g,24,16,W*.78,-L*.35,12.9,0,white);
   B(g,23.3,2.2,W*.76,-L*.35,22.15,0,glass);
   B(g,24.4,.38,W*.81,-L*.35,23.46,0,steel);
   for(let i=0;i<4;i++)B(g,23.4,.34,W*.81,-L*.35,7.2+i*3.5,0,steel);
   B(g,3,9,3,-L*.35,28,0,steel);B(g,7,5.5,5,-L*.43,8,0,white);
   for(const side of [-1,1])for(let i=0;i<8;i++)B(g,.20,.42,.045,-L*.35-10+i*2.6,21.9,side*(W*.38+.06),steel);
   const cols=Math.floor(L*.62/12.8),rows=Math.floor((W-3)/2.8);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)for(let h=0;h<2+(i+j)%2;h++)container(g,-L*.17+i*12.8,4.9+h*2.68,-(rows-1)*1.4+j*2.8,i+j+h);
   return g;
 };
 const s1=ship(vessels,-112,182,228,32),s2=ship(vessels,171,183,198,29),s3=ship(vessels,-300,415,245,36);
 // Ship in open water: continuous forward travel with wake in the opposite direction.
 const wakeTime={value:0};const wakeMat=new THREE.ShaderMaterial({uniforms:{uTime:wakeTime},transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;void main(){float d=vUv.x;float y=abs(vUv.y-.5);float edge=.035+.40*d;float arms=exp(-pow((y-edge)/(.012+.025*d),2.));float foam=exp(-y*y/(.004+.018*d));float ripple=.48+.52*sin(d*95.-uTime*2.+sin(vUv.y*89.)*1.7);float fade=smoothstep(0.,.035,d)*(1.-smoothstep(.55,1.,d));float alpha=(arms*.64+foam*.26)*ripple*fade;gl_FragColor=vec4(.80,.94,1.,alpha);}`});
 const wake=new THREE.Mesh(new THREE.PlaneGeometry(420,180).rotateX(-Math.PI/2).rotateY(Math.PI),wakeMat);wake.renderOrder=5;const wakeRoot=group(vessels);wake.position.x=-245/2-210;wakeRoot.add(wake);wakeRoot.rotation.y=-.39;
 moving.push(t=>{
   s1.position.y=.13+.10*Math.sin(t*.55);s2.position.y=.11+.09*Math.sin(t*.48+1);
   const travel=Math.min(t,420)*4.6;s3.position.set(-300+travel*.925,.14+.13*Math.sin(t*.49),415+travel*.38);s3.rotation.y=-.39;s3.rotation.z=.0025*Math.sin(t*.7);
   wakeRoot.position.set(s3.position.x,-.16,s3.position.z);wakeTime.value=t;
 });
 // Instanced batches for hundreds of static boxes; animated children retain local transforms.
 function batch(p:THREE.Object3D){const by=new Map<THREE.Material,THREE.Mesh[]>();for(const c of [...p.children])if(c instanceof THREE.Mesh&&c.geometry===unit&&!Array.isArray(c.material)){const a=by.get(c.material)||[];a.push(c);by.set(c.material,a);}for(const [mat,list] of by)if(list.length>3){const im=new THREE.InstancedMesh(unit,mat,list.length);list.forEach((c,i)=>{c.updateMatrix();im.setMatrixAt(i,c.matrix);p.remove(c);});im.receiveShadow=true;p.add(im);}for(const c of [...p.children])if(c instanceof THREE.Group)batch(c);}
 batch(airport);batch(port);
 return {airport,port,airportParts:[ar,hangars,terminal,apron,bess],portParts:[yard,warehouse,cargo,vessels],tick(t:number){for(const fn of moving)fn(t);}};
}
export function createOpenOcean(){
 const time={value:0},sunDir={value:new THREE.Vector3(-.66,.28,.70)},horizon={value:new THREE.Color('#aec9d6')},sunColor={value:new THREE.Color('#fff4d7')},skyTop={value:new THREE.Color('#7098c2')};
 const material=new THREE.ShaderMaterial({
  uniforms:{uTime:time,uSun:sunDir,uHorizon:horizon,uSunColor:sunColor,uTop:skyTop,uSeaLevel:{value:SEA_LEVEL},uInverseProjection:{value:new THREE.Matrix4()},uCameraWorld:{value:new THREE.Matrix4()},uViewProjection:{value:new THREE.Matrix4()}},
  toneMapped:false,depthWrite:true,depthTest:true,side:THREE.DoubleSide,
  vertexShader:`
   varying vec2 vNdc;
   void main(){vNdc=position.xy;gl_Position=vec4(position.xy,0.9999,1.);}
  `,fragmentShader:`
   varying vec2 vNdc;
   uniform float uTime,uSeaLevel;
   uniform vec3 uSun,uHorizon,uSunColor,uTop;
   uniform mat4 uInverseProjection,uCameraWorld,uViewProjection;
   ${COAST_GLSL}
   vec2 wave(vec2 p,vec2 direction,float frequency,float amplitude,float speed){float a=dot(p,direction)*frequency;float footprint=fwidth(a);float band=1.-smoothstep(.42,2.1,footprint);return direction*frequency*amplitude*cos(a-uTime*speed)*band;}
   vec3 skyAt(vec3 ray){
    float h=clamp((ray.y+.015)*3.25,0.,1.);
    vec3 c=mix(uHorizon,uTop,smoothstep(0.,1.,pow(h,.65)));
    float s=max(dot(ray,normalize(uSun)),0.);
    float glow=clamp(1.-uSun.y*2.2,.15,1.)*(uSun.y>-.12?1.:0.);
    c+=uSunColor*(pow(s,9.)*.19+pow(s,72.)*.67+pow(s,1500.)*2.1)*glow;
    if(ray.y<0.)c=mix(c,uHorizon*.7,clamp(-ray.y*3.,0.,1.));return c;
   }
   void main(){
    vec4 view=uInverseProjection*vec4(vNdc,1.,1.);
    vec3 ray=normalize((uCameraWorld*vec4(view.xyz/view.w,0.)).xyz);
    if(ray.y>=-.000001||cameraPosition.y<=uSeaLevel)discard;
    float d=(uSeaLevel-cameraPosition.y)/ray.y;
    if(d<=0.)discard;
    vec3 world=cameraPosition+ray*d;vec2 p=world.xz;
    float shore=shoreZ(p.x);
    // Water extends a little under the shore to avoid a raster seam; the land wins depth.
    if(p.y<shore-3.)discard;
    vec4 clip=uViewProjection*vec4(world,1.);
    if(clip.w<=0.||clip.z<-clip.w)discard;
    // Beyond the camera far clip, only atmospheric ocean remains, at the farthest depth.
    gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,.9999999);
    float detail=1.-smoothstep(250.,1600.,d);
    float swellFade=1.-smoothstep(950.,2900.,d);
    vec2 grad=wave(p,vec2(.86,.51),.075,.70,.71)+wave(p,vec2(-.37,.929),.14,.42,1.04)+wave(p,vec2(.42,-.907),.27,.16,1.36);
    grad+=wave(p,vec2(.98,-.20),.49,.075,1.75)+detail*(wave(p,vec2(.62,.784),1.31,.04,2.6)+wave(p,vec2(-.82,.572),2.21,.023,3.21)+wave(p,vec2(.26,.965),4.15,.011,4.1));
    grad*=swellFade;
    vec3 n=normalize(vec3(-grad.x,1.,-grad.y)),v=-ray;
    float fres=.025+.975*pow(1.-max(dot(n,v),0.),5.);
    vec3 reflected=reflect(ray,n);vec3 sky=skyAt(normalize(vec3(reflected.x,max(.015,reflected.y),reflected.z)));
    float variation=.5+.5*sin(dot(p,vec2(.021,.016))+sin(dot(p,vec2(-.037,.041)))*1.7-uTime*.16)*swellFade;
    vec3 water=mix(vec3(.009,.045,.078),vec3(.018,.105,.146),variation);
    float glint=pow(max(dot(reflect(-normalize(uSun),n),v),0.),170.);
    float broad=pow(max(dot(reflect(-normalize(uSun),n),v),0.),24.);
    float crest=pow(max(0.,dot(grad,vec2(.8,.6))-.095)*3.8,2.)*detail;
    float beach=(1.-smoothstep(1.,11.,p.y-shore))*smoothstep(365.,410.,abs(p.x+2850.));
    float foam=beach*(.15+.18*sin(p.x*.27+p.y*.65-uTime*1.4));
    vec3 col=mix(water,sky,fres)+uSunColor*(glint*1.15+broad*.13)+vec3(.32,.46,.50)*min(.24,crest)+vec3(.62,.72,.74)*max(0.,foam);
    // Exact same sky gradient at the horizon; no distant edge, even beyond camera far.
    col=mix(col,skyAt(ray),smoothstep(1200.,8500.,d));
    // No wave contrast can survive the atmospheric horizon or pixel footprint.
    col=mix(col,skyAt(ray),smoothstep(2600.,4500.,d));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
 sea.frustumCulled=false;sea.renderOrder=-1;sea.name='infinite_ray_ocean';
 sea.onBeforeRender=(_renderer,_scene,camera)=>{
   material.uniforms.uInverseProjection.value.copy(camera.projectionMatrixInverse);
   material.uniforms.uCameraWorld.value.copy(camera.matrixWorld);
   material.uniforms.uViewProjection.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 };
 return {sea,tick(t:number){time.value=t;},light(dir:THREE.Vector3,sky:THREE.Color,sun:THREE.Color,top:THREE.Color){sunDir.value.copy(dir);horizon.value.copy(sky);sunColor.value.copy(sun);skyTop.value.copy(top);}};
}
