// NCBT-1 exact finite checks; supplied cactus block skeleton, no graph-recognition benchmark.
const assert=(b)=>{if(!b)throw Error("assert")};
let seed=82341;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const vals=x=>Array.from({length:x},(_,i)=>i+1);
const U=(a,b,c)=>[a,b,c,1], D=(a,b,c)=>[a,b,c,-1];
const sat=(C,a)=>C.every(([v,b,c,d])=>d*(a[v]-a[b])>0||d*(a[v]-a[c])>0);
function enumerate(n,x,fn,a=[]){if(a.length===n)return fn(a);for(let v=1;v<=x;v++)if(enumerate(n,x,fn,[...a,v]))return true;return false}
function twoSAT(n,C){const adj=Array.from({length:2*n},()=>[]);for(const [a,b] of C){adj[a^1].push(b);adj[b^1].push(a)}function reach(a,b){const s=new Set([a]),q=[a];for(let i=0;i<q.length;i++){if(q[i]===b)return true;for(const w of adj[q[i]])if(!s.has(w)){s.add(w);q.push(w)}}return false}for(let i=0;i<2*n;i+=2)if(reach(i,i^1)&&reach(i^1,i))return false;return true}
function cactus(n,blocks,C,x){const incident=Array.from({length:n},()=>[]);blocks.forEach((b,i)=>b.forEach(v=>incident[v].push(i)));const neigh=(i,v)=>{const b=blocks[i],j=b.indexOf(v);return b.length===2?[b[1-j]]:[b[(j+1)%b.length],b[(j+b.length-1)%b.length]]};const sign=(v,w)=>w<v?1:w>v?2:0;
const cacheV=new Map,cacheB=new Map;
function V(v,par,a,pSigns){const key=JSON.stringify([v,par,a,pSigns]);if(cacheV.has(key))return cacheV.get(key);
 const ns=incident[v].flatMap(i=>neigh(i,v)),idx=new Map(ns.map((w,j)=>[w,j]));const pos=(w,s)=>4*idx.get(w)+2*(s-1);const F=[];
 for(const [p,b,c,d] of C)if(p===v){const s=d===1?1:2;F.push([pos(b,s),pos(c,s)])}
 for(const i of incident[v]){const ports=neigh(i,v);if(i===par){ports.forEach((w,j)=>{for(let s=1;s<=2;s++){const l=pos(w,s)^(pSigns[j]===s?0:1);F.push([l,l])}});continue}
 const allowed=B(i,v,a);if(!allowed.length){cacheV.set(key,false);return false}const bits=ports.flatMap((w,j)=>[0,1].map(k=>[pos(w,k+1),1<<(2*j+k)]));for(let j=0;j<bits.length;j++)for(let k=j;k<bits.length;k++){const [l,u]=bits[j],[r,t]=bits[k];if(!allowed.some(z=>(z&(u|t))===(u|t)))F.push([l^1,r^1])}}
 const ok=twoSAT(ns.length*2,F);cacheV.set(key,ok);return ok}
function B(i,v,a){const key=JSON.stringify([i,v,a]);if(cacheB.has(key))return cacheB.get(key);const b=blocks[i],j=b.indexOf(v),order=b.slice(j).concat(b.slice(0,j)),l=order.length;const out=new Set;const bit=(s,j)=>s?1<<(2*j+s-1):0;
 if(l===2){for(const w of vals(x))if(V(order[1],i,w,[sign(w,a)]))out.add(bit(sign(a,w),0))}
 else for(const first of vals(x)){let states=[[a,first]];for(let k=1;k<l;k++){const next=new Map;for(const [prev,cur] of states)for(const z of(k===l-1?[a]:vals(x))){if(V(order[k],i,cur,[sign(cur,z),sign(cur,prev)])){if(k===l-1)out.add(bit(sign(a,first),0)|bit(sign(a,cur),1));else next.set(prev+":"+cur+":"+z,[cur,z])}}states=[...new Map([...next.values()].map(s=>[s.join(":"),s])).values()];}}
 const res=[...out];cacheB.set(key,res);return res}
 return vals(x).some(a=>V(0,-1,a,[]))}
let cchecks=0;for(let t=0;t<320;t++){let blocks=[],n=1;for(let i=0;i<3&&n<7;i++){const p=rnd(n),len=Math.min(2+rnd(3),8-n+1),b=[p];for(let j=1;j<len;j++)b.push(n++);blocks.push(b)}const adj=Array.from({length:n},()=>new Set);for(const b of blocks)for(let j=0;j<b.length;j++){const u=b[j],v=b[(j+1)%b.length];adj[u].add(v);adj[v].add(u)}const C=[];for(let v=0;v<n;v++){const ns=[...adj[v]];for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++)for(const d of [-1,1])if(rnd(7)<3)C.push([v,ns[i],ns[j],d])}for(const x of [2,3]){assert(cactus(n,blocks,C,x)===enumerate(n,x,a=>sat(C,a)));cchecks++}}
let star=0;for(let n=1;n<=4;n++){const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);for(let mask=0;mask<1<<pairs.length;mask++){const edges=pairs.filter((_,j)=>mask>>j&1);const C=edges.flatMap(([i,j])=>[U(n,i,j),D(n,i,j)]);let mc=0;for(let s=0;s<1<<n;s++)mc=Math.max(mc,edges.filter(([i,j])=>((s>>i)^(s>>j))&1).length);for(let x=2;x<=4;x++){let E=Infinity;enumerate(n+1,x,a=>{E=Math.min(E,C.filter(c=>!sat([c],a)).length);return false});assert(E===(x===2?edges.length:edges.length-mc));star++}}}
let strict=0,rail=0;for(const a of vals(4))for(const b of vals(4)){let ok=false;for(const z of vals(4))if(sat([U(1,0,2),U(2,0,1)],[a,b,z]))ok=true;assert(ok===(a<b));strict++}
const R=[D(4,2,0),D(5,2,0),U(6,0,2),D(6,3,0),U(7,0,2),D(7,3,0),U(1,4,5),D(0,4,5),U(2,6,7),D(1,6,7),D(4,6,0),D(5,7,0)];
let count=0;enumerate(4,4,b=>{const ok=sat(R,[1,2,3,4,...b]);const expect=[0,1].some(t=>b.join()===[1+t,2-t,2+t,3-t].join());assert(ok===expect);count+=+ok;rail++;return false});assert(count===2);
let clause=0,sync=0;for(let t=0;t<8;t++){const a=Array.from({length:3},(_,j)=>t>>j&1);for(let signs=0;signs<8;signs++){const l=a.map((v,j)=>v^(signs>>j&1));assert(((2-l[0])<(2+l[1])||(2-l[0])<(2+l[2]))===l.some(Boolean));clause++}}
for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){assert(((2>1+a||2>2-b)&&(2>2-a||2>1+b))===(a===b));sync++}
const results={cchecks,star,strict,rail,clause,sync};
console.log(results);
