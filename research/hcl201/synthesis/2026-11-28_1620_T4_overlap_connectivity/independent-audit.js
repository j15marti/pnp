
function audit(x){
 const F=x.chart.F, H=x.overlaps.selected, groups=new Map(), sel=new Map();let cost={scopePairs:0,coordinateChecks:0,hubMembership:0,omittedSuperscopeChecks:0,unionOps:0,findHops:0,affineWordChecks:0,affineXors:0,assignmentFactorChecks:0};
 const key=s=>s.join(",");
 const contains=(a,b)=>b.every(v=>{cost.coordinateChecks++;return a.includes(v)});
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){cost.scopePairs++;let s=F[i].v.filter(v=>{cost.coordinateChecks++;return F[j].v.includes(v)});if(s.length&&!groups.has(key(s)))groups.set(key(s),s)}
 for(const h of H){if(sel.has(key(h.s))||!groups.has(key(h.s)))throw Error("invalid hub");sel.set(key(h.s),h);let members=[];for(let i=0;i<F.length;i++){cost.hubMembership++;if(contains(F[i].v,h.s))members.push(i)}if(JSON.stringify(members)!==JSON.stringify(h.ids))throw Error("incomplete hub")}
 let omitted=0;
 for(const [k,s] of groups){if(sel.has(k))continue;omitted++;let members=[];for(let i=0;i<F.length;i++){cost.hubMembership++;if(contains(F[i].v,s))members.push(i)}
  let parent=new Map(members.map(i=>[i,i]));function root(i){if(!parent.has(i))throw Error("bad ID");while(parent.get(i)!==i){cost.findHops++;i=parent.get(i)}return i}
  for(const h of H){cost.omittedSuperscopeChecks++;if(!contains(h.s,s))continue;for(const i of h.ids.slice(1)){cost.unionOps++;parent.set(root(i),root(h.ids[0]))}}
  if(new Set(members.map(root)).size!==1)throw Error("scope disconnected "+k)
 }
 // Reconstruct dense semijoin using individual directed arc consistency (one direction at a time).
 let rows=F.map(t=>t.a.slice()),visits=0,passes=0;
 const overlap=(i,j)=>F[i].v.filter(v=>F[j].v.includes(v));let arcs=[];
 for(let i=0;i<F.length;i++)for(let j=0;j<F.length;j++)if(i!==j){let s=overlap(i,j);if(s.length)arcs.push([i,j,s.map(v=>F[i].v.indexOf(v)),s.map(v=>F[j].v.indexOf(v))])}
 const word=(w,p)=>p.reduce((a,v,i)=>a|(((w>>v)&1)<<i),0);
 let change=true;while(change){change=false;passes++;
  for(const [i,j,p,q] of arcs){let keys=new Set();for(const w of rows[j]){visits+=1+q.length;keys.add(word(w,q))}let a=rows[i].filter(w=>{visits+=1+p.length;return keys.has(word(w,p))});if(!a.length)throw Error("empty unexpected");if(a.length!==rows[i].length){change=true;rows[i]=a}}
 }
 // Independent scalar RREF from original-coordinate equation list.
 const h=x.chart.ids.length,eq=x.affineAfterHub.eq??[],M=[];
 for(const [i,m,b] of eq){for(const w of rows[i]){cost.affineWordChecks++;let p=0;for(let j=0;j<F[i].v.length;j++)if((m>>j)&1)p^=(w>>j)&1;if(p!==b)throw Error("invalid affine row")}
  let a=Array(h+1).fill(0);F[i].v.forEach((v,j)=>a[v]=(m>>j)&1);a[h]=b;M.push(a)}
 let rank=0,piv=[];
 for(let j=0;j<h;j++){let i=M.findIndex((a,i)=>i>=rank&&a[j]);if(i<0)continue;[M[rank],M[i]]=[M[i],M[rank]];for(let k=0;k<M.length;k++)if(k!==rank&&M[k][j])for(let z=0;z<=h;z++){cost.affineXors++;M[k][z]^=M[rank][z]}piv.push(j);rank++}
 if(M.some(a=>a.slice(0,h).every(v=>!v)&&a[h]))throw Error("unexpected affine inconsistency");
 const free=Array.from({length:h},(_,i)=>i).filter(i=>!piv.includes(i));let checked=0,solutions=0,witness=null;
 if(free.length<=14)for(let w=0;w<2**free.length;w++){let a=Array(h).fill(0);free.forEach((v,i)=>a[v]=(w>>i)&1);piv.forEach((p,i)=>{let v=M[i][h];for(const q of free){cost.affineXors++;v^=M[i][q]&a[q]}a[p]=v});checked++;let yes=true;for(const t of F){cost.assignmentFactorChecks++;let w=t.v.reduce((s,v,j)=>s|(a[v]<<j),0);if(!t.a.includes(w)){yes=false;break}}if(yes){solutions++;witness=a}}
 return {name:x.name,distinctScopes:groups.size,retained:H.length,omitted,validationCost:cost,independentDense:{visits,passes,rows},affine:{rank,dimension:free.length,checked,solutions,witness,terminal:free.length>14?"UNKNOWN":solutions?"SAT-chart":"UNSAT"}}
}

module.exports={audit};
