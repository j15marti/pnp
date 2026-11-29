
function pilot(X,corpus){
 let G=X.results,m=G.length,E=[],weights=Array.from({length:m},()=>Array(m).fill(0)),spectralOps=0;
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){let v=G[i].V.filter(x=>G[j].V.includes(x));if(v.length){E.push([i,j,v.map(x=>G[i].V.indexOf(x)),v.map(x=>G[j].V.indexOf(x))]);weights[i][j]=weights[j][i]=v.length}}
 let degree=weights.map(r=>r.reduce((a,b)=>a+b,0)),D=Math.max(...degree),z=G.map((_,i)=>BigInt(2*i-m+1));
 for(let t=0;t<8;t++)z=z.map((x,i)=>{let a=BigInt(2*D-degree[i])*x;for(let j=0;j<m;j++)if(weights[i][j]){spectralOps++;a+=BigInt(weights[i][j])*z[j]}return a});
 let order=[...E].sort((a,b)=>{let x=(z[a[0]]-z[a[1]]),y=(z[b[0]]-z[b[1]]);if(x<0n)x=-x;if(y<0n)y=-y;return x<y?-1:x>y?1:a[0]-b[0]||a[1]-b[1]});
 let degreeOrder=[...E].sort((a,b)=>degree[b[0]]+degree[b[1]]-degree[a[0]]-degree[a[1]]);
 let ops=0;
 function close(active,edges,unary=false,limit=700000){
 let R=G.map(g=>g.minimumOneWords.slice()),keep=new Set(active),start=ops,rounds=0,change=true,trace=[];
 let P=(w,p)=>{let v=0;for(let j=0;j<p.length;j++){ops++;v|=((w>>p[j])&1)<<j}return v};
 while(change){change=false;rounds++;for(let [i,j,p,q] of edges){if(!keep.has(i)||!keep.has(j))continue;for(let [a,b,u,v] of [[i,j,p,q],[j,i,q,p]]){if(ops-start>limit)return {status:"UNKNOWN-CAP",ops:ops-start,rounds};let old=R[a],N=old;
 if(unary){for(let k=0;k<u.length;k++){let S=new Set(R[b].map(w=>P(w,[v[k]])));N=N.filter(w=>S.has(P(w,[u[k]])))}}else{let S=new Set(R[b].map(w=>P(w,v)));N=old.filter(w=>S.has(P(w,u)))}
 R[a]=N;if(N.length<old.length){change=true;trace.push([a,b,old.length-N.length])}if(!N.length)return {status:"EMPTY",ops:ops-start,rounds,group:a+1,trace}}}}
 return {status:"SURVIVES",ops:ops-start,rounds,counts:R.map((r,i)=>keep.has(i)?r.length:null),trace};
 }
 let active=G.map((_,i)=>i),compare={natural:close(active,E),spectral:close(active,order),degree:close(active,degreeOrder),unary:close(active,E,true)};
 let core=active.slice(),attempts=[];for(let x of active){let next=core.filter(i=>i!==x),r=close(next,E);attempts.push({removed:x+1,status:r.status,ops:r.ops});if(r.status==="EMPTY")core=next}
 let proof=close(core,E),complement=close(active.filter(i=>!core.includes(i)),E);
 let feedback=[];for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let c=corpus.instances.find(x=>x.id===name),C=c.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),table=C.map((r,i)=>({clause:i+1,positive:r.filter(l=>l>0).length,negative:r.filter(l=>l<0).length,allSatisfied:r.map(l=>[Math.abs(l),Number(l>0)]),allFalsified:r.map(l=>[Math.abs(l),Number(l<0)])}));let A=[];for(let v=0;v<2;v++){let pos=0,neg=0,unsat=0,res=[0,0,0],signed=[0,0,0],T=0n,F=0n;for(let i=0;i<c.nvars;i++)if(v)T|=1n<<BigInt(i);else F|=1n<<BigInt(i);for(let row of C){let s=row.map(l=>{let b=1n<<BigInt(Math.abs(l)-1),sat=Boolean((l>0?T:F)&b);if(sat!==Boolean(v===Number(l>0)))throw Error("rail");return sat?(l>0?1:-1):0}),k=s.reduce((a,b)=>a+b*b,0),t=s.reduce((a,b)=>a+b,0);pos+=s.filter(x=>x===1).length;neg+=s.filter(x=>x===-1).length;unsat+=Number(k===0);res[k%3]++;signed[(t%3+3)%3]++}A.push({v,pos,neg,unsat,res,signed,T:T.toString(16),F:F.toString(16)})}feedback.push({name,table,A})}
 return {spectralOps,z:z.map(String),compare,core:core.map(x=>x+1),attempts,proof,complement,ops,feedback};
}

// Evaluate after pinned check.js. pilot(defect-gadget data,corpus).
