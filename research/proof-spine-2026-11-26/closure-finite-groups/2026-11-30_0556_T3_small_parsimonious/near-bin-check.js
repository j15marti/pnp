const run=function(){
const assert=(x,m="assert")=>{if(!x)throw Error(m)};
const W=[[-1,5,6],[-2,3,4],[2,-3,4],[1,3,-4],[1,2,-4],[-1,-2,-3]];
const P=[[2,5,-4],[1,3,-2],[-2,1,-4],[-5,6,-3],[5,-1,4],[-3,2,4],[-5,3,-1]];
const A=[[4,-2,9],[5,1,2],[4,-7,-2],[-8,5,-3],[6,8,-5],[-3,-1,8],[3,7,1],[-4,-7,-6],[-6,3,-4],[6,-5,-1],[7,2,-8]];
const lit=(l,x)=>x[Math.abs(l)]^(l<0?1:0);
const defect=(r,x)=>1^lit(r[0],x)^lit(r[1],x)^lit(r[2],x);
const synd=(F,x)=>F.reduce((s,r)=>s+defect(r,x),0);
const energy=(F,x)=>F.reduce((s,r)=>s+Number(r.every(l=>!lit(l,x))),0);
const strict=(F,n,ports=[])=>{let p=new Int32Array(n+1),q=new Int32Array(n+1),seen=new Set;for(let r of F){assert(r.length===3&&new Set(r.map(Math.abs)).size===3);let k=r.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k));seen.add(k);for(let l of r){assert(l&&Math.abs(l)<=n);(l>0?p:q)[Math.abs(l)]++}}for(let i=1;i<=n;i++)assert(ports.includes(i)?p[i]===1&&q[i]===0:p[i]===2&&q[i]===2,"balance "+i)};
function table(F,p,b){strict(F,p+b,Array.from({length:b},(_,i)=>p+i+1));let out=[];for(let u=0;u<2**b;u++){let best=99,words=[];for(let v=0;v<2**p;v++){let x=[0,...Array.from({length:p},(_,i)=>v>>i&1),...Array.from({length:b},(_,i)=>u>>i&1)],t=synd(F,x);if(t<best){best=t;words=[]}if(t===best)words.push(v)}out.push({u,min:best,count:words.length,first:words[0]})}return out}
let wire=table(W,4,2),pin=table(P,5,1),anti=table(A,8,1);
assert(wire.map(x=>x.min).join()==="0,1,1,0"&&wire[0].count===1&&wire[3].count===1);
assert(pin.map(x=>x.min).join()==="1,0"&&pin[1].count===1);
assert(anti.map(x=>x.min).join()==="1,2"&&anti[0].count===1);
let minMargin=99,cutChecks=0;
for(let x=0;x<4096;x++)for(let h=0;h<8;h++){let w=0,c=0;for(let i=0;i<12;i++){let b=x>>i&1;w+=b;c+=b^(h>>(i%3)&1);c+=b^(x>>((i+1)%12)&1)}let d=Math.min(w,12-w);if(d){minMargin=Math.min(minMargin,c-d);assert(c>=d+2)}else assert(c===0?(h===(w?7:0)):true);cutChecks++}
assert(minMargin===2);
function compile(F,n){
 strict(F,n);let R=[],v=0,groups=Array.from({length:n+1},()=>[]),maps=[],wires=[],pins=[],ref=[];
 function term(l){let a=++v;groups[Math.abs(l)].push([a,Math.sign(l)]);return Math.sign(l)*a}
 function add(F,p,ports,words,kind){let base=v;v+=p;R.push(...F.map(r=>r.map(l=>Math.abs(l)<=p?Math.sign(l)*(base+Math.abs(l)):ports[Math.abs(l)-p-1]*Math.sign(l))));(kind==="wire"?wires:pins).push({base,p,ports,words})}
 for(let r of F){for(let [i,j] of [[0,1],[0,2],[1,2]]){let a=term(r[i]),b=term(r[j]),z=++v;ref.push(z);R.push([a,b,z]);add(A,8,[z],anti,"pin");add(P,5,[-z],pin,"pin");add(P,5,[-z],pin,"pin")}R.push(r.map(term))}
 for(let i=1;i<=n;i++){let g=groups[i];assert(g.length===12);let pos=g.filter(x=>x[1]===1),neg=g.filter(x=>x[1]===-1);assert(pos.length===6&&neg.length===6);let t=Array(12),h=[++v,++v,++v];for(let j=0;j<3;j++){t[j]=pos[2*j];t[j+3]=pos[2*j+1];t[j+6]=neg[2*j];t[j+9]=neg[2*j+1]}maps.push({i,t,h});for(let j=0;j<12;j++){let s=-t[j][1],c=j%2?1:-1;add(W,4,[s*t[j][0],s*h[j%3]],wire,"wire");add(W,4,[c*t[j][0],c*t[(j+1)%12][0]],wire,"wire")}}
 assert(v===187*n&&R.length===748*n/3);strict(R,v);return {R,v,maps,wires,pins,ref};
}
function lift(G,x){let y=new Uint8Array(G.v+1);for(let {i,t,h} of G.maps){for(let [a] of t)y[a]=x[i];for(let a of h)y[a]=x[i]}for(let {base,p,ports,words} of [...G.wires,...G.pins]){let u=ports.reduce((s,l,i)=>s+(lit(l,y)<<i),0);assert(words[u].count===1);let z=words[u].first;for(let i=0;i<p;i++)y[base+i+1]=z>>i&1}return y}
function S(l,a,b,c){return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]}
let H=[];[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach((l,i)=>H.push(...S(l,4+3*i,5+3*i,6+3*i)));let V=H.map(r=>r.slice());V[0][0]*=-1;V[10][0]*=-1;let V2=H.map(r=>r.slice());V2[1][0]*=-1;V2[6][0]*=-1;let tiny=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
const out=[];let sourceWords=0,physicalVisits=0,lifts=0;
for(let [name,F,n] of [["tiny",tiny,3],["H",H,15],["V",V,15],["V2",V2,15]]){let G=compile(F,n),hist=Array(F.length+1).fill(0),witness=new Map;for(let a=0;a<2**n;a++){let x=[0,...Array.from({length:n},(_,i)=>a>>i&1)],e=energy(F,x);hist[e]++;if(!witness.has(e))witness.set(e,x);sourceWords++;let t=0;for(let r of F){let [u,v,w]=r.map(l=>lit(l,x));t+=3+Number((u^v)===0)+Number((u^w)===0)+Number((v^w)===0)+Number((u^v^w)===0)}assert(t===6*n+4*e)}for(let [e,x] of witness){assert(synd(G.R,lift(G,x))===6*n+4*e);lifts++;physicalVisits+=3*G.R.length}let e=hist.findIndex(x=>x>0);out.push({name,n,sourceSAT:hist[0],minE:e,minCount:hist[e],targetVariables:G.v,targetClauses:G.R.length,B:6*n,targetMin:6*n+4*e})}
assert(out.map(x=>x.sourceSAT).join()==="4,0,128,192");
let contamination=[];for(let [name,F,n] of [["tiny",tiny,3],["V",V,15],["V2",V2,15]]){let G=compile(F,n),x;for(let a=0;a<2**n;a++){let v=[0,...Array.from({length:n},(_,i)=>a>>i&1)];if(energy(F,v)===0){x=v;break}}assert(x);let eq=-1;for(let c=0;c<F.length&&eq<0;c++){let u=F[c].map(l=>lit(l,x));for(let [j,[a,b]] of [[0,[0,1]],[1,[0,2]],[2,[1,2]]])if(u[a]===u[b]){eq=3*c+j;break}}assert(eq>=0);let r=G.ref[eq],y=lift(G,x),pins=G.pins.filter(g=>Math.abs(g.ports[0])===r);assert(pins.length===3);y[r]=1;let masks=pins.map(g=>{let u=lit(g.ports[0],y),F=g.p===8?A:P,b=g.words[u].min;let vs=[];for(let v=0;v<2**g.p;v++){let z=[0,...Array.from({length:g.p},(_,i)=>v>>i&1),u];if(synd(F,z)===b)vs.push(v)}return vs});assert(masks.map(a=>a.length).join()==="13,3,3");let count=0;for(let a of masks[0])for(let b of masks[1])for(let c of masks[2]){let z=y.slice();[a,b,c].forEach((v,j)=>{let g=pins[j];for(let i=0;i<g.p;i++)z[g.base+i+1]=v>>i&1});assert(synd(G.R,z)===6*n+2);count++}assert(count===117);contamination.push({name,reference:r,verifiedBplus2:count,visits:3*G.R.length*count})}

return {status:"PASS",contamination,wire,pin,anti,cutChecks,minMargin,sourceWords,lifts,physicalVisits,out,scope:"Exact local and all 15-bit cut checks, exhaustive source words and one physical canonical lift per nonempty energy bin; no exhaustive target minimization or measured bit/CM."}
};

console.log(JSON.stringify(run(),null,2));
