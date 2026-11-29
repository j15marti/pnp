
function replay(X){
 const G=X.results,all=[],one=[],three=[],stats={enumerationAssignments:0,literalVisits:0,proofChecks:0,projectionChecks:0},D=[];
 for(let g of G){
 let a=[],b=[],c=[],v=g.V;
 // Separate enumerator: explicit truth maps, evaluate complete clause truth counts.
 for(let w=0;w<2**v.length;w++){
 stats.enumerationAssignments++;let n=0,ok=true;
 for(let row of g.clauses){let k=0;for(let l of row){stats.literalVisits++;let bit=Math.floor(w/2**v.indexOf(Math.abs(l)))%2;k+=l>0?bit:1-bit}
 if(k===0){ok=false;break}if(k===2)n++}
 if(ok){if(n%2!==1)throw Error("peer parity");a.push(w);if(n===1)b.push(w);if(n<=3)c.push(w)}
 }
 if(J(b)!==J([...g.minimumOneWords].sort((a,b)=>a-b)))throw Error("minimum support mismatch");
 all.push(a);one.push(b);three.push(c);
 }
 const project=(w,ix)=>ix.reduce((z,k,i)=>{stats.projectionChecks++;return z+((Math.floor(w/2**k)%2)*2**i)},0);
 const ix=(i,j)=>{let a=G[i].V,b=G[j].V,v=a.filter(x=>b.includes(x));return [v.map(x=>a.indexOf(x)),v.map(x=>b.indexOf(x))]};
 let rows=one.map(x=>x.slice()),firstEmpty=null,step=0;
 // Replay exactly each producer deletion, with separate projection arithmetic.
 for(let [a,b,n] of X.J.deletions){step++;let [p,q]=ix(a,b),S=new Set(rows[b].map(w=>project(w,q))),old=rows[a];rows[a]=old.filter(w=>S.has(project(w,p)));if(old.length-rows[a].length!==n)throw Error("bad deletion");stats.proofChecks++;if(!rows[a].length&&firstEmpty===null)firstEmpty={step,group:a+1,neighbor:b+1,ids:G[a].ids}}
 if(firstEmpty===null)throw Error("no contradiction");
 let edges=[];for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){let [p,q]=ix(i,j);if(p.length)edges.push([i,j,p,q])}
 function closure(initial,limit=8000000){
 let R=initial.map(x=>x.slice()),events=0,deletions=[],start=stats.projectionChecks,rounds=0,change=true;
 while(change){change=false;rounds++;for(let [i,j,p,q] of edges)for(let [a,b,u,v] of [[i,j,p,q],[j,i,q,p]]){if(stats.projectionChecks-start>=limit)return {status:"UNKNOWN-CAP",rounds,events,work:stats.projectionChecks-start,counts:R.map(x=>x.length),deletions};
 let S=new Set(R[b].map(w=>project(w,v))),old=R[a];R[a]=old.filter(w=>S.has(project(w,u)));events++;let delta=old.length-R[a].length;if(delta){deletions.push([a,b,delta]);change=true}if(!R[a].length)return {status:"EMPTY",rounds,events,work:stats.projectionChecks-start,group:a+1,counts:R.map(x=>x.length),deletions}}}
 return {status:"SURVIVES",rounds,events,work:stats.projectionChecks-start,counts:R.map(x=>x.length),deletions};
 }
 let base=closure(all),min=closure(one),branches=[];
 // Cover all assignments with <=26 defects among the packed clauses; if an upgrade occurs it is unique.
 for(let i=0;i<G.length;i++){let a=one.slice();a[i]=three[i];branches.push({upgraded:i+1,...closure(a)})}
 return {stats,firstEmpty,initial:{all:all.map(x=>x.length),one:one.map(x=>x.length),three:three.map(x=>x.length)},base,min,branches};
}

// Evaluate after pinned check.js, then replay(defect-gadget data).
