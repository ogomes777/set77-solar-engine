/**
 * PLANO DO TERRITÓRIO (V0.6 “Rede Viva”) — puro, sem three, testado em tests/territory.test.ts.
 * Um único mundo contínuo: galpão (origem) → linha CA pela via E-O → subestação → cidade → linha rural → campo.
 * Metros; Y para cima; −Z = norte; sol da tarde a oeste (−X). Dimensões são de representação, não de projeto.
 */
export type Rect = { x0: number; x1: number; z0: number; z1: number };

export const ROAD = Object.freeze({ z0: 40, z1: 52, poleZ: 37 });

/** Subestação de distribuição na borda leste da cidade: ponto de chegada da linha que sai do galpão. */
export const SUBSTATION = Object.freeze({ x: -392, z: 68, w: 26, d: 18 });

/** Cidade: grade ortogonal; a via E-O é a avenida principal. */
export const CITY: Rect = Object.freeze({ x0: -735, x1: -410, z0: -172, z1: 158 });
export const STREET_W = 10;
/** eixos das ruas N-S e E-O (a avenida ocupa ROAD.z0..z1) */
export const CITY_STREETS_X: ReadonlyArray<number> = Object.freeze([-415, -467, -519, -571, -623, -675, -727]);
export const CITY_STREETS_Z: ReadonlyArray<number> = Object.freeze([-168, -116, -64, -12, 104, 156]);

/** Estádio a noroeste: campo E-O, arquibancada elíptica, cobertura com módulos. */
export const STADIUM = Object.freeze({ x: -649, z: -118, inA: 60, inB: 35, outA: 80, outB: 49, roofIn: [64, 38] as const, roofOut: [83, 52] as const, roofY: 25, field: [80, 48] as const });
/** Estacionamento com cobertura fotovoltaica (carport) e recarga, ao lado do estádio. */
export const CARPORT = Object.freeze({ x: -545, z: -90, w: 40, d: 38, rows: 3 });
/** Casa explorável (a mesma linguagem das demais casas, com equipamentos visíveis). */
export const HOUSE = Object.freeze({ x: -446.25, z: 64, w: 9, d: 11, wallH: 3.1, roofH: 2.2 });

/** Posto de combustível com cobertura fotovoltaica e recarga, na entrada da cidade (lado norte da avenida). */
export const POSTO = Object.freeze({ x: -396, z: 22, canopyW: 20, canopyD: 13, storeZ: 4 });

/** Campo a oeste da cidade, depois da linha rural. */
export const AGRO: Rect = Object.freeze({ x0: -1140, x1: -785, z0: -230, z1: 200 });
export const PLANT = Object.freeze({ x0: -1082, x1: -880, z0: -205, z1: -46, rowPitch: 7.2, tableLen: 27.2, tableDepth: 4.56, tiltDeg: 20 });
export const BARN = Object.freeze({ x: -955, z: 112, len: 60, w: 18, eave: 4.2, ridge: 6.6 });
export const PADDOCK: Rect = Object.freeze({ x0: -1015, x1: -895, z0: 78, z1: 168 });
export const FARMHOUSE = Object.freeze({ x: -1050, z: 96 });
export const AIRPORT=Object.freeze({x:-1530,z:-180,scale:1});
export const PORT=Object.freeze({x:-2850,z:0,scale:1});
export const COAST:Rect=Object.freeze({x0:-3350,x1:-1160,z0:-1750,z1:146});
/** Continuous shoreline. Quay stays straight only within the actual port footprint.
 * Outside it, irregular headlands curve into the inland territory. */
export const SEA_LEVEL=-.45;
export function coastalShoreZ(x:number):number{
  const smooth01=(a:number)=>{const t=Math.max(0,Math.min(1,a));return t*t*(3-2*t);};
  const outside=smooth01((Math.abs(x-PORT.x)-365)/180);
  const irregular=outside*(52*Math.sin((x+2850)*.0038)+23*Math.sin((x+2850)*.0093)+8*Math.sin((x+2850)*.021));
  const east=smooth01((x+2450)/450);
  return x>=-2000?1700:146+(1700-146)*east+irregular*(1-east);
}
/** Same shore equation used by the infinite ocean fragment shader. */
export const COAST_GLSL=`
 float shoreZ(float x){
   float outside=smoothstep(0.,1.,(abs(x+2850.)-365.)/180.);
   float irregular=outside*(52.*sin((x+2850.)*.0038)+23.*sin((x+2850.)*.0093)+8.*sin((x+2850.)*.021));
   float east=smoothstep(0.,1.,(x+2450.)/450.);
   return x>=-2000.?1700.:146.+1554.*east+irregular*(1.-east);
 }
`;
export function coastalSeaFloor(x:number,z:number):number|null{
  if(x>-1800)return null;
  const shore=coastalShoreZ(x);
  if(z<shore)return null;
  return SEA_LEVEL-Math.min(18,(z-shore)*.32);
}

