import * as THREE from 'three';
import { industrialCinemaAt, cinemaBlendAt, cinemaOpticsAt, CINEMA_OPTICAL_BUDGET, CINEMA_V5_ORANGE, cinemaClimax, dataLightReveal } from '../experience/industrial-cinema.ts';

/** Dedicated 3D inserts use the same WebGL renderer as the territory. */
export function createLiveCinema(reduced:boolean,quality:'high'|'low'){
  const room=new THREE.Scene(), light=new THREE.Scene();
  room.background=new THREE.Color('#060b12');light.background=new THREE.Color('#080603');
  const cam=new THREE.PerspectiveCamera(48,1,.08,190);
  const unit=new THREE.BoxGeometry(1,1,1);
  const material=(color:string,roughness=.45,metalness=.15)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const dark=material('#111a23',.52,.4),floor=material('#283440',.25,.65),desk=material('#56616d',.38,.45),black=material('#080b10',.48,.2),silver=material('#8996a1',.35,.75);
  const addBox=(parent:THREE.Object3D,mat:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const m=new THREE.Mesh(unit,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  };
  room.add(new THREE.HemisphereLight('#7fa6dc','#343a48',1.1));
  const overhead=new THREE.DirectionalLight('#deebff',2.15);overhead.position.set(-5,8,5);room.add(overhead);
  const blueLamp=new THREE.PointLight('#278eff',115,25,2);blueLamp.position.set(0,3.5,-8);room.add(blueLamp);
  const amberLamp=new THREE.PointLight('#ffbd55',48,19,2);amberLamp.position.set(0,3.9,3);room.add(amberLamp);
  addBox(room,floor,0,-.18,-2,20,.36,30);
  addBox(room,dark,0,3.2,-13,20,6.4,.3);
  for(const x of [-10,10])addBox(room,dark,x,3.2,-2,.3,6.4,24);
  addBox(room,black,0,6.4,-2,20,.2,24);
  for(let i=0;i<8;i++){const z=-12+i*3;
    addBox(room,silver,0,5.8,z,19,.12,.15);
    for(const x of [-6,6])addBox(room,dark,x,5.65,z,3,.16,.35);
  }
  const strip=new THREE.MeshBasicMaterial({color:'#b8daff',toneMapped:false});
  for(let z=-12;z<=11;z+=1.5)addBox(room,strip,0,.012,z,7,.018,.022);
  for(let x=-3;x<=3;x+=1.5)addBox(room,strip,x,.014,-1,.022,.018,24);
  for(const x of [-9.6,9.6])for(let z=-11;z<11;z+=2.4)addBox(room,silver,x,3,z,.16,6,.12);
  // One shared CanvasTexture per wall, actual dashboard data updates at 12 Hz.
  const screen=document.createElement('canvas');screen.width=quality==='high'?2048:1024;screen.height=screen.width/2;
  const ctx=screen.getContext('2d')!;
  const tex=new THREE.CanvasTexture(screen);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;
  const display=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});
  const displayPlane=new THREE.PlaneGeometry(1,1);
  const monitor=(x:number,y:number,z:number,w:number,h:number)=>{
    addBox(room,black,x,y,z-.065,w+.15,h+.15,.15);
    const m=new THREE.Mesh(displayPlane,display);m.scale.set(w,h,1);m.position.set(x,y,z+.025);room.add(m);
  };
  monitor(0,3.45,-12.76,8.6,4.3);
  for(const x of [-6.4,6.4])for(const y of [2.1,4.2])monitor(x,y,-12.65,3.5,1.75);
  for(const side of [-1,1])for(const z of [-6,0,6]){
    const x=side*5.4;addBox(room,desk,x,.92,z,4.6,.16,1.7);
    addBox(room,dark,x,.45,z,4.2,.9,1.35);
    addBox(room,black,x,.13,z-.8,3.9,.26,.16);
    for(const dx of [-1.25,1.25]){
      const panel=new THREE.Group();panel.position.set(x+dx,1.52,z-.6);panel.rotation.x=-.12;room.add(panel);
      addBox(panel,black,0,0,0,1.85,1.02,.13);
      const m=new THREE.Mesh(displayPlane,display);m.scale.set(1.75,.92,1);m.position.z=.074;panel.add(m);
      addBox(room,silver,x+dx,1.06,z-.6,.09,.32,.12);
    }
    // Operator chairs, keyboards and equipment, not a flat illustration.
    addBox(room,black,x,.59,z+1.55,.82,.14,.82);addBox(room,black,x,1.08,z+1.96,.83,.93,.14);
    addBox(room,silver,x,.34,z+1.55,.13,.54,.13);addBox(room,black,x,.10,z+1.55,1.05,.11,.65);
    addBox(room,black,x,1.04,z+.42,1.0,.045,.35);
  }
  let elapsed=0,lastDraw=-1;
  function paintDashboard(){
    const w=screen.width,k=w/1024;ctx.setTransform(k,0,0,k,0,0);
    const phase=elapsed*.25;const solar=143+18*Math.sin(phase),load=91+7*Math.sin(phase+1.3),soc=72+4*Math.sin(phase*.4),grid=Math.max(0,solar-load);
    ctx.fillStyle='#061526';ctx.fillRect(0,0,1024,512);
    ctx.fillStyle='#122a45';ctx.fillRect(0,0,1024,45);
    ctx.font='600 19px system-ui';ctx.fillStyle='#d9edff';ctx.fillText('SET77  /  ENERGY OPERATIONS',24,28);
    ctx.font='11px system-ui';ctx.fillStyle='#76c7ef';ctx.fillText('SIMULAÇÃO • TELEMETRIA ILUSTRATIVA',730,27);
    const metric=(x:number,title:string,value:string)=>{ctx.fillStyle='#10243a';ctx.fillRect(x,62,232,80);ctx.fillStyle='#90bddc';ctx.font='12px system-ui';ctx.fillText(title,x+13,83);ctx.fillStyle='#e8f6ff';ctx.font='bold 27px system-ui';ctx.fillText(value,x+13,118);};
    metric(18,'GERAÇÃO FV',solar.toFixed(1)+' kW');metric(270,'CONSUMO',load.toFixed(1)+' kW');metric(522,'BATERIA',soc.toFixed(1)+' %');metric(774,'EXPORTAÇÃO',grid.toFixed(1)+' kW');
    ctx.fillStyle='#10243a';ctx.fillRect(18,158,665,235);ctx.fillRect(700,158,306,235);
    ctx.strokeStyle='#254464';ctx.lineWidth=1;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(34,184+i*37);ctx.lineTo(667,184+i*37);ctx.stroke();}
    for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(34+i*55,184);ctx.lineTo(34+i*55,370);ctx.stroke();}
    for(const [color,offset,amp] of [['#35c8ff',0,59],['#ffc46c',2,36]] as const){ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=7;ctx.lineWidth=3.1;ctx.beginPath();for(let i=0;i<140;i++){const y=281+offset*23+Math.sin(i*.047+phase+offset)*amp+Math.sin(i*.21+phase)*8;const x=35+i*4.48;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();ctx.shadowBlur=0;}
    ctx.font='12px system-ui';ctx.fillStyle='#a8c8e0';ctx.fillText('GERAÇÃO / CARGA',34,176);
    for(let i=0;i<4;i++){ctx.fillStyle='#83b8da';ctx.fillText('STRING '+(i+1),718,190+i*48);ctx.fillStyle='#1b3d58';ctx.fillRect(718,200+i*48,260,10);ctx.fillStyle='#30baff';ctx.fillRect(718,200+i*48,230+15*Math.sin(phase+i),10);}
    for(let i=0;i<6;i++){ctx.fillStyle='#112b41';ctx.fillRect(18+i*166,411,150,77);ctx.fillStyle='#66dbe8';ctx.font='14px system-ui';ctx.fillText('● ONLINE',30+i*166,435);ctx.fillStyle='#d4e7fc';ctx.font='11px system-ui';ctx.fillText('INVERSOR '+(i+1),30+i*166,459);}
    tex.needsUpdate=true;
  }
  paintDashboard();
  // Preserve the V5 three-dimensional curves, but keep the emitter and optical halo separate.
  // No canvas upload, per-frame geometry rebuild, postprocessing blur or full-screen flare.
  const ribbonRoot=new THREE.Group();light.add(ribbonRoot);
  const budget=CINEMA_OPTICAL_BUDGET[quality];
  const uniforms:Array<{time:{value:number};phase:{value:number};energy:{value:number}}>= [];
  const OPTICAL_INTENSITY=1; // Approved 100% nominal output, no global overexposure.
  const makeRibbon=(root:THREE.Group,points:THREE.Vector3[],color:string,index:number)=>{
    const curve=new THREE.CatmullRomCurve3(points), tint=new THREE.Color(color);
    // V5's fourth, very broad shell was the principal source of milky, overlapping highlights.
    const layers=[[.23,.99,1],[.43,.30,0],[.78,.045,0]];
    for(const [radius,alpha,core] of layers){
      const u={time:{value:0},phase:{value:0},tint:{value:tint},alpha:{value:alpha},core:{value:core},energy:{value:0},lane:{value:index}};
      uniforms.push(u);
      const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,toneMapped:false,
        vertexShader:`
          varying vec2 vUv;varying vec3 vN,vV;varying float vDepth;
          void main(){
            vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);
            vDepth=-p.z;vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader:`
          uniform float time,phase,alpha,core,energy,lane;
          uniform vec3 tint;varying vec2 vUv;varying vec3 vN,vV;varying float vDepth;
          void main(){
            float facing=max(0.,dot(normalize(vN),normalize(vV)));
            // Moving energy packets travel toward the vanishing point even at fixed scroll.
            float wave=.5+.5*sin(vUv.x*76.+time*.55+lane*.85);
            float surge=pow(.5+.5*sin(vUv.x*21.+time*.37+lane*1.31),3.);
            float stream=.5+.5*sin(vUv.x*11.+time*.23+lane*1.2);
            // Keep the light continuous. Long travelling energy crests replace dotted arcade pulses.
            float pulse=.80+.12*stream+.08*wave;
            float nearFade=smoothstep(.16,1.25,vDepth);
            // Stronger color and a clear emitter at the climax, not an expanded blur.
            float profile=mix(pow(facing,2.2)*.78,.94+.06*facing,core);
            float opacity=clamp(alpha*profile*pulse*(1.+energy*(.12+.17*core)+surge*.23*core),0.,1.)
              *mix(nearFade,smoothstep(.075,.25,vDepth),core);
            vec3 col=mix(tint,vec3(1.),core*.075);
            col*=1.+energy*.28+surge*.18;
            // Preserve chroma when a bright crest crosses the camera.
            col/=max(1.,max(col.r,max(col.g,col.b)));
            gl_FragColor=vec4(col,opacity);
            #include <colorspace_fragment>
          }`});
      const radial=quality==='high'?10:6;
      const geo=new THREE.TubeGeometry(curve,budget.segments,radius,radial,false);
      // A continuous optical filament tapers naturally into depth; no constant-width neon pipes.
      const pos=geo.getAttribute('position'), center=new THREE.Vector3(), vertex=new THREE.Vector3();
      for(let ring=0;ring<=budget.segments;ring++){
        const t=ring/budget.segments;curve.getPointAt(t,center);
        const taper=(.16+.84*Math.pow(t,.72))*(.94+.06*Math.sin(t*5+index));
        for(let k=0;k<=radial;k++){const id=ring*(radial+1)+k;vertex.fromBufferAttribute(pos,id).sub(center).multiplyScalar(taper).add(center);pos.setXYZ(id,vertex.x,vertex.y,vertex.z);}
      }
      pos.needsUpdate=true;geo.computeBoundingSphere();
      root.add(new THREE.Mesh(geo,mat));
    }
  };
  // Four distinct, non-repeating trajectories, instead of a symmetric spiral.
  // The far tips converge; the near sections sweep around the first-person viewer.
  const opticalRoutes=[
    {color:CINEMA_V5_ORANGE[0],xy:[[-.55,.75],[-2.9,2.6],[-5.1,1.0],[-2.6,-2.1],[1.9,-2.7],[4.9,-.3],[6.8,3.8]]},
    {color:CINEMA_V5_ORANGE[2],xy:[[.65,1.0],[2.4,2.1],[4.7,.25],[2.1,2.9],[-2.5,3.6],[-5.6,2.0],[-7.1,.1]]},
    {color:'#168fff',xy:[[-.75,-.35],[-3.1,-1.8],[-1.1,-3.6],[3.5,-1.7],[4.9,1.0],[2.1,3.7],[6.5,5.2]]},
    {color:'#29ccff',xy:[[.85,-.7],[3.7,-1.6],[4.3,-3.7],[.8,-3.0],[-3.7,-.8],[-6.0,-2.1],[-8.0,-5.5]]}
  ];
  for(let i=0;i<opticalRoutes.length;i++){
    const route=opticalRoutes[i];
    const points=route.xy.map(([x,y],j)=>{const t=j/(route.xy.length-1);return new THREE.Vector3(x,y,-120+t*150);});
    makeRibbon(ribbonRoot,points,route.color,i);
  }
  // One full-viewport GPU pass for the analytics scene. Coordinates are normalized,
  // so the light always travels from upper right to lower left on any aspect ratio.
  const dataScene=new THREE.Scene(),dataCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const dataUniforms={time:{value:0},reveal:{value:0},aspect:{value:1}};
  const dataMat=new THREE.ShaderMaterial({uniforms:dataUniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform float time,reveal,aspect;varying vec2 vUv;
      // Analytic cross-section: no blur texture, no overdraw from additive meshes.
      vec3 filament(float d,float width,vec3 color,float pulse){
        float x=abs(d)/width;
        float core=exp(-x*x*3.6);
        float body=exp(-x*x*.62);
        float halo=exp(-x*x*.065);
        return color*(core*1.49+body*.43+halo*.085)*pulse;
      }
      void main(){
        vec2 uv=vec2(vUv.x,1.-vUv.y);
        float along=(1.-uv.x+uv.y)*.5;
        float across=uv.x+uv.y-1.;
        float revealMask=1.-smoothstep(reveal-.09,reveal+.10,along);
        revealMask*=smoothstep(0.,.065,reveal);
        float drift=.058*sin(along*6.7-time*1.12)+.021*sin(along*13.-time*.84);
        float sweep=.16*sin(along*3.14159)+drift;
        float aa=max(fwidth(across),.0008);
        float width=max(aa*1.1,.0105*clamp(1./aspect,.65,1.3));
        vec3 color=vec3(.003,.005,.010);
        vec3 energy=vec3(0.);
        for(int i=0;i<6;i++){
          float lane=float(i);
          float offset=(lane-2.5)*.041+.009*sin(lane*2.1);
          float pulse=.84+.16*sin(along*24.-time*5.5+lane*.82);
          float curve=across-sweep-offset-.019*sin(along*5.+lane*.95-time*.62);
          vec3 tint=lane<2.?vec3(1.,.27,.035):lane<4.?vec3(1.,.52,.10):vec3(.025,.43,1.);
          energy+=filament(curve,width*(lane==2.?1.7:1.)*(.65+.35*sin(along*3.14159)),tint,pulse);
        }
        // Controlled highlight compression retains chroma instead of clipping to white.
        energy=energy/(1.+energy*.25);
        color+=energy*revealMask;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`});
  const dataQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dataMat);dataQuad.frustumCulled=false;dataScene.add(dataQuad);
  let T=0;let flowClock=0;let state=industrialCinemaAt(T,reduced);
  function setProgress(t:number){if(t===T)return false;T=t;state=industrialCinemaAt(t,reduced);return true;}
  function tick(dt:number){elapsed+=dt;const energy=cinemaClimax(cinemaOpticsAt(T).progress).energy;
    // Integrate speed over time, avoiding phase jumps when the scroll reverses.
    flowClock+=dt*(15+energy*22);
    if(state.room>.04&&elapsed-lastDraw>.083){lastDraw=elapsed;paintDashboard();}
    for(const u of uniforms){u.time.value=flowClock;u.phase.value=state.progress;u.energy.value=energy*OPTICAL_INTENSITY;}}
  // Blend adjacent real 3D renders in a single compositor. No stills or CSS scene substitutes.
  const targetA=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  const targetB=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  const composite=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const mixUniforms={a:{value:targetA.texture},b:{value:targetB.texture},amount:{value:0},lightSide:{value:0}};
  const mixMat=new THREE.ShaderMaterial({uniforms:mixUniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D a,b;uniform float amount,lightSide;varying vec2 vUv;
      void main(){
        vec3 A=texture2D(a,vUv).rgb,B=texture2D(b,vUv).rgb;
        float k=smoothstep(0.,1.,amount);
        vec3 c=mix(A,B,k);
        // Transition follows local light, not a full-screen artificial wash.
        if(abs(lightSide)>.5){
          vec3 beam=lightSide>0.?B:A,other=lightSide>0.?A:B;
          float w=lightSide>0.?k:1.-k;
          float peak=max(beam.r,max(beam.g,beam.b));
          float highlight=smoothstep(.16,.82,peak);
          float resolved=clamp(w+.18*sin(w*3.14159265)*highlight,0.,1.);
          c=mix(other,beam,resolved);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mixMat);quad.frustumCulled=false;composite.add(quad);
  const size=new THREE.Vector2();
  function renderRoom(renderer:THREE.WebGLRenderer){
    const q=THREE.MathUtils.clamp((state.progress-.63)/.215,0,1);
    cam.position.set(Math.sin(q*Math.PI)*.75,2.4+.22*q,8.5-11.8*q);
    cam.lookAt(0,3.25,-12);renderer.render(room,cam);
  }
  function renderLight(renderer:THREE.WebGLRenderer){
    const {analytics:second,progress:q}=cinemaOpticsAt(T);
    if(second){
      dataUniforms.time.value=elapsed;
      dataUniforms.reveal.value=dataLightReveal(q);
      dataUniforms.aspect.value=cam.aspect;
      renderer.render(dataScene,dataCamera);
      return;
    }
    const climax=cinemaClimax(q);
    const travel=climax.travel;
    // Original V5 spatial flight, acceleration into the final portion.
    cam.position.set(.22*Math.sin(travel*5),.20*Math.cos(travel*6),19-102*travel);
    cam.lookAt(.12*Math.sin(travel*5),.08*Math.cos(travel*6),cam.position.z-16);
    ribbonRoot.rotation.z=Math.sin(travel*3)*.13;
    renderer.render(light,cam);
  }
  function render(renderer:THREE.WebGLRenderer,aspect:number,drawWorld:()=>void){
    const w=cinemaBlendAt(T,reduced);if(w.world>=.99999)return false;
    cam.aspect=aspect;cam.fov=aspect<.9?65:48;cam.updateProjectionMatrix();
    const layers=[{kind:'world',weight:w.world,draw:drawWorld},{kind:'room',weight:w.room,draw:()=>renderRoom(renderer)},{kind:'light',weight:w.light,draw:()=>renderLight(renderer)}].filter(x=>x.weight>.00001);
    // Render the light layer through the same color pipeline even when it is the only shot.
    // This avoids a visible gamma/brightness jump at the first and last transition frames.
    if(layers.length===1&&layers[0].kind!=='light'){layers[0].draw();return true;}
    renderer.getDrawingBufferSize(size);
    const limit=budget.target,ratio=Math.min(1,limit/Math.max(size.x,size.y));
    const width=Math.max(1,Math.round(size.x*ratio)),height=Math.max(1,Math.round(size.y*ratio));
    if(targetA.width!==width||targetA.height!==height){targetA.setSize(width,height);targetB.setSize(width,height);}
    // The timeline guarantees no three-way transition: world/light or light/room.
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(targetA);renderer.clear();layers[0].draw();
      if(layers.length===2){renderer.setRenderTarget(targetB);renderer.clear();layers[1].draw();}
      renderer.setRenderTarget(previous);
      mixUniforms.b.value=layers.length===2?targetB.texture:targetA.texture;
      mixUniforms.amount.value=layers.length===2?layers[1].weight/(layers[0].weight+layers[1].weight):0;
      mixUniforms.lightSide.value=layers.length===2?(layers[1].kind==='light'?1:layers[0].kind==='light'?-1:0):0;
      renderer.render(composite,ortho);
    }finally{renderer.setRenderTarget(previous);}
    return true;
  }
  return {setProgress,tick,render,get worldNeeded(){return cinemaBlendAt(T,reduced).world>.00001},get active(){return !reduced&&cinemaBlendAt(T).world<.99999},dispose(){targetA.dispose();targetB.dispose();quad.geometry.dispose();mixMat.dispose();tex.dispose();dataQuad.geometry.dispose();dataMat.dispose();ribbonRoot.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});}};

}
