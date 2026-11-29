function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}


function normalize(G){const n=4*G.types.length, a=Array.from({length:n},()=>[]),r=new Int32Array(n).fill(-1),s=new Uint8Array(n);let visits=0,truth=0;
function e(u,v,b){a[u].push([v,b]);a[v].push([u,b])}for(const [u,v,b] of G.edges)e(u,v,b);G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)e(4*i,4*i+j,0)});for(let i=0;i<n;i++)if(r[i]<0){let q=[i];r[i]=i;for(let j=0;j<q.length;j++)for(const [v,b] of a[q[j]]){visits++;let z=s[q[j]]^b;if(r[v]<0){r[v]=i;s[v]=z;q.push(v)}else if(s[v]!==z)throw Error("inconsistent")}}let F=[],seen=new Map();G.types.forEach((t,i)=>{if(t!=="B")return;let p=[0,1,2,3].map(j=>4*i+j),sc=[...new Set(p.map(j=>r[j]))].sort((a,b)=>a-b),vals=Array.from({length:2**sc.length},(_,w)=>Number(p.reduce((k,j)=>(truth++,k+(((w>>sc.indexOf(r[j]))&1)^s[j])),0)!==2)),key=sc.join()+":"+vals.join("");if(seen.has(key))seen.get(key).owners.push(i);else{let f={id:F.length,sc,vals,owners:[i]};F.push(f);seen.set(key,f)}});return {F,r,s,visits,truth}}

function restrict(f,g){let sc=f.sc.filter(v=>!(v in g));return {...f,sc,vals:Array.from({length:2**sc.length},(_,w)=>f.vals[f.sc.reduce((k,v,j)=>k+2**j*(v in g?g[v]:(w>>sc.indexOf(v))&1),0)])}}

function solve(F,cap,g={},prefix=false,limit=2500000){let live=new Map(),inc=new Map(),scs=new Map(),next=Math.max(-1,...F.map(f=>f.id))+1,trace=[],constant=0,reads=0,scores=0,entries=0,split=0,peak=0,resident=0,firstSplit=null;
const union=fs=>[...new Set(fs.flatMap(f=>f.sc))].sort((a,b)=>a-b);
function put(f){if(!f.sc.length){constant+=f.vals[0];return}live.set(f.id,f);resident+=f.vals.length;peak=Math.max(peak,resident);for(let v of f.sc){if(!inc.has(v))inc.set(v,new Set());inc.get(v).add(f.id)}}
function rem(f){live.delete(f.id);resident-=f.vals.length;for(let v of f.sc){inc.get(v).delete(f.id);if(!inc.get(v).size)inc.delete(v)}}
function score(v){if(!inc.has(v)){scs.delete(v);return}let ids=inc.get(v),S=new Set();for(let id of ids)for(let u of live.get(id).sc){scores++;S.add(u)}scs.set(v,[S.size,ids.size])}
for(let f of F){let z=restrict(f,g);reads+=z.vals.length;put(z)}for(let v of inc.keys())score(v);
let status="UNKNOWN_ZERO";
while(inc.size&&constant===0){let v=-1,b=[Infinity,Infinity];for(let [u,s] of scs){scores++;if(s[0]<b[0]||s[0]===b[0]&&(s[1]<b[1]||s[1]===b[1]&&u<v)){v=u;b=s}}if(prefix&&b[0]>cap){status="PREFIX";break}
let bucket=[...inc.get(v)].map(i=>live.get(i)).sort((a,b)=>b.sc.length-a.sc.length||a.id-b.id),groups=[];for(let f of bucket){let i=groups.findIndex(gr=>union([...gr,f]).length<=cap);if(i<0)groups.push([f]);else groups[i].push(f)}if(groups.length>1){split++;if(!firstSplit)firstSplit={v,width:b[0],groups:groups.length}}let affected=union(bucket);
if(groups.some(gr=>union(gr).length>cap)||reads+groups.reduce((s,gr)=>s+2**union(gr).length*gr.length,0)>limit){status="CAP";break}
for(let f of bucket)rem(f);
for(let gr of groups){let sc=union(gr).filter(u=>u!==v),maps=gr.map(f=>f.sc.map(u=>u===v?-1:sc.indexOf(u))),vals=[],arg=[];for(let w=0;w<2**sc.length;w++){let cs=[0,0];for(let bit=0;bit<2;bit++)for(let j=0;j<gr.length;j++){let k=0;for(let a=0;a<maps[j].length;a++){let b=maps[j][a];k|=(b<0?bit:(w>>b)&1)<<a}cs[bit]+=gr[j].vals[k];reads++}vals.push(Math.min(...cs));arg.push(Number(cs[1]<cs[0]))}let t={id:next++,v,parents:gr.map(f=>f.id),sc,vals,arg};trace.push(t);entries+=vals.length;put(t)}for(let u of affected)score(u)}
if(constant>0)status="NO_BOUND";else if(!inc.size)status=split?"UNKNOWN_ZERO":"EXACT_ZERO";
return{status,lower:constant,reads,scores,entries,split,peak,firstSplit,trace,remaining:[...live.values()]}}

