/** Golden Earth: real Natural Earth geography on an OBJ sphere.
 * CPU canvas projects the actual spherical mesh, with a limited render resolution.
 * All rotation, illumination, copy and background are owned by local scroll. */
const rad=Math.PI/180;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export function goldenEarthAt(progress:number,reduced=false){
  const p=reduced?1:clamp(Number.isFinite(progress)?progress:0);
  return {progress:p,longitude:-48+360*p,light:smooth((p-.08)/.80),scale:.94+.06*smooth(p),
    background:smooth(p/.72),first:smooth((p-.05)/.29),second:smooth((p-.19)/.33),
    sweep:150-200*smooth((p-.43)/.43),art:.35+.65*smooth(p/.27)};
}
type Model={vertices:Float32Array;faces:number[][];coasts:number[][];thresholds:Float32Array};
export function parseEarthObj(obj:string):Model{
  const vertices:number[]=[],faces:number[][]=[],coasts:number[][]=[];
  let group='';
  for(const line of obj.split(/\r?\n/)){
    if(line.startsWith('o ')){group=line.slice(2).trim();continue;}
    if(line.startsWith('v ')){const p=line.slice(2).trim().split(/\s+/).map(Number);vertices.push(p[0],p[1],p[2]);continue;}
    if((group==='land_surface'&&line.startsWith('f '))||(group==='coastline'&&line.startsWith('l '))){
      const ids=line.slice(2).trim().split(/\s+/).map(v=>Number(v.split('/')[0])-1);
      if(group==='land_surface')faces.push(ids);else coasts.push(ids);
    }
  }
  const data=new Float32Array(vertices);
  const thresholds=new Float32Array(faces.map((face,i)=>{
    const id=face[0]*3,lon=Math.atan2(data[id],data[id+2])/Math.PI;
    const noise=Math.sin(i*12.9898)*43758.5453;
    return .10+.65*(lon+1)*.5+.15*(noise-Math.floor(noise));
  }));
  if(!faces.length||!coasts.length)throw new Error('Golden Earth OBJ missing geographic geometry');
  return {vertices:data,faces,coasts,thresholds};
}
export function createGoldenEarth(root:HTMLElement,reduced:boolean){
  const canvas=root.querySelector<HTMLCanvasElement>('[data-ge-canvas]')!;
  const ctx=canvas.getContext('2d');
  const stage=root.querySelector<HTMLElement>('.golden-earth-stage')!;
  let model:Model|null=null,loading=false,visible=false,lastProgress=0,last=-1,lastSize=0;
  let projected=new Float32Array(0);
  function load(){
    if(loading||model)return;loading=true;
    fetch('/models/golden-earth.obj').then(r=>{if(!r.ok)throw new Error('OBJ unavailable');return r.text();})
      .then(text=>{model=parseEarthObj(text);projected=new Float32Array(model.vertices.length);if(visible)draw(lastProgress,true);})
      .catch(err=>console.warn('[SET77] Golden Earth:',err));
  }
  function draw(progress:number,force=false){
    lastProgress=progress;const f=goldenEarthAt(progress,reduced);
    root.style.setProperty('--earth-bg',String(f.background));
    root.style.setProperty('--earth-first',String(f.first));
    root.style.setProperty('--earth-second',String(f.second));
    root.style.setProperty('--earth-sweep',f.sweep.toFixed(1)+'%');
    root.style.setProperty('--earth-scale',String(f.scale));
    root.style.setProperty('--earth-art',String(f.art));
    if(!ctx)return;
    const size=Math.max(300,Math.min(900,Math.round(canvas.clientWidth*Math.min(window.devicePixelRatio||1,1.5))));
    const key=Math.round(f.progress*720);
    if(!force&&key===last&&size===lastSize)return;last=key;lastSize=size;
    if(canvas.width!==size){canvas.width=size;canvas.height=size;}
    const c=ctx;c.setTransform(size/640,0,0,size/640,0,0);c.clearRect(0,0,640,640);
    const R=254,cx=320,cy=320;
    const halo=c.createRadialGradient(cx,cy,R*.91,cx,cy,R*1.22);
    halo.addColorStop(0,'rgba(233,167,36,0)');halo.addColorStop(.29,'rgba(255,196,35,'+(.07+.13*f.light)+')');halo.addColorStop(1,'rgba(255,181,22,0)');
    c.fillStyle=halo;c.beginPath();c.arc(cx,cy,R*1.22,0,Math.PI*2);c.fill();
    const ocean=c.createRadialGradient(222,191,20,334,341,312);
    ocean.addColorStop(0,'#4c3514');ocean.addColorStop(.37,'#251909');ocean.addColorStop(.73,'#0d0b08');ocean.addColorStop(1,'#030303');
    c.fillStyle=ocean;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fill();
    c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.clip();
    if(model){
      const a=f.longitude*rad,cs=Math.cos(a),sn=Math.sin(a),ct=Math.cos(-.22),st=Math.sin(-.22);
      const v=model.vertices,p=projected;
      for(let i=0;i<v.length;i+=3){const x=v[i]*cs-v[i+2]*sn,z=v[i+2]*cs+v[i]*sn,y=v[i+1]*ct-z*st; p[i]=cx+R*x;p[i+1]=cy-R*y;p[i+2]=z*ct+v[i+1]*st;}
      const dark=new Path2D(),lit=[new Path2D(),new Path2D(),new Path2D()];
      const drawFace=(path:Path2D,face:number[])=>{const i=face[0]*3;path.moveTo(p[i],p[i+1]);for(let j=1;j<face.length;j++){const k=face[j]*3;path.lineTo(p[k],p[k+1]);}path.closePath();};
      for(let i=0;i<model.faces.length;i++){
        const face=model.faces[i];if(face.some(k=>p[k*3+2]<.015))continue;
        drawFace(dark,face);
        const k=smooth((f.light-model.thresholds[i])/.15);
        if(k>.01)drawFace(lit[Math.min(2,Math.floor(k*3))],face);
      }
      const metal=c.createRadialGradient(212,180,10,335,345,310);
      metal.addColorStop(0,'#a77728');metal.addColorStop(.42,'#704514');metal.addColorStop(.80,'#35230e');metal.addColorStop(1,'#140d06');
      c.fillStyle=metal;c.fill(dark);
      const gold=c.createRadialGradient(218,187,5,343,350,305);
      gold.addColorStop(0,'#fff3b0');gold.addColorStop(.31,'#ffdf48');gold.addColorStop(.62,'#c38a16');gold.addColorStop(.88,'#754006');gold.addColorStop(1,'#372308');
      c.fillStyle=gold;for(let j=0;j<3;j++){c.globalAlpha=(j+1)/3;c.fill(lit[j]);}c.globalAlpha=1;
      // Actual Natural Earth shoreline lines, not invented continent silhouettes.
      c.beginPath();for(const ring of model.coasts){let pen=false;for(const id of ring){const i=id*3;if(p[i+2]<.025){pen=false;continue;}if(!pen)c.moveTo(p[i],p[i+1]);else c.lineTo(p[i],p[i+1]);pen=true;}}
      c.strokeStyle='rgba(255,216,106,'+(.25+.39*f.light)+')';c.lineWidth=.65;c.stroke();
      c.beginPath();for(let i=0;i<model.faces.length;i+=7){
        if(f.light<model.thresholds[i]+.04)continue;const k=model.faces[i][0]*3;if(p[k+2]<.18)continue;
        const x=p[k],y=p[k+1],r=.55+1.15*p[k+2];c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2);
      }c.fillStyle='#fff1aa';c.globalAlpha=.55+.4*f.light;c.fill();c.globalAlpha=1;
    }
    // Soft spherical falloff gives the gold a metallic, dimensional appearance.
    const shadow=c.createLinearGradient(125,132,510,520);shadow.addColorStop(0,'rgba(255,223,123,.08)');shadow.addColorStop(.44,'rgba(0,0,0,0)');shadow.addColorStop(1,'rgba(0,0,0,.76)');c.fillStyle=shadow;c.fillRect(0,0,640,640);c.restore();
    const rim=c.createLinearGradient(150,120,500,520);rim.addColorStop(0,'#ffdf8c');rim.addColorStop(.42,'#936121');rim.addColorStop(.78,'#38220c');rim.addColorStop(1,'#df9a22');c.strokeStyle=rim;c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();
  }
  function paint(enabled:boolean){
    if(!enabled){visible=false;root.dataset.earthPin='start';return false;}
    const r=root.getBoundingClientRect(),h=stage.offsetHeight||window.innerHeight;
    if(r.top<window.innerHeight*2&&r.bottom>0)load();
    const pinned=r.top<=1&&r.bottom>=h-1;
    const pin=pinned?'fixed':r.top>0?'start':'end';
    if(root.dataset.earthPin!==pin)root.dataset.earthPin=pin;
    visible=r.bottom>0&&r.top<window.innerHeight;
    if(!visible)return false;
    const p=clamp(-r.top/Math.max(1,r.height-h));draw(p);
    return pinned&&goldenEarthAt(p,reduced).background>=.999;
  }
  return {paint,get visible(){return visible;}};
}
