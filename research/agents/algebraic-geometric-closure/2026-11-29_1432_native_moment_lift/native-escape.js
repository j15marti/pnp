const fs=require('node:fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const compile=Function(src.slice(src.indexOf("function compile("),src.indexOf("function auditLocal("))+";return compile")();
function escapeAudit(compile){
 function solve(G){
  const p=Int32Array.from({length:4*G.types.length},(_,i)=>i),s=new Uint8Array(p.length),rank=new Uint8Array(p.length);let work=0;
  const assert=(x,m)=>{if(!x)throw Error(m)};
  function f(a){work++;if(p[a]===a)return[a,0];let [r,z]=f(p[a]);s[a]^=z;p[a]=r;return[r,s[a]]}
  function u(a,b,z){let [x,h]=f(a),[y,j]=f(b);if(x===y){assert((h^j)===z,"DSU");return}if(rank[x]<rank[y])[x,y]=[y,x];p[y]=x;s[y]=h^j^z;if(rank[x]===rank[y])rank[x]++}
  G.edges.forEach(e=>u(...e));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)u(4*i,4*i+j,0)});
  const B=G.types.flatMap((t,i)=>t==="B"?[Array.from({length:4},(_,j)=>f(4*i+j))]:[]);
  assert(B.length%4===0,"packets");
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1],opp=(a,b)=>a[0]===b[0]&&a[1]!==b[1],anchor=B[2][2],counts=new Map(),privateSet=new Set(),publicSet=new Set([anchor[0]]),clauses=[],packs=[];
  for(let a of B)for(let [r,z] of a)counts.set(r,(counts.get(r)||0)+1);
  for(let i=0;i<B.length;i+=4){
   let [a,b,c,d]=B.slice(i,i+4);assert(a.every((x,j)=>same(x,b[j]))&&c.every((x,j)=>same(x,d[j])),"duplicate");assert(opp(a[2],c[0])&&same(c[2],anchor),"z/anchor");
   for(let [r,z] of [a[2],a[3],c[3]]){assert(!privateSet.has(r),"shared private");privateSet.add(r)}
   assert(counts.get(a[2][0])===4&&counts.get(a[3][0])===2&&counts.get(c[3][0])===2,"private count");
   let L=[a[0],a[1],c[1]];for(let [r,z] of L)publicSet.add(r);
   assert(new Set(L.map(x=>x[0])).size===3,"distinct");clauses.push(L);packs.push([a,c]);
  }
  assert([...privateSet].every(r=>!publicSet.has(r)),"private/public overlap");
  const vars=[...publicSet].filter(r=>r!==anchor[0]).sort((a,b)=>a-b),ids=new Map(vars.map((r,i)=>[r,i]));let groups=new Map();
  for(let L of clauses){assert(L.every(x=>ids.has(x[0])),"source anchor");let a=L.map(([r,z])=>[ids.get(r),z]).sort((a,b)=>a[0]-b[0]);let key=a.map(x=>x[0]).join(","),word=a.reduce((v,[i,z],j)=>v+(z<<j),0);if(!groups.has(key))groups.set(key,new Set());groups.get(key).add(word)}
  let basis=new Map(),xor=0,conflict=false;
  for(let [key,W] of groups){let A=key.split(",").map(Number);assert(W.size===4,"parity packet size");let parity=w=>(w^(w>>1)^(w>>2))&1;let q=parity([...W][0]);assert([...W].every(w=>parity(w)===q),"parity packet sign");
   let m=A.reduce((m,i)=>m^(1n<<BigInt(i)),0n),h=q^1;
   while(m){let k=m.toString(2).length-1;if(!basis.has(k)){basis.set(k,[m,h]);break}let [v,z]=basis.get(k);m^=v;h^=z;xor++}if(!m&&h)conflict=true;
  }
  let physical=0;
  if(!conflict){let v=new Uint8Array(vars.length);for(let k of [...basis.keys()].sort((a,b)=>a-b)){let [m,h]=basis.get(k);for(let i=0;i<k;i++)if((m>>BigInt(i))&1n)h^=v[i];v[k]=h}
   let R=new Map([[anchor[0],anchor[1]]]);vars.forEach((r,i)=>R.set(r,v[i]));
   const get=([r,z])=>R.get(r)^z, set=([r,z],x)=>{let q=x^z;assert(!R.has(r)||R.get(r)===q,"root assignment");R.set(r,q)};
   for(let [a,c] of packs){let A=get(a[0]),B=get(a[1]),C=get(c[1]);let found=false;for(let z=0;z<2;z++){let d=2-A-B-z,e=2-(1-z)-C;if(d>=0&&d<=1&&e>=0&&e<=1){set(a[2],z);set(a[3],d);set(c[3],e);found=true;break}}assert(found,"local lift")}
   let bits=Array.from({length:p.length},(_,i)=>{let [r,z]=f(i);assert(R.has(r),"unowned");return R.get(r)^z});
   for(let [a,b,z] of G.edges)assert((bits[a]^bits[b])===z,"edge");
   G.types.forEach((t,i)=>{let x=bits.slice(4*i,4*i+4);assert(t==="E"?x.every(a=>a===x[0]):x.reduce((a,b)=>a+b)===2,"native witness")});physical=bits.length;
  }
  return {conflict,clauses:clauses.length,vars:vars.length,parityRows:groups.size,xor,findCalls:work,physical};
 }
 let rows=[];for(let k of [3,5,9,17,33])for(let odd of [0,1]){
  let E=[],adj=Array.from({length:2*k},()=>[]);for(let a=0;a<2;a++)for(let i=0;i<k;i++)E.push([a*k+i,a*k+(i+1)%k]);for(let i=0;i<k;i++)E.push([i,k+i]);E.forEach(([a,b],i)=>{adj[a].push(i+1);adj[b].push(i+1)});
  let C=[];for(let i=0;i<2*k;i++)for(let w=0;w<8;w++){let parity=(w^(w>>1)^(w>>2))&1;if(parity===(i===0?odd:0))continue;C.push(adj[i].map((v,j)=>(w>>j&1)?-v:v))}
  let dimacs=`p cnf ${E.length} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("");
  let G=compile({nvars:E.length,dimacs}).network,res=solve(G);if(res.conflict!==!!odd)throw Error("classification");
  rows.push({k,odd,N:8*(JSON.stringify(G)+"\n").length,...res});
 }
 return rows;
}
console.log(JSON.stringify(escapeAudit(compile),null,2));
