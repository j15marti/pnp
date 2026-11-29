function tripleClosure(T0,cap=2500000){
 let T=T0.map(t=>({...t,a:t.a.slice()})),m=T.length,adj=Array.from({length:m},()=>new Set()),pairs=[],triples=[],events=[],cost={pairCandidates:0,tripleCandidates:0,pairWordTests:0,tripleWordTests:0,replayWords:0};
 const inter=(a,b)=>a.filter(x=>b.includes(x));let overlaps=new Map();
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){cost.pairCandidates++;let u=inter(T[i].v,T[j].v);if(u.length){adj[i].add(j);adj[j].add(i);pairs.push([i,j]);overlaps.set(i*m+j,u)}}
 // A genuine cyclic scope triple: each pair shares at least one variable
 // not contained in the third scope. Avoid anchor-only cliques.
 for(let [i,j] of pairs)for(let k of adj[i])if(k>j&&adj[j].has(k)){cost.tripleCandidates++;let a=overlaps.get(i*m+j),b=overlaps.get(i*m+k),c=overlaps.get(j*m+k);if(!a.some(x=>!T[k].v.includes(x))||!b.some(x=>!T[j].v.includes(x))||!c.some(x=>!T[i].v.includes(x)))continue;let U=new Set([...T[i].v,...T[j].v,...T[k].v]);if(U.size<=8)triples.push([i,j,k])}
 function compatible(t,w,s,u){for(let j=0;j<t.v.length;j++){let k=s.v.indexOf(t.v[j]);if(k>=0&&((w>>j)&1)!==((u>>k)&1))return false}return true}
 function apply(I){let live=I.map(i=>new Set()),R=I.map(i=>T[i]),k=I.length,words=0;
  for(let a of R[0].a)for(let b of R[1].a){words++;if(!compatible(R[0],a,R[1],b))continue;if(k===2){live[0].add(a);live[1].add(b)}else for(let c of R[2].a){words++;if(compatible(R[0],a,R[2],c)&&compatible(R[1],b,R[2],c)){live[0].add(a);live[1].add(b);live[2].add(c)}}}
  cost[k===2?"pairWordTests":"tripleWordTests"]+=words;let deleted=[];for(let j=0;j<k;j++){let i=I[j],a=T[i].a.filter(w=>live[j].has(w));if(a.length!==T[i].a.length){deleted.push({row:i,removed:T[i].a.filter(w=>!live[j].has(w))});T[i].a=a}}
  if(deleted.length)events.push({I,deleted});return deleted.reduce((s,x)=>s+x.removed.length,0)
 }
 function closePairs(){let passes=0,del=0;for(;;){let d=0;for(let p of pairs){d+=apply(p);if(T.some(t=>!t.a.length))return {passes:passes+1,del:del+d,empty:true}}passes++;del+=d;if(!d)return {passes,del,empty:false}}}
 const before=T.reduce((s,t)=>s+t.a.length,0),baseline=closePairs(),afterPair=T.reduce((s,t)=>s+t.a.length,0),epochs=[];
 if(!baseline.empty)for(let ep=0;ep<=before;ep++){let del=0,used=0;for(let t of triples){if(cost.tripleWordTests>=cap)break;del+=apply(t);used++;if(T.some(t=>!t.a.length))break}let x={ep,del,used,cap:cost.tripleWordTests>=cap};if(del&&!T.some(t=>!t.a.length))x.reclose=closePairs();epochs.push(x);if(!del||x.cap||T.some(t=>!t.a.length))break}
 // Independently replay the actual deletions by full union assignment enumeration.
 let Q=T0.map(t=>({...t,a:t.a.slice()}));
 for(const e of events){let U=[...new Set(e.I.flatMap(i=>Q[i].v))].sort((a,b)=>a-b),support=e.I.map(i=>new Set());for(let w=0;w<(1<<U.length);w++){cost.replayWords++;let a=e.I.map(i=>Q[i].v.reduce((s,x,j)=>s|(((w>>U.indexOf(x))&1)<<j),0));if(a.every((v,j)=>Q[e.I[j]].a.includes(v)))a.forEach((v,j)=>support[j].add(v))}
  let expected=[];for(let j=0;j<e.I.length;j++){let i=e.I[j],removed=Q[i].a.filter(w=>!support[j].has(w));if(removed.length)expected.push({row:i,removed});Q[i].a=Q[i].a.filter(w=>support[j].has(w))}if(JSON.stringify(expected)!==JSON.stringify(e.deleted))throw Error("deletion replay")
 }
 if(JSON.stringify(Q.map(t=>t.a))!==JSON.stringify(T.map(t=>t.a)))throw Error("final replay");
 return {before,afterPair,after:T.reduce((s,t)=>s+t.a.length,0),baseline,epochs,pairs:pairs.length,triples:triples.length,cost,events,replay:true,empty:T.some(t=>!t.a.length),status:T.some(t=>!t.a.length)?"UNSAT":"UNKNOWN"};
}
module.exports={tripleClosure};
