/** Deterministic scroll and dock geometry; no page-scroll interception. */
const clamp=(x:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
export function reelScroll(top:number,height:number,viewport:number,count:number){
 const h=Math.max(1,viewport);
 const reveal=smooth((h*.89-top)/(h*.46));
 const progress=clamp((h*.25-top)/Math.max(h*.25,height-h*.57));
 return {reveal,focus:progress*Math.max(0,count-1)};
}
export function reelGeometry(count:number,width:number,height:number,focus:number,open:number){
 const n=Math.max(1,count),w=Math.max(1,width),h=Math.max(1,height);
 const gap=Math.min(10,Math.max(3,w/(n*12)));
 const available=Math.max(1,w-gap*(n-1));
 const base=Math.min(w<500?36:60,available/n);
 const active=open>=0&&open<n?open:-1;
 const narrow=Math.min(base,available/(n+1));
 const full=active>=0?Math.min(h*.72*1.5,Math.max(narrow,available-narrow*(n-1))):0;
 const widths=Array.from({length:n},(_,i)=>{
   const influence=Number.isFinite(focus)?Math.exp(-Math.pow((i-focus)/.94,2)):0;
   return active===i?full:active>=0?narrow:base*(1+1.4*influence);
 });
 const sum=widths.reduce((a,b)=>a+b,0),factor=Math.min(1,available/sum);
 return widths.map((size,i)=>{
   const influence=Number.isFinite(focus)?Math.exp(-Math.pow((i-focus)/.94,2)):0;
   const selected=i===active;
   return {width:size*factor,height:selected?Math.min(h*.72,size*factor/1.5):h*.5*(active<0?1+.15*influence:1),dim:active<0||selected?1:.55,blur:active<0||selected?0:1.1,selected};
 });
}
