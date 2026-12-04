"use strict";
function run(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 let seed=0x9e3779b9;const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const bit=i=>1n<<BigInt(i);
 function red(x,B){for(const b of B)if((x^b)<x)x^=b;return x}
 function basis(vs){let B=[];for(let v of vs){v=red(v,B);if(v){B.push(v);B.sort((a,b)=>a>b?-1:a<b?1:0)}}return B}
 function elim(pairs){let B=[],K=[];for(let [v,c] of pairs){for(const [w,t] of B)if((v^w)<v){v^=w;c^=t}if(v){B.push([v,c]);B.sort((a,b)=>a[0]>b[0]?-1:a[0]<b[0]?1:0)}else K.push(c)}return {B,K}}
 function lift(v,B){let c=0n;for(const [w,t] of B)if((v^w)<v){v^=w;c^=t}return v===0n?c:null}
 function intersection(A,B){return basis(elim(A.map(v=>[red(v,B),v])).K)}
 function span(B){let a=[0n];for(const b of B)a=a.concat(a.map(x=>x^b));return a}
 function mk(a,B,h=null){B=basis(B);if(h!==null){assert(red(h^a,B)===0n,"hole");assert(B.length>0,"empty");if(B.length===1)return {a:h^B[0],B:[],h:null}}return {a,B,h}}
 function has(F,v){return red(v^F.a,F.B)===0n&&F.h!==v}
 function tab(F){return span(F.B).map(v=>v^F.a).filter(v=>v!==F.h)}
 function sumset(A,B){return new Set([...A].flatMap(a=>[...B].map(b=>a^b)))}
 function eq(A,B){return A.size===B.size&&[...A].every(x=>B.has(x))}
 function fuse(A,B){const I=intersection(A.B,B.B),C=basis([...A.B,...B.B]);assert(A.h!==null&&B.h!==null&&I.length>0,"fuse domain");return mk(A.a^B.a,C,I.length===1?A.h^B.h^I[0]:null)}
 function split(A,B,t){let a=lift(t^A.a^B.a,elim([...A.B.map(v=>[v,v]),...B.B.map(v=>[v,0n])]).B);if(a===null)return null;a^=A.a;const I=intersection(A.B,B.B);for(const u of [0n,...I.slice(0,2)])if(has(A,a^u)&&has(B,t^a^u))return [a^u,t^a^u];return null}
 function project(F,U){const B=basis(F.B.map(v=>red(v,U)));return mk(red(F.a,U),B,F.h!==null&&B.length===F.B.length?red(F.h,U):null)}
 function preimage(F,U,y){let v=lift(y^red(F.a,U),elim(F.B.map(v=>[red(v,U),v])).B);assert(v!==null,"lift quotient");v^=F.a;if(v===F.h){const I=intersection(F.B,U);assert(I.length,"missing image");v^=I[0]}assert(has(F,v)&&red(v,U)===y,"preimage");return v}
 function fiber(Fs,t){let offset=0n,pairs=[],blocks=[],i=0;
 for(const F of Fs){offset^=F.a;let mask=0n;for(const v of F.B){pairs.push([v,bit(i)]);mask|=bit(i++)}blocks.push(mask)}
 const E=elim(pairs),base=lift(t^offset,E.B);let start=0;
 const holes=Fs.map((F,j)=>{let q=null;if(F.h!==null){const e=elim(F.B.map((v,i)=>[v,bit(start+i)]));q=lift(F.h^F.a,e.B);assert(q!==null,"hole code")}start+=F.B.length;return q});
 return {base,K:E.K,blocks,holes,labels(c){let j=0;return Fs.map(F=>{let v=F.a;for(const b of F.B){if(c&bit(j++))v^=b}return v})}}}
 function cover(Fs,t){const f=fiber(Fs,t);if(f.base===null)return {status:"UNSAT"};const D=f.K.length,scale=bit(D);
 function weight(c,K){let sum=0n;for(let j=0;j<Fs.length;j++){if(f.holes[j]===null)continue;const B=basis(K.map(v=>v&f.blocks[j]));if(red((c&f.blocks[j])^f.holes[j],B)===0n)sum+=bit(D-B.length)}return sum}
 let c=f.base;const full=f.holes.reduce((s,h,j)=>s+(h===null?0n:bit(D-basis(f.K.map(v=>v&f.blocks[j])).length)),0n)<scale;
 const good=weight(c,f.K)<scale;if(good){for(let i=0;i<D;i++){const K=f.K.slice(i+1),u=f.K[i];if(weight(c^u,K)<weight(c,K))c^=u}assert(weight(c,[])===0n,"conditional expectation")}
 const labels=f.labels(c);const valid=labels.every((v,j)=>has(Fs[j],v));if(good)assert(valid,"cover witness");return {status:valid?"SAT":"UNKNOWN",labels:valid?labels:undefined,full,good}}
 function solve(Fs,t){if(!Fs.length)return {status:t===0n?"SAT":"UNSAT",labels:[]};let i=Fs.findIndex(F=>F.h===null);
 if(i>=0){const F=Fs[i],rest=Fs.filter((_,j)=>j!==i),res=solve(rest.map(G=>project(G,F.B)),red(t^F.a,F.B));if(res.status!=="SAT")return res;const xs=rest.map((G,j)=>preimage(G,F.B,res.labels[j]));const v=xs.reduce((a,b)=>a^b,t);assert(has(F,v),"affine recover");xs.splice(i,0,v);return {status:"SAT",labels:xs}}
 for(i=0;i<Fs.length;i++)for(let j=i+1;j<Fs.length;j++)if(intersection(Fs[i].B,Fs[j].B).length){const C=fuse(Fs[i],Fs[j]),rest=Fs.filter((_,k)=>k!==i&&k!==j),res=solve([C,...rest],t);if(res.status!=="SAT")return res;const p=split(Fs[i],Fs[j],res.labels[0]);assert(p,"fused recover");const xs=res.labels.slice(1);xs.splice(i,0,p[0]);xs.splice(j,0,p[1]);return {status:"SAT",labels:xs}}
 const r=cover(Fs,t);if(r.status==="UNKNOWN"&&basis(Fs.flatMap(F=>F.B)).length===Fs.reduce((s,F)=>s+F.B.length,0))return {status:"UNSAT"};return r}
 function randomF(d,puncture=true){const B=basis(Array.from({length:1+rnd(d)},()=>BigInt(rnd(1<<d))));const a=BigInt(rnd(1<<d));if(!B.length||!puncture)return mk(a,B);const S=span(B);return mk(a,B,a^S[rnd(S.length)])}
 let pairs=0,pairPoints=0,pairRank1=0,pairRank2=0,projections=0,projectionPoints=0,systems=0,targets=0,decisions=0,unknown=0,coverYes=0,fullYes=0;
 for(let z=0;z<1400;z++){const A=randomF(5),B=randomF(5),I=intersection(A.B,B.B);if(A.h!==null&&B.h!==null&&I.length){const C=fuse(A,B),truth=sumset(tab(A),tab(B));assert(eq(new Set(tab(C)),truth),"pair formula");pairs++;if(I.length===1)pairRank1++;else pairRank2++;for(const t of truth){const p=split(A,B,t);assert(p&&(p[0]^p[1])===t,"split");pairPoints++}}
 const U=randomF(5,false).B,P=project(A,U),truth=new Set(tab(A).map(v=>red(v,U)));assert(eq(new Set(tab(P)),truth),"project");projections++;for(const t of truth){preimage(A,U,t);projectionPoints++}}
 for(let z=0;z<350;z++){const Fs=Array.from({length:1+rnd(6)},()=>randomF(5,rnd(4)!==0));let truth=new Set([0n]);for(const F of Fs)truth=sumset(truth,tab(F));systems++;for(let i=0;i<32;i++){const t=BigInt(i),r=solve(Fs,t),c=cover(Fs,t);targets++;if(c.good)coverYes++;if(c.full){fullYes++;assert(truth.size===2**basis(Fs.flatMap(F=>F.B)).length,"full criterion")}for(const s of [r,c]){if(s.status==="SAT")assert(truth.has(t)&&s.labels.every((v,j)=>has(Fs[j],v))&&s.labels.reduce((a,b)=>a^b,0n)===t,"root SAT");if(s.status==="UNSAT")assert(!truth.has(t),"root UNSAT")}if(r.status==="UNKNOWN")unknown++;else decisions++}}
 const large=[];for(const d of [2,4,8,16,32,64,128]){const A=Array.from({length:d},(_,i)=>bit(i)),B=A.map(v=>v<<BigInt(d)),C=A.map((v,i)=>v^B[i]);const Fs=[mk(0n,A,0n),mk(0n,B,0n),mk(0n,C,0n)];assert(Fs.every((F,i)=>Fs.every((G,j)=>i===j||!intersection(F.B,G.B).length)),"disjoint planes");for(const t of [0n,1n,bit(2*d)-1n]){const r=cover(Fs,t);assert(r.full&&r.status==="SAT"&&r.labels.reduce((a,b)=>a^b,0n)===t,"large witness")}large.push({d,ambient:2*d,targets:3})}
 function coloring(n,edges){const a=Array(n).fill(0);function go(i){if(i===n)return edges.every(([u,v])=>a[u]!==a[v]);for(let c=1;c<=3;c++){a[i]=c;if(edges.every(([u,v])=>Math.max(u,v)>i||a[u]!==a[v])&&go(i+1))return true}return false}return go(0)}
 function colorFactors(n,edges){const Fs=[];for(let u=0;u<n;u++){let a=0n;edges.forEach(([i,j],e)=>{if(i===u||j===u)a|=bit(2*e)});Fs.push(mk(0n,[a,a<<1n],0n))}edges.forEach((_,e)=>Fs.push(mk(0n,[bit(2*e),bit(2*e+1)],0n)));return Fs}
 let colorChecks=0,colorSAT=0,colorUNSAT=0;for(let n of [3,4,5]){const E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);for(let mask=0;mask<1<<E.length;mask++){const es=E.filter((_,i)=>mask>>i&1),deg=Array(n).fill(0);for(const [u,v] of es){deg[u]++;deg[v]++}if(deg.some(d=>d<2))continue;const Fs=colorFactors(n,es);assert(Fs.every((F,i)=>Fs.every((G,j)=>i===j||!intersection(F.B,G.B).length)),"color pair intersection");const yes=coloring(n,es),r=solve(Fs,0n);assert(r.status==="UNKNOWN","paired stall");colorChecks++;if(yes)colorSAT++;else colorUNSAT++}}
 let adapter=0;for(let X of [1,3])for(let Y of [1,3])for(let Z of [1,3]){let ok=false;for(let A=1;A<=3;A++)for(let B=1;B<=3;B++)for(let C=1;C<=3;C++){if((A>1||A>2)&&(B<3||B<2)&&(C<3||C<2)&&(1<B||1<X)&&(1<C||1<Y)&&(3>A||3>4-Z)&&(A>B||A>C))ok=true;adapter++}assert(ok===(X===3||Y===3||Z===3),"native gadget")}
 return {pairs,pairPoints,pairRank1,pairRank2,projections,projectionPoints,systems,targets,decisions,unknown,coverYes,fullYes,large,colorChecks,colorSAT,colorUNSAT,adapter}
}
console.log(JSON.stringify(run(),null,2));
