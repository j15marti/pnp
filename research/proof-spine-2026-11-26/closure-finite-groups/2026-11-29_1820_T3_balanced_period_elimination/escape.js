// Exports run(generator,registry). Explicit sparse Fourier rank and source-only private-block escape.
function run(generator,registry){
const A=(b,m)=>{if(!b)throw Error(m)},ab=Math.abs, val=(l,x)=>l>0?x[ab(l)]:1-x[ab(l)], E=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>val(l,x)),0);
function energyRank(F,n){
 let coeff=new Map();function add(v,c){let k=v.map(ab).sort((a,b)=>a-b).join(",");coeff.set(k,(coeff.get(k)||0)+c)}
 for(let c of F){for(let l of c)add([l],-Math.sign(l));for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)add([c[i],c[j]],Math.sign(c[i]*c[j]));add(c,-Math.sign(c[0]*c[1]*c[2]))}
 let piv=new Map(),ops=0,max=0;for(let [key,c] of coeff){if(!c)continue;let a=new Set(key.split(",").map(Number));while(a.size){max=Math.max(max,a.size);let p=Infinity;for(let v of a)p=Math.min(p,v);if(!piv.has(p)){piv.set(p,a);break}for(let v of piv.get(p)){ops++;if(a.has(v))a.delete(v);else a.add(v)}if(ops>5000000)return {status:"UNKNOWN",rankLower:piv.size,ops,max}}}
 return {status:"EXACT",periodRank:n-piv.size,rank:piv.size,ops,max,coefficients:[...coeff.values()].filter(Boolean).length}
}
function escape(F,n){
 let cnt={blocks:0,tableRows:0,localTests:0,unitPins:0,binaryEdges:0,clauseVisits:0,nodes:0},occ=Array.from({length:n+1},()=>[]),groups=new Map(),priv=new Set(),boundary=new Set(),removed=new Set(),cert=[],out=[];
 F.forEach((c,i)=>{c.forEach(l=>occ[ab(l)].push(i));let k=c.map(ab).sort((a,b)=>a-b).join(",");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)});
 for(let [k,ids] of groups){if(ids.length!==2)continue;let V=k.split(",").map(Number);if(V.some(v=>priv.has(v)||boundary.has(v)))continue;let own=[...new Set(V.flatMap(v=>occ[v]))];if(own.length!==5||own.some(i=>removed.has(i)))continue;let B=[...new Set(own.flatMap(i=>F[i].map(ab)).filter(v=>!V.includes(v)))];if(B.length>3||B.some(v=>priv.has(v)))continue;
 let table=[];for(let b=0;b<2**B.length;b++){let first=-1;for(let a=0;a<8;a++){let x={};V.forEach((v,j)=>x[v]=(a>>j)&1);B.forEach((v,j)=>x[v]=(b>>j)&1);let ok=true;for(let i of own){cnt.localTests++;if(!F[i].some(l=>val(l,x)))ok=false}if(ok&&first<0)first=a;cnt.tableRows++}table.push(first);if(first<0)out.push(B.map((v,j)=>(b>>j)&1?-v:v))}
 cert.push({V,B,table});cnt.blocks++;V.forEach(v=>priv.add(v));B.forEach(v=>boundary.add(v));own.forEach(i=>removed.add(i));
 }
 F.forEach((c,i)=>{if(!removed.has(i))out.push(c)});let x=Array(n+1).fill(-1);
 function simplify(cs,x,pure=false){for(;;){let q=[],u=[],p=new Map();for(let c of cs){cnt.clauseVisits++;if(c.some(l=>x[ab(l)]>=0&&val(l,x)))continue;let d=c.filter(l=>x[ab(l)]<0);if(!d.length)return null;if(d.length===1)u.push(d[0]);q.push(d);if(pure)for(let l of d)p.set(ab(l),(p.get(ab(l))||0)|(l>0?1:2))}
 if(!u.length){let pairs=new Map();for(let c of q)if(c.length===2)for(let [a,b] of [[c[0],c[1]],[c[1],c[0]]]){if(!pairs.has(a))pairs.set(a,new Set());let z=pairs.get(a);if(z.has(-b))u.push(a);z.add(b)}}if(!u.length&&pure)for(let [v,b] of p)if(b!==3)u.push(b===1?v:-v);if(!u.length)return q;
 for(let l of u){let v=ab(l),b=+(l>0);if(x[v]>=0&&x[v]!==b)return null;if(x[v]<0){x[v]=b;cnt.unitPins++}}cs=q}}
 let cs=simplify(out,x),stage={projected:out.length};if(cs===null)return {status:"UNSAT",cnt,stage};
 let nodes=[...new Set(cs.flat().map(ab))].flatMap(v=>[v,-v]),adj=new Map(nodes.map(v=>[v,[]])),rev=new Map(nodes.map(v=>[v,[]]));
 for(let c of cs)if(c.length===2)for(let [a,b] of [[-c[0],c[1]],[-c[1],c[0]]]){adj.get(a).push(b);rev.get(b).push(a);cnt.binaryEdges++}
 let seen=new Set(),order=[];for(let v of nodes){if(seen.has(v))continue;let st=[[v,0]];seen.add(v);while(st.length){let top=st[st.length-1],a=adj.get(top[0]);if(top[1]===a.length){order.push(top[0]);st.pop();continue}let w=a[top[1]++];if(!seen.has(w)){seen.add(w);st.push([w,0])}}}
 let comp=new Map(),id=0;for(let v of order.reverse()){if(comp.has(v))continue;let q=[v];comp.set(v,id);for(let j=0;j<q.length;j++)for(let w of rev.get(q[j]))if(!comp.has(w)){comp.set(w,id);q.push(w)}id++}
 for(let v of nodes)if(comp.get(v)===comp.get(-v))return {status:"UNSAT",cnt,stage};
 let rep=new Map();for(let v of nodes)if(!rep.has(comp.get(v))){rep.set(comp.get(v),v);rep.set(comp.get(-v),-v)}let mp=new Map(nodes.map(v=>[v,rep.get(comp.get(v))]));
 let q=[],keys=new Set();for(let c of cs){let d=[...new Set(c.map(l=>mp.get(l)))].sort((a,b)=>a-b);if(d.some(l=>d.includes(-l)))continue;let k=d.join(",");if(!keys.has(k)){keys.add(k);q.push(d)}}stage.afterSCC=q.length;stage.afterSCCVars=new Set(q.flat().map(ab)).size;
 let capped=false;function rec(cs,x){if(++cnt.nodes>10000){capped=true;return null}let r=simplify(cs,x,true);if(r===null)return null;if(!r.length)return x;let v=ab(r.reduce((a,b)=>a.length<=b.length?a:b)[0]);for(let b of [1,0]){let y=x.slice();y[v]=b;let z=rec(r,y);if(z)return z;if(capped)return null}return null}
 let y=rec(q,x.slice());if(!y)return {status:capped?"UNKNOWN":"UNSAT",cnt,stage};
 for(let v of nodes)if(v>0){let l=mp.get(v),b=y[ab(l)]<0?0:y[ab(l)];x[v]=l>0?b:1-b}for(let v=1;v<=n;v++)if(x[v]<0)x[v]=0;
 for(let c of cert){let b=c.B.reduce((s,v,j)=>s+(x[v]<<j),0),a=c.table[b];A(a>=0,"table lift");c.V.forEach((v,j)=>x[v]=(a>>j)&1)}A(E(F,x)===0,"physical SAT witness");return {status:"SAT",cnt,stage,witnessLength:n}
}
let rows=[];let gen=generator(o=>{let s=o.target.trim().split("\n"),n=+s[0].split(" ")[2],F=s.slice(1).map(c=>c.trim().split(/\s+/).map(Number).slice(0,-1));rows.push({id:o.id,energy:energyRank(F,n),escape:escape(F,n)})});for(let i=0;i<rows.length;i++){let a=gen.rows[i],b=registry.rows[i];A(a.sha256===b.sha256&&a.N===b.N,"auth");A(rows[i].escape.status==="UNKNOWN"||rows[i].escape.status===b.label,"label");Object.assign(rows[i],{N:a.N,sha256:a.sha256,sourceSha256:a.sourceSha256,guard:"EMPTY",residual:"ROOT"})}
return rows
}
if(typeof module!=="undefined")module.exports={run};
