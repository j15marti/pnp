
function correctedPeer(compile,corpus,registry,peers){
 let out=[];for(let [k,name] of ["JOINT-24","RANDOM-3CNF-40"].entries()){
 let s=corpus.instances.find(x=>x.id===name),r=registry.instances.find(x=>x.alias==="EB-"+name),G=compile(s);if(sha(J(G.network))!==r.sha256||J(G.network).length*8!==r.N_bits||sha(J(G.source_map))!==r.source_map_sha256||sha(s.dimacs)!==r.source_cnf.sha256)throw Error("auth");
 let ct=fresh(),S=study(G.network,ct,1e7,"cache"),pr=JSON.parse(peers[k]),parent=k?JSON.parse(peers[2]):pr,g=parent.inner_guard_artifact[0][0];
 if(parent.instance_id!==r.instance_id||parent.original_N_bits!==r.N_bits||S.representatives[g]!==g||S.signs[g]!==0||parent.inner_guard_artifact[0][1]!==0)throw Error("parent guard");
 let V=sort(S.representatives).filter(v=>v!==g),ix=new Map(V.map((v,i)=>[v,i])),C=chartOf(S,g),regional=C.F.map(f=>({v:f.v.map(i=>ix.get(C.vars[i])),a:f.a})),raw=[],R=G.network,rows=0;
 for(let i=0;i<R.types.length;i++)if(R.types[i]==="B"){let P=Array.from({length:4},(_,j)=>[S.representatives[4*i+j],S.signs[4*i+j]]),B=sort(P.map(p=>p[0])).filter(v=>v!==g),a=[];for(let w=0;w<2**B.length;w++){rows++;if(P.reduce((z,[v,b])=>z+((v===g?0:w>>B.indexOf(v)&1)^b),0)===2)a.push(w)}raw.push({v:B.map(v=>ix.get(v)),a})}
 let clauses=k?parent.clauses:pr.proof.clauses;
 function replay(F,omit=-1){let W={visits:0,cap:7000000},A=fused(F,[]),accepted=[],refused=[],terminal=null,trace=[];
 for(let i=0;i<clauses.length;i++){if(i===omit)continue;let raw=clauses[i],lits=[],trueConstant=false;for(let l of raw){let u=Math.abs(l)-1,v=S.representatives[u],sign=S.signs[u],value=Number(l>0)^sign; // value making literal TRUE, correct sign
 if(v===g){if(value===0)trueConstant=true;continue}lits.push([ix.get(v),value]);}
 if(trueConstant){accepted.push(i+1);continue}
 // Explicit signed-literal truth table on all involved representatives, checked against each source literal.
 let vs=sort(lits.map(x=>x[0])),a=[];for(let w=0;w<2**vs.length;w++){let value=lits.some(([v,b])=>(w>>vs.indexOf(v)&1)===b),direct=raw.some(l=>{let u=Math.abs(l)-1,v=S.representatives[u],phys=(v===g?0:w>>vs.indexOf(ix.get(v))&1)^S.signs[u];return phys===Number(l>0)});if(value!==direct)throw Error("sign adapter");if(value)a.push(w)}
 let pins=lits.map(([v,b])=>[v,b^1]);if(scalar(A,V.length,pins,W,true)){refused.push(i+1);continue}
 accepted.push(i+1);trace.push({i:i+1,ports:vs.map(v=>V[v]),words:a});A=fused(A.concat({v:vs,a}),[]);if(!scalar(A,V.length,[],W,true)){terminal=i+1;break}
 }return {accepted,refused,terminal,visits:W.visits,trace}}
 const modes=[];for(let [mode,F] of [["regional",regional],["raw",raw],["hybrid",regional.concat(raw)]]){let full=replay(F);modes.push({mode,full,omitFirst:replay(F,0),omitLast:replay(F,clauses.length-1)})}
 out.push({name,instance_id:r.instance_id,N:r.N_bits,gauge:g,peerHash:sha(peers[k]),parentHash:sha(k?peers[2]:peers[k]),rows,ct,modes,correction:"Earlier peer.json inverted literal polarity in its adapter and is superseded; never consume its apparent replay. Corrected literal table independently checked on every local word; source compact batch certificates unaffected."})
 }return out}
