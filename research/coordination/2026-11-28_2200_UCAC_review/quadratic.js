// Reproduce: node quadratic.js PINNED_COMPILE PINNED_CORPUS PINNED_REGISTRY PINNED_K5_CERT; sibling projective.js required.
function quadratic(n,rows,lib,rounds=8){
 const extras=[],certs=[],metrics=[],P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n);
 function find(i){let s=0;while(P[i]!==i){s^=S[i];i=P[i]}return[i,s]}
 function admit(i,j,t){let[a,s]=find(i),[b,r]=find(j);if(a===b)return (s^r)===t?0:-1;P[b]=a;S[b]=s^r^t;extras.push([i,j,t]);return 1}
 for(let round=0;round<rounds;round++){
  let {F,d,rank,ops}=lib.ternary(n,rows,extras),sparse=F.map(f=>Array.from(f,(v,i)=>[i,v]).filter(x=>x[1])),B=new Map(),work=0,entries=0,pairTests=0,reductions=0,admitted=0,zero=false;
  function plus(m,k,v){let a=((m.get(k)||0)+v)%3;if(a)m.set(k,a);else m.delete(k);work++}
  function product(a,b){let r=new Map();for(let[i,u]of a)for(let[j,v]of b)plus(r,i===j?-1:Math.min(i,j)*d+Math.max(i,j),u*v);return r}
  function reduce(r){for(;;){let k=-1;for(let i of r.keys()){work++;if(i>k)k=i}if(k<0)return true;let a=B.get(k);if(!a)return false;let c=3-r.get(k);for(let[i,v]of a)plus(r,i,c*v);reductions++}}
  for(let i=0;i<n;i++){let r=product(sparse[i],sparse[i]);plus(r,-1,2);if(reduce(r)){if(r.size){certs.push({round,kind:"square-contradiction",i});zero=true;break}}else{let k=Math.max(...r.keys());if(r.get(k)===2)for(let[j,v]of r)r.set(j,2*v%3);B.set(k,r);entries+=r.size}}
  if(!zero)outer:for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){pairTests++;let[a,s]=find(i),[b,t]=find(j);if(a===b)continue;let r=product(sparse[i],sparse[j]);if(!reduce(r))continue;let c=r.get(-1)||0;if(c===0){certs.push({round,kind:"zero-product",i,j});zero=true;break outer}let rel=c===1?0:1,v=admit(i,j,rel);if(v<0){zero=true;break outer}if(v){admitted++;certs.push({round,kind:"product",i,j,rel})}}
  metrics.push({round,rank,d,linearOps:ops,quadraticRank:B.size,storedTerms:entries,maxFormSupport:Math.max(0,...sparse.map(a=>a.length)),pairTests,work,reductions,admitted});
  if(zero)return{result:"UNSAT",extras,certs,metrics};if(!admitted)return{result:"UNKNOWN",extras,certs,metrics};
 }
 return{result:"UNKNOWN",extras,certs,metrics};
}

function cnfSolve(inst){let clauses=inst.dimacs.trimEnd().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,visits=0;function dfs(a){nodes++;let change=true;while(change){change=false;for(let q of clauses){let ok=false,u=[];for(let l of q){visits++;let v=a[Math.abs(l)];if(v<0)u.push(l);else if(v===Number(l>0)){ok=true;break}}if(ok)continue;if(!u.length)return false;if(u.length===1){let l=u[0];a[Math.abs(l)]=Number(l>0);change=true}}}let cnt=new Map();for(let q of clauses){if(q.some(l=>a[Math.abs(l)]===Number(l>0)))continue;for(let l of q)if(a[Math.abs(l)]<0)cnt.set(Math.abs(l),(cnt.get(Math.abs(l))||0)+1)}if(!cnt.size)return a;let x=[...cnt].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];for(let v of [0,1]){let b=a.slice();b[x]=v;let r=dfs(b);if(r!==false)return r}return false}let r=dfs(new Int8Array(inst.nvars+1).fill(-1)),counts=[0,0,0,0],alltrue=0,allfalse=0,feedback=[];for(let q of clauses){let a=q.filter(l=>l>0).length,b=q.length-a;alltrue+=Number(a===0);allfalse+=Number(b===0);let sat=q.map(l=>[Math.abs(l),Number(l>0)]),unsat=q.map(l=>[Math.abs(l),Number(l<0)]);feedback.push({allTrue:a,allFalse:b,sat,unsat,mod3:[a%3,b%3]})}return{result:r===false?"UNSAT":"SAT",nodes,visits,alltrueUnsatisfied:alltrue,allfalseUnsatisfied:allfalse,feedbackHash:lib.sha(JSON.stringify(feedback)+"\n")}}

