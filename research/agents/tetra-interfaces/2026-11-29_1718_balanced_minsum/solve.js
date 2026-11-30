function solve(dimacs,cap=8,reverse=false){
 const lines=dimacs.trim().split("\n"), [n,m]=lines.shift().split(" ").slice(2).map(Number), F=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 const occ=Array.from({length:n+1},()=>new Set()),fac=new Map(),alive=new Uint8Array(n+1).fill(1), buckets=Array.from({length:cap+1},()=>new Set()), width=new Int32Array(n+1).fill(-1), trace=[],history=[], x=new Uint8Array(n+1);
 let next=0, constant=0, scores=0, incidence=0, reads=0, candidates=0, peak=0, live=0, generated=0, checks=0, maxWidth=0;
 function add(s,t){const id=next++;if(!s.length){constant+=t[0];return}fac.set(id,{s,t});live+=t.length;peak=Math.max(peak,live);for(const v of s)occ[v].add(id)}
 function remove(id){let f=fac.get(id);for(const v of f.s)occ[v].delete(id);live-=f.t.length;fac.delete(id)}
 for(const c of F){const s=c.map(Math.abs).sort((a,b)=>a-b), t=new Uint32Array(8);for(let i=0;i<8;i++)t[i]=+!c.some(l=>Boolean(i&(1<<s.indexOf(Math.abs(l))))===(l>0));add(s,t)}
 function scope(v){scores++;let S=new Set();for(const id of occ[v])for(const u of fac.get(id).s){incidence++;if(u!==v)S.add(u)}return [...S].sort((a,b)=>a-b)}
 function refresh(v){if(!alive[v])return;if(width[v]>=0&&width[v]<=cap)buckets[width[v]].delete(v);width[v]=scope(v).length;if(width[v]<=cap)buckets[width[v]].add(v)}
 for(let v=1;v<=n;v++)refresh(v);
 let eliminated=0;
 while(eliminated<n){let k=buckets.findIndex(b=>b.size);if(k<0)break;const v=buckets[k].values().next().value;let s=scope(v);if(s.length!==k)throw Error("stale");
  const ids=[...occ[v]], fs=ids.map(id=>fac.get(id)), u=[v,...s], maps=fs.map(f=>f.s.map(z=>u.indexOf(z))), t=new Uint32Array(1<<k), pick=new Uint8Array(1<<k);
  for(let j=0;j<t.length;j++){let e=[0,0];for(let b=0;b<2;b++){let a=2*j+b;for(let z=0;z<fs.length;z++){let index=0;for(let p=0;p<maps[z].length;p++)index|=((a>>maps[z][p])&1)<<p;e[b]+=fs[z].t[index];reads++}candidates++}t[j]=Math.min(...e);pick[j]=+(e[1]<e[0])}
  // Independent scalar local replay: evaluate coordinates via explicit variable assignment, not producer maps.
  const yy=new Uint8Array(n+1);for(let j=0;j<t.length;j++){for(let p=0;p<k;p++)yy[s[p]]=(j>>p)&1;let best=Infinity;for(let b=0;b<2;b++){yy[v]=b;let e=0;for(const f of fs){let idx=0, mul=1;for(const z of f.s){idx+=yy[z]*mul;mul*=2}e+=f.t[idx];checks++}best=Math.min(best,e)}if(best!==t[j])throw Error("replay")}
  maxWidth=Math.max(maxWidth,k);generated+=t.length;history.push({v,s,pick});trace.push(v);buckets[k].delete(v);alive[v]=0;for(const id of ids)remove(id);add(s,t);for(const z of s)refresh(z);eliminated++;
 }
 if(eliminated===n){for(let i=history.length-1;i>=0;i--){const {v,s,pick}=history[i];let j=0;for(let p=0;p<s.length;p++)j|=x[s[p]]<<p;x[v]=pick[j]}const bad=F.reduce((a,c)=>a+ +!c.some(l=>Boolean(x[Math.abs(l)])===(l>0)),0);if(bad!==constant)throw Error("lift");}
 return {n,m,decision:eliminated===n?(constant===0?"SAT":"UNSAT"):"UNKNOWN",energy:eliminated===n?constant:null,eliminated,maxWidth,scores,incidence,reads,candidates,checks,peakLiveTableEntries:peak,generated,retainedFactors:fac.size,order:trace,witness:eliminated===n?Array.from(x.slice(1)).join(""):null}
}
module.exports=solve;
if(require.main===module){const fs=require('fs');const r=solve(fs.readFileSync(process.argv[2],'utf8'),+(process.argv[3]||8));console.log(JSON.stringify(r));}
