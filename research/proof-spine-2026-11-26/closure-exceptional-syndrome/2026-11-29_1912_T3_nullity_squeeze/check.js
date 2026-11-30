
function check(run,manifest) {
const assert=(v,m)=>{if(!v)throw Error(m)};
let seed=123456789,attempts=0,assignments=0,bins=0,nonempty=0,pinChecks=0,graphChecks=0,rankToggles=0,rankScans=0;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const pop=x=>{let s=0;for(;x;x&=x-1)s++;return s};
const truth=(l,x)=>x[Math.abs(l)-1]^(l<0?1:0);
function rank(rows){const basis=new Map();for(const row of rows){let a=new Set(row);while(a.size){let p=-1;for(const v of a){rankScans++;if(v>p)p=v}if(!basis.has(p)){basis.set(p,a);break}for(const v of basis.get(p)){rankToggles++;if(a.has(v))a.delete(v);else a.add(v)}}}return basis.size;}
function occ(F,x){return F.map(c=>c.reduce((s,l)=>s+truth(l,x),0))}
function graph(F,x,guard,exact) {
 const n=x.length, keep=Array(n).fill(true), edges=Array.from({length:n},()=>new Set()), c=occ(F,x);
 for(const i of guard)keep[i]=false;
 for(let j=0;j<F.length;j++){if(c[j]===1)keep[Math.abs(F[j].find(l=>truth(l,x)))-1]=false;if(exact&&c[j]===0)for(const l of F[j])keep[Math.abs(l)-1]=false;}
 for(let j=0;j<F.length;j++){const t=F[j].filter(l=>truth(l,x)).map(l=>Math.abs(l)-1);if(t.length>=2&&t.every(i=>keep[i])){edges[t[0]].add(t[1]);edges[t[1]].add(t[0]);}}
 let seen=new Set(), count=1n, f=0,maxComponent=0;
 const fib=k=>{let a=0n,b=1n;for(let i=0;i<k;i++)[a,b]=[b,a+b];return a};
 for(let i=0;i<n;i++)if(keep[i]){f++;assert(edges[i].size<=2,"degree");if(seen.has(i))continue;let stack=[i],size=0,cycle=true;seen.add(i);while(stack.length){let u=stack.pop();size++;if(edges[u].size!==2)cycle=false;for(const v of edges[u])if(!seen.has(v)){seen.add(v);stack.push(v)}}maxComponent=Math.max(maxComponent,size);count*=cycle?fib(size-1)+fib(size+1):fib(size+2);}
 assert(count**3n>=1n<<BigInt(2*f),"Fibonacci lower");return {f,count,keep,edges,c,maxComponent};
}
function sample(F,n,x,guard){
 const c=occ(F,x),e=c.filter(i=>i===0).length,c2=c.filter(i=>i===2).length, rows=F.map(c=>c.map(l=>Math.abs(l)-1)),d=n-rank(rows);
 for(const exact of [true,false]){
  const g=graph(F,x,guard,exact);
  assert(2*g.f>=Math.max(0,c2+(exact?-3:3)*e-2*guard.length),"free lower");
  const pins=new Set(guard);
  for(let j=0;j<F.length;j++){if(c[j]===2)pins.add(Math.abs(F[j].find(l=>truth(l,x)))-1);if(exact&&c[j]===0){pins.add(Math.abs(F[j][0])-1);pins.add(Math.abs(F[j][1])-1)}}
  const a=n-rank(rows.concat([...pins].map(i=>[i])));
  assert(a>=d-c2-(exact?2*e:0)-guard.length,"affine dimension");
  let count=0,iset=0;
  for(let b=0;b<2**n;b++){let y=Array.from({length:n},(_,i)=>(b>>i)&1);const oy=occ(F,y),ey=oy.filter(v=>v===0).length;
   const diff=y.map((v,i)=>v!==x[i]);if([...pins].every(i=>!diff[i])&&oy.every((v,j)=>(v&1)===(c[j]&1))){assert(exact?ey===e:ey<=e,"affine pin lift");count++;}pinChecks++;
   if(diff.every((v,i)=>!v||g.keep[i]&&[...g.edges[i]].every(j=>!diff[j]))){assert(exact?ey===e:ey<=e,"flip lift");iset++;}graphChecks++;
  }
  assert(count===2**a&&BigInt(iset)===g.count,"subfamily counts");
 }
}
function gen(n){for(let tries=0;tries<100000;tries++){attempts++;let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let j=a.length-1;j>0;j--){let i=rnd(j+1);[a[i],a[j]]=[a[j],a[i]]}
let F=[];for(let i=0;i<a.length;i+=3)F.push(a.slice(i,i+3));if(F.some(c=>new Set(c.map(Math.abs)).size!==3))continue;if(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;return F;}throw Error("generator exhausted");}
let small=[];
for(const n of [3,6,9,12])for(let z=0;z<8;z++){
 const F=gen(n), d=n-rank(F.map(c=>c.map(l=>Math.abs(l)-1))),m=F.length,energies=new Int16Array(2**n);
 for(let b=0;b<2**n;b++){const x=Array.from({length:n},(_,i)=>(b>>i)&1),c=occ(F,x);assert(c.reduce((a,b)=>a+b,0)===2*n,"balance conservation");energies[b]=c.filter(v=>v===0).length;assignments++;}
 let guards=[[]];for(let i=0;i<n;i++){guards.push([i]);for(let j=i+1;j<n;j++)guards.push([i,j]);}
 for(const g of guards){const r=g.length,counts=Array.from({length:2**r},()=>Array(m+1).fill(0));for(let b=0;b<2**n;b++){let v=0;for(let j=0;j<r;j++)v|=((b>>g[j])&1)<<j;counts[v][energies[b]]++;}
 for(const count of counts){let cum=0,maxE=-1;for(let e=0;e<=m;e++){const z=count[e];if(z){nonempty++;maxE=e;let exp=Math.max(0,d-3*r-5*e);assert(BigInt(z)**4n>=1n<<BigInt(exp),"exact squeeze");}cum+=z;bins+=2;if(cum){nonempty++;let exp=Math.max(0,d-3*r+3*maxE);assert(BigInt(cum)**4n>=1n<<BigInt(exp),"cum squeeze");}}}}
 let x=Array.from({length:n},()=>rnd(2));sample(F,n,x,[0,1]);small.push({n,d,Z:energies.filter(v=>v===0).length});
}
const common=[];
const actual=run(o=>{
const F=o.target.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
const n=o.near.length,d=n-rank(F.map(c=>c.map(l=>Math.abs(l)-1)));
const r=3,K=BigInt(n)**2n;
const old=(e,exact)=> (1n<<BigInt(Math.max(0,Math.ceil((d-5*r-(exact?8*e:0))/21))))>=K;
const newSat=(e,exact)=> (1n<<BigInt(Math.max(0,d-3*r+(exact?-5*e:0))))>=K**4n;
const gs=[];for(const [kind,word] of [["near",o.near],["sat",o.witness]])if(word){const x=[...word].map(Number);for(const exact of [true,false]){const g=graph(F,x,[0,1,2],exact);gs.push({kind,exact,e:g.c.filter(v=>v===0).length,c2:g.c.filter(v=>v===2).length,f:g.f,maxComponent:g.maxComponent,countBits:g.count.toString(2).length,satCap:g.count>=K});}}
common.push({id:o.id,n,d,old:[old(0,true),old(1,true),old(0,false)],new:[newSat(0,true),newSat(1,true),newSat(0,false)],gs});
});
assert(actual.rows.length===manifest.rows.length,"manifest count");
for(let i=0;i<actual.rows.length;i++)for(const key of ["id","sha256","N","n","m","sourceSha256","sourceN","nearWitnessSha256","satWitnessSha256"])assert(actual.rows[i][key]===manifest.rows[i][key],"manifest "+key);
return {small,common,attempts,assignments,bins,nonempty,pinChecks,graphChecks,rankToggles,rankScans};
}

// Usage: node check.js /path/to/pinned-generator/check.js /path/to/pinned-registry.json
const fs=require("fs");const run=new Function(fs.readFileSync(process.argv[2],"utf8").split("const fs = require")[0]+";return run;")();console.log(JSON.stringify(check(run,JSON.parse(fs.readFileSync(process.argv[3],"utf8"))),null,2));
