"use strict";
function audit(peers) {
const bit=i=>1n<<BigInt(i),range=n=>Array.from({length:n},(_,i)=>i);
const XOR=(a,b)=>{let c=new Set(a);for(const x of b)c.has(x)?c.delete(x):c.add(x);return c};
const prod=(a,b)=>{let c=new Set();for(const x of a)for(const y of b){let z=x|y;c.has(z)?c.delete(z):c.add(z)}return c};
const key=a=>[...a].sort((a,b)=>a<b?-1:a>b?1:0).join(",");
const lin=(v)=>new Set([bit(v)]);
const vars=q=>{let x=0n;for(const m of q)x|=m;return x};
function sub(q,v,f){let p=new Set(),a=new Set();let m=bit(v);for(const x of q)(x&m?a:p).add(x&m?x^m:x);return XOR(p,prod(a,f))}
function eliminate(rows,qs,inside,all) {
 let rs=rows.map(x=>new Set(x)),ps=qs.map(x=>new Set(x)),free=new Set(inside);
 // Internal pivots first, followed by boundary pivots for canonical phase.
 const order=[...inside].sort((a,b)=>b-a).concat([...all].filter(x=>!inside.has(x)).sort((a,b)=>b-a));
 const out=[];
 for(const v of order){let m=bit(v),i=rs.findIndex(r=>r.has(m));if(i<0)continue;
 let pivot=rs.splice(i,1)[0],f=XOR(pivot,new Set([m]));
 rs=rs.map(r=>r.has(m)?XOR(r,pivot):r);ps=ps.map(q=>sub(q,v,f));
 for(let j=0;j<out.length;j++)if(out[j].has(m))out[j]=XOR(out[j],pivot);
 if(inside.has(v))free.delete(v);else out.push(pivot);
 }
 if(rs.some(r=>r.has(0n)))return null;
 return {rows:out,qs:ps,free};
}
function basis(qs){let p=new Map();for(let q of qs){q=new Set(q);while(q.size){let m=[...q].reduce((a,b)=>a>b?a:b);if(p.has(m))q=XOR(q,p.get(m));else{p.set(m,q);break}}}return [...p.values()]}
function marginal(rows,q,inside,all,weight){
 let z=eliminate(rows,[q],inside,all);if(!z)return null;
 let free=z.free;rows=z.rows;q=z.qs[0];let w=weight;
 // Pair pivots over remaining internal coordinates, then radical sums.
 while(true){let a=-1,b=-1;
 for(const i of free){for(const j of free){if(i<j&&q.has(bit(i)|bit(j))){a=i;b=j;break}}if(a>=0)break}
 if(a<0)break;
 let A=bit(a),B=bit(b),L=new Set(),M=new Set(),R=new Set();
 for(const t of q){if(t===(A|B))continue;if(t&A)L.add(t^A);else if(t&B)M.add(t^B);else R.add(t)}
 q=XOR(R,prod(L,M));free.delete(a);free.delete(b);w*=2n;
 }
 for(const a of free){let A=bit(a),L=new Set(),R=new Set();for(const t of q){if(t&A)L.add(t^A);else R.add(t)}q=R;rows.push(L);w*=2n}
 let y=new Set([...all].filter(x=>!inside.has(x)));z=eliminate(rows,[q],new Set(),y);if(!z)return null;
 q=z.qs[0];if(q.has(0n)){q.delete(0n);w=-w}
 return {rows:z.rows,q,w};
}
function add(map,t){if(!t||!t.w)return;let k=t.rows.map(key).join(";")+"|"+key(t.q);let x=map.get(k);if(x){x.w+=t.w;if(!x.w)map.delete(k)}else map.set(k,t)}
function compile(C,inside,all){
 let rows=C.map(c=>new Set([0n,...c.map(bit)])),qs=C.map(c=>prod(lin(c[0]),lin(c[1])));
 let z=eliminate(rows,qs,inside,all);if(!z)return {terms:new Map(),den:0,rank:0,work:0};
 let Q=basis(z.qs),d=Q.length;if(d>18)throw Error("audit rank cap "+d);
 let reducedAll=new Set([...all].filter(v=>!inside.has(v)||z.free.has(v))),terms=new Map();
 for(let i=0;i<2**d;i++){let q=new Set();for(let j=0;j<d;j++)if(i&(1<<j))q=XOR(q,Q[j]);add(terms,marginal(z.rows,q,z.free,reducedAll,1n))}
 return {terms,den:d,rank:d,work:2**d};
}
function join(A,B,inside,all){
 let terms=new Map(),work=0;
 if(A.terms.size*B.terms.size>1000000)throw Error("audit join cap");
 for(const a of A.terms.values())for(const b of B.terms.values()){work++;add(terms,marginal(a.rows.concat(b.rows),XOR(a.q,b.q),inside,all,a.w*b.w))}
 return {terms,den:A.den+B.den,work};
}
function value(A,x){let v=0n;function ev(q){let p=0;for(const m of q)if((x&m)===m)p^=1;return p}
 for(const a of A.terms.values())if(a.rows.every(r=>!ev(r)))v+=ev(a.q)?-a.w:a.w;
 let den=1n<<BigInt(A.den);if(v%den)throw Error("noninteger signature");return v/den}
function clause(C){let by=range(C.length).map(()=>[]);C.forEach((cs,v)=>cs.forEach(c=>by[c].push(v)));return by}
function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
function scope(cs){return new Set(cs.flat())}
function intersect(a,b){return new Set([...a].filter(x=>b.has(x)))}
function minus(a,b){return new Set([...a].filter(x=>!b.has(x)))}
function solve(C,chunk){const cs=clause(C),parts=[];for(let i=0;i<cs.length;i+=chunk)parts.push(cs.slice(i,i+chunk));
 let A={terms:new Map(),den:0};add(A.terms,{rows:[],q:new Set(),w:1n});let active=new Set(),peak=1,work=0,rank=0,trace=[];
 for(let i=0;i<parts.length;i++){
 let p=parts[i],s=scope(p),others=scope(parts.filter((_,j)=>j!==i).flat()),bd=intersect(s,others);
 let B=compile(p,minus(s,bd),s);rank=Math.max(rank,B.rank);work+=B.work;
 let all=new Set([...active,...bd]),future=scope(parts.slice(i+1).flat()),next=intersect(all,future);
 A=join(A,B,minus(all,next),all);work+=A.work;active=next;peak=Math.max(peak,A.terms.size,B.terms.size);
 trace.push([bd.size,B.rank,B.terms.size,active.size,A.terms.size]);
 }
 return {count:String(value(A,0n)),peak,work,rank,trace};
}
function reference(C){let n=C.length,by=clause(C),calls=0;function go(U){calls++;if(!U)return 1n;let best=null;for(let c=0;c<n;c++)if(U&bit(c)){let vs=by[c].filter(v=>C[v].every(d=>U&bit(d)));if(best===null||vs.length<best.length)best=vs;if(!best.length)return 0n}let ans=0n;for(let v of best)ans+=go(U^C[v].reduce((m,c)=>m|bit(c),0n));return ans}return {count:String(go(bit(n)-1n)),calls}}
let rng=1234567;function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng>>>16}
let checks=0;
for(let t=0;t<300;t++){let n=3+rand()%5,all=new Set(range(n)),inside=new Set(range(n).filter(()=>rand()%2)),C=range(1+rand()%6).map(()=>{let s=new Set();while(s.size<3)s.add(rand()%n);return [...s]});let A=compile(C,inside,all),outer=minus(all,inside);let X=range(n).map(bit);
for(let i=0;i<2**n;i++){let x=BigInt(i);if([...inside].some(v=>x&X[v]))continue;let c=0n;for(let j=0;j<2**n;j++){let y=BigInt(j);if([...outer].some(v=>(x&X[v])!==(y&X[v])))continue;if(C.every(cl=>cl.filter(v=>y&X[v]).length===1))c++}if(value(A,x)!==c)throw Error("signature mismatch");checks++}}
let out=[];for(const [id,C,chunk,expected] of [["prism12",prism(12),6,"3"],["prism24",prism(24),6,"3"],["grid2",grid(2),24,"19"],["grid3",grid(3),24,"706"],["grid4",grid(4),24,"140033"],...peers.map(p=>["peer"+p.n,p.C,6,"0"])]){
try {let a=solve(C,chunk);let ref=C.length<=30?reference(C):null;if(a.count!==expected||(ref&&a.count!==ref.count))throw Error("count mismatch");out.push({id,N:8*JSON.stringify({n:C.length,C}).length,expected,ref,...a})}catch(e){if(!String(e).includes("audit"))throw e;out.push({id,decline:String(e)})}}

