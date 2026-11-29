// Usage: node direct.js registry.json compile.js benchmarks.json
const fs=require("node:fs"),crypto=require("node:crypto");
function experiment(compile,registry,corpus,hash){
 const uniq=a=>[...new Set(a)].sort((a,b)=>a-b), bit=i=>1n<<BigInt(i), parity=x=>{let p=0;while(x){x&=x-1n;p^=1}return p}, indices=x=>{let a=[],i=0;while(x){if(x&1n)a.push(i);x>>=1n;i++}return a};
 function native(G){
  const V=G.types.length,P=4*V,ds=Int32Array.from({length:P},(_,i)=>i),r=new Uint8Array(P),cost={unions:0,findSteps:0,rootRows:0,rootTuples:0,scans:0,tableLookups:0,verificationLookups:0,anfXors:0,polarPairs:0,geXors:0};
  function find(a){let s=0;while(ds[a]!==a){cost.findSteps++;s^=r[a];a=ds[a]}return [a,s]}
  function join(a,b,s){cost.unions++;let [u,p]=find(a),[v,q]=find(b);if(u===v){if((p^q)!==s)throw Error("inconsistent DSU");return}if(u>v){[u,v]=[v,u];[p,q]=[q,p]}ds[v]=u;r[v]=p^q^s}
  G.edges.forEach(([a,b,s])=>join(a,b,s));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
  const F=[];G.types.forEach((t,i)=>{if(t!=="B")return;cost.rootRows++;const p=[0,1,2,3].map(j=>find(4*i+j)),u=uniq(p.map(z=>z[0]));let T=Array.from({length:2**u.length},(_,a)=>{cost.rootTuples++;return Number(p.reduce((s,[v,b])=>s+(((a>>u.indexOf(v))&1)^b),0)===2)});F.push({u,T,id:i})});
  return {F,cost}
 }
 function project(F,cost,cap=4){
  let f=F.filter(z=>!z.T.every(Boolean)),trace=[],next=Math.max(0,...F.map(z=>z.id))+1;
  const ev=(z,u,a)=>{let b=0;z.u.forEach((v,i)=>b|=((a>>u.indexOf(v))&1)<<i);return z.T[b]};
  while(true){const occ=new Map();for(const z of f)for(const v of z.u){cost.scans++;if(!occ.has(v))occ.set(v,[]);occ.get(v).push(z)}let best=null;for(const [v,b] of occ){const u=uniq(b.flatMap(z=>z.u)).filter(w=>w!==v);if(u.length<=cap&&(!best||u.length<best.u.length||(u.length===best.u.length&&v<best.v)))best={v,b,u}}
   if(!best)break;const {v,b,u}=best,all=[...u,v],T=[],lift=[];for(let a=0;a<2**u.length;a++){let ok=[];for(let k=0;k<2;k++){let good=true;for(const z of b){cost.tableLookups++;if(!ev(z,all,a+(k<<u.length))){good=false;break}}if(good)ok.push(k)}T.push(Number(ok.length>0));lift.push(ok.length?ok[0]:-1)}
   // independent replay: enumerate full union in sorted order, OR projection; check witness values separately.
   const sorted=uniq(all),R=Array(T.length).fill(0);for(let a=0;a<2**sorted.length;a++){const assignment=new Map(sorted.map((w,i)=>[w,(a>>i)&1]));let good=true;for(const z of b){cost.verificationLookups++;let index=z.u.reduce((s,w,i)=>s+(assignment.get(w)<<i),0);if(!z.T[index])good=false}if(good){let j=u.reduce((s,w,i)=>s+(assignment.get(w)<<i),0);R[j]=1}}
   if(R.some((x,i)=>x!==T[i]))throw Error("projection verification");for(let a=0;a<T.length;a++)if(T[a])for(const z of b){cost.verificationLookups++;if(!ev(z,all,a+(lift[a]<<u.length)))throw Error("lift verification")}
   const id=next++;trace.push({v,parents:b.map(z=>z.id),u,T,lift,id});const ids=new Set(b.map(z=>z.id));f=f.filter(z=>!ids.has(z.id));if(!T.every(Boolean))f.push({u,T,id});if(!T.some(Boolean))break;
  }return {f,trace};
 }
 function anf(f,cost){const vars=uniq(f.flatMap(z=>z.u));const polys=f.map(z=>{let a=z.T.map(x=>1-x);for(let i=0;i<z.u.length;i++)for(let j=0;j<a.length;j++)if(j&(1<<i)){a[j]^=a[j^(1<<i)];cost.anfXors++}return a.flatMap((x,j)=>x?[z.u.reduce((m,v,i)=>m|((j&(1<<i))?bit(vars.indexOf(v)):0n),0n)]:[])});
 return {vars,polys}}
 function basis(rows,n,cost){const piv=new Map();for(let x of rows){for(let i=n-1;i>=0;i--)if(x&bit(i)){if(piv.has(i)){x^=piv.get(i);cost.geXors++}else{piv.set(i,x);break}}}return piv}
 function nullspace(rows,n,cost){const p=basis(rows,n,cost),out=[];for(let i=0;i<n;i++)if(!p.has(i)){let x=bit(i);for(let j=0;j<n;j++)if(p.has(j)&&parity(p.get(j)&x))x|=bit(j);out.push(x)}return out}
 const geometry=function directGeometry(polys,n,cost){
 const toggle=(s,x)=>s.has(x)?s.delete(x):s.add(x);
 const deg=m=>indices(m).length;
 function delta(p,w){const s=new Set();for(const m of p){const a=m&w;for(let t=a;t;t=(t-1n)&a){toggle(s,m^t);cost.derivativeTerms=(cost.derivativeTerms||0)+1}}return [...s]}
 // V_j filtration: on a subspace on which all differences have degree <=j,
 // the degree-j coefficient vector of the difference is an additive map.
 function period(g,B){let max=Math.max(0,...g.flatMap(p=>p.map(deg)));for(let j=max-1;j>=0;j--){const rows=new Map();B.forEach((v,i)=>{g.forEach((p,h)=>{for(const m of delta(p,v))if(deg(m)===j){let k=h+":"+m;rows.set(k,(rows.get(k)||0n)^bit(i))}})});const K=nullspace([...rows.values()],B.length,cost);B=K.map(x=>indices(x).reduce((s,i)=>s^B[i],0n));cost.filtrationSteps=(cost.filtrationSteps||0)+1}return B}
 function run(dense){let B=Array.from({length:n},(_,i)=>bit(i)),W=[];while(B.length>W.length){const p=basis(W,n,cost),c=dense?[B.reduce((s,v)=>s^v,0n),...B]:B;let w=c.find(v=>basis([...W,v],n,cost).size>p.size);if(w===undefined)throw Error("extension");W.push(w);B=period(polys.map(p=>delta(p,w)),B);if(B.length<W.length||basis([...B,...W],n,cost).size!==B.length)throw Error("lost W")}
 // independently replay pair second differences by evaluating every local support assignment,
 // using no symbolic translation or coefficient cancellation.
 let checks=0;for(const p of polys){const u=indices(p.reduce((s,m)=>s|m,0n)),ev=x=>p.reduce((s,m)=>s^Number((x&m)===m),0);if(u.length>16)continue;for(let i=0;i<W.length;i++)for(let j=0;j<i;j++)for(let a=0;a<2**u.length;a++){let x=u.reduce((s,k,l)=>s|((a>>l)&1?bit(k):0n),0n);checks++;if(ev(x)^ev(x^W[i])^ev(x^W[j])^ev(x^W[i]^W[j]))throw Error("direct replay")}}
 return {W:W.map(indices),fiberDim:W.length,quotient:n-W.length,isotropyChecks:checks,mode:dense?"dense-first":"basis-first"}}
 const a=run(false),b=run(true);return {...(a.fiberDim>=b.fiberDim?a:b),alternatives:[a.fiberDim,b.fiberDim]};
};
 function count(polys,n,g,cost){if(g.quotient>18)return null;const W=g.W.map(a=>a.reduce((s,i)=>s|bit(i),0n)),C=[];let rank=basis(W,n,cost).size;for(let i=0;i<n;i++){const b=basis([...W,...C,bit(i)],n,cost).size;if(b>rank){C.push(bit(i));rank=b}}if(C.length!==g.quotient)throw Error("basis");const evalp=(p,x)=>p.reduce((s,m)=>s^Number((m&x)===m),0);let total=0n,evals=0;for(let a=0;a<2**C.length;a++){let x=C.reduce((s,c,i)=>s^((a>>i)&1?c:0n),0n);const rows=polys.map(p=>{const b=evalp(p,x);evals++;let r=b?bit(W.length):0n;W.forEach((w,i)=>{evals++;if(evalp(p,x^w)^b)r|=bit(i)});return r});// augmented constant low priority
    const shifted=rows.map(r=>((r& (bit(W.length)-1n))<<1n)|((r>>BigInt(W.length))&1n));const p=basis(shifted,W.length+1,cost);if(!p.has(0))total+=1n<<BigInt(W.length-p.size);
   }return {count:total.toString(),evals}
 }
 const results=[];
 for(const name of ["JOINT-24","RANDOM-3CNF-40"]){const I=corpus.instances.find(x=>x.id===name),R=registry.instances.find(x=>x.alias==="EB-"+name),G=compile(I).network,s=JSON.stringify(G)+"\n";if(hash(s)!==R.sha256||s.length*8!==R.N_bits)throw Error("native auth "+name);const {F,cost}=native(G),start=uniq(F.flatMap(z=>z.u)).length,{f,trace}=project(F,cost,6),{vars,polys}=anf(f,cost),g=geometry(polys,vars.length,cost);const result={name,sha256:R.sha256,N:R.N_bits,guard:"EMPTY",residual:"ROOT",start,projected:trace.length,remaining:vars.length,factors:f.length,geometry:g,count:count(polys,vars.length,g,cost),cost,trace,vars};results.push(result)}
 // Dense rank-two quadratic: q=(sum x_i)(sum_{i even} x_i), plus optional contradiction via q+1. 
 const controls=[];for(const n of [6,10,14,20,40,80]){const p=new Set();for(let i=0;i<n;i++)for(let j=0;j<n;j+=2){let m=bit(i)|bit(j);if(p.has(m))p.delete(m);else p.add(m)}for(const unsat of [false,true]){const polys=[[...p],...(unsat?[[...p,0n]]:[])],cost={anfXors:0,polarPairs:0,geXors:0},g=geometry(polys,n,cost),c=count(polys,n,g,cost);let brute=null;if(n<=14){let z=0;for(let i=0;i<2**n;i++)if(polys.every(p=>p.reduce((s,m)=>s^Number((m&BigInt(i))===m),0)===0))z++;brute=z;if(c.count!==String(z))throw Error("control count")}const expected=unsat?0n:3n*(1n<<BigInt(n-2));if(c.count!==String(expected))throw Error("control formula");controls.push({n,unsat,fiber:g.fiberDim,quotient:g.quotient,count:c.count,brute,cost})}}
 return {results,controls};
}
const [reg,c,cor]=process.argv.slice(2).map(p=>fs.readFileSync(p,"utf8"));const compile=new Function(c.slice(0,c.indexOf("if(process.argv")).replace('const fs=require("node:fs");', "")+";return compile;")();console.log(JSON.stringify(experiment(compile,JSON.parse(reg),JSON.parse(cor),s=>crypto.createHash("sha256").update(s).digest("hex")),null,2));
