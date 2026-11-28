
function replayPeer(summary,regions,peer){
 const out=[];
 for(let i=0;i<2;i++){let S=summary[i],R=regions[i].regions,P=peer.out[i];if(P.digest!==S.h.native||P.cnf!==S.h.cnf||P.map!==S.h.map||P.N!==S.N)throw Error("identity");
 let lookup=new Map(R.map((r,i)=>[JSON.stringify(r.owners.map(a=>a[0])),i])),records=[],refusals=[];
 for(let v of P.result.records){let id=lookup.get(JSON.stringify(v.owners));if(id===undefined){refusals.push({owners:v.owners,why:"owner map"});continue}let r=R[id],B=r.B.map(x=>S.H[x]);if(JSON.stringify(B)!==JSON.stringify(v.boundary)){refusals.push({owners:v.owners,why:"boundary map",our:B,peer:v.boundary});continue}
 let [a,b,t]=v.guard,ia=B.indexOf(a),ib=B.indexOf(b);if(ia<0||ib<0||ia===ib)throw Error("guard");
 let Q=r.keys.map(JSON.parse),A=Q[0].map((x,j)=>B.map((_,k)=>Q[2**k][j]-x));if(JSON.stringify(A.map(r=>r.map(x=>-x)))!==JSON.stringify(v.A)){refusals.push({owners:v.owners,why:"signed matrix"});continue}
 let mask=(1<<ia)^(1<<ib),guarded=0,other=0,feasible=0,keys=new Set(),otherChanged=0;
 for(let w=0;w<Q.length;w++){let ok=((w>>ia&1)^(w>>ib&1))===t,flip=w^mask;if(ok){guarded++;if(r.keys[w]!==r.keys[flip])throw Error("period");if(r.W.includes(w)!==r.W.includes(flip))throw Error("support");if(r.W.includes(w)){feasible++;keys.add(r.keys[w])}}else{other++;if(r.keys[w]!==r.keys[flip])otherChanged++}}
 records.push({owners:v.owners,B,guard:v.guard,mask,guarded,other,otherChanged,feasible,feasibleDemandKeys:keys.size});
 }
 out.push({name:S.name,instance:S.h.native,N:S.N,guard:"EMPTY",residual:"ROOT",records,refusals,totals:{records:records.length,guarded:records.reduce((s,r)=>s+r.guarded,0),opposite:records.reduce((s,r)=>s+r.other,0),changedOpposite:records.reduce((s,r)=>s+r.otherChanged,0),feasible:records.reduce((s,r)=>s+r.feasible,0)}});
 }return out;
}
