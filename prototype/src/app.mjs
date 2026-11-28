import {ASSUMPTIONS,MODES,estimateSolar,formatNumber,powerFromRange,rangeFromPower,ENERGY_FLOW} from './solar-engine.mjs';
import {SERVICES,CONCEPT_CASES,servicesForCategory,caseById} from './catalog.mjs';
import {DEFAULT_TENANT,validateTenant} from './tenant-config.mjs';
validateTenant(DEFAULT_TENANT);
const $ = (s)=>document.querySelector(s);
const $$ = (s)=>[...document.querySelectorAll(s)];
let mode='residencial',hour=12,capacity=MODES[mode].default,frameId=0,t=0,visible=true;
const canvas=$('#solar-canvas'),ctx=canvas.getContext('2d');
const powerSlider=$('#power-range'), sunSlider=$('#sun-range');
function setMode(next){
 if(!MODES[next])return;mode=next;capacity=MODES[next].default;powerSlider.value=rangeFromPower(mode,capacity);
 $$('[data-mode]').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
 const m=MODES[mode];$('#scene-number').textContent=m.number;$('#scene-name').textContent=m.label;$('#scene-description').textContent=m.description;
 $('#minimum-capacity').textContent=formatNumber(m.min)+' kWp';$('#maximum-capacity').textContent=formatNumber(m.max)+' kWp';updateMetrics();drawScene();
}
function updateMetrics(){const s=estimateSolar(capacity);$('#metric-power').innerHTML=formatNumber(s.capacityKWp,1)+' <span>kWp</span>';$('#metric-year').innerHTML=formatNumber(s.yearlyKWh)+' <span>kWh</span>';$('#metric-panels').innerHTML=formatNumber(s.panelCount)+' <span>un.</span>';$('#capacity-text').textContent=formatNumber(capacity,1)+' kWp';powerSlider.style.setProperty('--fill',powerSlider.value+'%');}
function sceneDimensions(){const box=canvas.getBoundingClientRect();const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.max(400,Math.floor(box.width*dpr));canvas.height=Math.max(270,Math.floor(box.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);return {width:box.width,height:box.height};}
function polygon(points,fill,stroke=null,width=1){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}}
function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function drawScene(){
 if(!canvas||!ctx)return;const w=canvas.clientWidth||900,h=canvas.clientHeight||540;
 ctx.clearRect(0,0,w,h);
 const daylight=Math.max(.12,Math.sin((hour-6)/12*Math.PI));
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,daylight>.55?'#1b3740':'#111b34');sky.addColorStop(.5,daylight>.55?'#2c5249':'#343a47');sky.addColorStop(1,'#122323');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const sunX=w*(.08+(hour-6)/12*.84),sunY=h*(.48-Math.sin((hour-6)/12*Math.PI)*.35);
 const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,w*.3);glow.addColorStop(0,`rgba(240,230,155,${daylight*.22})`);glow.addColorStop(1,'rgba(240,230,155,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);ctx.fillStyle=`rgba(243,239,178,${.3+daylight*.65})`;ctx.beginPath();ctx.arc(sunX,sunY,Math.max(11,w*.018),0,Math.PI*2);ctx.fill();
 for(let i=0;i<20;i++){const y=h*.39+i*i*.0015*h;line(0,y,w,y,`rgba(185,226,197,${.045+(i/20)*.035})`)}
 const sx=Math.min(w*.041,h*.065),sy=sx*.48,ox=w*.49,oy=h*.52;
 const iso=(x,y,z=0)=>[ox+(x-y)*sx,oy+(x+y)*sy-z*sx*1.3];
 // Landscape platform, shadows and road
 polygon([iso(-7,-5),iso(7,-5),iso(7,5),iso(-7,5)],'#213d34','#668576',1);
 polygon([iso(-7,-5),iso(-7,5),iso(-7,5,-.45),iso(-7,-5,-.45)],'#152921');
 polygon([iso(-7,5),iso(7,5),iso(7,5,-.45),iso(-7,5,-.45)],'#152a28');
 for(let i=-6;i<7;i++){line(...iso(i,-5),...iso(i,5),'rgba(156,191,166,.12)')}
 for(let j=-4;j<5;j++){line(...iso(-7,j),...iso(7,j),'rgba(156,191,166,.12)')}
 polygon([iso(-7,3.7),iso(7,3.7),iso(7,5),iso(-7,5)],'#3b4944');
 for(let n=-6;n<7;n+=2){const a=iso(n,4.35),b=iso(n+.7,4.35);line(...a,...b,'rgba(210,231,211,.36)',2)}
 const drawPanel=(x,y,width=1.05,depth=1.25,z=.8)=>{
  const a=iso(x,y,z),b=iso(x+width,y,z),c=iso(x+width,y+depth,z+.13),d=iso(x,y+depth,z+.13),foot=iso(x,y+depth,0);
  line(...d,...foot,'rgba(224,230,219,.31)',1.7);
  polygon([a,b,c,d],daylight>.33?'#184653':'#111f39','rgba(142,209,204,.65)',.8);
  for(let i=1;i<5;i++){const fx=i/5;line(a[0]+(b[0]-a[0])*fx,a[1]+(b[1]-a[1])*fx,d[0]+(c[0]-d[0])*fx,d[1]+(c[1]-d[1])*fx,'rgba(128,190,193,.35)',.6)}
  for(let i=1;i<3;i++){const fy=i/3;line(a[0]+(d[0]-a[0])*fy,a[1]+(d[1]-a[1])*fy,b[0]+(c[0]-b[0])*fy,b[1]+(c[1]-b[1])*fy,'rgba(128,190,193,.35)',.6)}
  if(daylight>.4){polygon([a,b,c,d],`rgba(202,237,150,${daylight*.065+Math.sin(t/30+x)*.015})`)}
 };
 const drawBuilding=(x,y,wide,deep,level=1.8)=>{
  const A=iso(x,y),B=iso(x+wide,y),C=iso(x+wide,y+deep),D=iso(x,y+deep),a=iso(x,y,level),b=iso(x+wide,y,level),c=iso(x+wide,y+deep,level),d=iso(x,y+deep,level);
  polygon([D,C,c,d],'#7c8b84','#b6c4ac',1);polygon([B,C,c,b],'#6d8079','#b4c8ad',1);polygon([A,B,b,a],'#afbeb0','#cad6c5',1);polygon([a,b,c,d],'#d2dacc','#eef2db',1);
  for(let k=0;k<wide;k+=1.2){const p=iso(x+k,y+deep,.62);line(p[0],p[1],p[0]+8,p[1]+3,'rgba(56,84,80,.5)',4)}
  return {a,b,c,d}
 };
 if(mode==='residencial'){
  const b=drawBuilding(-3,-2,5,3.8,2.2);for(let i=0;i<5;i++){const x=-3+i*.91;drawPanel(x,-1.6,.83,1.6,2.4)}
  // satellite unit
  polygon([iso(3,1.7),iso(5,1.7),iso(5,3),iso(3,3)],'#607168');drawBuilding(3.4,1.95,.8,.9,.62);
 }else if(mode==='industrial'){
  drawBuilding(-5,-3,10,5,1.6);
  for(let row=0;row<3;row++)for(let col=0;col<9;col++)drawPanel(-4.8+col*.99,-2.7+row*1.26,.90,1.07,1.8);
  drawBuilding(3.1,2.4,1.5,1.2,1.2);
 }else if(mode==='usina'){
  for(let row=0;row<6;row++)for(let col=0;col<11;col++)drawPanel(-5.8+col*1.05,-4.6+row*1.42,.96,1.1,.65);
  drawBuilding(4.7,3.2,1.1,1,1);
 }else if(mode==='carport'){
  for(let row=0;row<2;row++)for(let col=0;col<6;col++)drawPanel(-5.5+col*1.82,-3+row*3,1.66,1.5,2.2);
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
   const x=-4.8+col*2.4,y=-2.2+row*3,z=.15;
   polygon([iso(x,y,z),iso(x+1.3,y,z),iso(x+1.3,y+.68,z),iso(x,y+.68,z)],'#a8b5ae','#dce7df',1);
   const p=iso(x+.2,y+.3,.5);ctx.fillStyle='#dfebc4';ctx.beginPath();ctx.arc(p[0],p[1],2.2,0,Math.PI*2);ctx.fill();
  }
  drawBuilding(3.8,2.8,.55,.75,1.2);
 }
 // Animated illustrative line connecting the array to output
 const pulse=(t%100)/100;const start=iso(-1,.4,1),end=iso(5.3,4.3,.8);line(...start,...end,'rgba(196,233,130,.38)',1.2);
 const px=start[0]+(end[0]-start[0])*pulse,py=start[1]+(end[1]-start[1])*pulse;ctx.fillStyle='#d4f58d';ctx.beginPath();ctx.arc(px,py,3.2,0,Math.PI*2);ctx.fill();
 const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,'rgba(3,13,13,0)');shade.addColorStop(1,'rgba(3,13,13,.5)');ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 if(hour<=8||hour>=17){ctx.fillStyle='rgba(6,12,22,.17)';ctx.fillRect(0,0,w,h)}
}
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(){if(visible){t++;drawScene()}frameId=window.requestAnimationFrame(loop)}
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$$('[data-solution]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.solution);$('#experiencia').scrollIntoView({behavior:reduce?'instant':'smooth'})}));
powerSlider.addEventListener('input',()=>{capacity=powerFromRange(mode,Number(powerSlider.value));updateMetrics();drawScene()});
sunSlider.addEventListener('input',()=>{hour=Number(sunSlider.value);$('#sun-time').textContent=String(hour).padStart(2,'0')+':00';sunSlider.style.setProperty('--fill',(hour-6)/12*100+'%');drawScene()});
$$('[data-flow]').forEach((b,i)=>b.addEventListener('click',()=>{const key=b.dataset.flow;const data=ENERGY_FLOW[key];$$('[data-flow]').forEach(x=>{x.classList.toggle('is-selected',x===b);x.setAttribute('aria-pressed',String(x===b))});$('#flow-counter').textContent=`COMPONENTE ${String(i+1).padStart(2,'0')} / 04`;$('#flow-heading').textContent=data.title;$('#flow-description').textContent=data.description;}));
const toggle=$('.menu-toggle'),nav=$('#mobile-nav');toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));toggle.textContent=open?'☰':'×';nav.hidden=open});$$('#mobile-nav a').forEach(a=>a.addEventListener('click',()=>{nav.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='☰'}));
$('#briefing-form').addEventListener('submit',event=>{
 event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;
 const payload={schema:'set77.solar-briefing.v1',createdAt:new Date().toISOString(),origin:'SET77 Solar Energy Experience (local demo)',noServerTransmission:true,client:{name:$('#client-name').value.trim(),company:$('#client-company').value.trim(),city:$('#client-city').value.trim(),email:$('#client-email').value.trim()},interest:{mode,illustrativeCapacityKWp:capacity,illustrativeEstimate:estimateSolar(capacity)},notes:'Não constitui orçamento, proposta comercial, previsão garantida ou projeto técnico.'};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='set77-solar-briefing.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);$('#form-feedback').textContent='Briefing gerado para download no seu dispositivo. Sem envio a servidor.';
});