function check(F,T,g={},exact=false){let live=new Map(),sum=0,checks=0;for(let f of F){let a=restrict(f,g);if(a.sc.length)live.set(a.id,a);else sum+=a.vals[0]}
for(let t of T){let fs=t.parents.map(i=>live.get(i));if(new Set(t.parents).size!==t.parents.length||live.has(t.id)||fs.some(f=>!f||!f.sc.includes(t.v)))throw Error("parents");if(exact&&[...live.values()].filter(f=>f.sc.includes(t.v)).length!==fs.length)throw Error("not exact");let sc=[...new Set(fs.flatMap(f=>f.sc))].filter(v=>v!==t.v).sort((a,b)=>a-b);if(sc.join()!==t.sc.join()||t.vals.length!==2**sc.length)throw Error("scope");for(let w=0;w<t.vals.length;w++){let z=new Map(sc.map((v,j)=>[v,Math.floor(w/2**j)%2]));let cs=[0,0];for(let b=0;b<2;b++){z.set(t.v,b);for(let f of fs){cs[b]+=f.vals[f.sc.reduce((a,v,j)=>a+2**j*z.get(v),0)];checks++}}if(t.vals[w]!==Math.min(...cs)||cs[t.arg[w]]!==t.vals[w])throw Error("value")}for(let id of t.parents)live.delete(id);if(sc.length)live.set(t.id,{id:t.id,sc,vals:t.vals});else sum+=t.vals[0]}
return{sum,checks,remaining:[...live.values()]}}

function run(G){let A=normalize(G),pre=solve(A.F,6,{},true),replay=check(A.F,pre.trace,{},true);let norm=F=>JSON.stringify(F.map(({id,sc,vals})=>({id,sc,vals})).sort((a,b)=>a.id-b.id));if(norm(pre.remaining)!==norm(replay.remaining)||pre.lower!==replay.sum)throw Error("prefix map");
let F=pre.remaining,ct=new Map();for(let f of F)for(let v of f.sc)ct.set(v,(ct.get(v)||0)+1);let anchor=[...ct].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0],g=anchor===undefined?{}:{[anchor]:0},trials=[],certs=[];
function probe(cap,guard,limit){let r=solve(F,cap,guard,false,limit),{trace,remaining,...stats}=r;let c=check(F,trace,guard,false);if(c.sum!==r.lower)throw Error("replay sum");trials.push({cap,guard,...stats,steps:trace.length,checks:c.checks});if(r.lower>0)certs.push({guard,trace});return r}
if(pre.lower===0)for(let c of [12,14,16]){let r=probe(c,g,2500000);if(r.lower>0||r.status==="CAP"||r.status==="EXACT_ZERO")break}
if(pre.lower===0&&!trials.some(t=>t.lower>0)&&anchor!==undefined){for(let u of [...ct.keys()].sort((a,b)=>a-b).filter(u=>u!==anchor).slice(0,4)){let a=probe(12,{...g,[u]:0},1000000),b=probe(12,{...g,[u]:1},1000000);if(a.lower>0||b.lower>0)break}}
return {summary:{visits:A.visits,truth:A.truth,initialFactors:A.F.length,prefix:{status:pre.status,lower:pre.lower,steps:pre.trace.length,reads:pre.reads,scores:pre.scores,checks:replay.checks,factors:F.length,vars:ct.size,peak:pre.peak},anchor,trials},prefix:pre.trace,certs}}

function control(n,sat){let rows=[];for(let j=0;j<n;j++)for(let w=0;w<8;w++)rows.push([0,1,2].map(k=>(3*j+k+1)*(sat?1:((w>>k)&1)?-1:1)).join(" ")+" 0");let I={nvars:3*n,dimacs:`p cnf ${3*n} ${rows.length}\n${rows.join("\n")}\n`},G=compile(I).network,A=normalize(G),r=solve(A.F,8),c=check(A.F,r.trace,{},r.split===0);if(c.sum!==r.lower)throw Error("control replay");let witness=false;if(sat&&r.status==="EXACT_ZERO"){let x={};for(let t of [...r.trace].reverse()){let w=t.sc.reduce((a,v,j)=>a+2**j*(x[v]??0),0);x[t.v]=t.arg[w]}let p=Array.from(A.r,(u,j)=>(x[u]??0)^A.s[j]);witness=G.edges.every(([a,b,s])=>(p[a]^p[b])===s)&&G.types.every((t,i)=>t==="E"?p.slice(4*i,4*i+4).every(z=>z===p[4*i]):p.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)===2);if(!witness)throw Error("witness")}return{n,sat,N:(JSON.stringify(G).length+1)*8,status:r.status,lower:r.lower,split:r.split,reads:r.reads,checks:c.checks,witness}}

module.exports={compile,normalize,restrict,solve,check,run,control};
