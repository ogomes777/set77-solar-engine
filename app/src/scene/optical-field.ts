/* SET77 optical field — original variable-width luminous ribbons. */
export function paintOptics(ctx:CanvasRenderingContext2D,w:number,h:number,kind:'convergence'|'analytics',p:number,time:number){
  const t=Math.max(0,Math.min(1,p)), a=w/h, s=h/900;
  ctx.setTransform(s,0,0,s,w*.5,h*.5);const W=w/s;
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#03050a';ctx.fillRect(-W/2,-450,W,900);
  const bg=ctx.createRadialGradient(W*.12,90,0,W*.12,90,W*.65);bg.addColorStop(0,'#101320');bg.addColorStop(1,'#03050a');ctx.fillStyle=bg;ctx.fillRect(-W/2,-450,W,900);
  const C=(x:number,y:number)=>[x*W/2,y*450];
  const ease=(x:number)=>x*x*(3-2*x);
  const curve=(pts:number[][],u:number)=>{const q=Math.min(pts.length-1.000001,Math.max(0,u*(pts.length-1))),i=Math.floor(q),v=q-i;const A=pts[Math.max(0,i-1)],B=pts[i],D=pts[i+1],E=pts[Math.min(pts.length-1,i+2)];return [0,1].map(k=>.5*((2*B[k])+(-A[k]+D[k])*v+(2*A[k]-5*B[k]+4*D[k]-E[k])*v*v+(-A[k]+3*B[k]-3*D[k]+E[k])*v*v*v));};
  const draw=(points:number[][],color:string,base:number,tip:number,diagonal=false)=>{
    const N=92,verts:number[][]=[];for(let i=0;i<=N;i++){const u=i/N,pt=curve(points,u),prev=curve(points,Math.max(0,u-.004)),next=curve(points,Math.min(1,u+.004));const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1;const radius=diagonal?base*(.74+.26*Math.sin(Math.PI*u)):tip+(base-tip)*Math.pow(1-u,2.2);verts.push([pt[0],pt[1],-dy/len,dx/len,radius]);}
    function band(mult:number,alpha:number,fill:string){ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();for(let i=0;i<=N;i++){const [x,y,nx,ny,r]=verts[i],d=r*mult; i?ctx.lineTo(x+nx*d,y+ny*d):ctx.moveTo(x+nx*d,y+ny*d);}for(let i=N;i>=0;i--){const [x,y,nx,ny,r]=verts[i],d=r*mult;ctx.lineTo(x-nx*d,y-ny*d);}ctx.closePath();ctx.fill();}
    ctx.globalCompositeOperation='lighter';
    // Wide, low-energy scattering, then a compact bright core. No screen-wide blur.
    ctx.shadowBlur=0;ctx.filter=`blur(${(diagonal?22:29)*s}px)`;band(1.35,.46,color);ctx.filter=`blur(${(diagonal?7:10)*s}px)`;band(.9,.29,color);ctx.filter='none';
    // Smooth emissive cross section; accumulate small increments, not visible contour stripes.
    for(let k=22;k>=1;k--){const r=k/22*1.45;const power=Math.exp(-2.7*r*r);const next=Math.exp(-2.7*Math.pow(r+1.45/22,2));band(r,Math.max(0,power-next)*.72,color);}
    band(.12,.12,color);ctx.globalAlpha=1;
  };
  const wave=.025*Math.sin(time*.9), shift=(ease(t)-.5)*.34;
  if(kind==='convergence'){
    const routes=[
      {c:'#ff5105',r:51,pts:[[-1.35,.98],[-.71,.55],[-.31,.03],[-.35,-.42],[-.49,-.66],[-.34,-.57],[-.09,-.14]]},
      {c:'#ff6b0d',r:45,pts:[[.46,-1.45],[.57,-.82],[.66,-.43],[.46,-.34],[.43,-.57],[.62,-.49],[.25,-.09]]},
      {c:'#00aaf8',r:56,pts:[[-1.38,.43],[-.70,.21],[-.42,-.08],[-.15,-.26],[-.05,-.09],[-.09,.12],[-.015,.01]]},
      {c:'#00d5ff',r:48,pts:[[.96,1.4],[.64,.83],[.24,.46],[.02,.27],[.04,.04],[.13,-.12],[.15,-.18]]}
    ];
    for(let i=0;i<routes.length;i++){const r=routes[i];const pts=r.pts.map(([x,y],j)=>C(x+shift*(1-j/6)+wave*Math.sin(j*.8+i),y+wave*Math.cos(j*.7+i)+.13*Math.sin(t*Math.PI*2+i)*Math.sin(j/6*Math.PI)));draw(pts,r.c,r.r*(.80+.2*Math.min(1,a)),1.4);}
  }else{
    const colors=['#d9501c','#ff9d29','#ffd16b','#00a8e6','#78d6ff','#ff9a28'];
    for(let i=0;i<colors.length;i++){const lane=(i-2.5)*.024,drift=.095*Math.sin(t*2.7)+wave;const pts=[[-1.35,.69],[-.70,.56],[-.26,.51],[.12,.51],[.43,.27],[.64,-.07],[.70,-.55],[.94,-1.3]].map(([x,y],j)=>C(x+drift*(j/7),y+lane*(1+.3*Math.sin(j))+wave));draw(pts,colors[i],i===2?4.7:3.6,1.5,true);}
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.setTransform(1,0,0,1,0,0);
}