// V0.3 / Serviço e portfólio dirigidos por dados. Conteúdo sempre conceitual.
const atlas=$('#service-atlas-list');
function buildServiceCard(service){
 const article=document.createElement('article');article.className='atlas-item';article.dataset.category=service.category;
 const top=document.createElement('div');top.className='atlas-item-top';
 const number=document.createElement('span');number.textContent=service.number+' / '+service.category.toUpperCase();
 const status=document.createElement('small');status.textContent=service.status==='expansão'?'POSSIBILIDADE FUTURA':'DEMONSTRAÇÃO';
 top.append(number,status);
 const title=document.createElement('h3');title.textContent=service.title;
 const desc=document.createElement('p');desc.textContent=service.description;
 article.append(top,title,desc);
 if(service.scene){const open=document.createElement('button');open.type='button';open.textContent='Explorar cenário ↗';open.className='atlas-open';open.addEventListener('click',()=>{setMode(service.scene);$('#experiencia').scrollIntoView({behavior:reduce?'instant':'smooth'});});article.append(open);}
 else {const label=document.createElement('small');label.className='atlas-no-scene';label.textContent='Módulo conceitual da plataforma';article.append(label);}
 return article;
}
function renderServices(filter='all'){atlas.replaceChildren(...servicesForCategory(filter).map(buildServiceCard));$$('[data-service-filter]').forEach(btn=>{const active=btn.dataset.serviceFilter===filter;btn.classList.toggle('is-active',active);btn.setAttribute('aria-pressed',String(active));});}
$$('[data-service-filter]').forEach(btn=>btn.addEventListener('click',()=>renderServices(btn.dataset.serviceFilter)));
renderServices();
const gallery=$('#concept-cases'),dialog=$('#case-dialog');let selectedCase=null;
function openConcept(id){
 const item=caseById(id);if(!item)return;selectedCase=item;
 $('#case-dialog-kind').textContent=item.kind;$('#case-dialog-title').textContent=item.title;$('#case-dialog-description').textContent=item.summary;
 $('#case-dialog-features').replaceChildren(...item.features.map(value=>{const el=document.createElement('span');el.textContent=value;return el;}));
 if(typeof dialog.showModal==='function')dialog.showModal(); else dialog.setAttribute('open','');
}
for(const item of CONCEPT_CASES){
 const btn=document.createElement('button');btn.type='button';btn.className='concept-case';btn.dataset.scene=item.scene;btn.setAttribute('aria-label',`Abrir estudo demonstrativo: ${item.kind}`);
 const tag=document.createElement('span');tag.className='case-tag';tag.textContent='CONCEITO SET77 / '+item.index;
 const art=document.createElement('span');art.className='case-art';art.setAttribute('aria-hidden','true');
 const description=document.createElement('span');description.className='case-text';const kind=document.createElement('small');kind.textContent=item.kind;
 const title=document.createElement('strong');title.textContent=item.title;
 const arrow=document.createElement('i');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');description.append(kind,title,arrow);
 btn.append(tag,art,description);btn.addEventListener('click',()=>openConcept(item.id));gallery.append(btn);
}
$('.case-close').addEventListener('click',()=>dialog.close?.()??dialog.removeAttribute('open'));
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
$('#case-explore').addEventListener('click',()=>{if(!selectedCase)return;setMode(selectedCase.scene);dialog.close();$('#experiencia').scrollIntoView({behavior:reduce?'instant':'smooth'});});

const visObserver=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;},{rootMargin:'120px'});visObserver.observe($('#experiencia'));
window.addEventListener('resize',()=>{sceneDimensions();drawScene()},{passive:true});
setMode(mode);sunSlider.style.setProperty('--fill','50%');sceneDimensions();drawScene();if(!reduce)loop();
