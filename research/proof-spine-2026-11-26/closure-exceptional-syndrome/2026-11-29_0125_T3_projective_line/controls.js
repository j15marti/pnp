
function test(f,h){
 let seed=9137;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},out={tested:0,validAdmissions:0,terminals:0,unknown:0,bruteSAT:0,bruteNO:0,controls:[],growth:[]};
 const cases=[{n:3,rows:[{pairs:[[0,1],[1,1],[2,2]]}]},{n:4,rows:[{pairs:[[0,1],[1,1],[2,2]]},{pairs:[[0,1],[1,2],[3,2]]}]}];
 for(let t=0;t<200;t++){const n=3+(rand()%6),m=1+rand()%n,rows=[];for(let j=0;j<m;j++){const p=[];for(let k=0;k<n;k++){let a=rand()%3;if(a)p.push([k,a])}rows.push({pairs:p})}cases.push({n,rows})}
 for(const [id,c] of cases.entries()){const x=f.closure(c.rows,c.n,1000000),audit=f.check(c.rows,c.n,x);let sat=0;for(let w=0;w<2**c.n;w++){const v=Array.from({length:c.n},(_,i)=>1+((w>>i)&1));if(!c.rows.every(r=>r.pairs.reduce((a,[j,k])=>a+v[j]*k,0)%3===0))continue;sat++;if(!x.extra.every(r=>r.pairs.reduce((a,[j,k])=>a+v[j]*k,0)%3===0))throw Error("unsound admission");}
 if(x.decision==="UNSAT"&&sat)throw Error("false negative");out.tested++;out.validAdmissions+=audit.checked;if(x.decision==="UNSAT")out.terminals++;else out.unknown++;if(sat)out.bruteSAT++;else out.bruteNO++;
 if(id<2)out.controls.push({id,n:c.n,rows:c.rows,decision:x.decision,sat,extra:x.extra,rounds:x.rounds,audit});}
 // Connected growing graph-level family: attach path to vertex zero of the fixed
 // triangle-free Mycielski(C5) core, with/without a verified single-edge deletion.
 const E=h.mycielski();let del=E.findIndex((_,j)=>h.graphColor(11,E.filter((_,i)=>i!==j)).witness);
 for(const n of [11,22,44,88,176]){let tail=[];for(let j=11;j<n;j++)tail.push([j===11?0:j-1,j]);for(const tag of ["NO","YES"]){const core=tag==="NO"?E:E.filter((_,i)=>i!==del),edges=core.concat(tail),line=h.graphLine(n,edges),c=h.graphColor(11,core);if(line.triangles||Boolean(c.witness)!==(tag==="YES"))throw Error("control");let lift=c.witness?c.witness.slice():null;if(lift)for(let j=11;j<n;j++)lift.push((lift[j===11?0:j-1]+1)%3);if(lift&&!edges.every(([i,j])=>lift[i]!==lift[j]))throw Error("bad lift");out.growth.push({n,tag,edges:edges.length,triangles:0,coreNodes:c.nodes,witness:lift})}}
 return out;
}
module.exports=test;