/** Linha principal: do galpão até a subestação (postes a cada 46 m, sobre a faixa norte da via). */
export function mainLineXs(): number[] { const xs: number[] = []; for (let x = -56; x >= SUBSTATION.x + 10; x -= 46) xs.push(x); return xs; }
/** Linha rural: da subestação, atravessa a cidade pela avenida e segue até a usina/curral. */
export function ruralLineXs(): number[] { const xs: number[] = []; for (let x = SUBSTATION.x - 14; x >= -960; x -= 40) xs.push(x); return xs; }

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const rectDist = (x: number, z: number, r: Rect) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
export const inRect = (x: number, z: number, r: Rect, pad = 0) => x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;

/** 1 = terreno plano (cidade, campo, corredor da via e da linha); 0 = relevo livre. Transição suave de 90 m. */
export function flatMask(x: number, z: number): number {
  const corridor = x < 60 ? 1 - smooth((Math.abs(z - (ROAD.z0 + ROAD.z1) / 2) - 40) / 70) : 0;
  const city = 1 - smooth(rectDist(x, z, CITY) / 90);
  const agro = 1 - smooth(rectDist(x, z, AGRO) / 90);
  const sub = 1 - smooth((Math.hypot(x - SUBSTATION.x, z - SUBSTATION.z) - 30) / 60);
  const coast=1-smooth(rectDist(x,z,COAST)/90);
  return Math.max(corridor, city, agro, sub,coast);
}
/** Zonas onde a mata distante não pode nascer. */
export function treeBlocked(x: number, z: number): boolean {
  return inRect(x,z,COAST,8) || inRect(x, z, CITY, 12) || inRect(x, z, AGRO, 6) || Math.hypot(x - SUBSTATION.x, z - SUBSTATION.z) < 30 || inRect(x, z, { x0: POSTO.x - 22, x1: POSTO.x + 22, z0: POSTO.storeZ - 14, z1: 40 });
}

/** Ordem de acendimento (0..1) de um ponto da cidade: distância de rede a partir da subestação (Manhattan, como as ruas). */
export function cityOrder(x: number, z: number): number {
  const d = Math.abs(x - SUBSTATION.x) + Math.abs(z - SUBSTATION.z) * 0.85;
  const max = Math.abs(CITY.x0 - SUBSTATION.x) + Math.max(Math.abs(CITY.z0 - SUBSTATION.z), Math.abs(CITY.z1 - SUBSTATION.z)) * 0.85;
  return Math.min(1, d / max);
}
/** Vida (0..1) de um ponto dado o avanço da onda; mesma fórmula do shader (stage). */
export function cityLife(order: number, wave: number): number { return Math.min(1, Math.max(0, (wave * 1.2 - order) / 0.16)); }

