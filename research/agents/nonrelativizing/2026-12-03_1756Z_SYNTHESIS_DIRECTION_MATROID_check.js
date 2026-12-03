function check(){
 const assert=(x)=>{if(!x)throw Error("failed")};
 const span=vs=>{let s=new Set([0]);for(let v of vs)for(let w of [...s])s.add(v^w);return s};
 const coset=(v,K)=>Math.min(...[...K].map(w=>w^v));
 const counters={palettes:0,circuits:0,quotientTriangles:0,games:0,fibers:0,terminalQuotients:0};
 for(let r=1;r<=4;r++){
  const M=(1<<r)-1;
  for(let mask=1;mask<(1<<M);mask++){
   const D=[];for(let i=0;i<M;i++)if(mask>>i&1)D.push(i+1);
   const independent=span(D).size===2**D.length;
   if(!independent){
    let C=D.slice();
    for(let i=C.length-1;i>=0;i--){const A=C.filter((_,j)=>j!==i);if(span(A).size<2**A.length)C=A;}
    assert(C.length>=3&&span(C).size===2**(C.length-1));
    const K=span(C.slice(0,-3)), v=C.slice(-3).map(x=>coset(x,K));
    assert(new Set(v).size===3&&!v.includes(0)&&(v[0]^v[1]^v[2])===0);
    counters.quotientTriangles++;
   }
   if(D.length<=r+1&&!independent&&D.every((_,i)=>span(D.filter((_,j)=>j!==i)).size===2**(D.length-1)))counters.circuits++;
   counters.palettes++;
  }
 }
 const other=(j,b)=>[0,1,2].filter(x=>x!==j)[b];
 for(let l=3;l<=5;l++){
  const C=Array.from({length:l-1},(_,i)=>1<<i);C.push((1<<(l-1))-1);
  const K=C.slice(0,-3), D=C.slice(-3), KS=span(K), all=span(C);
  const rhs=D[1];
  for(let n=0;n<=3;n++)for(let q=0;q<(1<<n);q++)for(let t=0;t<(1<<(1<<n));t++){
   const original=(i,u)=>i===n?Boolean(t>>u&1):(q>>i&1)?original(i+1,u)&&original(i+1,u|(1<<i)):original(i+1,u)||original(i+1,u|(1<<i));
   const terminal=(i,res,cols)=>i===cols.length?res===0:terminal(i+1,res,cols)||terminal(i+1,res^cols[i],cols);
   const recur=(i,u,j,res)=>{
    if(i===n){const cols=[D[j],D[(t>>u&1)?other(j,0):j],...K];return terminal(0,res,cols);}
    if(q>>i&1)return recur(i+1,u,j,res)&&recur(i+1,u|(1<<i),j,res);
    return [res,res^D[j]].some(v=>recur(i+1,u,other(j,0),v)&&recur(i+1,u|(1<<i),other(j,1),v));
   };
   const actual=[rhs,rhs^D[0]].some(v=>recur(0,0,other(0,0),v)&&recur(0,0,other(0,1),v));
   assert(actual===original(0,0));counters.games++;
   for(let d=0;d<2;d++)for(let u=0;u<(1<<n);u++){
    let j=other(0,d),cols=[D[0]];
    for(let i=0;i<n;i++)if(!(q>>i&1)){cols.push(D[j]);j=other(j,u>>i&1);}
    cols.push(D[j],D[(t>>u&1)?other(j,0):j],...K);
    assert(span(cols).size===all.size);counters.fibers++;
   }
  }
  for(const v of all)for(const b of all){assert(KS.has(v^b)===(coset(v,KS)===coset(b,KS)));counters.terminalQuotients++;}
 }
 return counters;
}
console.log(JSON.stringify(check()));
