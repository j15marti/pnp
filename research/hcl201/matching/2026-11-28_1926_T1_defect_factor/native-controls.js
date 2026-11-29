
function control(compile){
 let cases=[{id:"READ2-SAT",C:[[1,2,3],[-1,-2,-3]]},{id:"READ2-UNSAT",C:[[1],[-1]]}],R=[];
 for(let c of cases){
 let n=Math.max(...c.C.flat().map(Math.abs)),dimacs="p cnf "+n+" "+c.C.length+"\n"+c.C.map(r=>r.join(" ")+" 0\n").join(""),g=compile({nvars:n,dimacs}),G=g.network,b=native(G),E=early(b.F),Z=compress(E.F,"cache",6),P=replay(E.F,Z),I=reindex(Z.F),C=clauses(I.F),D=solve(C,[],1000000,10000);
 let witness=null,verified=null;if(D.s==="UNSAT")verified=check(C,D.t);
 if(D.s==="SAT"){
 let a=new Map(D.a.map(([x,y])=>[I.vars[x-1],y]));
 for(let i=Z.trace.length-1;i>=0;i--){let t=Z.trace[i],w=t.b.reduce((s,v,j)=>s+((a.get(v)??0)<<j),0);if(t.wit[w]<0)throw Error("lift");a.set(t.v,t.wit[w])}
 let bits=b.map.map(([r,s])=>(a.get(r)??0)^s),check=0;for(let [x,y,s] of G.edges){if((bits[x]^bits[y])!==s)throw Error("edge");check++}for(let i=0;i<G.types.length;i++){let u=bits.slice(4*i,4*i+4);if(G.types[i]==="E"?u.some(x=>x!==u[0]):u.reduce((s,x)=>s+x,0)!==2)throw Error("vertex");check++}
 let rep=g.source_map.representative_ports,anchor=bits[rep.f[0]]^rep.f[1],x=Array.from({length:n},(_,i)=>bits[rep["x"+(i+1)][0]]^rep["x"+(i+1)][1]^anchor);if(!c.C.every(row=>row.some(l=>x[Math.abs(l)-1]===Number(l>0))))throw Error("cnf lift");witness={bits,x,check};
 }
 let cnfHash=sha(dimacs),nativeHash=sha(J(G));R.push({name:c.id,model:"STRICT-EB4-v1",instance:"STRICT-EB4-v1:sha256:"+nativeHash,short:"EB-"+c.id+"@"+nativeHash.slice(0,12),nativeHash,N:J(G).length*8,cnfHash,cnfN:dimacs.length*8,dimacs,network:G,sourceMap:g.source_map,sourceMapHash:sha(J(g.source_map)),guard:"EMPTY",residual:"ROOT",status:D.s,proof:D.t,verified,witness,early:E.stats,projection:Z.stats,projectionReplay:P,trace:Z.compressed,chart:serial(Z.F),vars:I.vars})
 }
 return R;
}

// Evaluate with pinned compiler/check.js; call control(compile).