/** Zonas exploráveis (contrato único de inspeção). */
export type ZoneId = 'industrial' | 'casa' | 'estadio' | 'carport' | 'posto' | 'usina' | 'curral' | 'aeroporto' | 'porto';
export interface ZoneDef { id: ZoneId; label: string; center: [number, number, number]; view: { pos: [number, number, number]; target: [number, number, number] }; minDist: number; maxDist: number; radius: number }
export const ZONES: Readonly<Record<ZoneId, ZoneDef>> = Object.freeze({
  industrial: { id: 'industrial', label: 'Instalação industrial', center: [0, 0, -4], view: { pos: [-78, 46, 66], target: [-2, 3, -2] }, minDist: 16, maxDist: 175, radius: 46 },
  casa: { id: 'casa', label: 'Mansão solar', center: [HOUSE.x, 4.2, HOUSE.z], view: { pos: [HOUSE.x + 27, 23, HOUSE.z - 32], target: [HOUSE.x, 4.2, HOUSE.z] }, minDist: 10, maxDist: 85, radius: 28 },
  estadio: { id: 'estadio', label: 'Estádio', center: [STADIUM.x, 8, STADIUM.z], view: { pos: [STADIUM.x + 120, 95, STADIUM.z + 120], target: [STADIUM.x, 6, STADIUM.z] }, minDist: 40, maxDist: 320, radius: 70 },
  carport: { id: 'carport', label: 'Carport e recarga', center: [CARPORT.x, 2, CARPORT.z], view: { pos: [CARPORT.x + 34, 22, CARPORT.z + 38], target: [CARPORT.x, 2.2, CARPORT.z] }, minDist: 10, maxDist: 120, radius: 30 },
  posto: { id: 'posto', label: 'Posto com recarga', center: [POSTO.x, 3, POSTO.z - 4], view: { pos: [POSTO.x + 26, 16, POSTO.z + 30], target: [POSTO.x, 3, POSTO.z - 4] }, minDist: 8, maxDist: 110, radius: 30 },
  usina: { id: 'usina', label: 'Usina em solo', center: [(PLANT.x0 + PLANT.x1) / 2, 1, (PLANT.z0 + PLANT.z1) / 2], view: { pos: [-1010, 70, -290], target: [-980, 1, -125] }, minDist: 25, maxDist: 360, radius: 110 },
  aeroporto:{id:'aeroporto',label:'Aeroporto solar',center:[AIRPORT.x,9,AIRPORT.z],view:{pos:[AIRPORT.x+240,155,AIRPORT.z+205],target:[AIRPORT.x+48,6,AIRPORT.z-35]},minDist:35,maxDist:650,radius:420},
  porto:{id:'porto',label:'Porto solar',center:[PORT.x,8,PORT.z],view:{pos:[PORT.x+360,190,PORT.z+345],target:[PORT.x,12,PORT.z+90]},minDist:45,maxDist:800,radius:450},
  curral: { id: 'curral', label: 'Curral solar', center: [BARN.x, 3, BARN.z], view: { pos: [BARN.x + 52, 30, BARN.z - 58], target: [BARN.x, 2.5, BARN.z] }, minDist: 12, maxDist: 180, radius: 55 },
});
/** Zona “natural” de exploração para um ponto do filme (o botão Explorar entra no mundo que está em cena). */
export function zoneForT(T: number): ZoneId {
  if (T < 4.3) return 'industrial';
  if (T < 5.45) return 'casa';
  if (T < 5.7) return 'estadio';
  if (T < 6.0) return 'carport';
  if (T < 6.37) return 'usina';
  if (T < 6.72) return 'curral';
  if (T < 6.88) return 'aeroporto';
  if (T < 7.0) return 'porto';
  return 'industrial';
}

/**
 * Altura mínima da câmera do filme sobre a cidade (evita atravessar prédios — mesma lógica do BUG-01 no telhado).
 * Ruas/avenida: acima de postes e fios; quadras de casas: acima dos telhados; quadras de prédios: acima da torre mais alta (76 m).
 */
export function cityClearance(x: number, z: number): number {
  if (!inRect(x, z, CITY, 4)) return 0;
  const hs = STREET_W / 2 + 1;
  // Descend only within the unobstructed inner ellipse; keep the roof clearance everywhere else.
  if (((x-STADIUM.x)/(STADIUM.inA-6))**2+((z-STADIUM.z)/(STADIUM.inB-6))**2 < 1) return 2.8;
  if (inRect(x, z, { x0: STADIUM.x - STADIUM.roofOut[0], x1: STADIUM.x + STADIUM.roofOut[0], z0: STADIUM.z - STADIUM.roofOut[1], z1: STADIUM.z + STADIUM.roofOut[1] }, 4)) return 34;
  if (z > ROAD.z0 - 7 && z < ROAD.z1 + 7) return 12;
  if (CITY_STREETS_X.some((sx) => Math.abs(x - sx) < hs) || CITY_STREETS_Z.some((sz) => Math.abs(z - sz) < hs)) return 12;
  if (z > ROAD.z1) return 9;
  if (inRect(x, z, { x0: CARPORT.x - CARPORT.w / 2, x1: CARPORT.x + CARPORT.w / 2, z0: CARPORT.z - CARPORT.d / 2, z1: CARPORT.z + CARPORT.d / 2 }, 2)) return 7;
  return 80;
}
/** Onda de energia da cidade ao longo do filme: em repouso na chegada, acende durante “A cidade”, permanece acesa depois. */
export function cityWaveAt(T: number): number { const t = Math.min(1, Math.max(0, (T - 4.95) / 0.9)); return t * t * (3 - 2 * t); }
/** Explosão de luz quando a cidade fecha a conexão (pico em T≈5,86, já à noite); 0 fora da janela. */
export function cityBurstAt(T: number): number { const t = (T - 5.74) / 0.26; return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 2; }
