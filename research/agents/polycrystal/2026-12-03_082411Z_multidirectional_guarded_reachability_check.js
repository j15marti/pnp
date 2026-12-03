"use strict";
function run(){
 let seed=20261203;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const cap=1000000;
 function solve(n,E,tr,guard,limit,brute=false){
  let work=0; const tick=(k=1)=>{work+=k;if(work>limit)throw "CAP"};
  const sat=(a)=>{for(const [u,v,h] of E){tick();if(!guard[h]&&a[u]&&!a[v])return false}for(const [u,v,w] of tr){tick();if(a[u]===a[v]&&a[v]===a[w])return false}return true};
  try{
   tick(n+E.length+tr.length+guard.length);
   if(brute){for(let i=0;i<2**n;i++){tick(n);const a=Array.from({length:n},(_,j)=>Math.floor(i/2**j)%2);if(sat(a))return {status:"SAT",work}}return {status:"UNSAT",work}}
   const adj=Array.from({length:n},()=>[]);for(const [u,v,h] of E){tick();if(!guard[h])adj[u].push(v)}
   const terminals=[...new Set(tr.flat())];tick(tr.length*3);
   const R=terminals.map(u=>{const a=Array(n).fill(0),q=[u];tick(n);a[u]=1;for(let i=0;i<q.length;i++){tick();for(const v of adj[q[i]]){tick();if(!a[v]){a[v]=1;q.push(v)}}}return a});
   const idx=new Map(terminals.map((u,i)=>[u,i]));
   for(let bits=0;bits<2**terminals.length;bits++){
    tick(terminals.length);const b=terminals.map((_,j)=>Math.floor(bits/2**j)%2);
    let ok=true;
    for(const [u,v,w] of tr){tick();if(b[idx.get(u)]===b[idx.get(v)]&&b[idx.get(v)]===b[idx.get(w)]){ok=false;break}}
    if(!ok)continue;
    const a=Array(n).fill(0);tick(n);
    for(let j=0;j<b.length;j++)if(b[j])for(let v=0;v<n;v++){tick();a[v]|=R[j][v]}
    for(let j=0;j<b.length;j++){tick();if(a[terminals[j]]!==b[j]){ok=false;break}}
    if(ok){if(!sat(a))throw Error("bad witness");return {status:"SAT",work}}
   }return {status:"UNSAT",work};
  }catch(e){if(e==="CAP")return {status:"CAP",work};throw e}
 }
 const cases=[];let randomChecks=0;
 for(let i=0;i<500;i++){const n=3+rnd(6),e=1+rnd(16),E=[];for(let j=0;j<e;j++){let u=rnd(n),v=rnd(n-1);if(v>=u)v++;E.push([u,v,j])}const tr=[];for(let j=0;j<1+rnd(3);j++){const s=new Set();while(s.size<3)s.add(rnd(n));tr.push([...s])}for(let k=0;k<8;k++){const g=E.map(()=>rnd(256)<128?1:0),a=solve(n,E,tr,g,cap),b=solve(n,E,tr,g,cap,true);if(a.status!==b.status||a.status==="CAP")throw Error("mismatch");randomChecks++}}
 function hex(rad){const xy=[[0,0]],id=new Map([["0,0",0]]),d=[0],E=[];for(let i=0;i<xy.length;i++){if(d[i]>=rad)continue;const [x,y]=xy[i];for(const [a,b] of [[x-1,y],[x+1,y],[x,y+((x+y)%2===0?1:-1)]]){const key=a+","+b;if(!id.has(key)){const j=xy.length;id.set(key,j);xy.push([a,b]);d.push(d[i]+1);E.push([i,j,E.length]);E.push([j,i,E.length])}}}return {n:xy.length,E,tr:[[0,1,2]]}}
 for(const radius of [1,2,3,5,10,20,40]){const {n,E,tr}=hex(radius);for(const mode of ["closed","open"]){const g=E.map(()=>0);if(mode==="open")g[0]=1;const a=solve(n,E,tr,g,cap),b=solve(n,E,tr,g,cap,true);if(a.status!==(mode==="open"?"SAT":"UNSAT")||(b.status!=="CAP"&&b.status!==a.status))throw Error("hex");cases.push({radius,n,guards:E.length,mode,reach:a,exhaustive:b})}}
 let balancedChecks=0;
 for(let len=1;len<=12;len++){
  const E=[];const add=(a,b)=>E.push([a,b,E.length]);add(0,1);add(1,2);add(2,0);let n=3;const tr=[0];for(const start of [1,2]){let p=start;for(let i=0;i<len;i++){add(p,n);add(n,p);p=n++}tr.push(p)}
  const pos=Array(n).fill(0),neg=Array(n).fill(0);for(const [u,v] of E){neg[u]++;pos[v]++}for(const u of tr){pos[u]++;neg[u]++}if(pos.some(x=>x!==2)||neg.some(x=>x!==2))throw Error("balance");
  for(let h=-1;h<E.length;h++){const g=E.map((_,i)=>+(i===h));const a=solve(n,E,[tr],g,cap);if(a.status!==(h<0?"UNSAT":"SAT"))throw Error("essential edge");balancedChecks++}
 }
 return {randomChecks,balancedChecks,cases,cap,scope:"counted loop events and bulk array lengths; not CPU or complete bit work; generation excluded; source witness checked in admitted SAT cases; brute SAT assignment evaluated directly"}
}
console.log(JSON.stringify(run(),null,2));
