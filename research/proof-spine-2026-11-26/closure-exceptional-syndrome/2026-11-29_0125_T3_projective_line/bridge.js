
function bridge(rows,n){
 const B=new Map(),cert=[],stats={pair:0,combine:0,rankOps:0,short:0,rank0:0,rank1:0};
 function insert(v,source){let w=0n;for(const [j,c] of v)if(c)w^=1n<<BigInt(j);const rhs=v.reduce((a,[j,c])=>a^(c===2?1:0),0);let y=(w<<1n)|BigInt(rhs),z=y;while(z>1n){let i=z.toString(2).length-1;stats.rankOps++;if(B.has(i))z^=B.get(i);else{B.set(i,z);cert.push({v,source,parity:y.toString(16),reduced:z.toString(16)});return true}}if(z===1n){cert.push({v,source,parity:y.toString(16),contradiction:true});return "UNSAT"}return false}
 for(let i=0;i<rows.length;i++){let v=rows[i].pairs;if(v.length===4||v.length===2){const q=insert(v.length===2?v.map(([j,c],k)=>[j,k?3-c:c]):v,{i});if(q==="UNSAT")return {stats,cert,decision:q}}}
 stats.rank0=B.size;
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)for(const a of [1,2]){
  stats.pair++;const u=new Map(rows[i].pairs);for(const [k,c] of rows[j].pairs){stats.combine++;let t=((u.get(k)||0)+a*c)%3;if(t)u.set(k,t);else u.delete(k)}let v=[...u].sort((a,b)=>a[0]-b[0]);
  if(v.length<1||v.length>4)continue;stats.short++;
  if(v.length===1)return {stats,cert,decision:"UNSAT",one:{i,j,a,v}};
  if(v.length===3){for(const k of [1,2]){const q=insert([v[0],v[k]],{i,j,a,three:k});if(q==="UNSAT")return {stats,cert,decision:q}}}
  else{const q=insert(v.length===2?v.map(([j,c],k)=>[j,k?3-c:c]):v,{i,j,a});if(q==="UNSAT")return {stats,cert,decision:q}}
 }
 stats.rank1=B.size;return {stats,cert,decision:"UNKNOWN"};
}
function graphCNF(n,edges){let clauses=[];for(let i=0;i<n;i++){let a=[1+3*i,2+3*i,3+3*i];clauses.push(a);for(let j=0;j<3;j++)for(let k=j+1;k<3;k++)clauses.push([-a[j],-a[k]])}for(const [u,v] of edges)for(let k=1;k<=3;k++)clauses.push([-(3*u+k),-(3*v+k)]);return {nvars:3*n,dimacs:"p cnf "+3*n+" "+clauses.length+"\n"+clauses.map(c=>c.join(" ")+" 0").join("\n")+"\n"}}
function mycielski(){let e=[];for(let i=0;i<5;i++){let j=(i+1)%5;e.push([i,j],[i,j+5],[j,i+5],[i+5,10])}return e}
function graphColor(n,edges){let a=Array(n).fill(-1),adj=Array.from({length:n},()=>[]),nodes=0;for(const [u,v] of edges){adj[u].push(v);adj[v].push(u)}function rec(k){nodes++;if(k===n)return a.slice();for(let v=0;v<3;v++)if(adj[k].every(j=>a[j]!==v)){a[k]=v;let r=rec(k+1);if(r)return r;a[k]=-1}return null}return {witness:rec(0),nodes}}
function graphLine(n,edges){ // Difference forms e_u-e_v have a 3-point line iff edges form a triangle.
 const es=new Set(edges.map(([u,v])=>[Math.min(u,v),Math.max(u,v)].join(",")));let triangles=0;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)if(es.has(i+","+j)&&es.has(i+","+k)&&es.has(j+","+k))triangles++;
 return {triangles,forms:edges.length};
}
module.exports={bridge,graphCNF,mycielski,graphColor,graphLine};