function k5controls(lib,peer){
 let seed=20261129;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};let cases=[],summary={sat:0,unsat:0,projectiveNO:0,quadraticNO:0,quadraticOnlyNO:0,projectiveAdmissions:0,quadraticAdmissions:0,quadraticOnlyAdmissionCases:0,consistentUnknown:0,normalizationNO:0};
 function exact(g){let words=[];for(let w=0;w<1024;w++){let bits=Array(20);for(let j=0;j<g.edges.length;j++){let[a,b,s]=g.edges[j];bits[a]=w>>j&1;bits[b]=bits[a]^s}if([...g.types].every((t,i)=>{let a=bits.slice(4*i,4*i+4);return t==="E"?a.every(v=>v===a[0]):a.reduce((s,v)=>s+v,0)===2}))words.push(bits)}return words}
 for(let t=-1;t<256;t++){let g;if(t===-1)g=peer.source;else{let types=Array.from({length:5},()=>rnd()%3===0?"E":"B");let ports=Array(5).fill(0),edges=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)edges.push([4*i+ports[i]++,4*j+ports[j]++,rnd()&1]);g={format:"STRICT-EB4-v1",types,edges}}
 let w=exact(g),n=lib.norm(g),label=w.length?"SAT":"UNSAT";if(t>=0)summary[w.length?"sat":"unsat"]++;if(n.bad){if(w.length)throw Error("bad normalizer");if(t>=0)summary.normalizationNO++;continue}let p=lib.projective(n.n,n.rows),q=quadratic(n.n,n.rows,lib);
 for(let a of [p,q]){if(a.result==="UNSAT"&&w.length)throw Error("false UNSAT");for(let[i,j,s]of a.extras)if(w.some(v=>(v[n.ids[i]]^v[n.ids[j]])!==s))throw Error("bad native implication")}
 let set=new Set(p.extras.map(([i,j,s])=>[Math.min(i,j),Math.max(i,j),s].join(":")));let extra=q.extras.filter(([i,j,s])=>!set.has([Math.min(i,j),Math.max(i,j),s].join(":")));
 if(t>=0){summary.projectiveNO+=Number(p.result==="UNSAT");summary.quadraticNO+=Number(q.result==="UNSAT");summary.quadraticOnlyNO+=Number(q.result==="UNSAT"&&p.result!=="UNSAT");summary.projectiveAdmissions+=p.extras.length;summary.quadraticAdmissions+=q.extras.length;summary.quadraticOnlyAdmissionCases+=Number(extra.length>0&&q.extras.length>p.extras.length);summary.consistentUnknown+=Number(q.result!=="UNSAT"&&p.result!=="UNSAT"&&!w.length)}
 if(t===-1||q.result==="UNSAT"&&p.result!=="UNSAT"||extra.length&&q.extras.length>p.extras.length)cases.push({t,label,exactSolutions:w.length,sha:lib.sha(JSON.stringify(g)+"\n"),source:g,originalRepresentatives:n.ids,projective:p,quadratic:q,witness:w[0]});
 }
 return{summary,cases};
}

function run2(lib,compile,corpus,registry,peer){let results=[];for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(a=>a.id===id),g=compile(x),n=lib.norm(g.network),hash=lib.sha(JSON.stringify(g.network)+"\n"),rec=registry.instances.find(a=>a.alias==="EB-"+id);if(hash!==rec.sha256)throw Error("hash");let q=quadratic(n.n,n.rows,lib),cnf=cnfSolve(x);results.push({id,hash,N:rec.N_bits,quadratic:q,cnf})}return{results,controls:k5controls(lib,peer)}}
const fs=require('node:fs'),core=fs.readFileSync(require('node:path').join(__dirname,'projective.js'),'utf8');const lib=eval(core.slice(0,core.lastIndexOf('if(typeof process'))+'\n({sha,norm,ternary,projective,tableSolve})');const comp=fs.readFileSync(process.argv[2],'utf8');const compile=eval('('+comp.slice(comp.indexOf('function compile('),comp.indexOf('function auditLocal(')).trim()+')');console.log(JSON.stringify(run2(lib,compile,JSON.parse(fs.readFileSync(process.argv[3],'utf8')),JSON.parse(fs.readFileSync(process.argv[4],'utf8')),JSON.parse(fs.readFileSync(process.argv[5],'utf8'))),null,2));
