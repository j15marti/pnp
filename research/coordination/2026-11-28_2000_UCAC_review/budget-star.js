// node budget-star.js benchmarks.json defect-packing.json
const fs=require('node:fs');
const experiment=function experiment(deps){
 const corpus=JSON.parse(deps.corpus),pack=JSON.parse(deps.packing);
 const parse=x=>x.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
 function build(C,groups,n,conditional=true){
  const used=new Set(),out=[],ledger={enum:0,literal:0};if(n>52)throw Error("numeric implementation cap");
  for(const G of groups){let a=new Set(),b=0;for(let j of G){if(used.has(j)||j<1||j>C.length)throw Error("bad group");used.add(j);b^=1^(C[j-1].filter(l=>l<0).length%2);for(let l of C[j-1]){let v=Math.abs(l);a.has(v)?a.delete(v):a.add(v)}}if(a.size||b!==1)throw Error("bad parity");}
  const blocks=groups.concat(C.map((_,j)=>j+1).filter(j=>!used.has(j)).map(j=>[j]));
  for(const ids of blocks){const clauses=ids.map(j=>C[j-1]),V=[...new Set(clauses.flat().map(Math.abs))].sort((a,b)=>a-b);if(V.length>20)throw Error("explicit local cap");let ml=0,mh=0;for(let v of V){if(v<=26)ml|=1<<(v-1);else mh|=1<<(v-27)}const local=clauses.map(c=>c.map(l=>[V.indexOf(Math.abs(l)),l<0?1:0])),rows=[];
   for(let w=0;w<2**V.length;w++){ledger.enum++;let D=0,ok=true;for(const clause of local){let k=0;for(let [v,s] of clause){k+=((w>>v)&1)^s;ledger.literal++}if(conditional&&k===0){ok=false;break}D+=1-(k%2)}if(ok){let lo=0,hi=0;V.forEach((v,i)=>{if((w>>i)&1){if(v<=26)lo|=1<<(v-1);else hi|=1<<(v-27)}});rows.push([lo,hi,D])}}
   out.push({ids,V,ml,mh,rows});
  }return {out,ledger};
 }
 const key=(r,ml,mh)=>(r[0]&ml)+(r[1]&mh)*2**26;
 function prune(B,built,cap=30000000){
  const T=built.out;let R=T.map(t=>t.rows.slice()),work=0,rounds=[],round=0;
  const result=(status,extra={})=>({B,status,work,rounds,...extra});
  if(R.some(r=>!r.length))return result("REFUTED");
  while(true){round++;const mins=R.map(r=>r.reduce((m,x)=>Math.min(m,x[2]),Infinity)),minSum=mins.reduce((a,b)=>a+b,0);if(minSum>B)return result("REFUTED",{minSum});
   const R2=[];
   for(let i=0;i<T.length;i++){
    const M=new Map();let bound=R[i].map(r=>r[2]+minSum-mins[i]); 
    for(let j=0;j<T.length;j++){if(i===j)continue;let ml=T[i].ml&T[j].ml,mh=T[i].mh&T[j].mh;if(!(ml||mh))continue;
     const H=new Map();for(const r of R[j]){if(++work>cap)return result("CAP");let k=key(r,ml,mh),z=H.get(k);if(z===undefined||r[2]<z)H.set(k,r[2])}
     for(let p=0;p<R[i].length;p++){if(++work>cap)return result("CAP");if(bound[p]<=B){let z=H.get(key(R[i][p],ml,mh));bound[p]=z===undefined?Infinity:bound[p]+z-mins[j]}}
    }
    const s=R[i].filter((_,p)=>bound[p]<=B);R2.push(s);if(!s.length){rounds.push({round,before:R.map(r=>r.length),emptyBlock:i+1});return result("REFUTED",{emptyBlock:i+1,clauseIDs:T[i].ids})}
   }
   const before=R.reduce((a,r)=>a+r.length,0),after=R2.reduce((a,r)=>a+r.length,0);rounds.push({round,before,after,minSum});if(before===after)return result("SURVIVES",{minSum,rows:after});R=R2;
  }
 }
 function exact(C,n){let sat=0,min=Infinity,allMin=Infinity;for(let w=0;w<2**n;w++){let u=0,d=0;for(const c of C){let k=c.reduce((z,l)=>z+(((w>>(Math.abs(l)-1))&1)^Number(l<0)),0);u+=Number(k===0);d+=1-(k%2)}allMin=Math.min(allMin,d);if(!u){sat++;min=Math.min(min,d)}}return {sat,min:Number.isFinite(min)?min:null,allMin}}
 function baseline(C){let nodes=0,vis=0;function close(a,rev){let changed=true;while(changed){changed=false;for(let j=0;j<C.length;j++){let c=C[rev?C.length-1-j:j],u=[],hit=false;for(let l of c){vis++;let v=a[Math.abs(l)];if(v<0)u.push(l);else if(v===Number(l>0)){hit=true;break}}if(hit)continue;if(!u.length)return false;if(u.length===1){a[Math.abs(u[0])]=Number(u[0]>0);changed=true}}}return true}
 let n=Math.max(...C.flat().map(Math.abs));function f(a){nodes++;if(!close(a,false))return {bad:true};let cnt=Array(n+1).fill(0);for(let c of C)if(!c.some(l=>a[Math.abs(l)]===Number(l>0)))for(let l of c)if(a[Math.abs(l)]<0)cnt[Math.abs(l)]++;let m=Math.max(...cnt);if(!m)return {sat:a};let v=cnt.indexOf(m),b=a.slice();b[v]=0;let l=f(b);if(l.sat)return l;b=a.slice();b[v]=1;let r=f(b);return r.sat?r:{v,l,r}}
 let t=f(Array(n+1).fill(-1)),discovery=vis;vis=0;function check(t,a){if(!close(a,true))return true;if(t.bad||t.sat)return false;let b=a.slice();if(a[t.v]>=0)return check(a[t.v]?t.r:t.l,b);b[t.v]=0;let l=check(t.l,b);b=a.slice();b[t.v]=1;return l&&check(t.r,b)}
 return {decision:t.sat?"SAT":"UNSAT",verified:t.sat?C.every(c=>c.some(l=>t.sat[Math.abs(l)]===Number(l>0))):check(t,Array(n+1).fill(-1)),nodes,discovery,replay:vis,tree:t};}
 let roots=["JOINT-24","RANDOM-3CNF-40"].map(id=>{const c=corpus.instances.find(z=>z.id===id),C=parse(c);return {id,cnf:baseline(C)}});
 let x=corpus.instances.find(z=>z.id==="RANDOM-3CNF-40"),C=parse(x),G=pack.packing.cert;let main=[];
 for(let conditional of [true,false]){let b=build(C,G,x.nvars,conditional);let tests=[],lo=G.length-1,hi=C.length,remaining=55000000;for(let B of [27,29,33,39,43,47,55,70,184]){if(remaining<=0)break;let t=prune(B,b,Math.min(remaining,15000000));remaining-=t.work;tests.push(t);if(t.status==="SURVIVES"||t.status==="CAP")break;}main.push({conditional,blocks:b.out.length,rows:b.out.reduce((s,t)=>s+t.rows.length,0),maxScope:Math.max(...b.out.map(t=>t.V.length)),build:b.ledger,tests});}
 let controls=[];for(let c of pack.controls){let E=exact(c.clauses,c.n),b=build(c.clauses,c.cert,c.n,true);let B=E.min===null?c.clauses.length:E.min;let at=prune(B,b,1000000),below=B>0?prune(B-1,b,1000000):null;if(E.sat&&at.status==="REFUTED")throw Error("false refutation");controls.push({n:c.n,rep:c.rep,exact:E,at:{B,status:at.status,work:at.work},below:below&&{B:B-1,status:below.status,work:below.work}})}
 return {roots,main,controls,note:"A REFUTED budget is a sound necessary-bound certificate. SURVIVES or CAP is UNKNOWN. Explicit relation cap and operation counters do not prove universal acquisition."};
};
console.log(JSON.stringify(experiment({corpus:fs.readFileSync(process.argv[2],'utf8'),packing:fs.readFileSync(process.argv[3],'utf8')}),null,2));
