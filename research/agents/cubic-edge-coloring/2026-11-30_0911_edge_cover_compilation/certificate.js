/* Independent V8 replay, 2026-11-30. Run with node certificate.js. */
function certificate(){
const assert=(b)=>{if(!b)throw Error("certificate failed");};
const G=[[-1,-2,3],[-1,-3,2],[2,4,-5],[-2,-4,5],[3,4,-5],[-3,-4,5]];
const energy=(rows,w)=>rows.reduce((s,c)=>s+Number(c.every(l=>Boolean(w&(1<<(Math.abs(l)-1)))!==(l>0))),0);
let weights=[[0,0,0],[0,0,0]], local=0,checks=0, cutCount=0, histogramChecks=0;
for(let x=0;x<2;x++)for(let p=0;p<16;p++){weights[x][energy(G,x+2*p)]++;local++;}
assert(JSON.stringify(weights)==="[[10,4,2],[6,4,6]]");
function prism(p){let e=[];for(let i=0;i<p;i++){e.push([i,(i+1)%p],[i+p,(i+1)%p+p],[i,i+p]);}return e;}
function verify(v,edges){
let inc=Array.from({length:v},()=>[]),nb=Array.from({length:v},()=>[]);
edges.forEach(([a,b],i)=>{inc[a].push(i);inc[b].push(i);nb[a].push(b);nb[b].push(a);});
assert(inc.every(x=>x.length===3));
let m=edges.length, F=inc.map(c=>c.map(i=>i+1));
for(let i=0;i<m;i++){let ids=[i+1,m+4*i+1,m+4*i+2,m+4*i+3,m+4*i+4];F.push(...G.map(c=>c.map(l=>Math.sign(l)*ids[Math.abs(l)-1])));}
let occ=Array.from({length:5*m},()=>[0,0]);F.forEach(c=>{assert(new Set(c.map(Math.abs)).size===3);c.forEach(l=>occ[Math.abs(l)-1][Number(l>0)]++);});assert(occ.every(a=>a[0]===2&&a[1]===2));assert(3*F.length===20*m);
for(let shift=0;shift<Math.min(m,17);shift++){
 let L=new Set(Array.from({length:Math.floor(m/2)},(_,i)=>(i+shift)%m));
 let mix=inc.map((e,i)=>i).filter(i=>inc[i].some(j=>L.has(j))&&inc[i].some(j=>!L.has(j))), U=new Set(mix), A=[];
 while(U.size){let a=U.values().next().value;A.push(a);U.delete(a);for(let b of nb[a]){U.delete(b);for(let c of nb[b])U.delete(c);}}
 assert(A.length*10>=mix.length);cutCount++;
 let q=Math.min(A.length,6),selected=A.slice(0,q);
 for(let a=0;a<(1<<q);a++)for(let b=0;b<(1<<q);b++){
  let zero=new Set();selected.forEach((v,j)=>inc[v].forEach(i=>{if(L.has(i)?a&(1<<j):b&(1<<j))zero.add(i);}));
  let yes=inc.every(e=>e.some(i=>!zero.has(i)));assert(yes===((a&b)===0));checks++;
 }
}
if(m<=9){for(let pin=0;pin<=m;pin++){
 let h=Array(F.length+1).fill(0n), expected=new Set();
 // pin=0 means no pin; otherwise fix external edge pin-1 to false.
 for(let x=0;x<(1<<m);x++){
  if(pin&&((x>>(pin-1))&1))continue;
  let E=inc.reduce((s,c)=>s+Number(c.every(i=>!(x&(1<<i)))),0);
  let p=[1n];
  for(let i=0;i<m;i++){let w=weights[(x>>i)&1],q=Array(p.length+2).fill(0n);p.forEach((a,j)=>w.forEach((b,k)=>q[j+k]+=a*BigInt(b)));p=q;}
  p.forEach((a,j)=>h[E+j]+=a);
 }
 let lower=pin?0:0,upper=v+2*m;
 // Max core energy with all edges false is v, min 0 with at most one edge pinned false.
 for(let e=lower;e<=upper;e++)expected.add(e);
 for(let e=0;e<h.length;e++){assert((h[e]>0n)===expected.has(e));if(h[e]>0n)assert(h[e]>=(1n<<BigInt(m-(pin?1:0))));histogramChecks++;}
}}
}
verify(4,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]);
let k=[];for(let a=0;a<3;a++)for(let b=3;b<6;b++)k.push([a,b]);verify(6,k);
for(let p of [3,5,7,11,31,101])verify(2*p,prism(p));
return {local,weights,cutCount,checks,histogramChecks};
}
console.log(JSON.stringify(certificate(),null,2));
