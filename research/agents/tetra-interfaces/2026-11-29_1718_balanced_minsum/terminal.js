function solve(dimacs,cap=8,reverse=false){
 const lines=dimacs.trim().split("\n"), [n,m]=lines.shift().split(" ").slice(2).map(Number), F=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 const occ=Array.from({length:n+1},()=>new Set()),fac=new Map(),alive=new Uint8Array(n+1).fill(1), buckets=Array.from({length:cap+1},()=>new Set()), width=new Int32Array(n+1).fill(-1), trace=[],history=[], x=new Uint8Array(n+1);
 let next=0, constant=0, scores=0, incidence=0, reads=0, candidates=0, peak=0, live=0, generated=0, checks=0, maxWidth=0, supportChecks=0, supportDrops=0, splitChecks=0, splits=0;
 function add(s,t,unary=false){
 // Remove independent coordinates, then detect exact additive singleton separability.
 for(let p=unary?-1:s.length-1;p>=0;p--){let bit=1<<p, delta=t[bit]-t[0], independent=true;for(let i=0;i<t.length;i++)if(!(i&bit)){supportChecks++;if(t[i|bit]-t[i]!==delta){independent=false;break}}if(!independent)continue;
 let v=s[p], low=Math.min(0,delta), nt=new Uint32Array(t.length/2);for(let j=0;j<nt.length;j++){let i=(j&(bit-1))|((j&~(bit-1))<<1);nt[j]=t[i]+low;splitChecks++;if(nt[j]+Math.max(0,-delta)!==t[i]||nt[j]+Math.max(0,delta)!==t[i|bit])throw Error('split check')}
 s=s.filter((_,j)=>j!==p);t=nt;if(delta){splits++;add([v],Uint32Array.of(Math.max(0,-delta),Math.max(0,delta)),true)}else supportDrops++;
 }const id=next++;if(!s.length){constant+=t[0];return}fac.set(id,{s,t});live+=t.length;peak=Math.max(peak,live);for(const v of s)occ[v].add(id)}
 function remove(id){let f=fac.get(id);for(const v of f.s)occ[v].delete(id);live-=f.t.length;fac.delete(id)}
 for(const c of F){const s=c.map(Math.abs).sort((a,b)=>a-b), t=new Uint32Array(8);for(let i=0;i<8;i++)t[i]=+!c.some(l=>Boolean(i&(1<<s.indexOf(Math.abs(l))))===(l>0));add(s,t)}
 function scope(v){scores++;let S=new Set();for(const id of occ[v])for(const u of fac.get(id).s){incidence++;if(u!==v)S.add(u)}return [...S].sort((a,b)=>a-b)}
 function refresh(v){if(!alive[v])return;if(width[v]>=0&&width[v]<=cap)buckets[width[v]].delete(v);width[v]=scope(v).length;if(width[v]<=cap)buckets[width[v]].add(v)}
 for(let v=1;v<=n;v++)refresh(v);
 let eliminated=0;
 while(eliminated<n){let k=buckets.findIndex(b=>b.size);if(k<0){if(cap===8&&n-eliminated<=64){cap=12;while(buckets.length<=cap)buckets.push(new Set());for(let z=1;z<=n;z++)if(alive[z])refresh(z);continue;}break;}const v=buckets[k].values().next().value;let s=scope(v);if(s.length!==k)throw Error("stale");
  const ids=[...occ[v]], fs=ids.map(id=>fac.get(id)), u=[v,...s], maps=fs.map(f=>f.s.map(z=>u.indexOf(z))), t=new Uint32Array(1<<k), pick=new Uint8Array(1<<k);
  for(let j=0;j<t.length;j++){let e=[0,0];for(let b=0;b<2;b++){let a=2*j+b;for(let z=0;z<fs.length;z++){let index=0;for(let p=0;p<maps[z].length;p++)index|=((a>>maps[z][p])&1)<<p;e[b]+=fs[z].t[index];reads++}candidates++}t[j]=Math.min(...e);pick[j]=+(e[1]<e[0])}
  // Independent scalar local replay: evaluate coordinates via explicit variable assignment, not producer maps.
  const yy=new Map();for(let j=0;j<t.length;j++){for(let p=0;p<k;p++)yy.set(s[p],(j>>p)&1);let best=Infinity;for(let b=0;b<2;b++){yy.set(v,b);let e=0;for(const f of fs){let idx=0, mul=1;for(const z of f.s){idx+=yy.get(z)*mul;mul*=2}e+=f.t[idx];checks++}best=Math.min(best,e)}if(best!==t[j])throw Error("replay")}
  maxWidth=Math.max(maxWidth,k);generated+=t.length;history.push({v,s,pick});trace.push(v);buckets[k].delete(v);alive[v]=0;for(const id of ids)remove(id);add(s,t);for(const z of s)refresh(z);eliminated++;
 }
 let kernelAssignments=0,kernelReads=0,kernelChecks=0, kernelSize=n-eliminated, complete=eliminated===n;
 if(!complete&&kernelSize<=20){let vars=[];for(let v=1;v<=n;v++)if(alive[v])vars.push(v);let fs=[...fac.values()], maps=fs.map(f=>f.s.map(v=>vars.indexOf(v)));let best=Infinity, arg=0;for(let a=0;a<2**vars.length;a++){let e=0;for(let k=0;k<fs.length;k++){let idx=0;for(let j=0;j<maps[k].length;j++)idx|=((a>>maps[k][j])&1)<<j;e+=fs[k].t[idx];kernelReads++;}if(e<best){best=e;arg=a}kernelAssignments++}let check=Infinity;for(let a=2**vars.length-1;a>=0;a--){for(let j=0;j<vars.length;j++)x[vars[j]]=(a>>j)&1;let e=0;for(let f of fs){let idx=0,mul=1;for(let v of f.s){idx+=x[v]*mul;mul*=2}e+=f.t[idx];kernelChecks++}check=Math.min(check,e)}if(check!==best)throw Error('kernel replay');for(let j=0;j<vars.length;j++)x[vars[j]]=(arg>>j)&1;constant+=best;complete=true;}
 if(complete){for(let i=history.length-1;i>=0;i--){const {v,s,pick}=history[i];let j=0;for(let p=0;p<s.length;p++)j|=x[s[p]]<<p;x[v]=pick[j]}const bad=F.reduce((a,c)=>a+ +!c.some(l=>Boolean(x[Math.abs(l)])===(l>0)),0);if(bad!==constant)throw Error("lift");}
 return {n,m,decision:complete?(constant===0?"SAT":"UNSAT"):"UNKNOWN",energy:complete?constant:null,eliminated,maxWidth,scores,incidence,reads,candidates,checks,peakLiveTableEntries:peak,supportChecks,supportDrops,splitChecks,splits,generated,retainedFactors:fac.size,kernelSize,kernelAssignments,kernelReads,kernelChecks,order:trace,witness:complete?Array.from(x.slice(1)).join(""):null}
}
module.exports=solve;
if(require.main===module){const fs=require('fs');console.log(JSON.stringify(solve(fs.readFileSync(process.argv[2],'utf8'),8)));}
