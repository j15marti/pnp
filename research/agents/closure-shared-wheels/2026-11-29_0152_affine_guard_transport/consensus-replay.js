function verifyConsensus(F,entry){
 const vars=entry.vars,pos=new Map(vars.map((x,i)=>[x,i])),rhs=1n<<BigInt(vars.length),C={rows:0,parity:0,elimination:0},out=[];
 const pop=x=>{let b=0;while(x){x&=x-1;b^=1}return b};
 function rank(rows){let a=rows.slice(),k=0;for(let bit=vars.length;bit>=0;bit--){let j=a.findIndex((x,i)=>i>=k&&Boolean(x&(1n<<BigInt(bit))));if(j<0)continue;[a[j],a[k]]=[a[k],a[j]];for(let i=k+1;i<a.length;i++){C.elimination++;if(a[i]&(1n<<BigInt(bit)))a[i]^=a[k]}k++}return k}
 for(let rec of entry.records.filter(x=>x.gained?.length)){
  if(JSON.stringify(F[rec.i].r)!==JSON.stringify(rec.leaves.map(x=>x.w)))throw Error("cover");
  for(let leaf of rec.leaves){let R=F.map(f=>f.r.slice());R[rec.i]=[leaf.w];let changed=true,dead=false;
   while(changed&&!dead){changed=false;let domains=new Map();for(let i=0;i<F.length&&!dead;i++){if(!R[i].length){dead=true;break}for(let j=0;j<F[i].v.length;j++){let mask=0;for(let w of R[i]){C.rows++;mask|=1<<((w>>j)&1)}let v=F[i].v[j];domains.set(v,(domains.get(v)??3)&mask);if(!domains.get(v)){dead=true;break}}}if(dead)break;for(let i=0;i<F.length;i++){let a=R[i].filter(w=>F[i].v.every((v,j)=>domains.get(v)&(1<<((w>>j)&1))));if(a.length!==R[i].length)changed=true;R[i]=a}}
   if(dead){if(leaf.kind!=="GAC")throw Error("guard mismatch");out.push({word:leaf.w,kind:"GAC"});continue}
   let rows=[];for(let i=0;i<F.length;i++){let v=F[i].v;for(let m=1;m<2**v.length;m++){let values=new Set(R[i].map(w=>{C.parity++;return pop(w&m)}));if(values.size===1){let a=values.has(1)?rhs:0n;for(let j=0;j<v.length;j++)if(m&(1<<j))a|=1n<<BigInt(pos.get(v[j]));rows.push(a)}}}
   let k=rank(rows);for(let g of rec.gained){let a=g.rhs?rhs:0n;for(let v of g.ports)a|=1n<<BigInt(pos.get(v));if(rank([...rows,a])!==k)throw Error("equation absent")}
   out.push({word:leaf.w,kind:"LIVE",rank:k})
  }
 }
 return {C,out}
}
function cnfProof(dimacs){
 let F=dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),n=+dimacs.split(/\s+/)[2],C={nodes:0,scan:0,replay:0};
 function dfs(a){C.nodes++;let reasons=[];while(true){let unit=null,bad=null;for(let i=0;i<F.length;i++){C.scan++;let c=F[i];if(c.some(l=>a.has(Math.abs(l))&&a.get(Math.abs(l))===(l>0?1:0)))continue;let u=c.filter(l=>!a.has(Math.abs(l)));if(!u.length){bad=i+1;break}if(u.length===1){unit=[u[0],i+1];break}}if(bad)return {reasons,conflict:bad};if(!unit)break;a.set(Math.abs(unit[0]),unit[0]>0?1:0);reasons.push(unit)}
 let score=new Map();for(let c of F)if(!c.some(l=>a.has(Math.abs(l))&&a.get(Math.abs(l))===(l>0?1:0)))for(let l of c)if(!a.has(Math.abs(l)))score.set(Math.abs(l),(score.get(Math.abs(l))||0)+1);
 if(!score.size)return {reasons,sat:[...a]};let v=[...score].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let children=[0,1].map(b=>dfs(new Map([...a,[v,b]])));return {reasons,v,children}}
 function verify(t,a){for(let [l,id] of t.reasons){let c=F[id-1];C.replay+=c.length;if(a.has(Math.abs(l))||!c.includes(l)||!c.filter(x=>x!==l).every(x=>a.has(Math.abs(x))&&a.get(Math.abs(x))!==(x>0?1:0)))throw Error("unit");a.set(Math.abs(l),l>0?1:0)}if(t.conflict){let c=F[t.conflict-1];C.replay+=c.length;if(!c.every(x=>a.has(Math.abs(x))&&a.get(Math.abs(x))!==(x>0?1:0)))throw Error("conflict");return false}if(t.sat){let v=new Map(t.sat);if(!F.every(c=>c.some(l=>v.has(Math.abs(l))&&v.get(Math.abs(l))===(l>0?1:0))))throw Error("SAT");return true}if(a.has(t.v))throw Error("split");let z=t.children.map((c,b)=>verify(c,new Map([...a,[t.v,b]])));return z.some(Boolean)}
 let tree=dfs(new Map()),sat=verify(tree,new Map());return {decision:sat?"SAT":"UNSAT",C,tree}
}
const fs=require("fs"),data=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),cons=JSON.parse(fs.readFileSync(process.argv[3],"utf8")),corpus=JSON.parse(fs.readFileSync(process.argv[4],"utf8"));console.log(JSON.stringify({consensus:verifyConsensus(data[0].projection.chart,cons[0]),cnf:["JOINT-24","RANDOM-3CNF-40"].map(id=>({id,...cnfProof(corpus.instances.find(x=>x.id===id).dimacs)}))}));