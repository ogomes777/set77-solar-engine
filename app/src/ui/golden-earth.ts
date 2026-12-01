/** Original SVG reconstruction: hand-drawn geographic masks, not a geographic dataset.
 * All animation follows local scroll; two compact point paths plus sparse grid/routes.
 * No WebGL, timers, textures, external services or reported renewable-generation statistics. */
const rad=Math.PI/180;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export function goldenEarthAt(progress:number,reduced=false){
  const p=reduced?1:clamp(Number.isFinite(progress)?progress:0);
  return {progress:p,longitude:-48+270*p,light:smooth((p-.08)/.80),scale:.92+.08*smooth(p)};
}
type Geo=[number,number];
const land:Geo[][]=[
[[-168,66],[-150,72],[-126,71],[-105,74],[-84,68],[-64,58],[-58,49],[-78,43],[-80,30],[-82,25],[-95,19],[-105,23],[-116,33],[-125,48],[-139,59],[-158,58]],
[[-96,21],[-87,21],[-83,15],[-78,9],[-82,7],[-90,14]],
[[-81,10],[-66,12],[-51,4],[-35,-6],[-39,-21],[-52,-32],[-66,-55],[-73,-49],[-76,-27],[-81,-5]],
[[-73,60],[-50,60],[-22,70],[-25,82],[-58,83],[-71,74]],
[[-10,36],[-9,44],[2,51],[8,58],[20,71],[36,69],[44,56],[30,43],[26,36],[15,37],[4,44]],
[[-17,35],[-5,37],[15,34],[32,31],[36,19],[50,10],[42,-12],[31,-33],[18,-35],[10,-22],[-4,-6],[-16,14]],
[[36,69],[67,75],[99,77],[133,71],[163,66],[179,62],[172,51],[146,43],[130,34],[121,20],[111,8],[103,11],[96,24],[87,22],[81,9],[75,9],[67,25],[52,26],[47,39],[32,42],[38,56]],
[[112,-11],[126,-13],[137,-12],[153,-23],[151,-37],[134,-39],[115,-32]],
[[48,-13],[51,-18],[46,-26],[43,-20]],
[[95,6],[107,1],[113,-7],[105,-7],[97,0]],[[116,7],[126,8],[128,-3],[118,-5]],[[130,-2],[145,-4],[151,-9],[137,-9]],
[[130,32],[142,44],[146,42],[139,33]],[[166,-35],[179,-38],[174,-47],[166,-46]],
[[-180,65],[-170,66],[-170,58],[-180,60]]
];
function inside(x:number,y:number,p:Geo[]){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;}return yes;}
const hash=(x:number,y:number)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v);};
type Dot={x:number;y:number;z:number;threshold:number;hot:boolean};
const vector=(lon:number,lat:number)=>{const l=lon*rad,b=lat*rad;return {x:Math.cos(b)*Math.sin(l),y:Math.sin(b),z:Math.cos(b)*Math.cos(l)};};
let cached:Dot[]|null=null;
function dots(){if(cached)return cached;const out:Dot[]=[];for(let lat=-58;lat<=83;lat+=2.6){const dx=2.6/Math.max(.3,Math.cos(lat*rad));for(let lon=-179;lon<180;lon+=dx){const j=hash(lon,lat),x=lon+(j-.5)*.75,y=lat+(hash(lat,lon)-.5)*.8;if(!land.some(p=>inside(x,y,p)))continue;out.push({...vector(x,y),threshold:clamp(.12+.62*((x+180)/360)+.24*j),hot:j>.88});}}return cached=out;}
const grid=Array.from({length:16},(_,i)=>Array.from({length:73},(_,j)=>i<9?vector(j*5-180,(i-4)*18):vector((i-9)*30-90,j*2.5-90)));
const routes:Geo[][]=[
[[-46,-23],[-10,15],[2,49],[45,24],[78,22],[116,32]],
[[-122,37],[-74,41],[-46,-23]],
[[2,49],[18,-34],[78,22],[138,-27]],
[[116,32],[140,36],[-122,37]]
];
const routeVectors=routes.map(r=>r.map(([x,y])=>vector(x,y)));
export function createGoldenEarth(root:HTMLElement,reduced:boolean){
  const base=root.querySelector<SVGPathElement>('[data-ge-land]')!,lit=root.querySelector<SVGPathElement>('[data-ge-lit]')!,hot=root.querySelector<SVGPathElement>('[data-ge-hot]')!,gr=root.querySelector<SVGPathElement>('[data-ge-grid]')!,links=root.querySelector<SVGPathElement>('[data-ge-routes]')!;
  let last=-1,drawn=false;
  function draw(progress:number){
    const f=goldenEarthAt(progress,reduced),key=Math.round(f.progress*900);if(key===last&&drawn)return;last=key;drawn=true;
    const a=f.longitude*rad,cs=Math.cos(a),sn=Math.sin(a),tilt=-.16,ct=Math.cos(tilt),st=Math.sin(tilt);
    function project(v:{x:number;y:number;z:number}){const x=v.x*cs-v.z*sn,z=v.z*cs+v.x*sn,y=v.y*ct-z*st,depth=z*ct+v.y*st;return {x:320+251*x,y:320-251*y,depth};}
    const dark:string[]=[],gold:string[]=[],bright:string[]=[];
    for(const d of dots()){const v=project(d);if(v.depth<=.015)continue;const x=v.x.toFixed(1),y=v.y.toFixed(1),seg='M'+x+' '+y+'h.12';dark.push(seg);if(f.light>=d.threshold)gold.push(seg);if(d.hot&&f.light>=d.threshold+.08)bright.push(seg);}
    const lines:string[]=[];for(const line of grid){let pen=false;for(const v of line){const p=project(v);if(p.depth<=.015){pen=false;continue;}lines.push((pen?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1));pen=true;}}
    const arcs:string[]=[];if(f.light>.25){for(let i=0;i<routeVectors.length;i++){if(f.light<.25+i*.13)continue;const list=routeVectors[i];for(let j=1;j<list.length;j++){let pen=false;const A=list[j-1],B=list[j];for(let k=0;k<=20;k++){const t=k/20,xx=A.x*(1-t)+B.x*t,yy=A.y*(1-t)+B.y*t,zz=A.z*(1-t)+B.z*t,n=Math.hypot(xx,yy,zz)||1,p=project({x:xx/n,y:yy/n,z:zz/n});if(p.depth<=.025){pen=false;continue;}arcs.push((pen?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1));pen=true;}}}}
    base.setAttribute('d',dark.join(''));lit.setAttribute('d',gold.join(''));hot.setAttribute('d',bright.join(''));gr.setAttribute('d',lines.join(''));links.setAttribute('d',arcs.join(''));
    root.style.setProperty('--earth-progress',String(f.progress));root.style.setProperty('--earth-scale',String(f.scale));
  }
  function paint(enabled:boolean){
    if(!enabled){root.dataset.earthPin='start';return false;}
    const r=root.getBoundingClientRect(),h=root.querySelector<HTMLElement>('.golden-earth-stage')!.offsetHeight||window.innerHeight;
    const pinned=r.top<=0&&r.bottom>=h;
    const pin=pinned?'fixed':r.top>0?'start':'end';
    if(root.dataset.earthPin!==pin)root.dataset.earthPin=pin;
    if(r.bottom<=0||r.top>=window.innerHeight)return false;
    const p=clamp(-r.top/Math.max(1,r.height-h));draw(p);return pinned;
  }
  return {paint};
}
