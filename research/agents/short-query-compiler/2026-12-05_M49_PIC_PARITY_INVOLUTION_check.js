"use strict";
function check() {
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let sets=0,answers=0,flips=0,duels=0,graphCases=0,graphSets=0,paths=0;
 function table(n,mask){let a=new Uint8Array(2**(n+1));for(let j=0;j<2**n;j++)a[2**n+j]=(mask>>>j)&1;for(let j=2**n-1;j;j--)a[j]=a[2*j]^a[2*j+1];return a}
 function mate(n,t,x){let L=2**n, u=L+x;if(!t[u])return x;while(u>1){let w=u^1;if(t[w]){while(w<L)w=2*w+(t[2*w]?0:1);return w-L}u>>=1}return x}
 for(let n=1;n<=4;n++)for(let mask=0;mask<2**(2**n);mask++){let t=table(n,mask),fixed=0;for(let x=0;x<2**n;x++){let y=mate(n,t,x);assert(mate(n,t,y)===x,'involution');assert(t[2**n+x]===t[2**n+y],'membership');if(x===y&&t[2**n+x])fixed++;answers++}assert(fixed===t[1],'fixed point');sets++}
 // Flip parity by adding a distinguished point; delete it from any augmented matching.
 function* matchings(xs){if(!xs.length){yield new Map();return}let a=xs[0];for(let i=1;i<xs.length;i++){let b=xs[i];for(let p of matchings(xs.slice(1,i).concat(xs.slice(i+1)))){p.set(a,b);p.set(b,a);yield p}}}
 for(let mask=0;mask<256;mask++){let S=Array.from({length:8},(_,i)=>i).filter(i=>(mask>>i)&1);let U=S.concat(8);let cases=U.length%2?U:[null];for(let c of cases){for(let B of matchings(U.filter(x=>x!==c))){if(c!==null)B.set(c,c);let d=B.get(8);let C=new Map(B);C.delete(8);if(d!==8){if(c===null)C.set(d,d);else{C.set(d,c);C.set(c,d)}}let fixed=0;for(let x of S){let y=C.get(x);assert(S.includes(y)&&C.get(y)===x,'delete');fixed+=x===y}assert(fixed===S.length%2,'flip parity');flips++}}}
 // Two conflicting prefix parity trees: find a local error, never need an honest tree to locate an error.
 let n=2,L=4;
 for(let truth=0;truth<16;truth++)for(let a=0;a<128;a++)for(let b=0;b<128;b++)if((a^b)&1){let A=i=>(a>>(i-1))&1,B=i=>(b>>(i-1))&1,u=1;while(u<L){let badA=A(u)!==(A(2*u)^A(2*u+1)),badB=B(u)!==(B(2*u)^B(2*u+1));if(badA||badB)break;u=2*u+(A(2*u)===B(2*u)?1:0);assert(A(u)!==B(u),'disagree')}if(u>=L)assert(A(u)!==((truth>>(u-L))&1)||B(u)!==((truth>>(u-L))&1),'leaf error');else assert(A(u)!==(A(2*u)^A(2*u+1))||B(u)!==(B(2*u)^B(2*u+1)),'internal error');duels++}
 // Faben gadget, explicit cancellation by first free auxiliary vertex.
 const clauses=[[1],[-1],[2],[-2],[1,2],[1,-2],[-1,2],[-1,-2]];
 for(let cm=0;cm<256;cm++){let cs=clauses.filter((_,i)=>(cm>>i)&1);if(cs.length>4)continue;let edges=[[0,1],[2,3]],aux=[[0,1],[2,3],...cs.map(c=>c.map(l=>2*(Math.abs(l)-1)+(l>0?1:0)))];aux.forEach((ne,j)=>ne.forEach(i=>edges.push([i,4+j])));let nv=4+aux.length;let independent=x=>edges.every(([a,b])=>!((x>>a&1)&&(x>>b&1)));let count=0,survive=0,sat=0;for(let a=0;a<4;a++)if(cs.every(c=>c.some(l=>((a>>(Math.abs(l)-1))&1)===(l>0?1:0))))sat++;
 for(let x=0;x<2**nv;x++)if(independent(x)){count++;let free=aux.findIndex(ne=>ne.every(i=>!(x>>i&1)));if(free<0){survive++;continue}let y=x^(1<<(4+free));assert(y!==x&&independent(y),'toggle');assert(aux.findIndex(ne=>ne.every(i=>!(y>>i&1)))===free,'same pivot');graphSets++}assert(survive===sat&&(count%2)===(sat%2),'graph reduction');graphCases++}
 // Two succinct matchings whose alternating path has exponential length in address bits.
 for(let k=1;k<=14;k++){let end=2**k+1,u=0,steps=0;while(u!==end){u^=1;steps++;if(u===end)break;u=u%2?u+1:u-1;steps++}assert(steps===end,'path');paths++}
 return {sets,answers,flips,duels,graphCases,graphSets,paths};
}
console.log(JSON.stringify(check(),null,2));
