import * as THREE from 'three';
import { industrialCinemaAt } from '../experience/industrial-cinema.ts';

/** Dedicated 3D inserts use the same WebGL renderer as the territory. */
export function createLiveCinema(reduced:boolean,quality:'high'|'low'){
  const room=new THREE.Scene(), light=new THREE.Scene();
  room.background=new THREE.Color('#050910');light.background=new THREE.Color('#020710');
  const cam=new THREE.PerspectiveCamera(48,1,.08,100);
  const unit=new THREE.BoxGeometry(1,1,1);
  const material=(color:string,roughness=.45,metalness=.15)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const dark=material('#111a23',.52,.4),floor=material('#283440',.25,.65),desk=material('#56616d',.38,.45),black=material('#080b10',.48,.2),silver=material('#8996a1',.35,.75);
  const addBox=(parent:THREE.Object3D,mat:THREE.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const m=new THREE.Mesh(unit,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  };
  room.add(new THREE.HemisphereLight('#7fa6dc','#343a48',1.1));
  const overhead=new THREE.DirectionalLight('#c3e0ff',1.7);overhead.position.set(-5,8,5);room.add(overhead);
  const blueLamp=new THREE.PointLight('#166dff',75,25,2);blueLamp.position.set(0,3.5,-8);room.add(blueLamp);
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
  const screen=document.createElement('canvas');screen.width=quality==='high'?1536:1024;screen.height=screen.width/2;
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
    const w=screen.width,h=screen.height,k=w/1024;ctx.setTransform(k,0,0,k,0,0);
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
    for(const [color,offset,amp] of [['#35c8ff',0,59],['#ffc46c',2,36]] as const){ctx.strokeStyle=color;ctx.lineWidth=2.6;ctx.beginPath();for(let i=0;i<140;i++){const y=281+offset*23+Math.sin(i*.047+phase+offset)*amp+Math.sin(i*.21+phase)*8;const x=35+i*4.48;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
    ctx.font='12px system-ui';ctx.fillStyle='#a8c8e0';ctx.fillText('GERAÇÃO / CARGA',34,176);
    for(let i=0;i<4;i++){ctx.fillStyle='#83b8da';ctx.fillText('STRING '+(i+1),718,190+i*48);ctx.fillStyle='#1b3d58';ctx.fillRect(718,200+i*48,260,10);ctx.fillStyle='#30baff';ctx.fillRect(718,200+i*48,230+15*Math.sin(phase+i),10);}
    for(let i=0;i<6;i++){ctx.fillStyle='#112b41';ctx.fillRect(18+i*166,411,150,77);ctx.fillStyle='#66dbe8';ctx.font='14px system-ui';ctx.fillText('● ONLINE',30+i*166,435);ctx.fillStyle='#d4e7fc';ctx.font='11px system-ui';ctx.fillText('INVERSOR '+(i+1),30+i*166,459);}
    tex.needsUpdate=true;
  }
  paintDashboard();
  // Multi-layer volumetric-looking light filaments: perspective tubes, emissive cores and soft additive shells.
  const ribbonRoot=new THREE.Group();light.add(ribbonRoot);
  const uniforms:Array<{time:{value:number};phase:{value:number}}>= [];
  const segments=quality==='high'?112:64;
  for(let i=0;i<9;i++){
    const orange=i===3||i===4||i===8, color=new THREE.Color(orange?'#ff8d14':i===7?'#fff4dd':'#0bcaff');
    const points:THREE.Vector3[]=[];
    const lane=(i%3-1)*.22,angle=i*2.399;
    for(let j=0;j<=20;j++){const t=j/20,z=-36+t*59;
      const x=Math.sin(t*5.4+angle)*((1-t)*5+1.6)+lane+t*lane*4;
      const y=Math.cos(t*4.8+angle*.7)*((1-t)*2.8+1.1)+Math.sin(t*8+angle)*.25;
      points.push(new THREE.Vector3(x,y,z));}
    const curve=new THREE.CatmullRomCurve3(points);
    for(const [radius,alpha,core] of [[.032,.99,1],[.10,.35,0],[.28,.13,0],[.57,.048,0]] as const){
      const u={time:{value:0},phase:{value:0},tint:{value:color},alpha:{value:alpha},core:{value:core}};uniforms.push(u);
      const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,toneMapped:false,
        vertexShader:'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader:'uniform float time,phase,alpha,core; uniform vec3 tint; varying vec2 vUv; varying vec3 vN,vV; void main(){float facing=pow(max(0.0,dot(normalize(vN),normalize(vV))),2.1);float pulse=.65+.35*sin(vUv.x*39.0-time*5.0+phase*18.0);float a=alpha*(.35+.65*facing)*pulse;vec3 col=mix(tint,vec3(1.0,.98,.91),core*.8);gl_FragColor=vec4(col,a);}'});
      ribbonRoot.add(new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,quality==='high'?8:5,false),mat));
    }
  }
  let T=0;let state=industrialCinemaAt(T,reduced);
  function setProgress(t:number){if(t===T)return false;T=t;state=industrialCinemaAt(t,reduced);return true;}
  function tick(dt:number){elapsed+=dt;if(state.room>.04&&elapsed-lastDraw>.083){lastDraw=elapsed;paintDashboard();}for(const u of uniforms){u.time.value=elapsed;u.phase.value=state.progress;}}
  const kind=()=>state.room>.25&&state.room>=Math.max(state.tunnel,state.dataTunnel)?'room':Math.max(state.tunnel,state.dataTunnel,state.analytics)>.06?'light':null;
  function render(renderer:THREE.WebGLRenderer,aspect:number){
    const k=kind();if(!k)return false;cam.aspect=aspect;cam.fov=aspect<.9?65:48;cam.updateProjectionMatrix();
    const p=state.progress;
    if(k==='room'){const q=THREE.MathUtils.clamp((p-.64)/.2,0,1);cam.position.set(Math.sin(q*Math.PI)*.7,2.25+.15*q,9-6.1*q);cam.lookAt(0,2.8,-12);renderer.render(room,cam);}
    else{const second=p>.77;const q=THREE.MathUtils.clamp(second?(p-.78)/.22:(p-.52)/.17,0,1);
      cam.position.set(.25*Math.sin(q*3),.25*Math.cos(q*4),15-32*q);cam.lookAt(second?1.7:0,second?-.65:0,cam.position.z-9);
      ribbonRoot.rotation.z=second?.38+q*.45:Math.sin(q*2)*.2;renderer.render(light,cam);}
    return true;
  }
  return {setProgress,tick,render,get active(){return !reduced&&kind()!==null}};
}
