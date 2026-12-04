function run(){
let state=20261204;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
const assert=(x,m)=>{if(!x)throw Error(m)}
const stats={horn:0,dual:0,unsat:0,closures:0,traceSteps:0,hullPoints:0,grainNetworks:0,rankOneAdmitted:0,hullUnsat:0,unknown:0,unknownActuallyUnsat:0,reconstructions:0};
function closure(n,F,seed=-1){
 let a=seed<0?0:1<<seed,trace=[];
 for(;;){let change=false;
 for(let j=0;j<F.length;j++){let [body,h]=F[j];if((body&a)!==body)continue;
 if(h<0){trace.push(j);return {a:null,trace}}
 if(!(a&(1<<h))){a|=1<<h;trace.push(j);change=true}}
 if(!change)return {a,trace}}
}
function replay(n,F,seed,r){
 let a=seed<0?0:1<<seed,dead=false;
 for(const j of r.trace){assert(!dead&&j>=0&&j<F.length,"trace index");let [b,h]=F[j];assert((a&b)===b,"trace body");if(h<0)dead=true;else{assert(!(a&(1<<h)),"new fact");a|=1<<h}stats.traceSteps++}
 assert(dead?r.a===null:r.a===a&&F.every(([b,h])=>(b&a)!==b||(h>=0&&!!(a&(1<<h)))),"trace endpoint");stats.closures++;
}
function span(points,base){let S=new Set([base]);for(const a of points){let d=a^base;for(const b of [...S])S.add(b^d)}return S}
function eq(A,B){return A.size===B.size&&[...A].every(x=>B.has(x))}
function bank(n,F,dual=false,count=true){
 const flip=dual?(1<<n)-1:0;
 let models=[];for(let a=0;a<1<<n;a++)if(F.every(([b,h])=>(b&(a^flip))!==b||(h>=0&&((a^flip)&(1<<h)))))models.push(a);
 let base=closure(n,F);replay(n,F,-1,base);
 if(count)stats[dual?"dual":"horn"]++;
 if(base.a===null){assert(!models.length,"unsat");if(count)stats.unsat++;return null}
 let W=[base.a^flip],sign=Array(n).fill(0),forced=Array(n).fill(-1);
 for(let i=0;i<n;i++){let r=closure(n,F,i);replay(n,F,i,r);if(r.a!==null)W.push(r.a^flip)}
 for(let j=0;j<n;j++){const bits=W.map(a=>(a>>j)&1).join("");sign[j]=bits;if(!bits.includes("0"))forced[j]=1;else if(!bits.includes("1"))forced[j]=0}
 let expected=new Set();for(let a=0;a<1<<n;a++){
 if(forced.some((b,j)=>b>=0&&b!==((a>>j)&1)))continue;
 let ok=true;for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(sign[i]===sign[j]&&((a>>i)&1)!==((a>>j)&1))ok=false;
 if(ok)expected.add(a)}
 let H=span(W,W[0]);assert(eq(H,expected)&&eq(H,span(models,models[0])),"affine hull");if(count)stats.hullPoints+=H.size;
 return {W,models,H}
}
function randomF(n,m){let F=[];for(let j=0;j<m;j++){let h=rnd(n+1)-1,b=0;let width=rnd(4);for(let k=0;k<width;k++){let i=rnd(n);if(i!==h)b|=1<<i}F.push([b,h])}return F}
let all=[];for(let b=0;b<4;b++){all.push([b,-1]);for(let h=0;h<2;h++)if(!(b&(1<<h)))all.push([b,h])}
for(let mask=0;mask<1<<all.length;mask++){let F=all.filter((_,i)=>mask&(1<<i));bank(2,F);bank(2,F,true)}
for(let k=0;k<1800;k++){let n=1+rnd(7),F=randomF(n,rnd(17));bank(n,F,!!(k%2))}
function xorMap(a,cols){let y=0;for(let i=0;i<cols.length;i++)if(a&(1<<i))y^=cols[i];return y}
for(let k=0;k<1500;k++){
 let grains=[],r=1+rnd(5),h=1+rnd(5);for(let i=0;i<h;i++){
 let n=1+rnd(5),g=bank(n,randomF(n,rnd(7)),!!(i%2),false);
 if(!g){g=bank(n,[],false,false)}let d=1+rnd((1<<r)-1),cols=Array.from({length:n},()=>k%2?rnd(1<<r):(rnd(2)?d:0));
 let image=new Set(g.models.map(a=>xorMap(a,cols))),W=new Map(g.W.map(a=>[xorMap(a,cols),a])),H=span([...W.keys()],W.keys().next().value);
 assert(eq(H,span([...image],image.values().next().value)),"image");grains.push({image,W,H,g,cols})}
 let actual=new Set([0]),hull=new Map([[0,[]]]);
 for(const g of grains){let s=new Set();for(let a of actual)for(let b of g.image)s.add(a^b);actual=s;
 let z=new Map();for(let [a,w] of hull)for(let b of g.H)if(!z.has(a^b))z.set(a^b,[...w,b]);hull=z}
 let target=rnd(1<<r),admitted=grains.every(g=>g.H.size<=2);stats.grainNetworks++;
 if(admitted)stats.rankOneAdmitted++;
 if(!hull.has(target)){assert(!actual.has(target),"false UNSAT");stats.hullUnsat++}
 else if(admitted){assert(actual.has(target),"rank one completeness");let choices=hull.get(target);for(let i=0;i<grains.length;i++){let g=grains[i],a=g.W.get(choices[i]);assert(a!==undefined&&g.g.models.includes(a)&&xorMap(a,g.cols)===choices[i],"reconstruct")}stats.reconstructions++}
 else {stats.unknown++;if(!actual.has(target))stats.unknownActuallyUnsat++}
}
return stats;
}
console.log(JSON.stringify(run(),null,2));
