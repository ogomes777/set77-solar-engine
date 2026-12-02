import { CORE_LANGUAGES, CORE_ROWS, HERO_WORDS } from './language-core.ts';
type Locale={id:string;label:string;country:string;flag:string;core?:boolean};
const primary:Locale[]=[
 {id:'pt',label:'Português (Brasil)',country:'BR',flag:'🇧🇷',core:true},
 {id:'en',label:'English',country:'GB',flag:'🇬🇧',core:true},
 {id:'es',label:'Español',country:'ES',flag:'🇪🇸',core:true},
 {id:'it',label:'Italiano',country:'IT',flag:'🇮🇹',core:true},
 {id:'ja',label:'日本語',country:'JP',flag:'🇯🇵',core:true},
 {id:'de',label:'Deutsch',country:'DE',flag:'🇩🇪',core:true},
 {id:'ru',label:'Русский',country:'RU',flag:'🇷🇺',core:true}
];
const extra:Locale[]=[
 {id:'fr',label:'Français',country:'FR',flag:'🇫🇷'},{id:'zh',label:'简体中文',country:'CN',flag:'🇨🇳'},{id:'zh-Hant',label:'繁體中文',country:'TW',flag:'🇹🇼'},
 {id:'ko',label:'한국어',country:'KR',flag:'🇰🇷'},{id:'hi',label:'हिन्दी',country:'IN',flag:'🇮🇳'},{id:'nl',label:'Nederlands',country:'NL',flag:'🇳🇱'},
 {id:'pl',label:'Polski',country:'PL',flag:'🇵🇱'},{id:'sv',label:'Svenska',country:'SE',flag:'🇸🇪'},{id:'da',label:'Dansk',country:'DK',flag:'🇩🇰'},
 {id:'fi',label:'Suomi',country:'FI',flag:'🇫🇮'},{id:'no',label:'Norsk',country:'NO',flag:'🇳🇴'},{id:'tr',label:'Türkçe',country:'TR',flag:'🇹🇷'},
 {id:'uk',label:'Українська',country:'UA',flag:'🇺🇦'},{id:'cs',label:'Čeština',country:'CZ',flag:'🇨🇿'},{id:'ro',label:'Română',country:'RO',flag:'🇷🇴'},
 {id:'el',label:'Ελληνικά',country:'GR',flag:'🇬🇷'},{id:'hu',label:'Magyar',country:'HU',flag:'🇭🇺'},{id:'id',label:'Bahasa Indonesia',country:'ID',flag:'🇮🇩'},
 {id:'vi',label:'Tiếng Việt',country:'VN',flag:'🇻🇳'},{id:'th',label:'ไทย',country:'TH',flag:'🇹🇭'},{id:'ms',label:'Bahasa Melayu',country:'MY',flag:'🇲🇾'},
 {id:'bg',label:'Български',country:'BG',flag:'🇧🇬'},{id:'bn',label:'বাংলা',country:'BD',flag:'🇧🇩'},{id:'hr',label:'Hrvatski',country:'HR',flag:'🇭🇷'}
];
type Session={translate:(text:string)=>Promise<string>;destroy?:()=>void};
type TranslatorOptions={sourceLanguage:string;targetLanguage:string};
type TranslatorAPI={availability:(opts:TranslatorOptions)=>Promise<string>;create:(opts:TranslatorOptions)=>Promise<Session>};
const api=(globalThis as unknown as {Translator?:TranslatorAPI}).Translator;
const dict=new Map(CORE_ROWS.map(row=>[row[0],row]));
let locale='pt';
export function localText(value:string,lang=locale):string{
 const key=value.trim(),index=CORE_LANGUAGES.findIndex(x=>x===lang);
 const row=dict.get(key);
 return row&&index>=0?value.replace(key,()=>row[index+1]):value;
}
const normal=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const attrs=['aria-label','aria-roledescription','title','alt','placeholder'];
const keyForStorage='set77-solar-language-v1';
const messages:Record<string,string[]> = {
 pt:['Idioma','Buscar idioma','Tradução automática disponível','Interface traduzida; textos técnicos podem permanecer em português.','Carregando tradução…'],
 en:['Language','Search language','Automatic translation available','Interface translated; technical text may remain in Portuguese.','Loading translation…'],
 es:['Idioma','Buscar idioma','Traducción automática disponible','Interfaz traducida; los textos técnicos pueden quedar en portugués.','Cargando traducción…'],
 it:['Lingua','Cerca lingua','Traduzione automatica disponibile','Interfaccia tradotta; i testi tecnici possono rimanere in portoghese.','Caricamento traduzione…'],
 ja:['言語','言語を検索','自動翻訳が利用可能','UIを翻訳済み。一部の技術文はポルトガル語のままです。','翻訳を読み込み中…'],
 de:['Sprache','Sprache suchen','Automatische Übersetzung verfügbar','Oberfläche übersetzt; Fachtexte können auf Portugiesisch bleiben.','Übersetzung wird geladen…'],
 ru:['Язык','Поиск языка','Доступен автоматический перевод','Интерфейс переведён; технические тексты могут остаться на португальском.','Загрузка перевода…']
};
export function initLanguage(){
 const toggle=document.querySelector<HTMLButtonElement>('.solar-chapters-toggle');if(!toggle?.parentElement)return;
 const left=document.createElement('div');left.className='solar-nav-left';toggle.before(left);left.append(toggle);
 const root=document.createElement('div');root.className='solar-language';root.dataset.noTranslate='true';root.setAttribute('translate','no');
 root.innerHTML='<button class="solar-language-trigger" type="button" aria-expanded="false" aria-controls="solar-language-menu"><span class="solar-language-code" aria-hidden="true">PT</span><span class="solar-language-flag solar-language-active-flag flag-br" aria-hidden="true">🇧🇷</span></button><div class="solar-language-menu" id="solar-language-menu" hidden><div class="solar-language-head"><strong></strong><button type="button" class="solar-language-close" aria-label="Close">×</button></div><input type="search" class="solar-language-search" autocomplete="off"><div class="solar-language-list"></div><p class="solar-language-status" role="status"></p></div>';
 left.append(root);
 const trigger=root.querySelector<HTMLButtonElement>('.solar-language-trigger')!,menu=root.querySelector<HTMLElement>('.solar-language-menu')!,input=root.querySelector<HTMLInputElement>('.solar-language-search')!,list=root.querySelector<HTMLElement>('.solar-language-list')!,status=root.querySelector<HTMLElement>('.solar-language-status')!;
 let supported=[...primary],checked=false,serial=0,session:Session|undefined;
 const sourceTitle=document.title;
 type Entry={source:string;last:string};
 const originals=new WeakMap<Text,Entry>();
 const attributeOriginals=new WeakMap<Element,Map<string,Entry>>();
 const cache=new Map<string,string>();
 const pending=new Map<string,Promise<string>>();
 let queue:Promise<unknown>=Promise.resolve();
 function auto(value:string,version:number):Promise<string>|undefined{
   const current=session;if(!current||locale==='pt')return;
   const k=locale+'\u0000'+value;
   if(cache.has(k))return Promise.resolve(cache.get(k)!);
   const prev=pending.get(k);if(prev)return prev;
   // Serial translation avoids flooding the device when the film redraws its readouts.
   const job=queue.then(async()=>{if(version!==serial||session!==current)return value;const result=await current.translate(value);if(version===serial&&session===current){if(cache.size>1200)cache.clear();cache.set(k,result);}return result;}).catch(()=>value);
   queue=job;pending.set(k,job);void job.finally(()=>{if(pending.get(k)===job)pending.delete(k);});return job;
 }
 function eligible(value:string){return /[\p{L}]/u.test(value)&&!/^\s*(?:SET77(?: Labs| SOLAR ENGINE| Solar Engine™)?|Solar Engine™|SOLAR ENERGY|BESS|CC|CA|CC \/ CA|3D|2\.5D|[\d\s.,~+%×/–-]+(?:kWp|kWh|kW|Wp|m|h|kWh\/ano|kWh\/mês)?)\s*$/iu.test(value);}
 function exclude(el:Element|null){return !el||!!el.closest('[data-no-translate], [translate="no"], script, style, svg, canvas, textarea, [contenteditable="true"], noscript');}
 function processText(node:Text){
   const el=node.parentElement;if(exclude(el))return;
   const current=node.data;let entry=originals.get(node);
   if(!entry||entry.last!==current){entry={source:current,last:current};originals.set(node,entry);}
   const source=entry.source;
   if(!eligible(source))return;
   const version=serial;
   const commit=(value:string)=>{if(version!==serial||!node.isConnected||node.data!==entry!.last)return;entry!.last=value;if(node.data!==value)node.data=value;if(el?.hasAttribute('data-glow')&&el.childNodes.length===1){el.setAttribute('data-glow',value.trim());if(el.hasAttribute('data-text'))el.setAttribute('data-text',value.trim());}};
   const hero=el?.closest('#t-lugar [data-glow-index]');
   if(hero&&HERO_WORDS[locale]){const word=HERO_WORDS[locale][Number(hero.getAttribute('data-glow-index'))];if(word){commit(word);return;}}
   const direct=localText(source);if(locale==='pt'||direct!==source||dict.has(source.trim())&&CORE_LANGUAGES.some(l=>l===locale)){commit(direct);return;}
   if(!session){commit(source);return;}
   const val=source.trim(),pre=source.slice(0,source.indexOf(val)),post=source.slice(source.indexOf(val)+val.length);
   const ck=locale+'\u0000'+val;if(cache.has(ck)){commit(pre+cache.get(ck)+post);return;}
   void auto(val,version)?.then(t=>commit(pre+t+post));
 }
 function processAttr(el:Element,name:string){
   if(exclude(el)||!el.hasAttribute(name))return;
   const value=el.getAttribute(name)!;if(!eligible(value))return;
   let map=attributeOriginals.get(el);if(!map){map=new Map();attributeOriginals.set(el,map);}
   let entry=map.get(name);if(!entry||entry.last!==value){entry={source:value,last:value};map.set(name,entry);}
   const source=entry.source,version=serial;
   const commit=(next:string)=>{if(version!==serial||!el.isConnected||el.getAttribute(name)!==entry!.last)return;entry!.last=next;if(next!==el.getAttribute(name))el.setAttribute(name,next);};
   const direct=localText(source);if(locale==='pt'||direct!==source||dict.has(source.trim())&&CORE_LANGUAGES.some(l=>l===locale)){commit(direct);return;}
   if(!session){commit(source);return;}
   void auto(source,version)?.then(commit);
 }
 function visit(node:Node){if(node.nodeType===Node.TEXT_NODE){processText(node as Text);return;}if(!(node instanceof Element)||exclude(node))return;for(const a of attrs)processAttr(node,a);const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){return n instanceof Element&&exclude(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});for(let n=walker.nextNode();n;n=walker.nextNode()){if(n instanceof Text)processText(n);else if(n instanceof Element)for(const a of attrs)processAttr(n,a);}}
 const observer=new MutationObserver(records=>{if(locale==='pt')return;for(const r of records){if(r.type==='characterData')processText(r.target as Text);else if(r.type==='attributes'&&r.attributeName)processAttr(r.target as Element,r.attributeName);else for(const n of r.addedNodes)visit(n);}});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
 function refresh(){document.documentElement.lang=locale==='pt'?'pt-BR':locale;document.title=localText(sourceTitle.replace('SET77 Solar Engine — A energia tem uma arquitetura','A energia tem uma arquitetura'))=== 'A energia tem uma arquitetura'&&locale==='pt'?sourceTitle:'SET77 Solar Engine — '+localText('A energia tem uma arquitetura');visit(document.body);document.dispatchEvent(new CustomEvent('solar-language-change',{detail:{locale}}));}
 function render(){const msg=messages[locale]??messages.en;const active=supported.find(x=>x.id===locale)??primary[0];trigger.querySelector('.solar-language-code')!.textContent=locale.toUpperCase();const flag=trigger.querySelector<HTMLElement>('.solar-language-active-flag')!;flag.className='solar-language-flag solar-language-active-flag flag-'+active.country.toLowerCase();flag.textContent=active.flag;trigger.setAttribute('aria-label',msg[0]+': '+(supported.find(x=>x.id===locale)?.label??locale));trigger.title=msg[0];root.querySelector('.solar-language-head strong')!.textContent=msg[0];input.placeholder=msg[1];input.setAttribute('aria-label',msg[1]);const query=normal(input.value);list.replaceChildren(...supported.filter(x=>normal(x.label+' '+x.id+' '+x.country).includes(query)).map(x=>{const b=document.createElement('button');b.type='button';b.className='solar-language-option';b.setAttribute('aria-pressed',String(locale===x.id));b.lang=x.id;const flag=document.createElement('span');flag.className='solar-language-flag flag-'+x.country.toLowerCase();flag.textContent=x.flag;flag.setAttribute('aria-hidden','true');const label=document.createElement('span');label.textContent=x.label;const code=document.createElement('small');code.textContent=x.id.toUpperCase();b.append(flag,label,code);b.addEventListener('click',()=>void choose(x));return b;}));status.textContent=locale==='pt'?'':session?msg[2]:msg[3];}
 function close(focus=false){menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
 async function discover(){if(checked||!api)return;checked=true;const found=await Promise.all(extra.map(async x=>{try{return await api.availability({sourceLanguage:'pt',targetLanguage:x.id})==='unavailable'?null:x;}catch{return null;}}));supported=[...primary,...found.filter((x):x is Locale=>!!x)];render();}
 function open(){if(toggle?.getAttribute('aria-expanded')==='true')toggle.click();menu.hidden=false;trigger.setAttribute('aria-expanded','true');input.value='';render();void discover();input.focus();}
 async function choose(x:Locale){
   const version=++serial;session?.destroy?.();session=undefined;queue=Promise.resolve();pending.clear();
   locale=x.id;try{localStorage.setItem(keyForStorage,locale);}catch{}
   refresh();render();close(true);
   if(locale==='pt'||!api)return;
   try{const opts={sourceLanguage:'pt',targetLanguage:x.id};const availability=await api.availability(opts);if(version!==serial||availability==='unavailable')return;status.textContent=(messages[locale]??messages.en)[4];const next=await api.create(opts);if(version!==serial){next.destroy?.();return;}session=next;refresh();render();}catch{if(version===serial)render();}
 }
 trigger.addEventListener('click',()=>menu.hidden?open():close());
 toggle.addEventListener('click',()=>close());
 root.querySelector('.solar-language-close')!.addEventListener('click',()=>close(true));
 input.addEventListener('input',render);
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();close(true);}else if(e.key==='ArrowDown'&&e.target===input){e.preventDefault();list.querySelector<HTMLElement>('button')?.focus();}});
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target as Node))close();});
 root.addEventListener('focusout',()=>setTimeout(()=>{if(!root.contains(document.activeElement))close();},0));
 try{const stored=localStorage.getItem(keyForStorage);const item=primary.find(x=>x.id===stored);if(item&&item.id!=='pt')void choose(item);}catch{}
 render();
}
