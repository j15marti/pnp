const {normalize}=require('./demand.js');
const {solve,check}=require('./composition.js');
function lift(G,fs,high,cap=2000000){let a=normalize(G),x=new Map(high),cost=0,c={lowAssignments:0,rowChecks:0,physicalChecks:0};for(let f of fs){let w=f.high.reduce((s,v,i)=>s+(x.get(v)<<i),0),entry=f.entries[f.sigIds[w]],local=entry.wit;if(entry.lb){let L=[...new Set(f.rows.flatMap(r=>r.lits.map(l=>l[0])).filter(v=>!f.high.includes(v)))],best=Infinity;local=null;if(L.length>24)return {unknown:true,c};for(let y=0;y<2**L.length;y++){if(++c.lowAssignments>cap)return {unknown:true,c};let v=new Map(x);L.forEach((t,j)=>v.set(t,(y>>j)&1));let e=0;for(let r of f.rows){c.rowChecks++;if(r.lits.reduce((s,[t,b])=>s+(v.get(t)^b),0)!==2)e+=r.owners.length}if(e<best){best=e;local=L.map((t,j)=>[t,(y>>j)&1])}if(best===entry.lb)break}cost+=best}for(let [v,b] of local){if(x.has(v)&&x.get(v)!==b)throw Error("inconsistent lift");x.set(v,b)}}
 let vals=Array.from(a.comp,(k,i)=>(x.get(k)||0)^a.sg[i]),violated=[];for(let v=0;v<G.types.length;v++){c.physicalChecks++;let q=vals.slice(4*v,4*v+4);if(G.types[v]==="B"){if(q.reduce((s,b)=>s+b,0)!==2)violated.push(v)}else if(!q.every(b=>b===q[0]))throw Error("E")};for(let [i,j,s] of G.edges){c.physicalChecks++;if((vals[i]^vals[j])!==s)throw Error("wire")}if(cost!==violated.length)throw Error("cost lift");return {cost,violated,x:[...x],c}}

function spectral(fs,skip){
 let vs=[...new Set(fs.flatMap(f=>f.high))].filter(v=>v!==skip),scores=new Map(vs.map(v=>[v,1/Math.sqrt(vs.length)])),ops=0;
 for(let i=0;i<24;i++){let next=new Map(vs.map(v=>[v,0]));for(let f of fs){let v=f.high.filter(x=>x!==skip),s=0;for(let x of v){s+=scores.get(x);ops++}for(let x of v){next.set(x,next.get(x)+s);ops++}}let norm=Math.sqrt([...next.values()].reduce((a,b)=>a+b*b,0));scores=new Map([...next].map(([v,s])=>[v,s/norm]))}
 return {order:[...scores].sort((a,b)=>b[1]-a[1]||a[0]-b[0]),ops}
}

function main(z,G){
 const fs=z.cert;let vars=[...new Set(fs.flatMap(f=>f.high))],freq=vars.map(v=>[v,fs.filter(f=>f.high.includes(v)).length]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);let complement=fs.every(f=>f.allowed.every(w=>f.allowed.includes(w^((1<<f.high.length)-1))));
 let root=solve(fs,[]),replay=root.tree.sat||root.tree.unknown?null:check(fs,[],root.tree);let gauge=z.physicalPort10.carrier,gval=z.physicalPort10.sign,sp=spectral(fs,gauge),split=freq.find(([v])=>v!==gauge)[0],arms=[];
 for(let [type,v] of [["degree",split],["spectral",sp.order[0][0]]]){let r=[];for(let b=0;b<2;b++){let guard=[[gauge,gval],[v,b]],t=solve(fs,guard);r.push({guard,...t,replay:t.tree.sat||t.tree.unknown?null:check(fs,guard,t.tree)})}arms.push({type,v,r})}
 let deleted=[],total=0,seed=null;
 // Search for a one-owner-block removal admitting a witness. Guard by physical port 10=0, safe by source complement.
 let order=fs.map((f,i)=>[i,f.rows.length]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(x=>x[0]);for(let i of order){let rem=10000000-total;if(rem<=0||deleted.length>=40)break;let t=solve(fs.filter((_,j)=>i!==j),[[gauge,gval]],rem);total+=t.c.rowVisits;deleted.push({i,owners:fs[i].owners,nodes:t.c.nodes,rowVisits:t.c.rowVisits,status:t.tree.sat?"SAT-RELAXATION":t.tree.unknown?"UNKNOWN":"UNSAT"});if(t.tree.sat){let h=new Map(t.tree.sat);for(let v of vars)if(!h.has(v))h.set(v,0);let w=lift(G,fs,h);if(!w.unknown){seed={removed:i,witness:w};break}}}
 return {id:z.id,h:z.h,N:z.N,chartCertificate:z.certHash,complement,root,replay,arms,spectral:sp,deleted,total,seed}
}
module.exports={lift,spectral,main};
