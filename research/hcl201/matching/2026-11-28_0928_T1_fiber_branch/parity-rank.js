
function parityRankAudit(S,data){
 const {regions,group}=data;let P=Array.from({length:S.H.length},(_,i)=>i),rank=0,edges=[],eligible=0,guardTests=0,wordTests=0,records=[];
 const bit=(w,m)=>((w>>m[0])&1)^(m[1]<0?1:0);
 function root(i){while(P[i]!==i)i=P[i];return i}
 for(let i=0;i<regions.length;i++){let R=regions[i],g=group.records[i],G=g.groups.filter(q=>q.v.some(Boolean));if(!g.admitted||G.length>2||G.some(q=>q.members.length>2))continue;
 eligible++;let pair=G.filter(q=>q.members.length===2),local=[];
 for(let q of pair){let a=R.B[q.members[0][0]],b=R.B[q.members[1][0]],u=root(a),v=root(b);if(u!==v){P[u]=v;rank++}edges.push([S.H[a],S.H[b]])}
 for(let guard=0;guard<2**pair.length;guard++){
   guardTests++;let keys=new Map(),reps=G.filter(q=>q.members.length===1||((guard>>pair.indexOf(q))&1)===0);
   for(let w=0;w<2**R.B.length;w++){if(pair.some((q,j)=>(bit(w,q.members[0])^bit(w,q.members[1]))!==((guard>>j)&1)))continue;
     wordTests++;let k=reps.reduce((s,q,j)=>s+bit(w,q.members[0])*2**j,0),yes=R.W.includes(w);if(keys.has(k)&&keys.get(k)!==yes)throw Error("guarded response depends on omitted coordinate");keys.set(k,yes);
   }local.push({guard,reps:reps.length,response:[...keys]})
 }records.push({owners:R.owners,scope:R.B.map(v=>S.H[v]),local})
 }return {name:S.name,eligible,regions:regions.length,rank,edges:edges.length,guardTests,wordTests,records,originalN:S.N}
}
