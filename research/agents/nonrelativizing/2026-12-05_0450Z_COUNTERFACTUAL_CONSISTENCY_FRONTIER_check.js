// CCF-1/2/3 finite semantic checker. Node.js or modern JS runtime.
function check(){
 let seed=20261204;
 function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
 function assignments(ids){return Array.from({length:2**ids.length},(_,x)=>Object.fromEntries(ids.map((j,i)=>[j,(x>>i)&1])))}
 function solve(layers,outputs,facts){
   const first=new Map(),last=new Map();
   for(let i=0;i<layers.length;i++)for(const [j] of layers[i])if(!(j in facts)){if(!first.has(j))first.set(j,i);last.set(j,i)}
   function front(i){return [...first.keys()].filter(j=>first.get(j)<i&&i<=last.get(j)).sort((a,b)=>a-b)}
   function key(a,ids){return ids.map(j=>a[j]).join("")}
   let F=front(0),tables=Array.from({length:layers[0].length},()=>new Set());tables[0].add("");
   let k=0;
   for(let i=0;i<layers.length;i++){
     const G=front(i+1),I=F.filter(j=>G.includes(j));
     k=Math.max(k,F.length,G.length);
     const next=Array.from({length:i+1<layers.length?layers[i+1].length:outputs.length},()=>new Set());
     for(let v=0;v<layers[i].length;v++){
       const [j,l,r]=layers[i][v];
       for(let b=0;b<2;b++){
         if(j in facts&&facts[j]!==b)continue;
         const proj=new Set();
         for(const a of assignments(F))if(tables[v].has(key(a,F))&&(!(j in a)||a[j]===b))proj.add(key(a,I));
         for(const a of assignments(G))if(proj.has(key(a,I))&&(!(j in a)||a[j]===b))next[b?r:l].add(key(a,G));
       }
     }
     tables=next;F=G;
   }
   return {out:[...new Set(outputs.filter((_,i)=>tables[i].size))].sort().join(""),k}
 }
 function brute(layers,outputs,facts,m){let out=new Set();for(const a of assignments(Array.from({length:m},(_,i)=>i))){if(Object.entries(facts).some(([j,b])=>a[j]!==b))continue;let v=0;for(const layer of layers){const [j,l,r]=layer[v];v=a[j]?r:l}out.add(outputs[v])}return [...out].sort().join("")}
 let graphs=0,guards=0,cnf=0,interval=0;
 for(let z=0;z<2500;z++){let R=1+rnd(12),W=1+rnd(5),m=1+rnd(8);let layers=Array.from({length:R},()=>Array.from({length:W},()=>[rnd(m),rnd(W),rnd(W)])),outputs=Array.from({length:W},()=>rnd(2)),facts={};for(let j=0;j<m;j++)if(rnd(3)===0)facts[j]=rnd(2);if(solve(layers,outputs,facts).out!==brute(layers,outputs,facts,m))throw Error("guard");graphs++;guards+=2}
 // A width-three ordered-in-time but repeated-variable branching program for CNF.
 for(let z=0;z<500;z++){let m=1+rnd(7),clauses=Array.from({length:1+rnd(8)},()=>Array.from({length:3},()=>[rnd(m),rnd(2)]));let layers=[];for(const cl of clauses)for(let i=0;i<cl.length;i++){const [j,sign]=cl[i],end=i===cl.length-1;let layer=[];for(let st=0;st<3;st++){let dest=[];for(let b=0;b<2;b++){let ok=st===1||b===sign;dest.push(st===2?2:end?(ok?0:2):(ok?1:0))}layer.push([j,...dest])}layers.push(layer)}
 let actual=assignments(Array.from({length:m},(_,i)=>i)).some(a=>clauses.every(cl=>cl.some(([j,b])=>a[j]===b)));if(solve(layers,[1,0,0],{}).out.includes("1")!==actual)throw Error("cnf");cnf++}
 for(let m=1;m<=8;m++){for(let L=0;L<2**m;L++)for(let U=L;U<2**m;U++){const constant=Array.from({length:U-L+1},(_,i)=>(L+i)&1).every(b=>b===(L&1));if(constant!==(L===U))throw Error("interval");interval++}}
 return {graphs,guards,cnf,interval,assertionFailures:0}
}
console.log(check());
