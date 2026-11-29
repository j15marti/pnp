function packet(F){
 let p=[],owner=new Map(),neg=[],reads=0;for(let i=0;i<F.length;i++){let c=F[i];reads+=c.length;if(c.length&&c.every(l=>l>0)){let k=p.length;for(let v of c){if(owner.has(v))return {unknown:"overlapping positive packets"};owner.set(v,k)}p.push(c)}else if(c.length===2&&c.every(l=>l<0)&&c[0]!==c[1])neg.push(c.map(Math.abs));else return {unknown:"clause syntax"}}
 const adj=new Map([...owner.keys()].map(v=>[v,new Set()]));for(let [v,w] of neg){if(!owner.has(v)||!owner.has(w))return {unknown:"unowned variable"};if(owner.get(v)!==owner.get(w)){adj.get(v).add(w);adj.get(w).add(v)}}
 let hole=new Map(),H=[];for(let v of owner.keys())if(!hole.has(v)){let h=H.length,q=[v];hole.set(v,h);for(let i=0;i<q.length;i++)for(let w of adj.get(q[i])){reads++;if(!hole.has(w)){hole.set(w,h);q.push(w)}}if(new Set(q.map(x=>owner.get(x))).size!==q.length)return {unknown:"multiple incidence slots"};if(q.some(x=>adj.get(x).size!==q.length-1))return {unknown:"not clique"};H.push(q)}
 let edges=p.map(c=>c.map(v=>hole.get(v))),m=new Map(),scans=0;
 function aug(i,S){for(let h of edges[i]){scans++;if(S.has(h))continue;S.add(h);if(!m.has(h)||aug(m.get(h),S)){m.set(h,i);return true}}return false}
 for(let i=0;i<p.length;i++)aug(i,new Set());let inv=new Map([...m].map(([h,i])=>[i,h])),S=new Set(),T=new Set(),q=[];for(let i=0;i<p.length;i++)if(!inv.has(i)){S.add(i);q.push(i)}
 for(let j=0;j<q.length;j++)for(let h of edges[q[j]]){scans++;if(!T.has(h)){T.add(h);if(!m.has(h))throw Error("augment");let i=m.get(h);if(!S.has(i)){S.add(i);q.push(i)}}}
 let selected=new Set();for(let [i,h] of inv){let v=p[i].find(v=>hole.get(v)===h);if(v===undefined)throw Error("witness");selected.add(v)}
 if(!S.size){if(!F.every(c=>c.some(l=>selected.has(Math.abs(l))===(l>0))))throw Error("SAT replay")}else{if(S.size<=T.size)throw Error("Hall");for(let i of S)for(let v of p[i])if(!T.has(hole.get(v)))throw Error("missing neighbor")}
 // Independent verification of all cross-pigeon conflict pairs within inferred holes.
 let pairChecks=0;const actual=new Set(neg.map(([v,w])=>`${Math.min(v,w)}:${Math.max(v,w)}`));for(let q of H)for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){pairChecks++;let v=q[i],w=q[j];if(!actual.has(`${Math.min(v,w)}:${Math.max(v,w)}`))throw Error("missing cross conflict")}
 return {label:S.size?"UNSAT":"SAT",pigeons:p.length,holes:H.length,matching:m.size,HallP:[...S],HallH:[...T],selected:[...selected],reads,scans,pairChecks};
}

function make(n,unsat){let P=n+Number(unsat),F=[],id=(i,j)=>i*n+j+1;for(let i=0;i<P;i++){F.push(Array.from({length:n},(_,j)=>id(i,j)));for(let j=0;j<n;j++)for(let k=j+1;k<n;k++)F.push([-id(i,j),-id(i,k)])}for(let j=0;j<n;j++)for(let i=0;i<P;i++)for(let k=i+1;k<P;k++)F.push([-id(i,j),-id(k,j)]);return F}
module.exports={packet,make};
