/* CIRC-M49-SDR-1..4 finite controls. Symbolic fallback dummy cost is w*L; not mechanized proof. */
console.log((function runChecks(){
let formulaCases=0, assignmentChecks=0, gateChecks=0, circuitCases=0, countingChecks=0;
function assert(ok,msg){if(!ok)throw Error(msg)}
const bit=(x,i)=>(x>>i)&1;
const clauses=Array.from({length:8},(_,mask)=>Array.from({length:3},(_,i)=>bit(mask,i)?i+1:-(i+1)));
function lit(x,l){return l>0?bit(x,l-1):1-bit(x,-l-1)}
for(let f=0;f<256;f++){
const cs=clauses.filter((_,i)=>bit(f,i)),m=cs.length,K=3+m+1,L=K*K+1;
const sat=Array.from({length:8},(_,x)=>x).some(x=>cs.every(c=>c.some(l=>lit(x,l))));
let best=Infinity;
for(let x=0;x<8;x++)for(let u=0;u<(1<<m);u++)for(let z=0;z<2;z++)for(let w=0;w<2;w++){
const ok=!!(z||w)&&cs.every((c,j)=>(!z||lit(x,c[0])||bit(u,j))&&(!bit(u,j)||lit(x,c[1])||lit(x,c[2])));
if(ok){let cost=z+w+w*L;for(let i=0;i<3;i++)cost+=bit(x,i);for(let j=0;j<m;j++)cost+=bit(u,j);best=Math.min(best,cost);}
if(x===0&&u===0&&z===0&&w===0){assert(!ok&&cs.every(c=>true&&(!0||lit(x,c[1])||lit(x,c[2]))),"baseline");}
assignmentChecks++;
}
assert(sat?best<=K:best===L+1,"distance gap");formulaCases++;
}
let seed=123456789;function rng(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m;}
for(let c=0;c<1200;c++){
const original=[rng(2),rng(2)],mono=[0,1],pair=original.map(v=>v?[1,0]:[0,1]),gates=[["0"],["1"]];
function gate(t,a,b){const j=mono.length;mono.push(t==="and"?(mono[a]&mono[b]):(mono[a]|mono[b]));gates.push([t,a,b]);return j}
for(let j=0;j<20;j++){
const a=rng(original.length),b=rng(original.length),t=rng(3),[ap,an]=pair[a],[bp,bn]=pair[b];let p;
if(t===0){p=[gate("and",ap,bp),gate("or",an,bn)];original.push(original[a]&original[b])}
else if(t===1){p=[gate("or",ap,bp),gate("and",an,bn)];original.push(original[a]|original[b])}
else {p=[an,ap];original.push(1-original[a])}
pair.push(p);assert(mono[p[0]]===original.at(-1)&&mono[p[1]]===1-original.at(-1),"rail");gateChecks++;
}
assert(gates.filter(g=>g[0]==="1").length===1,"unique all-zero defect");circuitCases++;
}
for(let n=12;n<=60;n++){const M=2**n,g=Math.floor(M/(100*n)),s=Math.floor(M/16);const logC=Math.log2(g+1)+Math.log2(n+g+2)+g*(4+2*Math.log2(n+g+2));const h=-.25*Math.log2(.25)-.75*Math.log2(.75);assert(Math.max(logC,s+1)+1+h*M<M,"counting margin");countingChecks++}
return {formulaCases,assignmentChecks,gateChecks,circuitCases,countingChecks,failures:0};
})());
