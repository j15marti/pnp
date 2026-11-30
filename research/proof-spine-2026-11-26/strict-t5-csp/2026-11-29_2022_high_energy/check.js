function pilot(runGenerator,manifest){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const cost={literalReads:0,pairProbes:0,cycleChecks:0,treeCandidates:0,treeEdges:0,clauseChecks:0,convolutionProducts:0,bruteWords:0,bruteLiteralReads:0,generatorAttempts:0};
 function prep(F,n){
  let occ=Array.from({length:n+1},()=>[0,0]), seen=new Set(), adj=Array.from({length:n+F.length},()=>[]), pairs=new Map(), used=new Set(), cycles=[];
  for(let j=0;j<F.length;j++){let C=F[j];assert(C.length===3&&new Set(C.map(Math.abs)).size===3,"distinct");let key=C.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"duplicate");seen.add(key);
   for(let i=0;i<3;i++){let l=C[i],v=Math.abs(l)-1,c=n+j,s=+(l<0),id=3*j+i;occ[v+1][s]++;adj[v].push([c,s,id]);adj[c].push([v,s,id]);cost.literalReads++}
   for(let i=0;i<3;i++)for(let k=i+1;k<3;k++){let a=Math.abs(C[i]),b=Math.abs(C[k]),key=[Math.min(a,b),Math.max(a,b)].join(","),s=+(C[i]<0)^+(C[k]<0),ids=[3*j+i,3*j+k];let old=pairs.get(key)||[[],[]];cost.pairProbes++;
    if(ids.every(e=>!used.has(e))){let p=old[1-s].find(z=>{cost.pairProbes++;return z.every(e=>!used.has(e))});if(p){let cyc=[...p,...ids];cyc.forEach(e=>used.add(e));cycles.push(cyc)}}
    old[s].push(ids);pairs.set(key,old);
   }
  }
  assert(occ.slice(1).every(o=>o[0]===2&&o[1]===2),"balance");
  // Independent certificate check: four distinct incidence edges, degree two on four vertices, odd sign.
  let chk=new Set();for(let cyc of cycles){let deg=new Map(),sg=0;for(let e of cyc){assert(!chk.has(e),"disjoint");chk.add(e);let j=Math.floor(e/3),l=F[j][e%3];for(let v of [Math.abs(l)-1,n+j])deg.set(v,(deg.get(v)||0)+1);sg^=+(l<0);cost.cycleChecks++}assert(deg.size===4&&[...deg.values()].every(d=>d===2)&&sg===1,"cycle certificate")}
  let vis=new Uint8Array(adj.length),comps=[];for(let v=0;v<adj.length;v++)if(!vis[v]){let order=[v],parent=[],C=[];vis[v]=1;for(let i=0;i<order.length;i++){let u=order[i];if(u>=n)C.push(u-n);for(let [w,s,id] of adj[u])if(!vis[w]){vis[w]=1;order.push(w);parent.push([u,w,s,id])}}comps.push({order,parent,C})}
  return {cycles,comps,vertices:adj.length}
 }
 function count(F,n,t,guard={},cap=null,P=prep(F,n)){
  let D=3*t, H=Array(D+1).fill(0n);H[0]=1n;
  if(P.cycles.length>D)return {count:0n,profile:Array(D+1).fill(0n),packed:P.cycles.length,components:P.comps.length,pruned:true};
  const add=(a,b)=>cap===null?a+b:(a+b>cap?cap:a+b), mul=(a,b)=>cap===null?a*b:(a*b>cap?cap:a*b);
  const x=new Uint8Array(P.vertices), toggled=new Set();
  for(let comp of P.comps){let local=Array(D+1).fill(0n);
   function candidate(){cost.treeCandidates++;x[comp.order[0]]=0;
    for(let [u,v,s,id] of comp.parent){x[v]=x[u]^s^+toggled.has(id);cost.treeEdges++}
    let d0=0,d1=0;for(let j of comp.C){let k=0;for(let l of F[j])k+=x[Math.abs(l)-1]^+(l<0);cost.clauseChecks++;if(x[n+j]!==+(k>=2))return;if(k===1){d0+=2;d1+=1}if(k===2){d0+=1;d1+=2}}
    for(let flip=0;flip<2;flip++){let d=flip?d1:d0;if(d>D)continue;let ok=true;for(let v of comp.order)if(v<n&&Object.prototype.hasOwnProperty.call(guard,v+1)&&((x[v]^flip)!==guard[v+1])){ok=false;break}if(ok)local[d]=add(local[d],1n)}
   }
   function rec(start,left){candidate();if(!left)return;for(let i=start;i<comp.parent.length;i++){let id=comp.parent[i][3];toggled.add(id);rec(i+1,left-1);toggled.delete(id)}}
   rec(0,D);
   let next=Array(D+1).fill(0n);for(let i=0;i<=D;i++)for(let j=0;i+j<=D;j++){cost.convolutionProducts++;next[i+j]=add(next[i+j],mul(H[i],local[j]))}H=next;
  }
  return {count:H[D],profile:H,packed:P.cycles.length,components:P.comps.length,pruned:false};
 }
 let seed=763941;const rnd=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 function randomF(n){for(let a=0;a<20000;a++){cost.generatorAttempts++;let st=[];for(let v=1;v<=n;v++)st.push(v,v,-v,-v);for(let i=st.length-1;i>0;i--){let j=rnd()%(i+1);[st[i],st[j]]=[st[j],st[i]]}let F=[];for(let i=0;i<st.length;i+=3)F.push(st.slice(i,i+3));if(F.every(C=>new Set(C.map(Math.abs)).size===3)&&new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generation")}
 function mono(q,offset=0){let F=[];for(let i=0;i<q;i++){let a=[3*i+1,3*i+2,3*i+3].map(v=>v+offset),b=[3*i+1,3*((i+1)%q)+2,3*((i+2)%q)+3].map(v=>v+offset);F.push(a,b,a.map(v=>-v),b.map(v=>-v))}return F}
 function brute(F,n,g){let H=Array(F.length/2+1).fill(0n);for(let w=0;w<2**n;w++){cost.bruteWords++;if(Object.entries(g).some(([v,b])=>((w>>(v-1))&1)!==b))continue;let e=0;for(let C of F){let k=0;for(let l of C){k+=((w>>(Math.abs(l)-1))&1)^+(l<0);cost.bruteLiteralReads++}e+=+(k===0)}H[F.length/2-e]++}return H}
 let tests=0,positive=0,zero=0,small=[];
 for(let n of [6,9,12])for(let j=0;j<4;j++){let F=j===0?mono(n/3):randomF(n),P=prep(F,n);for(let g of [{},{1:0,2:1}]){let B=brute(F,n,g);for(let t=0;t<=1;t++){let a=count(F,n,t,g,null,P),b=count(F,n,t,g,3n,P);assert(a.count===B[t]&&b.count===(B[t]>3n?3n:B[t]),"differential");tests+=2;if(B[t])positive++;else zero++;small.push({n,j,g,t,z:B[t].toString(),cycles:P.cycles.length})}}}
 let growing=[];for(let q of [2,8,32,128,512,2048]){let F=mono(q),P=prep(F,3*q),a=count(F,3*q,0,{},null,P),b=count(F,3*q,0,{1:1},null,P),c=count(F,3*q,0,{1:0,2:1},null,P);assert(a.count===2n&&b.count===1n&&c.count===0n,"connected terminal");growing.push({n:3*q,m:F.length,components:P.comps.length,counts:[a.count,b.count,c.count].map(String)})}
 let disconnected=[];for(let q of [1,4,16,64,256]){let F=[];for(let i=0;i<q;i++)F.push(...mono(2,6*i));let P=prep(F,6*q),a=count(F,6*q,0,{},null,P),cap=BigInt(6*q)**2n,b=count(F,6*q,0,{},cap,P);assert(a.count===(1n<<BigInt(q))&&b.count===(a.count>cap?cap:a.count),"component count");disconnected.push({n:6*q,components:q,exact:a.count.toString(),capped:b.count.toString(),K:cap.toString()})}
 let common=[];let auth=runGenerator(o=>{let lines=o.target.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number)),P=prep(F,n);let t=Math.floor((P.cycles.length-1)/3);assert(t>=0,"expected cycle floor");let a=count(F,n,t,{},null,P);assert(a.pruned&&a.count===0n,"certified upper band");common.push({id:o.id,n,m:F.length,N:o.target.length*8,cycles:P.cycles.length,emptyTopBins:t+1,upperEnergy:F.length/2-t-1,components:P.comps.length})});
 for(let a of auth.rows){let b=manifest.rows.find(x=>x.id===a.id);for(let k of ["sha256","sourceSha256","N","nearWitnessSha256","satWitnessSha256","n","m","guard","residual"])assert(a[k]===b[k],"authentication "+k);Object.assign(common.find(x=>x.id===a.id),{sha256:a.sha256,sourceSha256:a.sourceSha256,nearWitnessSha256:a.nearWitnessSha256,satWitnessSha256:a.satWitnessSha256,guard:a.guard,residual:a.residual})}
 return {tests,positive,zero,small,growing,disconnected,common,cost}
}
const fs=require("fs");const gen=fs.readFileSync(process.argv[2],"utf8").split('const fs = require("fs")')[0];console.log(JSON.stringify(pilot(new Function(gen+"\nreturn run;")(),JSON.parse(fs.readFileSync(process.argv[3],"utf8"))),null,2));
