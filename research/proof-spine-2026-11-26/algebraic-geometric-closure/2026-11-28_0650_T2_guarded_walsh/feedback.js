// node feedback.js benchmarks.json registry.json prior-checker.js
const fs=require('node:fs'),old=fs.readFileSync(process.argv[4],'utf8');const {sha}=new Function(old.slice(old.indexOf('function sha'),old.indexOf('const data=JSON.parse'))+';return {sha}')();
function feedback(corpus,registry,sha){
 const fano=[[1,2,3],[1,4,5],[1,6,7],[2,4,6],[2,5,7],[3,4,7],[3,5,6]],F=fano.flatMap(a=>[a,a.map(x=>-x)]),fi={id:"FANO-NAE",nvars:7,dimacs:"p cnf 7 14\n"+F.map(a=>a.join(" ")+" 0").join("\n")+"\n"};
 const instances=[corpus.instances.find(x=>x.id==="JOINT-24"),corpus.instances.find(x=>x.id==="RANDOM-3CNF-40"),fi];
 function arm(inst,width,mode,cap=2000000){
  const t0=Date.now(),n=inst.nvars,orig=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),rows=orig.map(a=>a.slice()),norm=a=>[...new Set(a)].sort((a,b)=>a-b),key=a=>norm(a).join(","),seen=new Set(rows.map(key));let events=0,verifyEvents=0,peak=0,probes=0,flips=0,changed=0,learn=[],trace=[],aborted=false;
  function tick(k=1){events+=k;if(events>cap){aborted=true;return false}return true}
  function fields(x,rr){let k=0,s=0;for(let l of rr){tick();if(x[Math.abs(l)]===(l>0?1:0)){k++;s+=l>0?1:-1}}return [k,k%3,(s%3+3)%3]}
  const all0=Array(n+1).fill(0),all1=Array(n+1).fill(1),initial=[all0,all1].map(x=>orig.map(r=>fields(x,r)));
  function resolve(a,b,p){let r=norm(a.filter(x=>x!==p).concat(b.filter(x=>x!==-p)));return r.some(x=>r.includes(-x))?null:r}
  if(["deductions","table","mod3"].includes(mode)){outer:for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){if(++probes>5000||learn.length>=64||!tick())break outer;for(let l of rows[i]){tick();if(!rows[j].includes(-l))continue;let r=resolve(rows[i],rows[j],l);if(r&&r.length<=width&&!seen.has(key(r))){seen.add(key(r));learn.push({a:i,b:j,pivot:l,row:r});rows.push(r);if(!r.length||learn.length>=64)break outer}}}}
  // independent proof replay before scoring
  let V=orig.map(a=>a.slice());for(let z of learn){if(z.a>=V.length||z.b>=V.length||!V[z.a].includes(z.pivot)||!V[z.b].includes(-z.pivot))throw Error("bad resolution parents");let A=new Set(V[z.a].filter(x=>x!==z.pivot));for(let x of V[z.b])if(x!==-z.pivot)A.add(x);verifyEvents+=V[z.a].length+V[z.b].length;if([...A].some(x=>A.has(-x))||key([...A])!==key(z.row))throw Error("bad resolvent");V.push(z.row)}
  function score(x){let bad=0,zero=0;for(let rr of rows){let[k,_,s]=fields(x,rr);if(!k)bad++;else if(!s)zero++}return [bad,zero]}
  let starts=[all0.slice(),all1.slice()],candidate=null;
  if(["flips","table","mod3"].includes(mode))for(let x of starts){let cur=score(x);while(!aborted&&cur[0]){let best=-1,bestS=cur,basic=-1,basicBad=cur[0];for(let j=1;j<=n;j++){x[j]^=1;let q=score(x);x[j]^=1;if(aborted)break;if(q[0]<basicBad){basicBad=q[0];basic=j}if(q[0]<cur[0]&&(best<0||q[0]<bestS[0]||(mode==="mod3"&&q[0]===bestS[0]&&q[1]<bestS[1]))){best=j;bestS=q}}if(aborted||best<0)break;if(mode==="mod3"&&basic!==best)changed++;x[best]^=1;flips++;cur=bestS}
   if(!cur[0]&&!aborted){candidate=x.slice();break}}
  let kind="UNKNOWN",nodes=0,witness=null;
  function prop(x,rr,checking=false){let again=true;while(again){again=false;for(let i=0;i<rr.length;i++){let ok=false,un=0,last=0;for(let l of rr[i]){if(checking)verifyEvents++;else if(!tick())return -2;let v=x[Math.abs(l)];if(v<0){un++;last=l}else if(v===(l>0?1:0)){ok=true;break}}if(ok)continue;if(!un)return i;if(un===1){x[Math.abs(last)]=last>0?1:0;again=true}}}return -1}
  const freq=Array(n+1).fill(0);for(let rr of rows)for(let l of rr)freq[Math.abs(l)]++;
  // protected DPLL fallback; heuristic flip stage never certifies NO
  function go(x,depth){nodes++;peak=Math.max(peak,depth*(n+1)+rows.reduce((a,b)=>a+b.length,0)+learn.length*4+trace.length*2);let c=prop(x,rows);if(c===-2)return "UNKNOWN";if(c>=0){trace.push(["L",c]);return "NO"}let j=0;for(let i=1;i<=n;i++)if(x[i]<0&&(!j||freq[i]>freq[j]))j=i;if(!j){witness=x.slice();return "YES"}trace.push(["B",j]);for(let b of [0,1]){let y=x.slice();y[j]=b;let z=go(y,depth+1);if(z!=="NO")return z}return "NO"}
  if(candidate){kind="YES";witness=candidate}else if(!aborted)kind=go(Array(n+1).fill(-1),1);
  let verified=false;
  if(kind==="YES"){verified=orig.every(r=>r.some(l=>witness[Math.abs(l)]===(l>0?1:0)));verifyEvents+=orig.reduce((a,b)=>a+b.length,0);if(!verified)throw Error("bad witness")}
  if(kind==="NO"){let at=0;function replay(x){let c=prop(x,V,true),z=trace[at++];if(!z)return false;if(z[0]==="L")return c>=0;if(c>=0||z[0]!=="B"||x[z[1]]!==-1)return false;for(let b of [0,1]){let y=x.slice();y[z[1]]=b;if(!replay(y))return false}return true}verified=replay(Array(n+1).fill(-1))&&at===trace.length;if(!verified)throw Error("bad NO")}
  return {width,mode,kind,verified,nodes,flips,changed,probes,learned:learn.length,events,verifyEvents,logicalPeakSlots:Math.max(peak,rows.reduce((a,b)=>a+b.length,0)+2*(n+1)+initial.flat().length*3),ms:Date.now()-t0,learn,trace,witness};
 }
 return instances.map(inst=>{let digest=sha(inst.dimacs),N=inst.dimacs.length*8,r=registry.instances.find(x=>x.source_cnf.alias===inst.id)?.source_cnf;if(r&&(digest!==r.sha256||N!==r.N_bits))throw Error("CNF auth");return {id:inst.id,instance:r?.short_id??"FANO-NAE@"+digest.slice(0,12),instance_id:"DIMACS-CNF-v1:sha256:"+digest,original_N_bits:N,original_ids:{variables:[1,inst.nvars],clauses:[1,inst.dimacs.trimEnd().split("\n").length-1]},guard_id:"EMPTY",residual_id:"ROOT",arms:[2,4].flatMap(w=>["baseline","flips","deductions","table","mod3"].map(m=>arm(inst,w,m)))}});
}
console.log(JSON.stringify(feedback(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8')),sha)));
