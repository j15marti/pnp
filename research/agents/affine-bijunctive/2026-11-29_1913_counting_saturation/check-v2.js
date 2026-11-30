/* Run node check.js /path/to/pinned/generator/check.js /path/to/pinned/registry.json */
const fs=require('fs');
const run=new Function(fs.readFileSync(process.argv[2],'utf8').split('const fs = require')[0]+'\nreturn run;')();
const test=function(run,manifest){
const assert=(b,m)=>{if(!b)throw Error(m)};
let seed=12345678; const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rng()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const stat={small:0,assignments:0,conditionalUpdates:0,nonemptyExact:0,nonemptyCum:0,flipTrials:0,rankXor:0,rankProcessedEntries:0,maxRankRow:0,common:[]};
function rank(F,n){let basis=new Array(n+1),r=0;for(const c of F){let a=c.map(Math.abs).sort((x,y)=>x-y);while(a.length){stat.maxRankRow=Math.max(stat.maxRankRow,a.length);const p=a.at(-1),b=basis[p];if(!b){basis[p]=a;r++;break}let d=[],i=0,j=0;stat.rankXor++;stat.rankProcessedEntries+=a.length+b.length;while(i<a.length||j<b.length){if(j===b.length||i<a.length&&a[i]<b[j])d.push(a[i++]);else if(i===a.length||b[j]<a[i])d.push(b[j++]);else{i++;j++}}a=d}}return r}
const trues=(F,x)=>F.map(c=>c.filter(l=>l>0?x[l]:!x[-l]).map(Math.abs));
const energy=(F,x)=>trues(F,x).filter(c=>!c.length).length;
function occupancy(F,x){let C=trues(F,x),hist=[0,0,0,0];for(const c of C)hist[c.length]++;assert(2*hist[1]+hist[2]+3*hist[0]===2*(x.length-1),"conservation");return {C,e:hist[0],t:hist[0]+hist[2],hist}}
function witness(F,x,G,exact,trialCount){
 const n=x.length-1,{C,e,t}=occupancy(F,x),bad=new Set(G);
 for(let i=0;i<C.length;i++){if(C[i].length===1)bad.add(C[i][0]);if(exact&&!C[i].length)for(const l of F[i])bad.add(Math.abs(l))}
 const cand=new Set(Array.from({length:n},(_,i)=>i+1).filter(i=>!bad.has(i))),s=cand.size;
 let adj=new Map([...cand].map(i=>[i,new Set()]));
 for(const c of C)if(c.length>=2&&c.every(i=>cand.has(i))){let [a,b]=c;adj.get(a).add(b);adj.get(b).add(a)}
 assert([...adj.values()].every(a=>a.size<=2),"degree");
 let pending=new Set(cand),I=1n; const P=[1n,2n]; const path=v=>{while(P.length<=v)P.push(P.at(-1)+P.at(-2));return P[v]};while(pending.size){let root=pending.values().next().value,stack=[root],size=0,deg=0;pending.delete(root);while(stack.length){let a=stack.pop();size++;deg+=adj.get(a).size;for(const b of adj.get(a))if(pending.delete(b))stack.push(b)}I*=deg===2*size?path(size-1)+path(size-3):path(size)} assert(I**3n>=4n**BigInt(s),"degree two independent count");if(s<=12){let a=[...cand],cnt=0n;for(let q=0;q<2**s;q++){let set=new Set(a.filter((_,i)=>(q>>i)&1));if([...set].every(v=>[...adj.get(v)].every(b=>!set.has(b))))cnt++}assert(cnt===I,"graph enumeration")}let independent=[];while(cand.size){let a=cand.values().next().value;independent.push(a);cand.delete(a);for(const b of adj.get(a))cand.delete(b)}
 assert(independent.length>=Math.ceil(s/3),"independent");const r=G.length;
 assert(independent.length>=Math.ceil((t+(exact?-4:2)*e-2*r)/6),"flip bound");
 for(let k=0;k<trialCount;k++){let y=x.slice();for(const a of independent)if((rng()>>>16)&1)y[a]^=1;let E=energy(F,y);assert(exact?E===e:E<=e,"flip preservation");assert(G.every(i=>x[i]===y[i]),"guard");stat.flipTrials++}
 return {s,independent:independent.length,independentSetCountBits:I.toString(2).length,e,t}
}
function checkSmall(F,n){
 const m=F.length,d=n-rank(F,n),counts=[];
 const guards=[[]];for(let i=1;i<=n;i++){guards.push([i]);for(let j=i+1;j<=n;j++)guards.push([i,j])}
 for(const g of guards)counts.push(Array.from({length:1<<g.length},()=>({a:new Int32Array(m+1),t:new Int32Array(m+1).fill(-1)})));
 for(let q=0;q<2**n;q++){let x=[0,...Array.from({length:n},(_,i)=>(q>>i)&1)],{e,t}=occupancy(F,x);stat.assignments++;for(let i=0;i<guards.length;i++){let g=guards[i],p=g.reduce((v,j,b)=>v|(x[j]<<b),0),o=counts[i][p];o.a[e]++;o.t[e]=Math.max(o.t[e],t);stat.conditionalUpdates++}if(q<4)for(const exact of [false,true])witness(F,x,guards[q%guards.length],exact,4)}
 for(let i=0;i<guards.length;i++){let r=guards[i].length;for(const o of counts[i]){let cumulative=0,tm=-1;for(let e=0;e<=m;e++){let a=o.a[e];if(a){stat.nonemptyExact++;assert(a>=2**Math.max(0,Math.ceil((d-3*r-5*e)/7)),"exact rank");assert(BigInt(a)**4n>=2n**BigInt(Math.max(0,d-3*r-5*e)),"sharpened exact rank");assert(BigInt(a)**3n>=2n**BigInt(Math.max(0,o.t[e]-4*e-2*r)),"sharpened exact syndrome");assert(a>=2**Math.max(0,Math.ceil((o.t[e]-4*e-2*r)/6)),"exact syndrome");assert(a>=2**Math.max(0,d-o.t[e]-e-r),"exact fiber");tm=Math.max(tm,o.t[e]+2*e)}cumulative+=a;if(cumulative){stat.nonemptyCum++;assert(cumulative>=2**Math.max(0,Math.ceil((d-3*r)/7)),"cum rank");assert(BigInt(cumulative)**4n>=2n**BigInt(Math.max(0,d-3*r)),"sharpened cum rank");assert(BigInt(cumulative)**3n>=2n**BigInt(Math.max(0,tm-2*r)),"sharpened cum syndrome");assert(cumulative>=2**Math.max(0,Math.ceil((tm-2*r)/6)),"cum syndrome")}}}}
 stat.small++;
}
for(const n of [3,6,9,12]){let count=0,tries=0;while(count<10&&tries++<50000){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);shuffle(a);let F=[];for(let j=0;j<a.length;j+=3)F.push(a.slice(j,j+3));if(F.some(c=>new Set(c.map(Math.abs)).size!==3)||new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==F.length)continue;checkSmall(F,n);count++}assert(count===10,"generator retries")}
const parsed=s=>s.trim().split("\n").slice(1).map(c=>c.trim().split(/\s+/).map(Number).slice(0,-1));
const generated=run(o=>{const F=parsed(o.target),n=o.near.length,d=n-rank(F,n),row={id:o.id,n,d,near:witness(F,[0,...o.near].map(Number),[],true,3)};if(o.witness)row.sat=witness(F,[0,...o.witness].map(Number),[],true,3);row.satE0ThresholdR3K2=3*3+4*Math.ceil(2*Math.log2(n));row.allCumulativeSaturatedR3K2=d>=row.satE0ThresholdR3K2;row.exactE1SaturatedR3K2=d>=row.satE0ThresholdR3K2+5;stat.common.push(row)});
assert(generated.rows.length===manifest.rows.length,"manifest length");for(let i=0;i<generated.rows.length;i++){const a=generated.rows[i],b=manifest.rows[i];for(const k of ["id","sha256","N","sourceSha256","sourceN","nearWitnessSha256","satWitnessSha256","n","m"])assert(a[k]===b[k],"manifest "+k);Object.assign(stat.common[i],{N:a.N,sha256:a.sha256,sourceSha256:a.sourceSha256})}
return stat;
};
console.log(JSON.stringify(test(run,JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
