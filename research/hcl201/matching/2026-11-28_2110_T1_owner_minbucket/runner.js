
function mb(F,k,mode="minfill",guard=[]){
 let f=F.map((a,i)=>({id:i,s:a.s,c:Array.from({length:2**a.s.length},(_,w)=>1-bit(a.m,w))})),next=f.length,trace=[],work=0,scans=0,peak=0;
 for(let [v,b] of guard)f.push({id:next++,s:[v],c:[b,1-b]});
 const init=f.map(a=>({...a}));let order=[];
 while(f.some(a=>a.s.length)){
  let V=sort(f.flatMap(a=>a.s)),v=V[0],best=Infinity;
  for(let x of V){let fs=f.filter(a=>a.s.includes(x));scans+=f.length;let s=sort(fs.flatMap(a=>a.s)),score=mode==="natural"?x:mode==="degree"?fs.length:s.length;if(score<best){v=x;best=score}}
  order.push(v);let fs=f.filter(a=>a.s.includes(v)).sort((a,b)=>b.s.length-a.s.length||a.id-b.id),bins=[];
  for(let a of fs){let j=bins.findIndex(b=>sort([...b.s,...a.s]).length<=k);if(j<0)bins.push({s:a.s.slice(),a:[a]});else{bins[j].a.push(a);bins[j].s=sort([...bins[j].s,...a.s])}}
  f=f.filter(a=>!a.s.includes(v));
  for(let b of bins){let s=b.s.filter(x=>x!==v),c=[],wit=[];for(let w=0;w<2**s.length;w++){let z=[0,0];for(let t=0;t<2;t++)for(let a of b.a){let r=0;for(let j=0;j<a.s.length;j++){r|=(a.s[j]===v?t:((w>>s.indexOf(a.s[j]))&1))<<j;work++}z[t]+=a.c[r]}c.push(Math.min(...z));wit.push(Number(z[1]<z[0]))}let id=next++;trace.push({v,ids:b.a.map(a=>a.id),id,s,c,wit});f.push({id,s,c})}
  peak=Math.max(peak,f.reduce((z,a)=>z+a.c.length,0));
 }
 let lb=f.reduce((z,a)=>z+a.c[0],0);return {lb,work,scans,peak,order,trace,init};
}
function verifyMB(R){let f=new Map(R.init.map(a=>[a.id,a])),steps=0,evals=0;for(let t of R.trace){if(f.has(t.id)||new Set(t.ids).size!==t.ids.length)throw Error("id");let a=t.ids.map(id=>f.get(id));if(a.some(x=>!x||!x.s.includes(t.v)))throw Error("source");let s=sort(a.flatMap(x=>x.s)).filter(x=>x!==t.v);if(J(s)!==J(t.s)||t.c.length!==2**s.length)throw Error("scope");for(let w=0;w<t.c.length;w++){let m=new Map(s.map((v,i)=>[v,w>>i&1])),vals=[];for(let b=0;b<2;b++){m.set(t.v,b);vals.push(a.reduce((z,x)=>{evals++;return z+x.c[x.s.reduce((q,v,j)=>q+(m.get(v)<<j),0)]},0))}if(t.c[w]!==Math.min(...vals))throw Error("value")}t.ids.forEach(id=>f.delete(id));f.set(t.id,{id:t.id,s,c:t.c});steps++}
 if([...f.values()].some(a=>a.s.length)||[...f.values()].reduce((z,a)=>z+a.c[0],0)!==R.lb)throw Error("final");return {steps,evals};
}
function run(compile,corpus,reg){let out=[];for(let name of ["JOINT-24","RANDOM-3CNF-40"]){let s=corpus.instances.find(x=>x.id===name),r=reg.instances.find(x=>x.alias==="EB-"+name),G=compile(s),h={native:sha(J(G.network)),map:sha(J(G.source_map)),cnf:sha(s.dimacs)};if(h.native!==r.sha256||h.map!==r.source_map_sha256||h.cnf!==r.source_cnf.sha256||J(G.network).length*8!==r.N_bits||s.dimacs.length*8!==r.source_cnf.N_bits)throw Error("auth");let n=native(G.network),cases=[];for(let kind of ["native","cnf"]){let F=kind==="native"?n.F:cnfFactors(s),E=early(F),C=compress(E.F,"cache",6),replayed=replay(E.F,C),Q=reindex(C.F),D=solve(clauses(Q.F),[],1000000,10000),V=D.s==="UNSAT"?check(clauses(Q.F),D.t):null;let arms=[];for(let k of [5,7,9,11]){let m=mb(C.F,k);arms.push({k,lb:m.lb,work:m.work,scans:m.scans,peak:m.peak,check:verifyMB(m),trace:m.lb?m:null})}let m=mb(C.F,9,"degree");arms.push({k:9,mode:"degree",lb:m.lb,work:m.work,scans:m.scans,peak:m.peak,check:verifyMB(m),trace:m.lb?m:null});cases.push({kind,original:kind==="native"?r:r.source_cnf,early:E.stats,projection:C.stats,replayed,residual:serial(C.F),map:Q.vars,projectionTrace:C.trace,baseline:{status:D.s,work:D.W,proof:D.t,check:V},arms})}out.push({name,h,cases})}return out}

// Load pinned check.js, compile.js, corpus and registry; call run(compile,corpus,registry).
