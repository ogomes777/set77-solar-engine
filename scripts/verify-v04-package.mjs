import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const root=process.cwd();
const required=['PROMPT_MESTRE_PARA_CLAUDE.txt','CLAUDE_V04_ADDENDUM.md','docs/v04/00_ESTADO_E_ORDEM.md','docs/v04/04_STORYBOARD_FILME_SOLAR.md','docs/v04/10_QUALITY_GATES.md','docs/v04/PROJECT_TRUTH.json','docs/v04/SHOT_REGISTRY_DRAFT.json'];
const errors=[];
for(const file of required){if(!existsSync(join(root,file)))errors.push('MISSING '+file)}
for(const file of ['docs/v04/PROJECT_TRUTH.json','docs/v04/SHOT_REGISTRY_DRAFT.json']){try{JSON.parse(readFileSync(join(root,file),'utf8'))}catch(e){errors.push('INVALID JSON '+file)}}
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('PASS: V0.4 handoff minimal docs + JSON checked; this is NOT a test of the Solar app itself.');
