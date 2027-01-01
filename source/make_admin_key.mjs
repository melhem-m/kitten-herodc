// Makes the scrambled Admin key.   node source/make_admin_key.mjs answers.json out.json
// answers.json = [[every accepted spelling of answer 1],[answer 2],...,[answer 5]]. Keep it private, never commit it.
import {readFileSync,writeFileSync} from 'fs'; import {dirname} from 'path'; import {fileURLToPath} from 'url';
const here=dirname(fileURLToPath(import.meta.url)), S=crypto.subtle, E=new TextEncoder(), [inp=here+'/admin-answers.json',out=here+'/src/admin.json']=process.argv.slice(2);
const fold=new Function(readFileSync(here+'/src/admin.js','utf8').match(/\/\*FOLD\*\/([\s\S]*?)\/\*END\*\//)[1]+';return foldAns;')();
let combos=['']; JSON.parse(readFileSync(inp)).forEach((a,i)=>{ const v=[...new Set(a.map(x=>fold(i,x)))]; combos=combos.flatMap(c=>v.map(x=>c+(i?'|':'')+x)); });
const it=600000, salt=crypto.getRandomValues(new Uint8Array(16)), b64=b=>Buffer.from(b).toString('base64');
const enc=async(k,d)=>{ const iv=crypto.getRandomValues(new Uint8Array(12)); return b64(Buffer.concat([iv,Buffer.from(await S.encrypt({name:'AES-GCM',iv},k,d))])); };
const pair=await S.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']), jwk=await S.exportKey('jwk',pair.privateKey), m=crypto.getRandomValues(new Uint8Array(32)), w=[];
for(const c of combos){ const k=await S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},await S.importKey('raw',E.encode(c),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt']); w.push(await enc(k,m)); }
const k=await enc(await S.importKey('raw',m,'AES-GCM',false,['encrypt']),E.encode(JSON.stringify({kty:'EC',crv:'P-256',x:jwk.x,y:jwk.y,d:jwk.d})));
writeFileSync(out,JSON.stringify({it,salt:b64(salt),x:jwk.x,y:jwk.y,k,w})); console.log(combos.length,'accepted spellings ->',out);
