function chart(net) {
 const n=net.types.length*4, adj=Array.from({length:n},()=>[]), root=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
 let edges=0;
 const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);edges++};
 for(const [a,b,s] of net.edges)add(a,b,s);
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0);
 let visits=0;
 for(let a=0;a<n;a++)if(root[a]<0){root[a]=a;const q=[a];for(let h=0;h<q.length;h++){let x=q[h];for(const [y,s] of adj[x]){visits++;let z=sign[x]^s;if(root[y]<0){root[y]=a;sign[y]=z;q.push(y)}else if(sign[y]!==z)throw Error("inconsistent equality chart")}}}
 const F=[];for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let ports=[0,1,2,3].map(j=>4*i+j),v=[...new Set(ports.map(x=>root[x]))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++)if(ports.reduce((a,p)=>a+(((w>>v.indexOf(root[p]))&1)^sign[p]),0)===2)rows.push(w);F.push({v,rows,owners:[i]})}
 return {F,root,sign,visits,edges};
}

function project(F,cap=8) {
 F=F.map(f=>({...f,rows:f.rows.slice()}));let checks=0,joinChecks=0,estimates=0,scans=0,drops=0,peakRows=F.reduce((a,f)=>a+f.rows.length,0),trace=[];
 function closure(){let change=true;while(change){change=false;const d=new Map();for(const f of F){if(!f.rows.length)return false;for(let j=0;j<f.v.length;j++){let a=0;for(const r of f.rows){a|=1<<((r>>j)&1);scans++}d.set(f.v[j],(d.get(f.v[j])??3)&a)}}if([...d.values()].includes(0))return false;for(const f of F){const len=f.rows.length;f.rows=f.rows.filter(r=>f.v.every((x,j)=>{scans++;return d.get(x)&(1<<((r>>j)&1))}));drops+=len-f.rows.length;if(f.rows.length!==len)change=true;if(!f.rows.length)return false}}return true}
 if(!closure())return {F,trace,checks,joinChecks,estimates,scans,drops,peakRows,status:"UNSAT"};
 const proj=(w,idx)=>idx.reduce((a,j,i)=>a|(((w>>j)&1)<<i),0);
 while(F.length){const map=new Map();for(const f of F)for(const x of f.v){if(!map.has(x))map.set(x,[]);map.get(x).push(f)}
 let best=null;for(const [x,fs] of map){estimates++;let u=[x,...[...new Set(fs.flatMap(f=>f.v))].filter(y=>y!==x).sort((a,b)=>a-b)];if(u.length<=cap&&(!best||u.length<best.u.length||u.length===best.u.length&&x<best.x))best={x,fs,u}}
 if(!best)break;
 const {x,fs,u}=best,idx=fs.map(f=>f.v.map(y=>u.indexOf(y))),sets=fs.map(f=>new Set(f.rows)),rows=new Set(),lift={};
 for(let z=0;z<2**u.length;z++){let ok=true;for(let i=0;i<fs.length;i++){checks++;if(!sets[i].has(proj(z,idx[i]))){ok=false;break}}if(ok){rows.add(z>>1);lift[z>>1]=z&1}}
 // independent natural join checker
 let known=0,words=new Set([0]);for(let i=0;i<fs.length;i++){let mask=idx[i].reduce((a,j)=>a|(1<<j),0),next=new Set();for(const a of words)for(const r of fs[i].rows){joinChecks++;let b=idx[i].reduce((t,j,k)=>t|(((r>>k)&1)<<j),0);if(((a^b)&known&mask)===0)next.add(a|b)}known|=mask;words=next}
 const other=new Set([...words].map(a=>a>>1));if(other.size!==rows.size||[...other].some(a=>!rows.has(a)))throw Error("projection check");
 const owners=fs.flatMap(f=>f.owners);trace.push({x,u,rows:[...rows],lift,owners});F=F.filter(f=>!fs.includes(f));if(!rows.size){F.push({v:[],rows:[],owners});break}if(u.length>1)F.push({v:u.slice(1),rows:[...rows],owners});peakRows=Math.max(peakRows,F.reduce((a,f)=>a+f.rows.length,0));if(!closure())break;
 }
 return {F,trace,checks,joinChecks,estimates,scans,drops,peakRows,status:F.some(f=>!f.rows.length)?"UNSAT":F.length?"UNKNOWN":"SAT"};
}

