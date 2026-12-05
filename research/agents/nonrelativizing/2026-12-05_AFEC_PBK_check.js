console.log((function(){
// AFEC-PBK-1 finite checker; node-compatible.
const assert=(p,m)=>{if(!p)throw Error(m)};
const edges=(n)=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
const has=(m,i)=>((m>>i)&1)!==0;
const pop=m=>{let z=0;while(m){z+=m&1;m>>>=1;}return z};
let graphTests=0,edgeCalls=0,guardTests=0,boundaryChecks=0,frontierChecks=0;
function kernel(n,E,k){
 let calls=0,C=new Set(),F=new Set(),low=[];
 const ask=pred=>{calls++;return E.find(pred)};
 for(let i=0;i<=k;i++){
   let e=ask(([u,v])=>!C.has(u)&&!C.has(v));
   if(!e)break;
   if(i===k)return {B:null,calls};
   e.forEach(x=>C.add(x));
 }
 for(const u of C){
   const seen=new Set();
   for(let i=0;i<=k;i++){
     const e=ask(([a,b])=>(a===u&&!seen.has(b))||(b===u&&!seen.has(a)));
     if(!e)break;
     seen.add(e[0]===u?e[1]:e[0]);
   }
   if(seen.size>k)F.add(u);
   else for(const v of seen)low.push([u,v]);
 }
 if(F.size>k)return {B:null,calls};
 const R=low.filter(([u,v])=>!F.has(u)&&!F.has(v));
 assert(R.length<=2*k*k,'edge cap including duplicates');
 function dfs(B,r){
   const e=R.find(([u,v])=>!B.has(u)&&!B.has(v));
   if(!e)return B;
   if(r===0)return null;
   for(const u of e){let z=dfs(new Set([...B,u]),r-1);if(z)return z;}
   return null;
 }
 const z=dfs(new Set(),k-F.size);
 return {B:z?new Set([...F,...z]):null,calls};
}
function cover(E,m){return E.every(([u,v])=>has(m,u)||has(m,v))}
for(let n=1;n<=5;n++){
 const E=edges(n);
 for(let m=0;m<(1<<E.length);m++){
  const G=E.filter((_,i)=>has(m,i));
  let opt=n;for(let a=0;a<(1<<n);a++)if(cover(G,a))opt=Math.min(opt,pop(a));
  for(let k=0;k<=n;k++){
   let {B,calls}=kernel(n,G,k);graphTests++;edgeCalls+=calls;
   assert(calls<=(k+1)+2*k*(k+1),'call cap');
   assert(!!B===(opt<=k),'kernel admission');
   if(B)assert(B.size<=k&&G.every(([u,v])=>B.has(u)||B.has(v)),'cover witness');
  }
 }
}
function hornUnsat(rules,v){
 let S=0;while(true){let old=S;
  for(const r of rules)if((r.pre&S)===r.pre){
   if(r.head===v)return true; S|=1<<r.head;
  }
  if(old===S)return false;
 }
}
function blockers(rules,b,v){
 const out=new Map();
 for(let c=0;c<2;c++){
  const R=rules.filter(r=>r.c===c);
  for(let m=1;m<(1<<R.length);m++){
   if(pop(m)>v+1)continue;
   const C=R.filter((_,i)=>has(m,i));
   let P=0,M=0;
   for(const r of C){P|=r.P;M|=r.M;}
   if((P&M)||!hornUnsat(C,v))continue;
   out.set(P+':'+M,{P,M});
  }
 }
 return [...out.values()];
}
function violates(q,a){return (q.P&a)===q.P&&(q.M&a)===0}
function solveResidual(Q,b,B,mask){
 let fixed=0;for(const u of B)fixed|=1<<u;
 const R=Q.filter(q=>!(q.P&fixed&~mask)&&!(q.M&mask&fixed)).map(q=>({P:q.P&~fixed,M:q.M&~fixed}));
 assert(R.every(q=>pop(q.M)<=1),'residual Horn');
 let S=0;
 while(true){let old=S;
  for(const q of R)if((q.P&S)===q.P){
   if(!q.M)return false;S|=q.M;
  }
  if(old===S)return true;
 }
}
let state=17329;function rng(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
function check(rules,b,v){
 const Q=blockers(rules,b,v);
 const G=edges(b).filter(([u,w])=>Q.some(q=>has(q.M,u)&&has(q.M,w)));
 let root=false;
 for(let a=0;a<(1<<b);a++){
  const direct=[0,1].every(c=>!hornUnsat(rules.filter(r=>r.c===c&&(r.P&a)===r.P&&!(r.M&a)),v));
  const projected=!Q.some(q=>violates(q,a));
  assert(direct===projected,'projection');boundaryChecks++;root||=direct;
 }
 for(let k=0;k<=b;k++){
  const {B}=kernel(b,G,k);
  let opt=false;
  for(let a=0;a<(1<<b);a++)if(pop(a)<=k&&cover(G,a))opt=true;
  assert(!!B===opt,'guarded admission');
  if(!B)continue;
  let fixed=0;for(const u of B)fixed|=1<<u;
  let got=false;
  for(let a=0;a<(1<<b);a++)if((a&fixed)===a){got=solveResidual(Q,b,B,a)||got;frontierChecks++;}
  assert(got===root,'root decision');
 }
 guardTests++;
}
for(let i=0;i<2500;i++){
 const b=3,v=2,R=[];
 for(let j=0;j<1+rng(10);j++){
  let P=rng(1<<b),M=rng(1<<b)&~P;
  R.push({c:rng(2),P,M,pre:rng(1<<v),head:rng(v+1)});
 }
 check(R,b,v);
}
// all-one unique Horn relation with large syntactic backdoor
for(let b=2;b<=5;b++){
 const R=edges(b).map(([u,v])=>({c:0,P:0,M:(1<<u)|(1<<v),pre:0,head:0}));
 for(let u=0;u<b;u++)R.push({c:0,P:0,M:1<<u,pre:0,head:0});
 check(R,b,0);
}
return {graphTests,edgeCalls,guardTests,boundaryChecks,frontierChecks,failures:0};
})());
