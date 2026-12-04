// NCB-1 / CB4-1 independent small checker, Node.js.
const assert=(b)=>{if(!b)throw Error("assertion")};
const prod=(a,k)=>k===0?[[]]:prod(a,k-1).flatMap(t=>a.map(v=>[...t,v]));
const S=[-1,0,1], P=prod(S,2), signs=[-1,1];
let closure=0, triples=0, comparisons=0, brute=0;
for(let mask=1;mask<512;mask++){
 const R=P.filter((_,i)=>(mask>>i)&1);
 for(const q of P){
  const direct=R.some(p=>q.every((v,i)=>!v||v===p[i]));
  const unary=q.every((v,i)=>!v||R.some(p=>p[i]===v));
  const pair=!q[0]||!q[1]||R.some(p=>p[0]===q[0]&&p[1]===q[1]);
  assert(direct===(unary&&pair));closure++;
 }
}
let seed=81234;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
const pick=a=>a[Math.floor(rng()*a.length)];
const clauses=[];
const neigh=[[1,2,3,4],[0,2],[0,1],[0,4],[0,3]];
for(let a=0;a<5;a++)for(let i=0;i<neigh[a].length;i++)for(let j=i+1;j<neigh[a].length;j++)for(let d of signs)clauses.push([d,a,neigh[a][i],neigh[a][j]]);
const sat=(C,v)=>C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
for(let z=0;z<160;z++){
 const x=2+z%3,D=Array.from({length:x},(_,i)=>i+1);
 const C=Array.from({length:2+Math.floor(rng()*18)},()=>pick(clauses));
 let global=false;
 for(const v of prod(D,5)){brute++;if(sat(C,v))global=true}
 let local=false;
 for(let h of D){
  const M=[[1,2],[3,4]].map(([a,b])=>prod(D,2).filter(([i,j])=>{let v=[h,0,0,0,0];v[a]=i;v[b]=j;return sat(C.filter(c=>[a,b].includes(c[1])),v)}).map(([i,j])=>[Math.sign(i-h),Math.sign(j-h)]));
  for(const q of prod(S,4)){
   if(!M.every((r,k)=>r.some(p=>p.every((v,i)=>!q[2*k+i]||v===q[2*k+i]))))continue;
   if(C.filter(c=>c[1]===0).every(([d,a,b,c])=>q[b-1]===-d||q[c-1]===-d))local=true;
  }
 }
 assert(local===global);comparisons++;
}
let pat=new Set();
for(const [a,b,c] of prod([1,2,3,4,5],3)){
 if(a===3||b===3||c===3)continue;
 if(a>b||a>c)pat.add([+(a>3),+(b<3),+(c<3)].join(""));
 triples++;
}
assert(pat.size===7&&!pat.has("000"));
console.log(JSON.stringify({closure,comparisons,brute,triples,patterns:[...pat].sort()}));