function orderFor(F){const vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),adj=new Map(vars.map(x=>[x,new Set()]));for(const f of F)for(const x of f.v)for(const y of f.v)if(x!==y)adj.get(x).add(y);let order=[];while(adj.size){let best=null;for(const [x,nb] of adj){let a=[...nb],fill=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(!adj.get(a[i]).has(a[j]))fill++;let score=[fill,a.length,x];if(!best||score[0]<best.score[0]||score[0]===best.score[0]&&(score[1]<best.score[1]||score[1]===best.score[1]&&score[2]<best.score[2]))best={x,a,score}}for(const x of best.a){adj.get(x).delete(best.x);for(const y of best.a)if(x!==y)adj.get(x).add(y)}adj.delete(best.x);order.push(best.x)}return order}

function trellis(F,order,mode,cap=4096,comparisonCap=200000){
 const pos=new Map(order.map((x,i)=>[x,i])),n=order.length,sets=F.map(f=>new Set(f.rows)),info=F.map(f=>({p:f.v.map(x=>pos.get(x)),rows:f.rows}));
 const active=[],ending=[],touching=[];let prep=0;
 for(let j=0;j<n;j++){active[j]=[];ending[j]=[];touching[j]=[];for(let i=0;i<info.length;i++){let p=info[i].p;if(p.includes(j))touching[j].push(i);if(Math.max(...p)===j)ending[j].push(i);if(Math.min(...p)<=j&&Math.max(...p)>j)active[j].push(i)}}
 const rawMask=active.map((a,j)=>a.reduce((m,i)=>info[i].p.reduce((z,p)=>p<=j?z|(1n<<BigInt(p)):z,m),0n));
 // Precompute canonical exact cofactor masks indexed by local prefix word and cut.
 const maps=active.map((a,j)=>a.map(i=>{let f=info[i],pre=[],suf=[];f.p.forEach((p,k)=>(p<=j?pre:suf).push(k));let t=Array(2**pre.length).fill(0n);for(const r of f.rows){let x=pre.reduce((a,k,l)=>a|(((r>>k)&1)<<l),0),y=suf.reduce((a,k,l)=>a|(((r>>k)&1)<<l),0);t[x]|=1n<<BigInt(y);prep++}return {p:pre.map(k=>f.p[k]),t}}));
 let states=[0n],trans=0,lookups=0,merges=0,dominated=0,comparisons=0,peak=1,peakRawWidth=0,levels=[];
 const cofactor=(w,desc)=>{let x=0;for(let i=0;i<desc.p.length;i++)x|=Number((w>>BigInt(desc.p[i]))&1n)<<i;lookups++;return desc.t[x]};
 for(let j=0;j<n;j++){
  const map=new Map();
  for(const p of states)for(let b=0;b<2;b++){
   trans++;let w=p|(BigInt(b)<<BigInt(j)),ok=true;
   // Raw and compressed variants use the same exact early rejection.
   for(const i of ending[j]){let x=0;for(let k=0;k<info[i].p.length;k++)x|=Number((w>>BigInt(info[i].p[k]))&1n)<<k;lookups++;if(!sets[i].has(x)){ok=false;break}}
   if(!ok)continue;
   let masks=[];for(const d of maps[j]){let m=cofactor(w,d);if(!m){ok=false;break}masks.push(m)}if(!ok)continue;
   const key=mode==="raw"?(w&rawMask[j]).toString(16):masks.map(a=>a.toString(16)).join(",");
   if(map.has(key)){merges++;continue}map.set(key,{w,masks});
   if(map.size>cap*2)return {status:"UNKNOWN",stage:j+1,trans,lookups,prep,merges,dominated,comparisons,peak:Math.max(peak,map.size),levels,reason:"temporary cap"};
  }
  let vals=[...map.values()];
  if(mode==="dominance"&&comparisons<comparisonCap){let kept=[];for(const q of vals){let skip=false;for(let i=0;i<kept.length&&comparisons<comparisonCap;i++){let p=kept[i];comparisons++;if(q.masks.every((m,k)=>(m&p.masks[k])===m)){dominated++;skip=true;break}if(p.masks.every((m,k)=>(m&q.masks[k])===m)){dominated++;kept.splice(i--,1)}}if(!skip)kept.push(q)}vals=kept}
  states=vals.map(x=>x.w);peak=Math.max(peak,states.length);levels.push(states.length);if(states.length>cap)return {status:"UNKNOWN",stage:j+1,trans,lookups,prep,merges,dominated,comparisons,peak,levels,reason:"live cap"};if(!states.length)return {status:"UNSAT",stage:j+1,trans,lookups,prep,merges,dominated,comparisons,peak,levels};
 }
 return {status:states.length?"SAT":"UNSAT",stage:n,trans,lookups,prep,merges,dominated,comparisons,peak,levels,witness:states.length?states[0].toString(16):null};
}

