console.log(JSON.stringify((function check(){
 let seed=0x367b9a; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor((seed/4294967296)*n)},range=n=>Array.from({length:n},(_,i)=>i);
 let out={formulas:0,boundaryAssignments:0,satisfyingExtensions:0,allAssignments:0,reachabilityPairs:0,unsatFormulas:0,wordFamilies:0,wordAssignments:0,forcedArcChecks:0};
 const truth=(lit,a)=>Boolean((a>>(lit>>1))&1)!==Boolean(lit&1);
 for(let it=0;it<1800;it++){
  let n=1+rnd(8),d=1+rnd(n),vars=range(n);for(let j=n-1;j>0;j--){let i=rnd(j+1);[vars[i],vars[j]]=[vars[j],vars[i]]}
  let V=vars.slice(0,d),C=range(rnd(3*n+1)).map(()=>[rnd(2*n),rnd(2*n)]),G=range(2*n).map(()=>[]);
  for(let [a,b] of C){G[a^1].push(b);G[b^1].push(a)}
  let sat=range(2**n).filter(a=>C.every(([l,r])=>truth(l,a)||truth(r,a)));out.allAssignments+=2**n;out.formulas++;if(!sat.length)out.unsatFormulas++;
  let lits=V.flatMap(v=>[2*v,2*v+1]),proj=[];
  for(let a of lits){let seen=new Set([a]),q=[a];for(let i=0;i<q.length;i++)for(let b of G[q[i]])if(!seen.has(b)){seen.add(b);q.push(b)}for(let b of lits)if(seen.has(b)){proj.push([a^1,b]);out.reachabilityPairs++}}
  for(let p=0;p<2**d;p++){let a=V.reduce((a,v,i)=>a|(((p>>i)&1)<<v),0),exists=sat.some(z=>V.every(v=>((z>>v)&1)===((a>>v)&1))),predict=sat.length>0&&proj.every(([l,r])=>truth(l,a)||truth(r,a));out.boundaryAssignments++;if(exists)out.satisfyingExtensions++;if(exists!==predict)throw Error("projection")}
 }
 // Exhaustively test weighted sign-word implication on random subsets of words, and all rank assignments.
 for(let j=0;j<120;j++){let L=1+rnd(5),X=3+rnd(3),words=[];for(let i=0;i<3**L;i++){let z=i,w=[];for(let h=0;h<L;h++){w.push(z%3-1);z=Math.floor(z/3)}if(rnd(3)===0)words.push(w)}
 if(!words.length)continue;let f=rnd(3)-1,l=rnd(3)-1;words=words.filter(w=>w[0]===f&&w.at(-1)===l);if(!words.length)continue;let P=new Set(words.map(w=>w.join(","))),pos=words.every(w=>w.every(v=>v>=0))?Math.min(...words.map(w=>w.filter(v=>v===1).length)):0,neg=words.every(w=>w.every(v=>v<=0))?Math.min(...words.map(w=>w.filter(v=>v===-1).length)):0;out.wordFamilies++;
 for(let i=0;i<X**(L+1);i++){let z=i,a=[];for(let h=0;h<=L;h++){a.push(z%X+1);z=Math.floor(z/X)}let w=a.slice(1).map((v,h)=>Math.sign(v-a[h]));out.wordAssignments++;if(P.has(w.join(","))){out.forcedArcChecks++;if((pos&&a.at(-1)-a[0]<pos)||(neg&&a[0]-a.at(-1)<neg))throw Error("arc")}}
 }
 return out
})(),null,2));
