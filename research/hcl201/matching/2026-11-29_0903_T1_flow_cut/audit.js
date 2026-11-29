function independent(G){
 let n=G.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),size=new Int32Array(n).fill(1),checks=0;
 function find(x){let t=0;while(p[x]!==x){t^=s[x];x=p[x]}return [x,t]}
 function union(a,b,c){let [x,u]=find(a),[y,v]=find(b);checks++;if(x===y){if((u^v)!==c)throw Error("parity");return}if(size[x]>size[y])[x,y]=[y,x];p[x]=y;s[x]=u^v^c;size[y]+=size[x]}
 for(let [a,b,c] of G.edges)union(a,b,c);
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let k=1;k<4;k++)union(4*v,4*v+k,0);
 let ids=new Map(), comp=new Int32Array(n), signs=new Uint8Array(n);for(let a=0;a<n;a++){let [x,t]=find(a);if(!ids.has(x))ids.set(x,[ids.size,t]);let [j,u]=ids.get(x);comp[a]=j;signs[a]=t^u}
 let rows=new Map();for(let v=0;v<G.types.length;v++)if(G.types[v]==="B")rows.set(v,Array.from({length:4},(_,k)=>[comp[4*v+k],signs[4*v+k]]));return {rows,checks,n:ids.size}
}

function directCheck(G,R,F){
 let a=independent(G),ownerSet=new Set(),privateOwners=new Map(),highAll=new Set(R.out.flatMap(p=>p.H)),counts={ownerChecks:0,cuts:0,cutWordChecks:0,witnessChecks:0,physicalParityChecks:a.checks};
 for(let [bi,p] of R.out.entries()){
 let rs=p.owners.map(o=>{let lits=a.rows.get(o[0]);if(!lits)throw Error("owner");let key=x=>x.map(([v,s])=>2*v+s).sort((a,b)=>a-b).join(",");for(let v of o){if(ownerSet.has(v)||key(a.rows.get(v))!==key(lits))throw Error("owner map");ownerSet.add(v);counts.ownerChecks++}return {owners:o,lits}});
 let H=new Set(p.H),occ=new Map();for(let [i,row] of rs.entries())for(let [x,s] of row.lits){if(H.has(x))continue;if(highAll.has(x))throw Error("external tag lost");if(privateOwners.has(x)&&privateOwners.get(x)!==bi)throw Error("private overlap");privateOwners.set(x,bi);if(!occ.has(x))occ.set(x,[]);occ.get(x).push([i,s? -1:1])}
 for(let cut of p.cuts){let a=new Map(),k=0;for(let i of cut.S){let t=cut.sgn*p.sign[i];k+=2*t;for(let [x,s] of rs[i].lits){k-=t*s;a.set(x,(a.get(x)||0)+t*(s?-1:1))}}
 // Sum signed original row residuals: fixed boundary b(h)=k-sum(a_h*h), private capacity=sum positive coefficients.
 let cap=0;for(let [x,v] of a)if(!H.has(x)&&v>0)cap+=v;
 if(cut.rhs!==cap-k||cut.a.some((v,j)=>v!==-(a.get(p.H[j])||0)))throw Error("source cut algebra");counts.cuts++}
 for(let w=0;w<p.words.length;w++){let h=p.H.map((_,i)=>(w>>i)&1),no=p.cuts.some(q=>{counts.cutWordChecks++;return q.a.reduce((s,v,i)=>s+v*h[i],0)>q.rhs});if(no===Boolean(p.words[w]))throw Error("cut coverage");if(p.words[w]){let z=F.flow({...p,m:p.b.length},h,{scans:0,aug:0});if(!z.yes)throw Error("witness missing");let vals=new Map([...p.H.map((v,i)=>[v,h[i]]),...z.wit]);for(let row of rs){if(row.lits.reduce((sum,[x,s])=>sum+((vals.get(x)??0)^s),0)!==2)throw Error("source witness");counts.witnessChecks++}}}
 }
 if(ownerSet.size!==a.rows.size)throw Error("missing owner");
 return counts;
}

function solveTables(regions){
 let counters={nodes:0,visits:0,forced:0}, all=[...new Set(regions.flatMap(r=>r.H))],freq=new Map(all.map(v=>[v,regions.filter(r=>r.H.includes(v)).length]));
 const tables=regions.map(r=>({H:r.H,allowed:r.words.flatMap((yes,w)=>yes?[w]:[])}));
 function closure(a){let changed=true;while(changed){changed=false;for(let t of tables){let ok=[];for(let w of t.allowed){counters.visits++;if(t.H.every((v,i)=>!a.has(v)||a.get(v)===((w>>i)&1)))ok.push(w)}if(!ok.length)return false;for(let [i,v] of t.H.entries())if(!a.has(v)&&ok.every(w=>((w>>i)&1)===((ok[0]>>i)&1))){a.set(v,(ok[0]>>i)&1);counters.forced++;changed=true}}}return true}
 function rec(a){counters.nodes++;if(!closure(a))return {no:true};let v=all.filter(v=>!a.has(v)).sort((x,y)=>freq.get(y)-freq.get(x)||x-y)[0];if(v===undefined)return {sat:[...a]};let l=rec(new Map([...a,[v,0]]));if(l.sat)return l;let r=rec(new Map([...a,[v,1]]));if(r.sat)return r;return {v,l,r}}
 let tree=rec(new Map());return {tree,counters}
}

function replay(regions,tree){
 let count={nodes:0,visits:0};function r(node,a){count.nodes++;let changed=true;while(changed){changed=false;for(let row of regions){let bit0=new Set(),bit1=new Set(),n=0;for(let w=0;w<row.words.length;w++){count.visits++;if(!row.words[w]||row.H.some((v,j)=>a.has(v)&&a.get(v)!==((w>>j)&1)))continue;n++;row.H.forEach((v,j)=>(((w>>j)&1)?bit1:bit0).add(v))}if(!n){if(!node.no)throw Error("unexpected leaf");return}for(let v of row.H)if(!a.has(v)&&(!bit0.has(v)||!bit1.has(v))){a.set(v,Number(bit1.has(v)));changed=true}}}if(node.no||a.has(node.v)||!node.l||!node.r)throw Error("bad proof");r(node.l,new Map([...a,[node.v,0]]));r(node.r,new Map([...a,[node.v,1]]))}r(tree,new Map());return count
}

function cnfSolve(x){let F=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),c={nodes:0,visits:0};function go(a){c.nodes++;let changed=true;while(changed){changed=false;for(let row of F){c.visits++;if(row.some(l=>a.has(Math.abs(l))&&a.get(Math.abs(l))===(l>0)))continue;let u=row.filter(l=>!a.has(Math.abs(l)));if(!u.length)return {no:true};if(u.length===1){a.set(Math.abs(u[0]),u[0]>0);changed=true}}}let v=Array.from({length:x.nvars},(_,i)=>i+1).find(v=>!a.has(v));if(v===undefined)return {yes:true};let l=go(new Map([...a,[v,false]]));if(l.yes)return l;let r=go(new Map([...a,[v,true]]));if(r.yes)return r;return {v,l,r}}return {tree:go(new Map()),counts:c}}
module.exports={independent,directCheck,solveTables,replay,cnfSolve};
