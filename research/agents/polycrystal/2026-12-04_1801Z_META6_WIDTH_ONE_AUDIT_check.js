// Reproducible finite audit checks; node <file>
function checker() {
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
 const key=c=>norm(c).join(",");
 const taut=c=>c.some(x=>c.includes(-x));
 const canon=F=>[...new Set(F.filter(c=>!taut(c)).map(key))].sort().join(";");
 const sat=(F,a)=>F.every(c=>c.some(x=>x>0?((a>>(x-1))&1):!((a>>(-x-1))&1)));
 const build=(F,n)=>{
  let next=n+1, clauses=[], gates=[];
  let outputs=[];
  for(const C of F){
   const g=next++; outputs.push(g); gates.push([g,"or",C]);
   clauses.push([...C,-g],...C.map(x=>[g,-x]));
  }
  if(!outputs.length){const g=next++;gates.push([g,"and",[]]);clauses.push([g]);outputs=[g]}
  while(outputs.length>1){
   const a=outputs.shift(),b=outputs.shift(),g=next++;
   gates.push([g,"and",[a,b]]); clauses.push([-g,a],[-g,b],[g,-a,-b]); outputs.push(g);
  }
  clauses.push([outputs[0]]);
  return {clauses,gates,n:next-1};
 };
 const restrict=(F,n)=>F.filter(c=>!c.some(x=>x>n)).map(c=>c.filter(x=>x>=-n));
 const eliminate=(F,n)=>{
  const proof=[],orig=new Set(F.filter(c=>!taut(c)).map(key)); let active=new Map;
  for(const C of F){if(taut(C))continue;const c=norm(C),k=key(c); if(!active.has(k)){active.set(k,proof.length);proof.push({c})}}
  let maxW=0,pairs=0,unsat=active.has("");
  let remain=Array.from({length:n},(_,i)=>i+1);
  while(remain.length&&!unsat){
   const degree=v=>new Set([...active.values()].flatMap(i=>proof[i].c.some(x=>Math.abs(x)===v)?proof[i].c.filter(x=>Math.abs(x)!==v).map(Math.abs):[])).size;
   remain.sort((a,b)=>degree(a)-degree(b)||a-b);
   const v=remain.shift();maxW=Math.max(maxW,degree(v));
   const P=[],Q=[];for(const [k,i] of active){const c=proof[i].c;if(c.includes(v)){P.push(i);active.delete(k)}else if(c.includes(-v)){Q.push(i);active.delete(k)}}
   for(const p of P)for(const q of Q){pairs++;const c=norm([...proof[p].c.filter(x=>x!==v),...proof[q].c.filter(x=>x!==-v)]);if(taut(c)||active.has(key(c)))continue;active.set(key(c),proof.length);proof.push({c,p,q,v});}
   unsat=active.has("");
  }
  for(let i=0;i<proof.length;i++){const l=proof[i];if(l.p===undefined)assert(orig.has(key(l.c)),"axiom");else{assert(l.p<i&&l.q<i&&proof[l.p].c.includes(l.v)&&proof[l.q].c.includes(-l.v),"parents");assert(key([...proof[l.p].c.filter(x=>x!==l.v),...proof[l.q].c.filter(x=>x!==-l.v)])===key(l.c),"resolvent");}}
  return {unsat,pairs,lines:proof.length,maxW};
 };
 let fixtures=0,contexts=0,unsatCount=0,proofLines=0,pairs=0,restrictionChecks=0,gateTruth=0;
 // Gate equivalences including empty OR/AND, clauses of width <=3.
 for(let k=0;k<=3;k++)for(let a=0;a<(1<<k);a++)for(let b=0;b<2;b++){
  const X=Array.from({length:k},(_,i)=>i+1),g=k+1,F=[[...X,-g],...X.map(x=>[g,-x])];assert(sat(F,a|(b<<k))===(b===Number(a!==0)),"or gate");gateTruth++;
  const A=[...X.map(x=>[-g,x]),[g,...X.map(x=>-x)]];assert(sat(A,a|(b<<k))===(b===Number(a===(1<<k)-1)),"and gate");gateTruth++;
 }
 const test=(F,n)=>{
  fixtures++;const B=build(F,n); assert(canon(restrict(B.clauses,n))===canon(F),"restriction");restrictionChecks++;
  let exists=false;
  for(let a=0;a<(1<<n);a++){
   let values=Array.from({length:B.n+1},(_,i)=>i<=n&&i>0?((a>>(i-1))&1):0);
   for(const [g,op,L] of B.gates){const vals=L.map(x=>x>0?values[x]:1-values[-x]);values[g]=Number(op==="or"?vals.some(Boolean):vals.every(Boolean))}
   const val=B.clauses.every(c=>c.some(x=>x>0?values[x]:!values[-x]));
   assert(val===sat(F,a),"projection");contexts++;exists||=val;
  }
  const p=eliminate(B.clauses,B.n);
  assert(p.unsat===!exists,"DP");proofLines+=p.lines;pairs+=p.pairs;if(!exists)unsatCount++;
 };
 let universe=[[]];for(let i=1;i<=2;i++)universe.push([i],[-i]);for(const a of [-1,1])for(const b of [-2,2])universe.push([a,b]);
 for(let mask=0;mask<(1<<universe.length);mask++)test(universe.filter((_,i)=>(mask>>i)&1),2);
 universe=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>(i>>j)&1?v:-v));
 for(let mask=0;mask<256;mask++)test(universe.filter((_,i)=>(mask>>i)&1),3);
 let seed=123456;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let j=0;j<120;j++){let F=[];for(let k=0;k<5+rand(18);k++){let a=1+rand(5),b=1+rand(5),c=1+rand(5);let cl=norm([a*(rand(2)?1:-1),b*(rand(2)?1:-1),c*(rand(2)?1:-1)]);if(!taut(cl))F.push(cl)}test(F,5)}
 return {fixtures,contexts,unsatCount,proofLines,pairs,restrictionChecks,gateTruth};
}
console.log(JSON.stringify(checker()));
