function checker(){
 const bits=[0,1], ops=[0,1,2], tuples=(a,n)=>n===0?[[]]:tuples(a,n-1).flatMap(t=>a.map(x=>[...t,x]));
 const apply=(r,t)=>r.map((o,i)=>o===0?Math.min(...t.map(x=>x[i])):o===1?Math.max(...t.map(x=>x[i])):Number(t.reduce((s,x)=>s+x[i],0)>=2));
 const key=t=>t.join("");
 const R=tuples(bits,3).map(([x,y,w])=>[x,y,x&y,w,(x&y)|w]);
 const A=R[2],B=R[5],C=R[6], W=[A,B,C];
 const rset=new Set(R.map(key)); let gateChecks=0, tripleChecks=0, roleChecks=0, residualChecks=0, clauseChecks=0;
 function assert(b){if(!b)throw Error("assertion");}
 for(const gate of ["AND","OR","XOR"]){
   const G=tuples(bits,2).map(([x,y])=>[x,y,gate==="AND"?x&y:gate==="OR"?x|y:x^y]), S=new Set(G.map(key)), good=[];
   for(const r of tuples(ops,3)){let ok=true;for(const u of G)for(const v of G)for(const w of G){gateChecks++;if(!S.has(key(apply(r,[u,v,w]))))ok=false;}if(ok)good.push(key(r));}
   assert(JSON.stringify(good)===JSON.stringify(gate==="AND"?["000"]:gate==="OR"?["111"]:[]));
 }
 for(const r of tuples(ops,5)){
   roleChecks++;
   let bad=false;
   for(const u of W)for(const v of W)for(const w of W){tripleChecks++;if(!rset.has(key(apply(r,[u,v,w]))))bad=true;}
   assert(bad);
 }
 // Exact CNF for AND/OR after fixing z; use all assignments to remaining 4 wires.
 for(const z of bits)for(const [x,y,w,t] of tuples(bits,4)){
   const formula=z===0?(!(x&&y)&&w===t):Boolean(x&&y&&t);
   assert(Boolean(formula)===((x&y)===z&&(z|w)===t));residualChecks++;
 }
 // Verify q-Horn ternary closure for every non-tautological clause on 3 variables
 // and every role whose rounded literal weights sum to at most one.
 for(const signs of tuples([-1,0,1],3)){
   const sat=x=>signs.some((s,i)=>s!==0&&x[i]===(s===1?1:0));
   const models=tuples(bits,3).filter(sat);
   for(const r of tuples(ops,3)){
     let weight=0;for(let i=0;i<3;i++)if(signs[i]){let v=r[i]===0?1:r[i]===1?0:.5;weight+=signs[i]===1?v:1-v;}
     if(weight>1)continue;
     for(const x of models)for(const y of models)for(const z of models){clauseChecks++;assert(sat(apply(r,[x,y,z])));}
   }
 }
 return {gateChecks,roleChecks,tripleChecks,residualChecks,clauseChecks,discrepancies:0};
}
console.log(JSON.stringify(checker()));
