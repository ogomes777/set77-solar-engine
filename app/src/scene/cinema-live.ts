import * as THREE from 'three';
import { industrialCinemaAt, cinemaBlendAt, cinemaOpticsAt, CINEMA_OPTICAL_BUDGET, CINEMA_V5_ORANGE, cinemaClimax, dataLightReveal, cinemaIgnitionAt, cinemaOverdriveAt } from '../experience/industrial-cinema.ts';

/** Dedicated 3D inserts use the same WebGL renderer as the territory. */
export function createLiveCinema(reduced:boolean,quality:'high'|'low'){
  const room=new THREE.Scene(), light=new THREE.Scene();
  room.background=new THREE.Color('#060b12');light.background=new THREE.Color('#080603');
  const cam=new THREE.PerspectiveCamera(48,1,.08,100);
  const unit=new THREE.BoxGeometry(1,1,1);
  const material=(color:string,roughness=.45,metalness=.15)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const dark=material('#111a23',.52,.4),floor=material('#283440',.25,.65),desk=material('#56616d',.38,.45),black=material('#080b10',.48,.2),silver=material('#8996a1',.35,.75);
  const addBox=(parent:THREE.Object3D,mat:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const m=new THREE.Mesh(unit,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  };
  const ambient=new THREE.HemisphereLight('#7fa6dc','#343a48',.06);room.add(ambient);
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
  const strip=new THREE.MeshBasicMaterial({color:'#030609',toneMapped:false});
  for(let z=-12;z<=11;z+=1.5)addBox(room,strip,0,.012,z,7,.018,.022);
  for(let x=-3;x<=3;x+=1.5)addBox(room,strip,x,.014,-1,.022,.018,24);
  const ceilingStrip=new THREE.MeshBasicMaterial({color:'#030609',toneMapped:false});for(let i=0;i<8;i++)addBox(room,ceilingStrip,0,5.69,-12+i*3,17,.035,.075);
  for(const x of [-9.6,9.6])for(let z=-11;z<11;z+=2.4)addBox(room,silver,x,3,z,.16,6,.12);
  // One shared CanvasTexture per wall, actual dashboard data updates at 12 Hz.
  const screen=document.createElement('canvas');screen.width=quality==='high'?2048:1024;screen.height=screen.width/2;
  const ctx=screen.getContext('2d')!;
  const tex=new THREE.CanvasTexture(screen);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
  const display=new THREE.MeshBasicMaterial({map:tex,color:'#000000',toneMapped:false});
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
    const k=screen.width/1024;ctx.setTransform(k,0,0,k,0,0);
    const phase=elapsed, sample=Math.floor(elapsed*3)/3;
    const solar=143+18*Math.sin(sample*.86)+3*Math.sin(sample*2.1),load=91+7*Math.sin(sample*.71+1.3)+2*Math.sin(sample*1.9),soc=72+4*Math.sin(sample*.24),grid=Math.max(0,solar-load);
    ctx.fillStyle='#06111e';ctx.fillRect(0,0,1024,512);
    ctx.fillStyle='#132b43';ctx.fillRect(0,0,1024,45);
    ctx.font='700 22px system-ui';ctx.fillStyle='#ecf7ff';ctx.fillText('SET77 / ENERGY OPERATIONS',24,30);
    ctx.font='600 13px system-ui';ctx.fillStyle='#83d9ff';ctx.fillText('● SIMULAÇÃO DE TELEMETRIA',760,28);
    const metric=(x:number,title:string,value:string,unit:string,color:string)=>{
      ctx.fillStyle='#102338';ctx.fillRect(x,57,232,99);
      ctx.fillStyle='#9bc8df';ctx.font='600 15px system-ui';ctx.fillText(title,x+13,79);
      ctx.fillStyle=color;ctx.font='800 42px system-ui';ctx.fillText(value,x+13,129);
      const end=x+13+ctx.measureText(value).width;ctx.font='600 18px system-ui';ctx.fillText(unit,end+8,129);
    };
    metric(18,'GERAÇÃO FV',solar.toFixed(1),'kW','#ffd079');metric(270,'CONSUMO',load.toFixed(1),'kW','#8ce4ff');metric(522,'BATERIA',soc.toFixed(1),'%','#b3f7df');metric(774,'EXPORTAÇÃO',grid.toFixed(1),'kW','#e6f3ff');
    ctx.fillStyle='#0c2033';ctx.fillRect(18,169,665,235);ctx.fillRect(700,169,306,235);
    ctx.strokeStyle='#254464';ctx.lineWidth=1;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(55,202+i*36);ctx.lineTo(667,202+i*36);ctx.stroke();}
    for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(55+i*55,202);ctx.lineTo(55+i*55,382);ctx.stroke();}
    ctx.font='12px system-ui';ctx.fillStyle='#a8c8e0';for(let i=0;i<5;i++)ctx.fillText(String(180-i*40),23,207+i*36);
    ctx.font='600 17px system-ui';ctx.fillStyle='#dcefff';ctx.fillText('GERAÇÃO / CARGA',34,191);
    // The traces advance from right to left, with a live endpoint, even at fixed scroll.
    for(const [color,offset,amp] of [['#35c8ff',0,44],['#ffc46c',2,31]] as const){
      ctx.strokeStyle=color;ctx.lineWidth=3.8;ctx.lineJoin='round';ctx.beginPath();let endY=0;
      for(let i=0;i<140;i++){const u=i/139,history=phase-(1-u)*12;const y=278+offset*23+Math.sin(history*1.35+offset)*amp+Math.sin(history*4.3+offset)*9+Math.sin(history*7.1)*3;const x=55+u*612;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);endY=y;}
      ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.arc(667,endY,5,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<4;i++){const n=84+9*Math.sin(sample*.72+i*1.7);ctx.font='600 15px system-ui';ctx.fillStyle='#b0d8ef';ctx.fillText('STRING '+(i+1),718,196+i*49);ctx.font='700 19px system-ui';ctx.fillStyle='#e7f7ff';ctx.fillText(n.toFixed(0)+'%',944,196+i*49);ctx.fillStyle='#1b3d58';ctx.fillRect(718,208+i*49,260,9);ctx.fillStyle='#30baff';ctx.fillRect(718,208+i*49,260*n/100,9);}
    for(let i=0;i<6;i++){ctx.fillStyle='#112b41';ctx.fillRect(18+i*166,419,150,75);ctx.fillStyle='#66dbe8';ctx.font='700 16px system-ui';ctx.fillText('● ONLINE',30+i*166,444);ctx.fillStyle='#d4e7fc';ctx.font='600 16px system-ui';ctx.fillText((21.5+3*Math.sin(sample*.5+i)).toFixed(1)+' kW',30+i*166,477);}
    tex.needsUpdate=true;
  }
  paintDashboard();
  // Preserve the V5 three-dimensional curves, but keep the emitter and optical halo separate.
  // No canvas upload, per-frame geometry rebuild, postprocessing blur or full-screen flare.
  const ribbonRoot=new THREE.Group();light.add(ribbonRoot);
  const budget=CINEMA_OPTICAL_BUDGET[quality];
  const uniforms:Array<{time:{value:number};phase:{value:number};energy:{value:number};entry:{value:number};impact:{value:number};boost:{value:number}}>= [];
  const makeRibbon=(root:THREE.Group,points:THREE.Vector3[],color:string,index:number)=>{
    const curve=new THREE.CatmullRomCurve3(points), tint=new THREE.Color(color);
    // V5's fourth, very broad shell was the principal source of milky, overlapping highlights.
    const layers=[[.085,.98,1],[.18,.39,0],[.34,.065,0]];
    for(const [radius,alpha,core] of layers){
      const u={time:{value:0},phase:{value:0},tint:{value:tint},alpha:{value:alpha},core:{value:core},energy:{value:0},entry:{value:0},impact:{value:0},boost:{value:0},lane:{value:index}};
      uniforms.push(u);
      const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,toneMapped:false,
        vertexShader:`
          uniform float time,lane,energy,entry,impact,boost;
          varying vec2 vUv;varying vec3 vN,vV;varying float vDepth;
          void main(){
            vUv=uv;vec3 pos=position;
            float beat=sin(uv.x*32.+time*.16+lane*1.1);
            pos.xy+=vec2(sin(uv.x*17.+lane+time*.07)*.12,beat*.10+pow(max(beat,0.),9.)*.13)*(1.+energy*.4);
            // At the cable mouth the existing glass paths converge before opening into their original curves.
            float side=smoothstep(-12.,22.,pos.z);
            pos.xy*=mix(1.,.085+side*2.4,entry);
            pos.xy+=vec2(cos(lane*2.399),sin(lane*2.399))*side*impact*.8;
            vec4 p=modelViewMatrix*vec4(pos,1.);
            vDepth=-p.z;vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader:`
          uniform float time,phase,alpha,core,energy,lane,entry,impact,boost;
          uniform vec3 tint;varying vec2 vUv;varying vec3 vN,vV;varying float vDepth;
          void main(){
            float facing=max(0.,dot(normalize(vN),normalize(vV)));
            // Moving energy packets travel toward the vanishing point even at fixed scroll.
            float wave=.5+.5*sin(vUv.x*76.+time+lane*.85);
            float surge=pow(wave,7.);
            float stream=.5+.5*sin(vUv.x*27.+time*.52+lane*1.2);
            float pulse=.72+.18*stream+.10*wave;
            float heartbeat=pow(max(0.,sin(vUv.x*41.+time*.71+lane*1.31)),18.);
            float nearFade=smoothstep(.16,1.25,vDepth);
            // Stronger color and a clear emitter at the climax, not an expanded blur.
            float rim=pow(1.-facing,3.);float profile=mix(.18+.82*pow(facing,1.7),.87+.13*facing,core);
            float opacity=clamp(alpha*profile*pulse*(1.+energy*(.65+.38*core)+surge*.60*core+heartbeat*.38),0.,1.)
              *mix(nearFade,smoothstep(.075,.25,vDepth),core);
            vec3 white=vec3(.94,.98,1.);vec3 hotTint=mix(tint,vec3(1.,.055,.006),entry*.9);vec3 col=mix(hotTint,white,core*(.22+.18*rim)+surge*.09);
            float strike=pow(max(0.,sin(vUv.x*54.+time*.83+lane*2.399)),15.);
            col+=mix(hotTint,white,.65)*strike*(impact*1.6+boost*.8)*core;
            col*=1.+core*(.30+energy*.60+surge*.42)+heartbeat*.25;
            col+=hotTint*rim*.22;
            gl_FragColor=vec4(col,opacity);
            #include <colorspace_fragment>
          }`});
      root.add(new THREE.Mesh(new THREE.TubeGeometry(curve,budget.segments,radius,quality==='high'?8:6,false),mat));
    }
  };
  // Exact V5 path equations and camera flight, with a more restrained orange/cyan palette.
  for(let i=0;i<budget.ribbons;i++){
    const points:THREE.Vector3[]=[];
    const lane=(i%3-1)*.22,angle=i*2.399;
    for(let j=0;j<=40;j++){const t=j/40,z=-120+t*150;
      const x=Math.sin(t*11.8+angle)*((1-t)*3.8+2.4)+lane+t*lane*3;
      const y=Math.cos(t*10.4+angle*.7)*((1-t)*2.1+1.5)+Math.sin(t*16+angle)*.26;
      points.push(new THREE.Vector3(x,y,z));}
    // On low quality keep both cyan paths, not just the warm subset.
    const color=CINEMA_V5_ORANGE[i===5&&quality==='low'?7:i];
    makeRibbon(ribbonRoot,points,color,i);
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
        return (mix(color,vec3(.88,.96,1.),.28)*core*2.12+color*(body*.64+halo*.13))*pulse;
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
          float offset=(lane-2.5)*(.034+.009*sin(along*12.-time*.8+lane*.9));
          float pulse=.75+.32*sin(along*32.-time*8.2+lane*.82);
          float beat=sin(along*27.-time*1.65+lane*1.3);
          float curve=across-sweep-offset-.012*sin(along*8.+lane*.8-time*.62)-.018*sign(beat)*pow(abs(beat),10.);
          vec3 tint=lane<2.?vec3(1.,.27,.035):lane<4.?vec3(1.,.52,.10):vec3(.025,.43,1.);
          energy+=filament(curve,width*(lane==2.?1.5:1.),tint,pulse);
          float split=smoothstep(.1,.35,along)*(1.-smoothstep(.73,.97,along));
          energy+=filament(curve+.021*sin(along*9.+lane-time*.6)*split,width*.52,tint,pulse*.37*split);
        }
        // Controlled highlight compression retains chroma instead of clipping to white.
        energy=energy/(1.+energy*.19);
        color+=energy*revealMask;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`});
  const dataQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dataMat);dataQuad.frustumCulled=false;dataScene.add(dataQuad);
  let T=0;let flowClock=0;let state=industrialCinemaAt(T,reduced);
  function setProgress(t:number){if(t===T)return false;T=t;state=industrialCinemaAt(t,reduced);return true;}
  function tick(dt:number){elapsed+=dt;const energy=cinemaClimax(cinemaOpticsAt(T).progress).energy;
    // Integrate speed over time, avoiding phase jumps when the scroll reverses.
    const od=cinemaOverdriveAt(T,reduced);
    flowClock+=dt*(15+energy*22);
    flowClock+=dt*(od.boost*86+od.impact*25);
    if(cinemaBlendAt(T,reduced).room>.001&&cinemaIgnitionAt(T,reduced).roomScreens>.001&&elapsed-lastDraw>(quality==='high'?1/20:1/12)){lastDraw=elapsed;paintDashboard();}
    for(const u of uniforms){u.time.value=flowClock;u.phase.value=state.progress;u.energy.value=energy;u.entry.value=od.cable;u.impact.value=od.impact;u.boost.value=od.boost;}}
  // Blend adjacent real 3D renders in a single compositor. No stills or CSS scene substitutes.
  const targetA=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  const targetB=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  const composite=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const mixUniforms={a:{value:targetA.texture},b:{value:targetB.texture},amount:{value:0},lightSide:{value:0},roomHandoff:{value:0},focus:{value:1},texel:{value:new THREE.Vector2(1,1)}};
  const mixMat=new THREE.ShaderMaterial({uniforms:mixUniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D a,b;uniform float amount,lightSide,roomHandoff,focus;uniform vec2 texel;varying vec2 vUv;
      void main(){
        vec3 A=texture2D(a,vUv).rgb,B=texture2D(b,vUv).rgb;
        if(roomHandoff>.5){vec2 d=texel*(1.-focus)*6.;vec3 soft=(texture2D(b,vUv+vec2(d.x,0.)).rgb+texture2D(b,vUv-vec2(d.x,0.)).rgb+texture2D(b,vUv+vec2(0.,d.y)).rgb+texture2D(b,vUv-vec2(0.,d.y)).rgb)*.25;B=mix(soft,B,focus);}
        float k=mix(smoothstep(0.,1.,amount),amount,roomHandoff);
        vec3 c=mix(A,B,k);
        // Transition follows local light, not a full-screen artificial wash.
        if(abs(lightSide)>.5){
          vec3 beam=lightSide>0.?B:A,other=lightSide>0.?A:B;
          float w=lightSide>0.?k:1.-k;
          float peak=max(beam.r,max(beam.g,beam.b));
          float highlight=smoothstep(.16,.82,peak);
          float resolved=clamp(w+mix(.18,.065,roomHandoff)*sin(w*3.14159265)*highlight,0.,1.);
          c=mix(other,beam,resolved);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mixMat);quad.frustumCulled=false;composite.add(quad);
  const size=new THREE.Vector2();
  function renderRoom(renderer:THREE.WebGLRenderer){
    const q=THREE.MathUtils.clamp((state.progress-.63)/.215,0,1);
    const power=cinemaIgnitionAt(T,reduced);
    ambient.intensity=.06+1.04*power.roomLights;overhead.intensity=.04+2.11*power.roomLights;
    blueLamp.intensity=115*power.roomLights;amberLamp.intensity=48*power.roomLights;
    strip.color.setRGB(.52*power.roomCircuit,.75*power.roomCircuit, power.roomCircuit);
    ceilingStrip.color.setRGB(.73*power.roomLights,.86*power.roomLights,power.roomLights);
    display.color.setScalar(power.roomScreens);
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
    cam.position.set(.22*Math.sin(travel*5),.20*Math.cos(travel*6),19-122*travel);
    const od=cinemaOverdriveAt(T,reduced);
    cam.fov=(cam.aspect<.9?65:48)+climax.energy*5+od.boost*11-od.cable*8;cam.updateProjectionMatrix();
    cam.lookAt(.12*Math.sin(travel*5),.08*Math.cos(travel*6),cam.position.z-16);
    ribbonRoot.rotation.z=Math.sin(travel*3)*.13+od.boost*.09*Math.sin(travel*8);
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
      mixUniforms.roomHandoff.value=layers.length===2&&layers[1].kind==='room'&&state.progress<.75?1:0;
      mixUniforms.focus.value=cinemaIgnitionAt(T,reduced).focus;mixUniforms.texel.value.set(1/width,1/height);
      renderer.render(composite,ortho);
    }finally{renderer.setRenderTarget(previous);}
    return true;
  }
  return {setProgress,tick,render,get worldNeeded(){return cinemaBlendAt(T,reduced).world>.00001},get active(){return !reduced&&cinemaBlendAt(T).world<.99999},dispose(){targetA.dispose();targetB.dispose();quad.geometry.dispose();mixMat.dispose();tex.dispose();dataQuad.geometry.dispose();dataMat.dispose();ribbonRoot.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});}};

}
