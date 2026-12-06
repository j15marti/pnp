// M49-QCF finite checks, Node.js, no dependencies
const assert=require('node:assert/strict');
let counts={subspaces:0,copyGaps:0,walsh:0,contraction:0};
const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const parity=x=>pc(x)&1;
const ev=(p,x)=>p.reduce((v,t)=>v^Number((x&t)===t),0);
const gap=(p,n)=>{let g=0;for(let x=0;x<2**n;x++)g+=1-2*ev(p,x);return g};
const toggle=(a,x)=>a.has(x)?a.delete(x):a.add(x);
function rank(rows,n){let a=rows.slice(),r=0;for(let j=0;j<n;j++){let i=a.findIndex((v,i)=>i>=r&&(v&(1<<j)));if(i<0)continue;[a[i],a[r]]=[a[r],a[i]];for(let k=r+1;k<a.length;k++)if(a[k]&(1<<j))a[k]^=a[r];r++}return r}
function tri(p,u,v,w){let s=0;for(let i=0;i<8;i++)s^=ev(p,(i&1?u:0)^(i&2?v:0)^(i&4?w:0));return s}
function spaces(n){const seen=new Map();const queue=[{elts:[0],basis:[]}];seen.set('0',true);for(let i=0;i<queue.length;i++){const {elts,basis}=queue[i];for(let v=1;v<2**n;v++){if(elts.includes(v))continue;const e=elts.concat(elts.map(x=>x^v)).sort((a,b)=>a-b),key=e.join(',');if(!seen.has(key)){seen.set(key,true);queue.push({elts:e,basis:basis.concat(v)})}}}return queue}
for(const n of [3,6]){const p=Array.from({length:n/3},(_,i)=>7<<(3*i));let max=0;for(const {basis} of spaces(n)){let ok=true;for(let i=0;i<basis.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++)if(tri(p,basis[i],basis[j],basis[k]))ok=false;if(ok)max=Math.max(max,basis.length);counts.subspaces++}assert.equal(max,2*n/3)}
function split(p,n){let vars=0,terms=[],copies=Array.from({length:n},()=>[]),mult=0;for(const t of p){let newt=0;for(let j=0;j<n;j++)if(t&(1<<j)){copies[j].push(vars);newt|=1<<vars++;}terms.push(newt)}for(const c of copies){if(!c.length)c.push(vars++);for(let j=1;j<c.length;j++){let y=1<<vars++;terms.push(y|(1<<c[j-1]),y|(1<<c[j]));mult++}}return {terms,vars,mult}}
for(let mask=0;mask<256;mask++){let p=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));if(p.length>4)continue;const {terms,vars,mult}=split(p,3);assert(vars<24);assert.equal(gap(terms,vars),2**mult*gap(p,3));let used=0;for(const t of terms.filter(t=>pc(t)===3)){assert.equal(t&used,0);used|=t}for(let j=0;j<vars;j++)assert(terms.filter(t=>t&(1<<j)).length<=3);counts.copyGaps++}
let seed=20261206;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
for(let t=0;t<200;t++){const n=6,blocks=[7,56],p=[[],[]],q=[];for(let v=1;v<64;v++){if(pc(v)>3)continue;const i=blocks.findIndex(b=>(v&b)===v);if(i>=0&&rnd()<.35)p[i].push(v);else if(i<0&&pc(v)===2&&rnd()<.35)q.push(v)}const rows=Array(n).fill(0);for(const v of q){let a=v&-v,b=v^a;rows[Math.log2(a)]^=b;rows[Math.log2(b)]^=a}const rho=rank(rows,n);let total=0,support=0;for(let a=0;a<64;a++){let w=0;for(let x=0;x<64;x++)w+=1-2*(ev(q,x)^parity(a&x));if(!w)continue;support++;assert.equal(w*w,2**(2*n-rho));let prod=1;for(let j=0;j<2;j++){let g=0;for(let x=0;x<64;x++)if((x&blocks[j])===x)g+=1-2*(ev(p[j],x)^parity(a&x));prod*=g}total+=w*prod;counts.walsh++}assert.equal(support,2**rho);assert.equal(total,64*gap(q.concat(...p),n));counts.contraction++}
console.log(JSON.stringify(counts));
