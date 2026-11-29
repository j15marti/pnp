function omission(F,core,limit=1e8){
let a=[],nodes=0,discovery=0,verification=0,status="LOWER_BOUND_2";
for(let i=0;i<F.length;i++){
if(discovery+verification>=limit){status="UNKNOWN";break}
const G=F.filter((_,j)=>j!==i),d=core.dpll(G,2000);nodes+=d.nodes;discovery+=d.visits;
if(d.status==="SAT"){const w=new Map(d.tree.sat),e=F.reduce((s,f)=>s+Number(!f.rows.includes(f.v.reduce((r,x,j)=>r|((w.get(x)??0)<<j),0))),0);a.push({i,owners:F[i].owners,status:"SAT",e,witness:[...w]});if(e>1)throw Error("omission witness");status="UPPER_BOUND_1";break}
if(d.status!=="UNSAT"){a.push({i,status:"UNKNOWN",nodes:d.nodes});status="UNKNOWN";break}
const v=core.verify(G,d.tree);verification+=v.visits;if(!v.ok)throw Error("omission check");a.push({i,owners:F[i].owners,status:"UNSAT",nodes:d.nodes,discovery:d.visits,verification:v.visits,tree:d.tree});
}
return {status,nodes,discovery,verification,covered:a.length,cases:a}
}
module.exports={omission};
