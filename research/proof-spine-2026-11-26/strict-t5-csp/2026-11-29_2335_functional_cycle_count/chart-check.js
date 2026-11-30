function main(){
 const check=(x,m)=>{if(!x)throw Error(m)};
 let seed=328;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function gen(n){for(let a=0;a<100000;a++){let s=[];for(let v=1;v<=n;v++)s.push(v,v,-v,-v);for(let j=s.length-1;j>0;j--){let i=rand(j+1);[s[j],s[i]]=[s[i],s[j]]}let F=[];for(let j=0;j<s.length;j+=3)F.push(s.slice(j,j+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("gen")}
 const lit=(l,x)=>x[Math.abs(l)-1]===(l>0?1:0),viol=(F,x)=>F.map(c=>+!c.some(l=>lit(l,x))).join("");
 function chart(F,x,guard,K=null){
  const n=x.length,own=Array.from({length:n},()=>[]),multi=[],f=new Set(guard),p=Array(n).fill(-1);
  for(const c of F){const t=c.filter(l=>lit(l,x)).map(l=>Math.abs(l)-1),z=c.filter(l=>!lit(l,x)).map(l=>Math.abs(l)-1);if(!t.length)z.forEach(v=>f.add(v));else if(t.length===1)own[t[0]].push(z);else multi.push(t)}
  for(let v=0;v<n;v++)if(own[v].length>1)f.add(v);
  for(let v=0;v<n;v++)if(!f.has(v)&&own[v].length===1)p[v]=own[v][0][0];
  // A simpler blocker selection than the Python pilot, to cross-check the recurrence on different charts.
  for(const c of multi)if(!c.some(v=>f.has(v)))f.add(c[0]);
  let children=Array.from({length:n},()=>[]),deg=Array(n).fill(0);
  p.forEach((u,v)=>{if(u>=0){children[u].push(v);deg[u]++}});
  let q=[];for(let v=0;v<n;v++)if(deg[v]===0)q.push(v);
  for(let i=0;i<q.length;i++){let u=p[q[i]];if(u>=0&&--deg[u]===0)q.push(u)}
  const cap=x=>K===null||x<K?x:K,dp=Array(n).fill(1n);
  for(const v of q)if(!f.has(v)){let z=1n;for(const u of children[v])z=cap(z*dp[u]);dp[v]=cap(1n+z)}
  let count=1n;for(let v=0;v<n;v++)if(p[v]===-1)count=cap(count*dp[v]);
  let seen=new Set();for(let v=0;v<n;v++)if(deg[v]>0&&!seen.has(v)){let cyc=[],w=v;do{cyc.push(w);seen.add(w);w=p[w]}while(w!==v);let c=1n;if(!cyc.some(u=>f.has(u))){let z=1n;for(const u of cyc)for(const t of children[u])if(deg[t]===0)z=cap(z*dp[t]);c=cap(1n+z)}count=cap(count*c)}
  return {count,p,f}
 }
 let words=0,charts=0,accepted=0,capChecks=0;
 for(const n of [6,9,12])for(let j=0;j<6;j++){const F=gen(n);for(let k=0;k<3;k++){const x=Array.from({length:n},()=>rand(7)%2),guard=Array.from({length:k},(_,i)=>i),{count,p,f}=chart(F,x,guard),v0=viol(F,x);let brute=0n;for(let y=0;y<2**n;y++){words++;let bit=v=>(y>>v)&1;if([...f].some(bit)||p.some((u,v)=>u>=0&&bit(v)&&!bit(u)))continue;let t=x.map((z,v)=>z^bit(v));check(viol(F,t)===v0,"violation set");brute++;accepted++}check(brute===count,"DP count");charts++;for(const K of [1n,2n,5n,BigInt(n*n)]){check(chart(F,x,guard,K).count===(count<K?count:K),"cap");capChecks++}}}
 let inverseRows=0;
 for(const L of [2,4,8,16,32]){const n=6*L*L,P=v=>v^1,Q=v=>{let s=v%6,k=(v-s)/6,r=Math.floor(k/L),c=k%L;return 6*((s<4?r:(r+1)%L)*L+(s<4?(c+1)%L:c))+s};let qi=Array(n);for(let v=0;v<n;v++)qi[Q(v)]=v;for(let v=0;v<n;v++){let a=qi[v],b=qi[a],s=new Set();for(const u of [a,b,P(b)])for(const w of [u,P(u),Q(u)]){if(s.has(w))s.delete(w);else s.add(w)}check(s.size===1&&s.has(v),"3-sparse inverse");inverseRows++}}
 return {formulas:18,charts,words,accepted,capChecks,inverseRows}
}
console.log(JSON.stringify(main(),null,2));
