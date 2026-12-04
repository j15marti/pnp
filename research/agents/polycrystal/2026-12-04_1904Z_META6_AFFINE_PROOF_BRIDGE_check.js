function run(){
let seed=20261204;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const parity=x=>{let r=0;while(x){x&=x-1n;r^=1}return r};
const bits=x=>{let a=[];for(let i=0;x;x>>=1n,i++)if(x&1n)a.push(i);return a};
const xorMasks=(B,c)=>bits(c).reduce((v,i)=>v^B[i],0n);
const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
const key=c=>c.join(",");
const clauseOK=(c,y)=>c.some(l=>Number((y>>BigInt(Math.abs(l)-1))&1n)===(l>0?1:0));
const litOK=(l,x)=>parity(l[0]&x)===l[1];
const sat=(F,x)=>F.A.every(l=>litOK(l,x))&&F.C.every(c=>c.some(l=>litOK(l,x)));
let counts={fixtures:0,sourceAssignments:0,projectionChecks:0,identityChecks:0,forbiddenRows:0,resolutionTrials:0,resolutionRecords:0,reconstructed:0,unsat:0,linearConflicts:0,maxRank:0,largeCases:0,largeRank:0};
function compile(F){
 let B=[], echelon=new Map(), eqValues=[], eqOrigins=[], identities=[];
 function reduce(mask){
  let c=0n, v=mask;
  while(v){let i=v.toString(2).length-1;if(!echelon.has(i))break;let e=echelon.get(i);v^=e.v;c^=e.c}
  return {v,c};
 }
 function add(mask){
  let {v,c}=reduce(mask);if(!v)return c;
  let e=1n<<BigInt(B.length),i=v.toString(2).length-1;B.push(mask);echelon.set(i,{v,c:c^e});return e;
 }
 for(let j=0;j<F.A.length;j++){
  let [mask,b]=F.A[j],old=B.length,c=add(mask);
  if(B.length>old){eqValues.push(b);eqOrigins.push(j)}
  else{
   let d=bits(c).reduce((s,i)=>s^eqValues[i],0);
   if(d!==b){
    if(xorMasks(B,c)!==mask)throw Error("linear conflict identity");
    let origins=bits(c).map(i=>eqOrigins[i]).concat(j);
    if(origins.reduce((v,i)=>v^F.A[i][0],0n)!==0n||origins.reduce((v,i)=>v^F.A[i][1],0)!==1)throw Error("bad conflict");
    return {conflict:origins};
   }
  }
 }
 let r0=B.length;const freeMask=(1n<<BigInt(r0))-1n;
 let Cs=F.C.map((C,j)=>C.map(([mask,b],k)=>{
  let c=add(mask); if(xorMasks(B,c)!==mask)throw Error("mask identity");counts.identityChecks++;
  let d=bits(c&freeMask).reduce((s,i)=>s^eqValues[i],0);
  identities.push({j,k,c});return [c>>BigInt(r0),b^d];
 }));
 let rows=[],seen=new Set();
 for(let j=0;j<Cs.length;j++){
  let C=Cs[j],scope=bits(C.reduce((a,l)=>a|l[0],0n));
  if(scope.length>20)throw Error("test scope cap");
  for(let a=0;a<2**scope.length;a++){
   let y=scope.reduce((v,i,k)=>v|(BigInt((a>>k)&1)<<BigInt(i)),0n);
   if(C.some(l=>litOK(l,y)))continue;
   let c=norm(scope.map((i,k)=>((a>>k)&1)?-(i+1):i+1));counts.forbiddenRows++;
   if(!seen.has(key(c))){rows.push({c,j,y});seen.add(key(c))}
  }
 }
 return {B,r0,eqValues,eqOrigins,identities,Cs,rows,r:B.length-r0};
}
function dp(P){
 let proof=P.rows.map(x=>({c:x.c,j:x.j,y:x.y})),live=proof.map((_,i)=>i),back=[];
 function checkEmpty(){return live.some(i=>proof[i].c.length===0)}
 if(checkEmpty())return {sat:false,proof};
 for(let z=1;z<=P.r;z++){
  let pos=live.filter(i=>proof[i].c.includes(z)),neg=live.filter(i=>proof[i].c.includes(-z));
  back.push(pos.concat(neg).map(i=>proof[i].c));
  live=live.filter(i=>!proof[i].c.includes(z)&&!proof[i].c.includes(-z));
  let seen=new Set(live.map(i=>key(proof[i].c)));
  for(let a of pos)for(let b of neg){
   counts.resolutionTrials++;let c=norm(proof[a].c.filter(l=>l!==z).concat(proof[b].c.filter(l=>l!==-z)));
   if(c.some(l=>c.includes(-l)))continue;
   if(!seen.has(key(c))){seen.add(key(c));live.push(proof.length);proof.push({c,a,b,z});counts.resolutionRecords++}
  }
  if(checkEmpty())return {sat:false,proof};
 }
 let y=0n;
 for(let z=P.r;z>=1;z--){
  if(!back[z-1].every(c=>clauseOK(c,y)))y|=1n<<BigInt(z-1);
  if(!back[z-1].every(c=>clauseOK(c,y)))throw Error("back substitution");
 }
 return {sat:true,proof,y};
}
function reconstruct(P,y){
 let v=P.eqValues.concat(Array.from({length:P.r},(_,i)=>Number((y>>BigInt(i))&1n))),E=new Map();
 for(let j=0;j<P.B.length;j++){
  let m=P.B[j],b=v[j];
  while(m){let i=m.toString(2).length-1;if(!E.has(i)){E.set(i,[m,b]);break}let e=E.get(i);m^=e[0];b^=e[1]}
  if(!m&&b)throw Error("basis not independent");
 }
 let x=0n;for(let i of [...E.keys()].sort((a,b)=>a-b)){let [m,b]=E.get(i);if((parity(m&x)^b)!==0)x|=1n<<BigInt(i)}
 return x;
}
function verify(F,P,D){
 for(let k=0;k<D.proof.length;k++){
  let p=D.proof[k];
  if(p.j!==undefined){
   let C=P.Cs[p.j],scope=bits(C.reduce((a,l)=>a|l[0],0n));
   let expect=norm(scope.map(i=>(p.y>>BigInt(i))&1n?-(i+1):i+1));
   if(key(expect)!==key(p.c)||C.some(l=>litOK(l,p.y)))throw Error("bad source certificate");
  }else{
   if(p.a>=k||p.b>=k)throw Error("bad parent");
   let a=D.proof[p.a].c,b=D.proof[p.b].c;if(!a.includes(p.z)||!b.includes(-p.z))throw Error("pivot");
   let c=norm(a.filter(l=>l!==p.z).concat(b.filter(l=>l!==-p.z)));
   if(key(c)!==key(p.c)||c.some(l=>c.includes(-l)))throw Error("resolvent");
  }
 }
 if(!D.sat&&!D.proof.some(p=>p.c.length===0))throw Error("no empty clause");
 if(D.sat){if(!P.rows.every(p=>clauseOK(p.c,D.y)))throw Error("projected witness");let x=reconstruct(P,D.y);if(!sat(F,x))throw Error("native witness");counts.reconstructed++}
}
for(let t=0;t<750;t++){
 let n=1+rnd(7),mask=()=>BigInt(rnd(2**n)),lit=()=>[mask(),rnd(2)];
 let F={A:Array.from({length:rnd(6)},lit),C:Array.from({length:rnd(8)},()=>Array.from({length:rnd(4)},lit))};
 let P=compile(F),reference=false,actual=new Set(),r=0;
 for(let a=0;a<2**n;a++){let x=BigInt(a);counts.sourceAssignments++;if(sat(F,x)){reference=true;if(!P.conflict){let y=0n;for(let j=P.r0;j<P.B.length;j++)y|=BigInt(parity(P.B[j]&x))<<BigInt(j-P.r0);actual.add(String(y))}}}
 if(P.conflict){if(reference)throw Error("false linear conflict");counts.linearConflicts++;counts.unsat++;counts.fixtures++;continue}
 counts.maxRank=Math.max(counts.maxRank,P.r);
 for(let a=0;a<2**P.r;a++){let y=BigInt(a);counts.projectionChecks++;let a1=actual.has(String(y)),a2=P.rows.every(p=>clauseOK(p.c,y));if(a1!==a2)throw Error("projection mismatch")}
 let D=dp(P);verify(F,P,D);if(D.sat!==reference)throw Error("decision mismatch");counts.unsat+=!D.sat;counts.fixtures++;
}
// Many dense affine observations, but each quotient clause sees one bit.
for(let n of [16,32,64,128]){
 let full=(1n<<BigInt(n))-1n,B=Array.from({length:n-1},(_,i)=>full^(1n<<BigInt(i))),F={A:[],C:B.map((v,i)=>[[v,i%2]])};
 let P=compile(F);let D=dp(P);verify(F,P,D);if(!D.sat||P.r!==n-1||P.rows.some(p=>p.c.length!==1))throw Error("dense control");
 counts.largeCases++;counts.largeRank=Math.max(counts.largeRank,P.r);
}
// Dense rank-one rows plus contradictory clauses, to force an actual short proof.
for(let n of [16,32,64,128]){
 let m=(1n<<BigInt(n))-1n,F={A:[],C:[[[m,0]],[[m,1]]]},P=compile(F),D=dp(P);
 verify(F,P,D);if(D.sat||P.r!==1)throw Error("dense unsat");counts.largeCases++;
}
return counts;
}
console.log(JSON.stringify(run(),null,2));
