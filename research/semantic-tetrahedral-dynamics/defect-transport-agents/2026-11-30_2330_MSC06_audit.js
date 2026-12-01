function auditMSC06(){
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c},bit=(x,i)=>(x>>i)&1,par=x=>pop(x)&1;
let seed=0x6c202630; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const basis=xs=>{const b=[];for(let x of xs){for(const v of b)x=Math.min(x,x^v);if(x){b.push(x);b.sort((a,b)=>b-a)}}return b};
const span=b=>{let s=[0];for(const x of b)s=s.concat(s.map(y=>y^x));return s};
const hull=S=>{if(!S.length)return null;const a=S[0];return {a,b:basis(S.map(x=>x^a))}};
const hs=H=>H?new Set(span(H.b).map(x=>x^H.a)):new Set();
const eq=(a,b)=>a.size===b.size&&[...a].every(x=>b.has(x));
const assert=(x,m)=>{if(!x)throw Error(m)};
const lit=(v,x)=>bit(x,Math.abs(v)-1)===(v>0?1:0);
const ok=(F,x)=>F.every(([a,b])=>lit(a,x)||lit(b,x));
const solve=(n,F)=>{function sat(G){const d=2*n,reach=Array.from({length:d},(_,i)=>1<<i),idx=l=>2*(Math.abs(l)-1)+(l<0?1:0);for(const [a,b] of G){const x=idx(a),y=idx(b);reach[x^1]|=1<<y;reach[y^1]|=1<<x}for(let k=0;k<d;k++)for(let i=0;i<d;i++)if(bit(reach[i],k))reach[i]|=reach[k];for(let i=0;i<n;i++)if(bit(reach[2*i],2*i+1)&&bit(reach[2*i+1],2*i))return false;return true}if(!sat(F))return null;let x=0,G=F.slice();for(let i=0;i<n;i++){const l=i+1;if(sat(G.concat([[-l,-l]])))G.push([-l,-l]);else {G.push([l,l]);x|=1<<i}}return x};
function sample(n,F,d){let x=solve(n,F);if(x===null)return [];const cl=Array.from({length:n},(_,i)=>1<<i);for(const [a,b] of F){const i=Math.abs(a)-1,j=Math.abs(b)-1,ap=!lit(a,x),bp=!lit(b,x);if(ap&&!bp)cl[j]|=1<<i;else if(bp&&!ap)cl[i]|=1<<j}
for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(bit(cl[i],k))cl[i]|=cl[k];
const out=new Set();function go(i,j,s){if(ok(F,x^s))out.add(x^s);if(j===d)return;for(let k=i;k<n;k++)go(k+1,j+1,s|cl[k])}go(0,0,0);return [...out]}
const proj=(x,p)=>p.reduce((a,i,j)=>a|(bit(x,i)<<j),0);
const tag=(x,L)=>L.reduce((a,v,i)=>a^(bit(x,i)?v:0),0);
const xor=(A,B)=>[...new Set(A.flatMap(a=>B.map(b=>a^b)))];
function localSupport(x,L,children){let S=[tag(x,L)];for(const c of children)S=xor(S,c.T[proj(x,c.p)]||[]);return S}
function localHullSample(n,Fs,L,children){const d=Math.max(1,...children.map(c=>c.p.length)),pts=[];let trials=0;for(const F of Fs){const W=sample(n,F,d);trials+=W.length;for(const x of W){const H=children.map(c=>hull(c.T[proj(x,c.p)]||[]));assert(H.every(Boolean),"local chart must enforce child domain");let a=tag(x,L);for(const h of H)a^=h.a;pts.push(a);for(const h of H)for(const v of h.b)pts.push(a^v)}}return {H:hull(pts),trials}}
function section(words,k,a){const rows=[],rhs=[];for(const [b,H] of words){for(let u=1;u<1<<k;u++){if(H.b.some(v=>par(v&u)))continue;let row=0n;for(let j=0;j<=a;j++)if(j===0||bit(b,j-1))for(let i=0;i<k;i++)if(bit(u,i))row|=1n<<BigInt(j*k+i);rows.push(row);rhs.push(par(H.a&u))}}
const piv=new Map();for(let i=0;i<rows.length;i++){let r=rows[i],v=rhs[i];while(r){const p=r.toString(2).length-1;if(!piv.has(p)){piv.set(p,[r,v]);break}const [s,w]=piv.get(p);r^=s;v^=w}if(!r&&v)return null}
let x=0n;for(const p of [...piv.keys()].sort((a,b)=>a-b)){let [r,v]=piv.get(p);let z=r&x;while(z){z&=z-1n;v^=1}if(v)x|=1n<<BigInt(p)}return Array.from({length:a+1},(_,j)=>Number((x>>BigInt(j*k))&BigInt((1<<k)-1)))}
const secval=(L,b)=>L[0]^tag(b,L.slice(1));
const randomF=n=>Array.from({length:rand(n+4)},()=>[1+rand(n),1+rand(n)].map(x=>rand(2)?x:-x));
const randH=k=>{let a=rand(1<<k),b=basis(Array.from({length:rand(3)},()=>rand(1<<k)));return {a,b}};
let hullCases=0,hullSamples=0,hullWords=0,sectionCases=0,sections=0,threeFailures=0,compilerCases=0,compilerWords=0,decline=0;
for(let t=0;t<500;t++){const n=3+rand(5),k=1+rand(5),L=Array.from({length:n},()=>rand(1<<k)),Fs=[randomF(n),randomF(n)],children=Array.from({length:1+rand(3)},()=>{const p=Array.from({length:Math.min(n,1+rand(4))},(_,i)=>i);return {p,T:Array.from({length:1<<p.length},()=>{let S=[];for(let i=0;i<1+rand(5);i++)S.push(rand(1<<k));return [...new Set(S)]})}});
let ref=[];for(let x=0;x<1<<n;x++)if(Fs.some(F=>ok(F,x))){hullWords++;ref.push(...localSupport(x,L,children))}
const r=localHullSample(n,Fs,L,children);hullSamples+=r.trials;assert(eq(hs(r.H),hs(hull(ref))),"hull mismatch");hullCases++}
for(let t=0;t<800;t++){const a=1+rand(4),k=2,all=Array.from({length:1<<a},(_,i)=>i);for(let i=all.length-1;i>0;i--){const j=rand(i+1);[all[i],all[j]]=[all[j],all[i]]}const ws=all.slice(0,1+rand(Math.min(all.length,t<400?3:6))).map(b=>[b,randH(k)]);
const s=section(ws,k,a);let brute=false;for(let x=0;x<1<<(k*(a+1));x++){const M=Array.from({length:a+1},(_,j)=>(x>>(k*j))&3);if(ws.every(([b,H])=>hs(H).has(secval(M,b)))){brute=true;break}}assert(!!s===brute,"section mismatch");if(s){sections++;assert(ws.every(([b,H])=>hs(H).has(secval(s,b))),"bad section")}else if(ws.length<=3)threeFailures++;
sectionCases++}
for(let t=0;t<300;t++){const n=3+rand(2),k=3,L=Array.from({length:n},()=>rand(1<<k)),F=randomF(n),children=Array.from({length:1+rand(2)},()=>{let p=[0,1],T=Array.from({length:4},()=>[...hs(randH(k))]);return {p,T}});const selectors=[];let off=0,L2=L.slice(),good=true;
for(const c of children){const ws=c.T.map((S,b)=>[b,hull(S)]),s=section(ws,k,c.p.length);if(!s){good=false;break}off^=s[0];for(let j=0;j<c.p.length;j++)L2[c.p[j]]^=s[j+1];for(const [b,H] of ws)for(const v of H.b)selectors.push({p:c.p,b,v})}
if(!good||selectors.length+n>17){decline++;continue}
const G=F.slice(),LL=L2.concat(selectors.map(s=>s.v));for(let j=0;j<selectors.length;j++){const s=selectors[j],z=n+j+1;for(let i=0;i<s.p.length;i++)G.push([-z,bit(s.b,i)?s.p[i]+1:-s.p[i]-1])}
const ref=new Set();for(let x=0;x<1<<n;x++)if(ok(F,x))for(const v of localSupport(x,L,children))ref.add(v);
const got=new Set();for(let x=0;x<1<<(n+selectors.length);x++){compilerWords++;if(ok(G,x))got.add(off^tag(x,LL))}assert(eq(ref,got),"compiled support mismatch");compilerCases++}
assert(threeFailures===0,"3-word affine section failed");
const bad=[[3,0],[5,0],[10,0],[12,1]].map(([b,a])=>[b,{a,b:[]}]);assert(section(bad,1,4)===null,"four word nonsection");
const repaired=bad.map(([w,H])=>[w,w===12?{a:1,b:[1]}:H]);assert(section(repaired,1,4)!==null,"adjustable section");
const H=[[0,5,12],[1,2,6],[4,7,12],[3,11,14],[2,4,14],[1,7,13],[3,10,15],[4,6,9],[0,3,14],[6,8,9],[11,12,15],[8,9,13],[2,7,11],[5,10,15],[1,8,13],[0,5,10]];
const B=[[6,7,10],[1,5,7],[0,3,5],[0,1,4],[2,3,4],[6,8,10],[8,9,11],[1,2,10],[0,3,4],[7,9,11],[6,8,9],[2,5,11]];
const P=[[0,1,6],[1,2,7],[2,3,8],[3,4,9],[4,5,10],[0,5,11],[0,6,11],[1,6,7],[2,7,8],[3,8,9],[4,9,10],[5,10,11]];
const inc=V=>Array.from({length:V.length},(_,c)=>V.flatMap((r,i)=>r.includes(c)?[i]:[]));
const covers=(V,drop=-1)=>{const I=inc(V),S=[];for(let x=0;x<1<<V.length;x++)if(I.every((r,c)=>c===drop||r.reduce((s,i)=>s+bit(x,i),0)===1))S.push(x);return S};
const lifts=covers(H,11),by=[lifts.filter(x=>!bit(x,3)),lifts.filter(x=>bit(x,3))];assert(by[0].length===2&&by[1].length===1&&lifts.every(x=>bit(x,3)===bit(x,10)&&bit(x,3)===bit(x,12)),"native H");
const sat=covers(P),unsat=covers(B);assert(sat.length&&unsat.length===0,"base reference");
let nativeChecks=0,insideHoles=0,nativeRank=[];
for(let t=0;t<100;t++){const k=4,labels=Array.from({length:12},()=>Array.from({length:16},()=>rand(1<<k))),child=labels.map(L=>by.map(S=>hull(S.map(x=>tag(x,L)))));let R=new Set(),C=new Set();for(const x of sat){let ref=[0],a=0,bs=[];for(let i=0;i<12;i++){const b=bit(x,i),h=child[i][b];ref=xor(ref,by[b].map(y=>tag(y,labels[i])));a^=h.a;bs.push(...h.b)}for(const v of ref)R.add(v);for(const v of span(basis(bs)))C.add(a^v);nativeChecks++}assert(eq(R,C),"native conditional affine join");insideHoles+=hs(hull([...R])).size-R.size}
for(const x of sat){const a=BigInt(x);const z=12-pop(x);nativeRank.push({cover:x,independentPrivateDirections:z})}
return {hullCases,hullSamples,hullWords,sectionCases,sections,threeFailures,compilerCases,compilerWords,decline,native:{gadgetLifts:lifts,baseSAT:sat,baseUNSAT:unsat.length,baseWords:8192,gadgetWords:65536,nativeChecks,insideHoles,nativeRank},fourWordNonsection:true,adjustableSection:true}
}
console.log(JSON.stringify(auditMSC06(),null,2));
