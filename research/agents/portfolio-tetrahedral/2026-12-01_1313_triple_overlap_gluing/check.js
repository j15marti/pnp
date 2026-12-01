// Run: node check.js /path/to/pinned/benchmarks.json
const fs=require('fs');
function run(bench){
 const assert=(p,msg)=>{if(!p)throw Error(msg)};
 const bits=(m,n)=>Array.from({length:n},(_,i)=>(m>>i)&1);
 // A d-port exact-one chain has d-1 internal Boolean signals z_1...z_(d-1), z_0=0,z_d=1.
 // B row has ports (z_(i-1),x_i,1-z_i,1).
 let chainChecks=0;
 for(let d=0;d<=7;d++)for(let a=0;a<2**d;a++){
   const x=bits(a,d);let lifts=0;
   for(let b=0;b<2**Math.max(0,d-1);b++){
     const z=d===0?[0]:[0,...bits(b,d-1),1];
     if(d>0&&x.every((v,i)=>z[i]+v+1-z[i+1]+1===2))lifts++;
   }
   assert(lifts===Number(x.reduce((a,b)=>a+b,0)===1),"chain");chainChecks++;
 }
 function pair(n,H,i,j){
   const adj=Array.from({length:n},()=>[]);
   for(const h of H)adj[h[i]].push(h[j]);
   const mate=Array(n).fill(-1);
   function augment(u,seen){for(const v of adj[u])if(!seen[v]){seen[v]=1;if(mate[v]<0||augment(mate[v],seen)){mate[v]=u;return true}}return false}
   for(let u=0;u<n;u++)if(!augment(u,Array(n).fill(0)))return false;
   return true;
 }
 function exact(n,H){
   function go(i,usedY,usedZ){if(i===n)return true;
      for(const [x,y,z] of H)if(x===i&&!(usedY&(1<<y))&&!(usedZ&(1<<z))&&go(i+1,usedY|(1<<y),usedZ|(1<<z)))return true;
      return false;
   }return go(0,0,0);
 }
 function brute(n,H,axes=[0,1,2]){
   let count=0;
   for(let m=0;m<2**H.length;m++){
      const c=axes.map(()=>Array(n).fill(0));
      for(let j=0;j<H.length;j++)if((m>>j)&1)axes.forEach((a,k)=>c[k][H[j][a]]++);
      if(c.every(row=>row.every(v=>v===1)))count++;
   }return count;
 }
 let cube={total:0,allPairs:0,allPairsButNo:0,yes:0,boardChecks:0,pairChecks:0};
 let all=Array.from({length:8},(_,i)=>bits(i,3));
 for(let mask=0;mask<256;mask++){
   let H=all.filter((_,i)=>(mask>>i)&1), t=exact(2,H), B=brute(2,H)>0;
   assert(t===B,"joint");let p=true;
   for(const [i,j] of [[0,1],[1,2],[2,0]]){let v=pair(2,H,i,j);assert(v===(brute(2,H,[i,j])>0),"pair");p&&=v;cube.pairChecks++;}
   cube.total++;cube.allPairs+=+p;cube.allPairsButNo+=+(p&&!t);cube.yes+=+t;cube.boardChecks+=2**H.length;
 }
 let parity=all.filter(x=>x.reduce((a,b)=>a+b,0)%2===0);assert(!exact(2,parity),"parity joint");assert([[0,1],[1,2],[2,0]].every(([i,j])=>pair(2,parity,i,j)),"parity pairs");
 let rng=24681357;function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/2**32;}
 let trials={total:0,yes:0,allPairsButNo:0,promiseChecks:0};
 for(let t=0;t<500;t++){
   let H=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(rand()<.3)H.push([i,j,k]);
   let yes=exact(3,H),pairs=[[0,1],[1,2],[2,0]].every(([i,j])=>pair(3,H,i,j));
   assert(!yes||pairs,"pair necessary");let output=pairs?H:parity;let n=pairs?3:2;
   assert([[0,1],[1,2],[2,0]].every(([i,j])=>pair(n,output,i,j))&&exact(n,output)===yes,"promise map");
   trials.total++;trials.yes+=+yes;trials.allPairsButNo+=+(pairs&&!yes);trials.promiseChecks++;
 }
 const rings=[];
 for(const n of [4,6,8,10,12,24,48,96]){
   const ok=x=>x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1);
   let c=0;
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
     let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-2]^x[i-1]);if(ok(x))c++;
   }
   if(n<=12){let e=0;for(let i=0;i<2**n;i++)e+=+ok(bits(i,n));assert(c===e,"ring");}
   rings.push({n,solutions:c,rawTriplyOccurring:n});
 }
 let fnv=2166136261;for(const c of bench.dimacs)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;
 assert(fnv.toString(16).padStart(8,"0")===bench.checksum_fnv1a32,"FNV");assert(bench.dimacs.length*8===bench.encoded_bits_ascii,"size");
 const clauses=bench.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
 let calls=0;
 function simplify(cs,l){return cs.filter(c=>!c.includes(l)).map(c=>c.filter(v=>v!==-l))}
 function dpll(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=simplify(cs,u[0]);}
   const freq=new Map();for(const c of cs)for(const l of c)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);
   const v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll(simplify(cs,v))||dpll(simplify(cs,-v));
 }
 let sat=dpll(clauses);assert(!sat,"RANDOM40");
 let deg=Array(bench.nvars).fill(0);for(const c of clauses)for(const l of c)deg[Math.abs(l)-1]++;
 return {chainChecks,cube,trials,parity,rings,random40:{bits:bench.encoded_bits_ascii,fnv:fnv.toString(16),calls,sat,occurrencesAtLeast3:deg.filter(d=>d>=3).length,minDegree:Math.min(...deg)}};
}
const b=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).instances.find(x=>x.id==='RANDOM-3CNF-40');
console.log(JSON.stringify(run(b),null,2));
