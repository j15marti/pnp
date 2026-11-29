
// All-cut fallback for switched incidence graphs, with fixed subset cap.
// No assertion about an untested cut or a nonadmitted chart.
function allCuts(T,cap=4096){
 let n=T.rs.length,ids=Array.from({length:T.n},(_,i)=>i).filter(i=>i!==T.root),out=[],cuts=0,edgeScans=0;
 if(ids.length>Math.floor(Math.log2(cap)))return {status:"UNKNOWN",reason:"cut cap",nonroot:ids.length};
 if(!T.hasGround){out.push({a:Array(n).fill(1),rhs:0},{a:Array(n).fill(-1),rhs:0})}
 for(let w=1;w<2**ids.length;w++){let S=new Set(ids.filter((_,j)=>Math.floor(w/2**j)%2)),a=Array.from({length:n},(_,i)=>Number(S.has(i))),up=0,down=0;
 for(let e of T.edges){edgeScans++;let t=Number(S.has(e.u))-Number(S.has(e.v));if(t>0)up+=e.vars.length;if(t<0)down+=e.vars.length}
 out.push({a,rhs:up},{a:a.map(z=>-z),rhs:down});cuts++}
 return {status:"EXACT",out,cuts,edgeScans};
}
module.exports={allCuts};