let certChecks=0,zeroChecks=0;
function diff(A,B){let D={terms:new Map(),den:Math.max(A.den,B.den)};for(const [X,sgn] of [[A,1n],[B,-1n]])for(const a of X.terms.values())add(D.terms,{rows:a.rows,q:a.q,w:sgn*a.w*(1n<<BigInt(D.den-X.den))});return D}
function normNumerator(D,all){let acc=0n;for(const a of D.terms.values())for(const b of D.terms.values()){const t=marginal(a.rows.concat(b.rows),XOR(a.q,b.q),all,all,a.w*b.w);if(t)acc+=t.w;}return acc}
for(let t=0;t<120;t++){
 let n=3+rand()%5,all=new Set(range(n)),inside=new Set(range(n).filter(()=>rand()%2)),outside=minus(all,inside),C=range(1+rand()%4).map(()=>{let s=new Set();while(s.size<3)s.add(rand()%n);return [...s]});
 let A=compile(C,inside,all),B=compile(t%2?C.concat([C[0]]):C.slice(1),inside,all);let D=diff(A,B),got=normNumerator(D,outside),want=0n;
 for(let i=0;i<2**n;i++){let x=BigInt(i);if([...inside].some(v=>x&bit(v)))continue;let a=value(A,x)-value(B,x);want+=a*a}
 if(got!==(want<<(2n*BigInt(D.den))))throw Error("squared norm mismatch");certChecks++;if(!got)zeroChecks++;
}
// Two distinct canonical lists for the same nonzero function.
let all=new Set([0]),A={terms:new Map(),den:0},B={terms:new Map(),den:0};
add(A.terms,{rows:[],q:new Set(),w:1n});
add(B.terms,{rows:[new Set([1n])],q:new Set(),w:1n});
add(B.terms,{rows:[new Set([1n,0n])],q:new Set(),w:1n});
let D=diff(A,B);if(D.terms.size!==3||normNumerator(D,all)!==0n)throw Error("nontrivial equality mismatch");
return {certChecks,zeroChecks,nontrivialZeroIdentityTerms:D.terms.size};
}
const peers=[{"n":12,"C":[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]],"sha256":"6569ca04d1691fed827aed175898aa7ba3d8a192cc29b2e2c73fcee37071f2d1"},{"n":18,"C":[[0,1,4],[1,2,6],[0,3,4],[0,1,2],[7,10,15],[5,7,14],[5,7,8],[5,8,12],[6,8,10],[4,12,17],[6,9,11],[11,13,16],[10,11,13],[12,14,17],[13,15,16],[14,15,16],[3,9,17],[2,3,9]],"sha256":"9cea5cce9422c80c4c32fa38d0b304af864a75f5c1520c6d501684a15a2a4a5e"},{"n":24,"C":[[0,1,23],[0,1,2],[1,2,3],[2,3,4],[0,4,5],[4,5,6],[5,6,7],[6,7,8],[3,8,12],[8,10,20],[9,10,11],[10,11,12],[11,12,13],[9,13,18],[13,14,15],[14,15,16],[15,16,17],[14,16,17],[9,18,19],[17,18,19],[19,20,21],[20,21,22],[21,22,23],[7,22,23]],"sha256":"5c16beca7b343499e520762ce8b2708a79dbbe2374356e878b8fccfcd520d24d"},{"n":30,"C":[[0,1,29],[0,1,2],[3,8,28],[0,2,13],[3,4,5],[4,5,6],[3,5,6],[6,7,8],[7,9,26],[2,9,10],[9,10,11],[10,11,12],[7,11,12],[12,13,14],[13,21,29],[14,15,16],[15,16,17],[15,17,18],[16,17,19],[18,19,20],[19,20,21],[18,20,25],[22,23,26],[22,23,27],[22,24,25],[21,24,25],[8,27,28],[23,26,27],[1,24,29],[4,14,28]],"sha256":"7b141199ad84d7f981b9049ff6b95a141894d2409758b8f9aac049969f1b659a"}];
console.log(JSON.stringify(audit(peers),null,2));
