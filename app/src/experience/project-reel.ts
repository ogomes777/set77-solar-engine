/** Reversible scroll reveal and wide elastic dock, with a bounded total width. */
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
 const active=open>=0&&open<n?open:-1;
 const influence=Array.from({length:n},(_,i)=>Number.isFinite(focus)?Math.exp(-Math.pow((i-focus)/.88,2)):0);
 const weights=influence.map(k=>1+1.65*k);
 const total=weights.reduce((a,b)=>a+b,0);
 const full=n===1?available:Math.min(available*.72,Math.max(available*.55,h*.93*1.55));
 const side=(available-full)/Math.max(1,n-1);
 const openHeight=Math.min(h*.94,full/1.55);
 return weights.map((weight,i)=>{
   const selected=i===active;
   const size=active<0?available*weight/total:selected?full:side;
   const tall=active<0?h*(.72+.16*influence[i]):selected?openHeight:Math.min(h*.57,openHeight*.9);
   return {width:size,height:tall,dim:active<0||selected?1:.63,blur:active<0||selected?0:.65,selected};
 });
}

/** Moving to another card restores the elastic hover layout instead of locking it. */
export function reelHoverSelection(open:number,index:number){return index>=0&&index!==open?-1:open;}
