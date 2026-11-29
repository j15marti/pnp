function adaptive(F,mode,cap=15000000){
 const C={arcBuild:0,arc:0,groups:0,replay:0,probes:0},trace=[],rounds=[],A=[],adj=F.map(()=>[]);
 const count=x=>{let n=0;while(x){x&=x-1;n++}return n};
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){
  C.arcBuild++;let ov=F[i].v.filter(v=>F[j].v.includes(v));if(!ov.length)continue;
  for(let scope of mode==="pair"?[ov]:ov.map(v=>[v])){
   const maps=[i,j].map(k=>{let m=new Map();for(let a=0;a<F[k].r.length;a++){
    let w=F[k].r[a],z=scope.reduce((b,v,h)=>b|(((w>>F[k].v.indexOf(v))&1)<<h),0);
    m.set(z,(m.get(z)||0)|(1<<a));C.arcBuild++;
   }return m});
   const e={i,j,scope,maps};adj[i].push(A.length);adj[j].push(A.length);A.push(e)
  }
 }
 let live=F.map(f=>{if(f.r.length>30)throw Error("word cap");return (1<<f.r.length)-1});
 const total=L=>L.reduce((n,x)=>n+count(x),0);
 function close(L,seed){
  let q=seed.slice(),inQ=new Set(q);
  for(let k=0;k<q.length;k++){let a=q[k];inQ.delete(a);let {i,j,maps:[I,J]}=A[a],u=0,v=0;C.arc++;
   for(const [key,m] of I){C.groups++;let z=J.get(key)||0;if((m&L[i])&&(z&L[j])){u|=m;v|=z}}
   for(let [t,w] of [[i,L[i]&u],[j,L[j]&v]]){if(!w)return null;if(w!==L[t]){L[t]=w;for(let b of adj[t])if(!inQ.has(b)){q.push(b);inQ.add(b)}}}
  }return L
 }
 function check(L,guard){
  let R=F.map((f,i)=>f.r.filter((_,a)=>(L[i]&(1<<a))&&(!guard||guard.i!==i||guard.a===a)));
  let changed=true;
  while(changed){changed=false;for(let {i,j,scope} of A){
   const projection=(k,w)=>scope.map(x=>(w>>F[k].v.indexOf(x))&1).join("");
   let U=new Set(R[i].map(w=>{C.replay++;return projection(i,w)})),V=new Set(R[j].map(w=>{C.replay++;return projection(j,w)}));
   let p=R[i].filter(w=>V.has(projection(i,w))),q=R[j].filter(w=>U.has(projection(j,w)));
   if(!p.length||!q.length)return null;if(p.length!==R[i].length||q.length!==R[j].length)changed=true;R[i]=p;R[j]=q
  }}return R.map((r,i)=>r.reduce((x,w)=>x|(1<<F[i].r.indexOf(w)),0))
 }
 let init=close(live.slice(),A.map((_,i)=>i)),verify=check(live,null);
 if(JSON.stringify(init)!==JSON.stringify(verify))throw Error("initial replay mismatch");
 if(!init)return {decision:"UNSAT",reason:"initial closure",C,rounds,trace};
 live=init;let initial=total(live);
 const result=(decision,reason)=>({decision,reason,initial,remaining:total(live),C,rounds,trace,arcs:A.length});
 for(let epoch=0;epoch<=initial;epoch++){
  let order=F.map((f,i)=>i).filter(i=>count(live[i])>1).sort((a,b)=>count(live[a])-count(live[b])||adj[b].length-adj[a].length||a-b),productive=false;
  for(let i of order){
   let drop=0,probes=0;
   for(let a=0;a<F[i].r.length;a++)if(live[i]&(1<<a)){
    if(C.arc+C.groups+C.replay+C.arcBuild>=cap)return result("UNKNOWN","cap");
    let L=live.slice();L[i]=1<<a;probes++;C.probes++;
    if(!close(L,adj[i])){
     if(check(live,{i,a})!==null)throw Error("guard replay mismatch");
     drop|=1<<a;trace.push({epoch,i,a,word:F[i].r[a],owners:F[i].o});
    }
   }
   if(drop){
    let prev=total(live);live[i]&=~drop;productive=true;rounds.push({epoch,i,probes,drop:count(drop),before:prev,afterDirect:total(live)});
    if(!live[i])return result("UNSAT","all rows of one owner rejected");
    let x=close(live.slice(),adj[i]),y=check(live,null);if(JSON.stringify(x)!==JSON.stringify(y))throw Error("reclosure mismatch");
    if(!x)return result("UNSAT","post-admission reclosure");live=x;rounds[rounds.length-1].afterClosure=total(live);break
   }
  }
  if(!productive)return result("UNKNOWN","fixed point");
 }
 return result("UNKNOWN","epoch cap")
}
const fs=require("fs");let data=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));console.log(JSON.stringify(data.filter(x=>x.projection).map(x=>({id:x.id,auth:x.auth,unary:adaptive(x.projection.chart,"unary"),pair:adaptive(x.projection.chart,"pair")}))));