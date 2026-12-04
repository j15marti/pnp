// Finite semantic checks only; not a SAT benchmark.
console.log(JSON.stringify((function check(){
 let seed=20261204; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const zeros=(n)=>Array(n).fill(0), dot=(a,b)=>a.reduce((x,v,i)=>x^(v&b[i]),0);
 const mul=(v,M)=>{let out=zeros(M[0].length);for(let i=0;i<v.length;i++)if(v[i])for(let j=0;j<out.length;j++)out[j]^=M[i][j];return out};
 const randAuto=(m,w)=>{const vec=()=>Array.from({length:w},()=>rnd(2));const mat=()=>Array.from({length:w},vec);return {m,w,a:vec(),f:vec(),M:Array.from({length:m},()=>Array.from({length:4},mat))}};
 function ev(A,u,j){let v=A.a;for(let i=0;i<A.m;i++)v=mul(v,A.M[i][2*((u>>i)&1)+((j>>i)&1)]);return dot(v,A.f)}
 function transport(A,u,j,E){
  const r=Math.max(0,...E.map(Math.abs)), C=r+1, key=(bt,bz,c,nz)=>`${bt},${bz},${c},${nz}`;
  let dp=new Map([[key(0,0,0,0),A.a.slice()]]);
  for(let i=0;i<A.m;i++){
   let nd=new Map(),ui=(u>>i)&1,ji=(j>>i)&1;
   for(let [k,v] of dp){let [bt,bz,c,nz]=k.split(",").map(Number);for(let si=0;si<2;si++)for(let ai=0;ai<2;ai++){
    let d=ui-si-bt,z=ji-ai-bz,nbt=+(d<0),nbz=+(z<0);d=(d+2)%2;z=(z+2)%2;
    let vv=mul(v,A.M[i][2*si+ai]);
    for(let e of (d?E:[0])){let x=c+e-z;if(x%2)continue;let nc=x/2;if(Math.abs(nc)>C)throw Error("carry");let k2=key(nbt,nbz,nc,nz|si),w=nd.get(k2)||zeros(A.w);for(let l=0;l<w.length;l++)w[l]^=vv[l];nd.set(k2,w)}
   }}dp=nd;
  }
  let out=0;for(let [k,v] of dp){let [bt,bz,c,nz]=k.split(",").map(Number);if(!bt&&nz)out^=dot(v,A.f)}return out
 }
 function basis(vs,w){let B=Array(w).fill(null);for(let v0 of vs){let v=v0.slice();for(let i=0;i<w;i++)if(v[i]){if(B[i]){for(let j=i;j<w;j++)v[j]^=B[i][j]}else{B[i]=v;break}}}return B.filter(Boolean)}
 function zero(A){let B=basis([A.a],A.w);for(let i=0;i<A.m;i++)B=basis(B.flatMap(v=>A.M[i].map(M=>mul(v,M))),A.w);return B.every(v=>dot(v,A.f)===0)}
 function tensor(A,B){let t=(a,b)=>a.flatMap(x=>b.map(y=>x&y));return {m:A.m,w:A.w*B.w,a:t(A.a,B.a),f:t(A.f,B.f),M:A.M.map((layer,i)=>layer.map((M,s)=>M.flatMap(row=>B.M[i][s].map(row2=>t(row,row2))))) }}
 let convolution=0,identities=0,products=0,zeroCases=0,denseCases=0,rankCases=0;
 for(let trial=0;trial<160;trial++){
  let m=2+rnd(4),L=1<<m,A=randAuto(m,1+rnd(4)),E=[-2,-1,0,1,2].filter(()=>rnd(2)),row=zeros(L),allzero=true;
  for(let u=0;u<L;u++){
   if(u>0)row=row.map((_,j)=>E.reduce((v,e)=>v^row[(j-e+L)%L],ev(A,u,j)));
   for(let j=0;j<L;j++){if(transport(A,u,j,E)!==row[j])throw Error("transport");convolution++;if(ev(A,u,j))allzero=false;}
  }
  if(zero(A)!==allzero)throw Error("identity");identities++;zeroCases+=+allzero;
  let B=randAuto(m,1+rnd(3)),AB=tensor(A,B);
  for(let j=0;j<32;j++){let u=rnd(L),v=rnd(L);if(ev(AB,u,v)!==(ev(A,u,v)&ev(B,u,v)))throw Error("product");products++}
 }
 for(let m=3;m<=10;m++){
  let L=1<<m,t=L/2,row=zeros(L);row[0]=1;let count=0;
  for(let u=1;u<=t;u++){let next=row.map((b,j)=>b|row[(j+L-1)%L]);for(let j=0;j<L;j++){let d=next[j]^row[j]^row[(j+L-1)%L];if(d!==+(j>=1&&j<u))throw Error("OR triangle");count+=d;denseCases++}row=next}
  if(count!==t*(t-1)/2)throw Error("triangle count")
 }
 for(let a=1;a<=7;a++){
  let s=1<<a,rows=Array.from({length:s},(_,i)=>Array.from({length:s},(_,j)=>+(i===j)));if(basis(rows,s).length!==s)throw Error("cut rank");rankCases++;
 }
 return {convolution,identities,zeroCases,products,denseCases,rankCases,discrepancies:0};
})(),null,2));
