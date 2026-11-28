function experiment(net,limit=10000000){
 let work=0;const ledger={};let phase="closure";function tick(n=1){if(work+n>limit)throw Error("CAP");work+=n;ledger[phase]=(ledger[phase]||0)+n}
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]),root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);tick()};for(let [a,b,s] of net.edges)add(a,b,s);for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++)add(4*v,4*v+j,0);
 for(let p=0;p<n;p++)if(root[p]<0){root[p]=p;let Q=[p];while(Q.length){let a=Q.pop();for(let [b,s] of adj[a]){tick();if(root[b]<0){root[b]=p;sign[b]=sign[a]^s;Q.push(b)}else if(root[b]!==p||sign[b]!== (sign[a]^s))return {decision:"UNSAT-transport",ledger,work}}}}
 let raw=[],ded=new Map();for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){let ports=Array.from({length:4},(_,j)=>[root[4*v+j],sign[4*v+j]]),scope=[...new Set(ports.map(p=>p[0]))].sort((a,b)=>a-b),mask=0;
 for(let w=0;w<2**scope.length;w++){tick(4);if(ports.reduce((a,[p,s])=>a+(((w>>scope.indexOf(p))&1)^s),0)===2)mask|=1<<w}
 if(!mask)return {decision:"UNSAT-empty-row",ledger,work};let row={ports,scope,mask,owners:[v]};raw.push(row);let key=JSON.stringify([scope,mask]);if(!ded.has(key))ded.set(key,{...row,owners:[]});ded.get(key).owners.push(v)}
 let rows=[...ded.values()],forced=[];for(let r of rows)for(let j=0;j<r.scope.length;j++){let d=0;for(let w=0;w<2**r.scope.length;w++){tick();if((r.mask>>>w)&1)d|=1<<((w>>j)&1)}if(d!==3)forced.push([r.scope[j],d===2?1:0])}
 if(forced.length)return {decision:"UNKNOWN-forced-unimplemented",forced,ledger,work};
 function project(R,name){
 phase=name+"-projection";let occ=new Map();for(let i=0;i<R.length;i++)for(let [v] of R[i].ports){tick();if(!occ.has(v))occ.set(v,[]);occ.get(v).push(i)}
 let H=new Set([...occ].filter(([v,a])=>a.length>2).map(([v])=>v)),V=[...occ.keys()].sort((a,b)=>a-b),ord=V.filter(v=>!H.has(v)).concat(V.filter(v=>H.has(v))),ix=new Map(ord.map((v,i)=>[v,i])),basis=new Map(),proj=0;
 for(let r of R){let a=0n,b=0;for(let [v,s] of r.ports){a^=1n<<BigInt(ix.get(v));b^=s}while(a){tick();let k=a&-a;if(!basis.has(k)){basis.set(k,[a,b]);break}let [x,y]=basis.get(k);a^=x;b^=y}if(!a&&b)return {decision:"UNSAT-parity",high:H.size}}
 let lowCount=V.length-H.size;for(let k of basis.keys())if(k>=1n<<BigInt(lowCount))proj++;
 let graph=R.map(()=>[]);for(let [v,a] of occ)if(!H.has(v)&&a.length===2){let [i,j]=a;if(i===j)return {decision:"UNKNOWN-loop",high:H.size};graph[i].push([j,v]);graph[j].push([i,v])}
 let seen=new Set(),tables=[],F=[],dense=0,maxI=0,maxB=0,cycles=0;
 // Exact interval/count message: local independent physical low incidences, including signed child messages.
 for(let start=0;start<R.length;start++)if(!seen.has(start)){
  let order=[],par=new Map([[start,[-1,-1]]]),Q=[start];seen.add(start);let cycle=false;
  while(Q.length){let u=Q.pop();order.push(u);for(let [v,k] of graph[u]){tick();if(par.get(u)[0]===v&&par.get(u)[1]===k)continue;if(seen.has(v)){cycle=true;continue}seen.add(v);par.set(v,[u,k]);Q.push(v)}}
  let vars=[...new Set(order.flatMap(i=>R[i].scope))].sort((a,b)=>a-b),B=vars.filter(v=>H.has(v)),I=vars.filter(v=>!H.has(v));maxI=Math.max(maxI,I.length);maxB=Math.max(maxB,B.length);
  if(cycle||B.length>12){cycles++;continue}
  let allowed=[],bi=new Map(B.map((v,i)=>[v,i])),reverse=order.slice().reverse();
  for(let w=0;w<2**B.length;w++){
   let msg=new Map();
   for(let u of reverse){let row=R[u],parent=par.get(u)[1],children=new Map(graph[u].filter(([v])=>par.get(v)?.[0]===u).map(([v,k])=>[k,v])),out=[null,null];
    for(let pin=0;pin<(parent<0?1:2);pin++){
     let states=new Map([[0,[]]]);
     for(let v of row.scope){let choices=H.has(v)?[(w>>bi.get(v))&1]:v===parent?[pin]:children.has(v)?[0,1].filter(z=>msg.get(children.get(v))[z]!==null):[0,1],next=new Map();
      for(let [sum,ass] of states)for(let z of choices){tick();let a=sum;for(let [p,s] of row.ports)if(p===v)a+=z^s;if(a<=2&&!next.has(a))next.set(a,ass.concat([[v,z]]))}states=next
     }if(states.has(2))out[pin]=states.get(2)
    }msg.set(u,out)
   }
   if(msg.get(start)[0]!==null){let a=new Map(B.map((v,j)=>[v,(w>>j)&1]));for(let u of order){let p=par.get(u)[1];for(let [v,z] of msg.get(u)[p<0?0:a.get(p)]){tick();if(a.has(v)&&a.get(v)!==z)throw Error("lift mismatch");a.set(v,z)}if(R[u].ports.reduce((s,[v,k])=>s+(a.get(v)^k),0)!==2)throw Error("occupancy lift")}allowed.push([w,I.map(v=>a.get(v))])}
  }
  let A=new Set(allowed.map(x=>x[0]));dense+=2**B.length-A.size;
  // Produce prime forbidden partial assignments by exact ternary cube counts.
  let full=(1<<B.length)-1,C=new Map();for(let m=full;m>=0;m--){let k=(full^m)&-(full^m);for(let v=m;;v=(v-1)&m){tick();C.set(m+":"+v,m===full?+A.has(v):C.get((m|k)+":"+v)+C.get((m|k)+":"+(v|k)));if(v===0)break}}
  let clauses=[];for(let m=0;m<=full;m++)for(let v=m;;v=(v-1)&m){tick();if(!C.get(m+":"+v)&&B.every((_,j)=>!(m&(1<<j))||C.get((m^(1<<j))+":"+(v&~(1<<j)))>0))clauses.push(B.flatMap((x,j)=>m&(1<<j)?[((v>>j)&1)?-(x+1):x+1]:[]));if(v===0)break}
  for(let w=0;w<=full;w++){let yes=true;for(let c of clauses){tick(c.length+1);if(!c.some(l=>((w>>B.indexOf(Math.abs(l)-1))&1)===+(l>0))){yes=false;break}}if(yes!==A.has(w))throw Error("cube check")}
  F.push(...clauses);tables.push({owners:order.flatMap(i=>R[i].owners).sort((a,b)=>a-b),B,I,witness:allowed,clauses});
 }
 return {decision:cycles?"UNKNOWN-cyclic":"EXACT",high:H.size,low:lowCount,rank:basis.size,highRank:proj,dimension:H.size-proj,rows:R.length,components:tables.length,maxI,maxB,dense,cycles,tables,F};
 }
 function solve(F,mode,cap=400000){
  phase=mode;let start=work,nodes=0,vars=[...new Set(F.flat().map(Math.abs))].sort((a,b)=>a-b),score=new Map(),rank=new Map();
  if(mode.includes("spectral")){let nei=new Map(vars.map(v=>[v,new Map()]));for(let c of F)for(let a of c)for(let b of c){tick();let x=Math.abs(a),y=Math.abs(b);if(x!==y)nei.get(x).set(y,(nei.get(x).get(y)||0)+1)}let z=new Map(vars.map((v,i)=>[v,2*i-vars.length]));for(let i=0;i<8;i++){let u=new Map();for(let v of vars){let s=0,d=0;for(let [j,w] of nei.get(v)){tick();s+=w*z.get(j);d+=w}u.set(v,(z.get(v)+s/Math.max(1,d))/2)}z=u}vars.slice().sort((a,b)=>z.get(a)-z.get(b)||a-b).forEach((v,i)=>rank.set(v,i))}
  function t(){if(work-start>=cap)throw Error("LOCALCAP");tick()}
  function up(a){for(;;){let unit=0,active=[];for(let c of F){let free=[],sat=false;for(let l of c){t();let v=a.get(Math.abs(l));if(v===+(l>0)){sat=true;break}if(v===undefined)free.push(l)}if(sat)continue;if(!free.length)return null;if(free.length===1){unit=free[0];break}active.push(free)}if(!unit)return active;a.set(Math.abs(unit),+(unit>0))}}
  function rec(a){nodes++;let A=up(a);if(!A)return {no:1};if(!A.length)return {yes:[...a]};let f=new Map();for(let c of A)for(let l of c){t();let v=Math.abs(l);f.set(v,(f.get(v)||0)+1)}let v=[...f].sort((a,b)=>b[1]-a[1]||(rank.get(a[0])??a[0])-(rank.get(b[0])??b[0]))[0][0];let l=new Map(a);l.set(v,0);let x=rec(l);if(x.yes)return x;let r=new Map(a);r.set(v,1);let y=rec(r);if(y.yes)return y;return {v,x,y}}
  try{let tree=rec(new Map());return {decision:tree.yes?"SAT":"UNSAT",tree,nodes,events:work-start}}catch(e){if(e.message==="LOCALCAP"||e.message==="CAP")return {decision:"UNKNOWN",nodes,events:work-start};throw e}
 }
 function verify(F,t){phase="replay";let start=work;function r(a,t){let change=true;while(change){change=false;for(let c of F){let hit=false,u=0,k=0;for(let l of c){tick();let b=a.get(Math.abs(l));if(b===+(l>0))hit=true;else if(b===undefined){u++;k=l}}if(hit)continue;if(!u){if(!t.no)throw Error("leaf");return}if(u===1){a.set(Math.abs(k),+(k>0));change=true}}}if(t.no||!t.v||a.has(t.v))throw Error("split");for(let [b,c] of [[0,t.x],[1,t.y]]){let q=new Map(a);q.set(t.v,b);r(q,c)}}if(t.yes){let a=new Map(t.yes);if(!F.every(c=>c.some(l=>a.get(Math.abs(l))===+(l>0))))throw Error("sat proof")}else r(new Map(),t);return work-start}
 function lift(P,t){phase="native-lift";let a=new Map(t.yes.map(([v,b])=>[v-1,b]));for(let T of P.tables){let w=T.B.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0),q=T.witness.find(x=>x[0]===w);if(!q)throw Error("no section");T.I.forEach((v,j)=>a.set(v,q[1][j]))}let bits=Array.from(root,(v,i)=>(a.get(v)||0)^sign[i]);for(let [u,v,s] of net.edges){tick();if((bits[u]^bits[v])!==s)throw Error("edge lift")}for(let v=0;v<net.types.length;v++){tick();let b=bits.slice(4*v,4*v+4);if(net.types[v]==="E"?!b.every(x=>x===b[0]):b.reduce((a,x)=>a+x,0)!==2)throw Error("vertex lift")}return bits}
 let results={forced,rawRows:raw.length,dedupRows:rows.length};
 for(let [name,R] of [["dedup",rows],["raw",raw]]){try{let P=project(R,name);results[name]=P;if(P.decision!=="EXACT")continue;let arms=[];P.arms=arms;for(let mode of ["baseline","spectral","gauge"]){let F=P.F;if(mode==="gauge"&&F.length){let v=Math.min(...F.flat().map(Math.abs));if(Number.isFinite(v)){let keys=new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join()));if(F.every(c=>{tick();return keys.has(c.map(l=>-l).sort((a,b)=>a-b).join())}))F=F.concat([[v]])}}
 let S=solve(F,mode);S.gauge=F.length!==P.F.length;if(S.tree){S.replay=verify(F,S.tree);if(S.tree.yes)S.portWitness=lift(P,S.tree)}arms.push(S)}}catch(e){if(e.message!=="CAP")throw e;results.cap=name;break}}
 return {...results,ledger,work};
}
module.exports={experiment};
