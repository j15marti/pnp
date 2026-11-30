// Reproduce guarded-cycle-grid roots, SCC certificate, unit residual and small exact histogram.
const assert=(b,m)=>{if(!b)throw Error(m)};
function gen(L){const g=L*L,n=6*g,v=(i,j)=>6*i+j+1,F=[];for(let i=0;i<g;i++)for(let j=0;j<6;j++)F.push([v(i,j),-v(i,(j+1)%6),-v((i+1)%g,j)]);for(let i=0;i<g;i++)F.push([v(i,0),v(i,1),v(i,2)]);for(let i=0;i<g;i++)F.push([v(i,3),v((i+L)%g,4),v(i,5)]);return {n,F}}
function check(L){const {n,F}=gen(L),g=L*L,p=6*L+1;let deg=Array.from({length:n+1},()=>[0,0]),seen=new Set(),dep=new Map(),triples=[];
for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"unique");seen.add(key);for(let l of c)deg[Math.abs(l)][+(l<0)]++;let pos=c.filter(l=>l>0);if(pos.length===1){assert(!dep.has(pos[0]),"unique owner");dep.set(pos[0],c.filter(l=>l<0).map(l=>-l))}else {assert(pos.length===3,"anchor");triples.push(pos)}}
assert(deg.slice(1).every(d=>d[0]===2&&d[1]===2)&&3*F.length===4*n,"balance");
// independently check the SCC certificate with explicit block IDs and topological order.
// This is a verifier; the report's source-only acquirer uses ordinary SCC computation.
let owner=v=>Math.floor((v-1)/6),tset=new Set(triples.map(t=>t.slice().sort((a,b)=>a-b).join(",")));
for(let i=1;i<g;i++){let S=Array.from({length:6},(_,j)=>6*i+j+1),cur=S[0],vis=new Set();for(let k=0;k<6;k++){assert(!vis.has(cur),"cycle");vis.add(cur);let live=dep.get(cur).filter(v=>owner(v)>0);assert(live.every(v=>owner(v)>=i),"topological");let ins=live.filter(v=>owner(v)===i);assert(ins.length===1,"one internal successor");cur=ins[0]}assert(cur===S[0]&&tset.has(S.slice(0,3).join(",")),"blocked cycle")}
let arms=[];for(let b of [1,0]){let G=new Map(Array.from({length:6},(_,i)=>[i+1,1]));G.set(p,b);let R=F.filter(c=>!c.some(l=>G.has(Math.abs(l))&&G.get(Math.abs(l))===+(l>0))).map(c=>c.filter(l=>!G.has(Math.abs(l))));assert(R.every(c=>c.length>=2),"unit closure");
const E=x=>F.reduce((z,c)=>z+ +!c.some(l=>x(Math.abs(l))===+(l>0)),0);assert(E(v=>v===p?b:1)===1-b,"near witness");
let pairs=new Set();for(let c of R)for(let a=0;a<c.length;a++)for(let z=a+1;z<c.length;z++){let u=Math.abs(c[a]),v=Math.abs(c[z]);pairs.add(Math.min(u,v)+":"+Math.max(u,v))}
const has=(u,v)=>pairs.has(Math.min(u,v)+":"+Math.max(u,v));for(let i=2*L;i<g;i++){for(let j=0;j<6;j++)assert(has(6*i+j+1,6*i+(j+1)%6+1),"block connectivity");if(i%L<L-1)assert(has(6*i+1,6*(i+1)+1),"horizontal");if(i+L<g)assert(has(6*i+4,6*(i+L)+5),"vertical")}
let hist=null;if(L===2){hist=Array(F.length+1).fill(0);let free=Array.from({length:n},(_,i)=>i+1).filter(v=>!G.has(v)),idx=new Map(free.map((v,i)=>[v,i]));for(let a=0;a<2**free.length;a++)hist[E(v=>G.has(v)?G.get(v):(a>>idx.get(v))&1)]++;assert(hist[0]===b&&hist.findIndex(x=>x>0)===1-b,"exact small count")}
arms.push({b,residual:R.length,hist})}
let raw="p cnf "+n+" "+F.length+"\n"+F.map(c=>c.join(" ")+" 0\n").join("");return {L,n,m:F.length,N:8*raw.length,arms}}
function run(){return [2,3,4,5,8,12,16,24,32].map(check)}
if(typeof module!=="undefined")module.exports={gen,run};
if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(run(),null,2));
