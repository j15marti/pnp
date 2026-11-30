function verify(){
 let state=26311032;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 const V=n=>Array.from({length:n},(_,i)=>i+1), subset=(a,b)=>a.every(v=>b.has(v)), flip=(x,v)=>x^(1<<(v-1)), truth=(l,x)=>Boolean((x>>>(Math.abs(l)-1))&1)===(l>0);
 const root=(n,mode)=>{for(;;){let C;if(mode===0){const p=shuffle(V(n)),q=shuffle(V(n));if(p.some((a,i)=>a===i+1||q[i]===i+1||q[i]===a))continue;const v=shuffle(V(n));C=V(n).map((i,j)=>[i,-p[j],-q[j]]);for(let i=0;i<n;i+=3)C.push(v.slice(i,i+3))}else{const a=shuffle(V(n).flatMap(i=>[i,i,-i,-i]));C=[];for(let i=0;i<a.length;i+=3)C.push(a.slice(i,i+3))}if(C.some(c=>new Set(c.map(Math.abs)).size!==3)||new Set(C.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size!==C.length)continue;assert(V(n).every(v=>C.flat().filter(x=>x===v).length===2&&C.flat().filter(x=>x===-v).length===2),"balance");return C}};
 const cc=adj=>{let rem=new Set(adj.keys()),cs=[];while(rem.size){let v=rem.values().next().value,q=[v];rem.delete(v);for(let i=0;i<q.length;i++)for(let w of adj.get(q[i]))if(rem.delete(w))q.push(w);cs.push(q)}return cs};
 const bad=(C,x)=>C.map((c,i)=>c.some(l=>truth(l,x))?-1:i).filter(i=>i>=0).join(",");
 let stats={roots:0,words:0,toggleWords:0,completed:0,capTests:0,rare:0,localSaturations:0};
 for(let n of [6,9,12])for(let mode of [0,1])for(let j=0;j<5;j++){
  let C=root(n,mode),x=mode===0?(1<<n)-1:rnd(1<<n),G=new Set(shuffle(V(n)).slice(0,Math.floor(n/4))),A=C.map(c=>c.filter(l=>truth(l,x)).map(Math.abs)),R=C.map(c=>c.map(Math.abs)),M=new Set(G),owners=new Map(V(n).map(v=>[v,0]));
  A.forEach((a,i)=>{if(a.length===1)owners.set(a[0],owners.get(a[0])+1);if(!(a.length%2))R[i].forEach(v=>M.add(v))});for(let v of V(n))if(owners.get(v)!==1)M.add(v);
  let B=new Set(R.filter(r=>r.some(v=>M.has(v))).flat().filter(v=>!M.has(v))),D=new Map(V(n).filter(v=>!M.has(v)).map(v=>[v,[]])),P=[];
  A.forEach((a,i)=>{if(a.length===1&&D.has(a[0]))D.set(a[0],R[i].filter(v=>v!==a[0]&&D.has(v)));if(a.length===3&&a.every(v=>D.has(v)))P.push(a)});
  assert(B.size<=8*M.size,"boundary");stats.roots++;let free=V(n).filter(v=>!G.has(v)),rows=[],hist=new Map();
  for(let mask=0;mask<(1<<free.length);mask++){
   let y=x;for(let i=0;i<free.length;i++)if(mask&(1<<i))y=flip(y,free[i]);let signature=bad(C,y),e=signature===""?0:signature.split(",").length;hist.set(e,(hist.get(e)||0)+1);
   let U=new Set([...D.keys()].filter(v=>((x^y)>>>(v-1))&1)),out=new Map([...U].map(v=>[v,D.get(v).filter(w=>U.has(w))])),ins=new Map([...U].map(v=>[v,[]]));
   for(let [v,ns] of out)for(let w of ns)ins.get(w).push(v);
   let S=new Set([...U].filter(v=>!out.get(v).length)),a=[...U].filter(v=>out.get(v).length===2).length,T=new Set([...out.values()].filter(ns=>ns.length===1).flat()),c=U.size-S.size-a-T.size,F=P.filter(p=>subset(p,U)),FV=new Set(F.flat()),Q=[...U].filter(v=>!T.has(v)&&!S.has(v)&&!B.has(v)&&!FV.has(v)),QS=new Set(Q),edges=[...out.values()].filter(ns=>ns.length===2&&subset(ns,QS));
   let X=new Set([...U].filter(v=>out.get(v).length!==1||ins.get(v).length!==1||B.has(v)||FV.has(v))),rem=new Set([...U].filter(v=>!X.has(v))),adj=new Map([...rem].map(v=>[v,[...out.get(v),...ins.get(v)].filter(w=>rem.has(w))])),parts=cc(adj),cycles=parts.filter(p=>p.every(v=>out.get(v).length===1&&out.get(v).every(w=>p.includes(w)))),paths=parts.length-cycles.length;
   assert(S.size+F.length<=e+B.size,"energy");assert(Q.length>=a+c-B.size-3*F.length,"Q");assert(paths<=2*X.size,"paths");assert(X.size<=2*S.size+4*(a+c)+B.size+3*F.length,"X");
   let J=0;for(let u=0;u<(1<<Q.length);u++){let q=new Set(Q.filter((v,i)=>u&(1<<i)));if(edges.some(ns=>subset(ns,q)))continue;J++;if(mask%31===0)for(let z=0;z<(1<<cycles.length);z++){let w=y;for(let v of q)w=flip(w,v);for(let i=0;i<cycles.length;i++)if(z&(1<<i))for(let v of cycles[i])w=flip(w,v);assert(bad(C,w)===signature&&[...G].every(v=>truth(v,w)===truth(v,x)),"toggle");stats.toggleWords++}}
   assert(J**3>=4**Q.length,"independent");let count=J*2**cycles.length;rows.push({e,X:X.size,c:cycles.length,p:paths,count});stats.words++;if(F.length)stats.completed++;
  }
  for(let z of rows){assert(hist.get(z.e)>=z.count,"multiplicity");for(let K of [2,4,16,64,256]){stats.capTests++;if(z.count>=K)stats.localSaturations++;else{assert(z.X<15*z.e+7*B.size+6*(Math.log2(K)-z.c)+1e-9,"rare X");assert(z.p+z.c<30*z.e+14*B.size+12*Math.log2(K)+1e-9,"rare parts");if(hist.get(z.e)<K)stats.rare++}}}
 }
 return stats
}
console.log(JSON.stringify(verify(), null, 2));
