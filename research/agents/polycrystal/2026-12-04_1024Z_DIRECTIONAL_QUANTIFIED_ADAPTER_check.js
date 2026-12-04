'use strict';
function checkQuantifiedAdapter(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const n=3,x=3,universe=range(8).map(mask=>range(n).map(i=>(mask&(1<<i)?1:-1)*(i+1)));
 function compile(F){
  let next=3*n;const newV=()=>next++,A=[],D=[];
  const Q=i=>i,T=i=>n+2*i,R=i=>n+2*i+1;
  const K=newV(),p=newV(),q=newV(),a=newV(),b=newV(),c=newV(),d=newV();A.push([p,a,b],[q,c,d],[K,p,q]);
  for(let i=0;i<n;i++){
   for(const rail of [T(i),R(i)])A.push([newV(),rail,K]);
   let u=newV();A.push([u,T(i),R(i)],[newV(),u,K]);
   let z=newV();A.push([z,Q(i),R(i)],[newV(),z,K]);
   D.push([[newV(),T(i),R(i)],[newV(),Q(i),R(i)]])
  }
  for(const C of F){const rails=C.map(l=>l>0?R(l-1):T(-l-1));const u=newV(),v=newV();A.push([u,rails[0],rails[1]],[v,rails[2],K],[newV(),u,v])}
  assert(next===11*n+3*F.length+7,"variable count");assert(A.length+D.flat().length===8*n+3*F.length+3,"clause count");
  return {A,D,next}
 }
 function pure(cs,s,pins){
  const vars=[...new Set(cs.flat())],a={},hi={};for(const v of vars){const t=pins[v];a[v]=t===undefined?1:(s===1?t:x+1-t);hi[v]=t===undefined?x:a[v]}
  let changed=true;while(changed){changed=false;for(const [v,b,c] of cs){let t=1+Math.min(a[b],a[c]);if(t>a[v]){if(t>hi[v])return false;a[v]=t;changed=true}}}return true
 }
 function extension(G,pins){return pure(G.A,1,pins)&&G.D.every(cs=>pure(cs,-1,pins))}
 function qgame(domain,univ,order,leaf){
  const a=[];function rec(i){if(i===n)return leaf(a);const v=order[i],u=(univ>>v)&1;for(const t of domain){a[v]=t;const b=rec(i+1);if(b!==Boolean(u))return b}return Boolean(u)}return rec(0)
 }
 const tuples=[];for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++)tuples.push([a,b,c]);
 let proxyChecks=0,leafChecks=0,gameChecks=0;
 const blank=compile([]);
 for(const qs of tuples)for(let mask=0;mask<64;mask++){
  const pins=Object.fromEntries(qs.map((v,i)=>[i,v]));for(let j=0;j<6;j++)pins[n+j]=1+((mask>>j)&1);
  const expected=qs.every((v,i)=>pins[n+2*i]===(v>=2?2:1)&&pins[n+2*i+1]===(v===1?2:1));
  assert(extension(blank,pins)===expected,"proxy equivalence");proxyChecks++;
 }
 for(let f=0;f<256;f++){
  const F=universe.filter((_,i)=>f&(1<<i)),G=compile(F),table={};
  const boolLeaf=a=>F.every(C=>C.some(l=>Boolean(a[Math.abs(l)-1])===(l>0)));
  for(const qs of tuples){
   const pins=Object.fromEntries(qs.map((v,i)=>[i,v]));for(let i=0;i<n;i++){pins[n+2*i]=qs[i]>=2?2:1;pins[n+2*i+1]=qs[i]===1?2:1}
   const yes=extension(G,pins);assert(yes===boolLeaf(qs.map(v=>v>=2)),"matrix equivalence");table[qs.join(",")]=yes;leafChecks++;
  }
  for(let mask=0;mask<8;mask++)for(const order of [[0,1,2],[2,1,0],[1,0,2]]){
   assert(qgame([0,1],mask,order,boolLeaf)===qgame([1,2,3],mask,order,a=>table[a.join(",")]),"quantified adapter");gameChecks++;
  }
 }
 return {proxyChecks,leafChecks,gameChecks}
}
console.log(JSON.stringify(checkQuantifiedAdapter(),null,2));
