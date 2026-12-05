// SFP finite checker. node <this-file>; no dependencies.
const assert=require("node:assert/strict");
let pairs=0,sccChecks=0,edgeChecks=0,bruteChecks=0;
function formula(q,f,start,pred,H,i){
  const z=q*(H+1), nv=z+1, clauses=[[start+1,start+1],[-(z+1),-(z+1)]];
  for(let j=0;j<H;j++)for(let c=0;c<q;c++)clauses.push([-(j*q+c+1),(j+1)*q+f[c]+1]);
  for(let c=0;c<q;c++)if(((pred>>c)&1)===i)clauses.push([-(H*q+c+1),z+1]);
  return {nv,clauses};
}
function unsat(nv,clauses){
  const a=Array.from({length:2*nv},()=>[]);
  const id=l=>2*(Math.abs(l)-1)+(l<0?1:0);
  for(const [l,r] of clauses){a[id(-l)].push(id(r));a[id(-r)].push(id(l));}
  function reach(u,v){const stack=[u], seen=new Set(stack);while(stack.length){const x=stack.pop();if(x===v)return true;for(const y of a[x])if(!seen.has(y)){seen.add(y);stack.push(y);}}return false;}
  for(let i=0;i<2*nv;i+=2)if(reach(i,i+1)&&reach(i+1,i))return true;return false;
}
function brute(nv,clauses){for(let mask=0;mask<2**nv;mask++){const val=l=>!!((mask>>(Math.abs(l)-1))&1)===(l>0);if(clauses.every(([l,r])=>val(l)||val(r)))return false;}return true;}
for(const q of [2,3])for(let fcode=0;fcode<q**q;fcode++){
  const f=Array.from({length:q},(_,j)=>Math.floor(fcode/q**j)%q);
  for(let start=0;start<q;start++)for(let pred=0;pred<2**q;pred++)for(let H=0;H<=3;H++){
    let c=start;const mandatory=[];for(let j=0;j<H;j++){mandatory.push([-(j*q+c+1),(j+1)*q+f[c]+1]);c=f[c];}
    mandatory.push([-(H*q+c+1),q*(H+1)+1]);
    const bit=(pred>>c)&1;pairs++;
    for(const i of [0,1]){
      const {nv,clauses}=formula(q,f,start,pred,H,i);
      assert.equal(unsat(nv,clauses),i===bit);sccChecks++;
      if(q===2){assert.equal(brute(nv,clauses),i===bit);bruteChecks++;}
      if(i===bit)for(const e of mandatory){
        const k=clauses.findIndex(c=>c[0]===e[0]&&c[1]===e[1]);assert.ok(k>=0);
        assert.equal(unsat(nv,clauses.filter((_,j)=>j!==k)),false);edgeChecks++;
      }
    }
  }
}
console.log(JSON.stringify({pairs,sccChecks,edgeChecks,bruteChecks,discrepancies:0}));