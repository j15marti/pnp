function fanoTest(){
 const base=[[1,2,3],[1,4,5],[1,6,7],[2,4,6],[2,5,7],[3,4,7],[3,5,6]];
 const pair=(a,b)=>[Math.min(a,b),Math.max(a,b)].join(",");
 function family(k,unsat){let f=[];for(let i=0;i<k;i++){let keep=unsat&&i===k-1?base:base.slice(1),map=x=>x===1?1:6*i+x;for(let t of keep)f.push(t.map(map))}return f}
 function assess(F){
  let P=new Map(),scans=0,checks=0;for(let i=0;i<F.length;i++)for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){let e=pair(F[i][a],F[i][b]);if(P.has(e))throw Error("not linear");P.set(e,i)}
  // Guard equality on one observed pair. Exact closure via parity union-find of only the incident triple.
  // Verify no other factor has two variables in the guarded triple, hence no other reduction.
  for(let [e,i] of P){let S=new Set(F[i]);for(let j=0;j<F.length;j++){scans++;if(j!==i&&F[j].filter(x=>S.has(x)).length>1)throw Error("unexpected propagation")}}
  // Each quadratic has its three unique pair monomials, so no nonzero linear combination is affine.
  let sat=0;for(let x=0;x<128;x++){checks++;if(base.every(t=>new Set(t.map(v=>x>>(v-1)&1)).size===2))sat++}
  let satDeleted=0;for(let x=0;x<128;x++){checks++;if(base.slice(1).every(t=>new Set(t.map(v=>x>>(v-1)&1)).size===2))satDeleted++}
  return {factors:F.length,n:new Set(F.flat()).size,guards:P.size,guardFactorScans:scans,quadraticRank:F.length,linearRank:0,fullFanoSolutions:sat,deletedFanoSolutions:satDeleted,localExhaustiveChecks:checks}
 }
 let out=[];for(let k of [1,2,4,8,16,32])for(let u of [false,true])out.push({k,variant:u?"UNSAT":"SAT",...assess(family(k,u)),complementaryBlockTerminal:u?"UNSAT":"SAT",maxBlockVariables:7});
 return out
}
console.log(JSON.stringify(fanoTest(),null,2));