function dpll(F,cap=100000) {let nodes=0,visits=0;function go(a){if(++nodes>cap)return {unknown:true};a=new Map(a);let change=true,unresolved=[];while(change){change=false;unresolved=[];for(let i=0;i<F.length;i++){let f=F[i],rows=f.rows.filter(r=>{visits++;return f.v.every((x,j)=>!a.has(x)||a.get(x)===((r>>j)&1))});if(!rows.length)return {conflict:i};if(f.v.some(x=>!a.has(x)))unresolved.push([f,rows]);for(let j=0;j<f.v.length;j++)if(!a.has(f.v[j])){let b=(rows[0]>>j)&1;if(rows.every(r=>((r>>j)&1)===b)){a.set(f.v[j],b);change=true}}}}
 if(!unresolved.length)return {sat:[...a]};let counts=new Map();for(const [f] of unresolved)for(const x of f.v)if(!a.has(x))counts.set(x,(counts.get(x)||0)+1);let x=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let left=go([...a,[x,0]]);if(left.sat||left.unknown)return left;let right=go([...a,[x,1]]);if(right.sat||right.unknown)return right;return {x,left,right}}
 let tree=go([]);return {status:tree.sat?"SAT":tree.unknown?"UNKNOWN":"UNSAT",nodes,visits,tree}}

function verify(F,tree){let nodes=0,visits=0;function go(t,a){nodes++;a=new Map(a);let change=true;while(change){change=false;for(let i=F.length-1;i>=0;i--){let f=F[i],r=f.rows.filter(w=>{visits++;for(let j=f.v.length-1;j>=0;j--)if(a.has(f.v[j])&&a.get(f.v[j])!==((w>>j)&1))return false;return true});if(!r.length)return true;for(let j=0;j<f.v.length;j++)if(!a.has(f.v[j])){let b=(r[0]>>j)&1;if(r.every(w=>((w>>j)&1)===b)){a.set(f.v[j],b);change=true}}}}if(t.x===undefined)return false;return go(t.left,[...a,[t.x,0]])&&go(t.right,[...a,[t.x,1]])}
 return {ok:go(tree,[]),nodes,visits}}

function cnfFactors(instance){return instance.dimacs.trimEnd().split("\n").slice(1).map((line,i)=>{let lits=line.split(/\s+/).map(Number).slice(0,-1),v=[...new Set(lits.map(Math.abs))].sort((a,b)=>a-b),rows=[];for(let w=0;w<2**v.length;w++)if(lits.some(l=>Boolean((w>>v.indexOf(Math.abs(l)))&1)===(l>0)))rows.push(w);return {v,rows,owners:[i+1]}})}

function liftCheck(net,C,P,order,witness){const a=new Map(order.map((x,i)=>[x,Number((BigInt("0x"+witness)>>BigInt(i))&1n)]));for(let j=P.trace.length-1;j>=0;j--){let t=P.trace[j],word=t.u.slice(1).reduce((w,x,k)=>w|((a.get(x)??0)<<k),0);if(t.lift[word]===undefined)return false;a.set(t.x,t.lift[word])}const bits=Array.from(C.root,(x,i)=>(a.get(x)??0)^C.sign[i]);return net.edges.every(([x,y,s])=>(bits[x]^bits[y])===s)&&net.types.every((t,i)=>t==="E"?bits.slice(4*i,4*i+4).every(x=>x===bits[4*i]):bits.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)===2)}
module.exports={chart,project,orderFor,trellis,dpll,verify,cnfFactors,liftCheck};
