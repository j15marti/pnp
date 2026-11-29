// node check_cover.js random.dimacs defect-packing.json
// Also accepts the pinned benchmarks.json instead of DIMACS, and higher.tags.json instead of the parent packing.
const fs=require('fs'),crypto=require('crypto');
let raw=fs.readFileSync(process.argv[2],'utf8');if(raw.trimStart().startsWith('{'))raw=JSON.parse(raw).instances.find(x=>x.id==='RANDOM-3CNF-40').dimacs;
if(crypto.createHash('sha256').update(raw).digest('hex')!=='cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67')throw Error('hash');
const C=raw.trim().split('\n').slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
const P=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let G=P.groups;if(!G){G=P.packing.cert.map(g=>g.map(i=>i-1));const used=new Set(G.flat());G=G.concat(C.map((_,i)=>i).filter(i=>!used.has(i)).map(i=>[i]));}
if(G.flat().sort((a,b)=>a-b).some((a,i)=>a!==i)||G.flat().length!==C.length)throw Error('ownership');
let enumerated=0,literals=0;
const T=G.map(ids=>{let V=[...new Set(ids.flatMap(i=>C[i].map(Math.abs)))].sort((a,b)=>a-b);if(V.length>18)throw Error('scope cap');let bits=V.map(v=>1n<<BigInt(v-1)),mask=bits.reduce((a,b)=>a|b,0n),rows=[];
for(let w=0;w<2**V.length;w++){enumerated++;let x=0n;for(let k=0;k<V.length;k++)if(w&(1<<k))x|=bits[k];let ok=true;for(let i of ids){let sat=false;for(let l of C[i]){literals++;if(Boolean(x&(1n<<BigInt(Math.abs(l)-1)))===(l>0))sat=true;}if(!sat){ok=false;break;}}if(ok)rows.push(x);}return {mask,rows};});
const leaves=[[[32,0]],[[32,1],[6,0]],[[32,1],[6,1],[9,0]],[[32,1],[6,1],[9,1]]];
for(let x=0;x<8;x++){let v={32:x&1,6:x>>1&1,9:x>>2&1};if(leaves.filter(p=>p.every(([k,b])=>v[k]===b)).length!==1)throw Error('cover');}
function check(pins){let R=T.map(({mask,rows})=>rows.filter(x=>pins.every(([v,b])=>{let a=1n<<BigInt(v-1);return !(mask&a)||Boolean(x&a)===Boolean(b)})));let visits=0,rounds=0,trace=[];
while(true){rounds++;let old=R.reduce((s,r)=>s+r.length,0);if(R.some(r=>!r.length))return {pins,refuted:true,visits,rounds,trace};
let N=[];for(let i=0;i<R.length;i++){let left=R[i];for(let j=0;j<R.length;j++){if(i===j)continue;let m=T[i].mask&T[j].mask;if(!m)continue;let allowed=new Set(R[j].map(x=>x&m));visits+=R[j].length+left.length;left=left.filter(x=>allowed.has(x&m));if(!left.length)break;}N.push(left);if(!left.length){trace.push([i,0]);return {pins,refuted:true,visits,rounds,trace,empty:G[i].map(x=>x+1)};}if(visits>40000000)return {pins,refuted:false,visits,rounds,cap:true,trace};}
R=N;let now=R.reduce((s,r)=>s+r.length,0);trace.push([old,now]);if(now===old)return {pins,refuted:false,visits,rounds,trace};}}
let results=leaves.map(check);let out={enumerated,literals,rows:T.reduce((s,t)=>s+t.rows.length,0),results,allVerified:results.every(r=>r.refuted)};console.log(JSON.stringify(out,null,2));if(!out.allVerified)process.exitCode=1;
