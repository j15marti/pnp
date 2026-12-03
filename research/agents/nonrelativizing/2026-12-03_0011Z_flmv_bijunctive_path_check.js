"use strict";
function check() {
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const lit=(a,l)=>((a>>(l>>1))&1)===(l&1);
  const vals=(mask,n)=>Array.from({length:1<<n},(_,a)=>a).filter(a=>mask&(1<<a));
  function edges(mask,n) {
    const a=vals(mask,n);
    return Array.from({length:2*n},(_,u)=>Array.from({length:2*n},(_,v)=>u===v||a.every(x=>!lit(x,u)||lit(x,v))));
  }
  function closure(E) {let M=E.map(row=>row.slice());for(let k=0;k<M.length;k++)for(let i=0;i<M.length;i++)for(let j=0;j<M.length;j++)M[i][j] ||= M[i][k]&&M[k][j];return M;}
  function intersectionGraph(masks,n){const E=edges((1<<(1<<n))-1,n);for(const mask of masks){const B=edges(mask,n);for(let i=0;i<2*n;i++)for(let j=0;j<2*n;j++)E[i][j] ||= B[i][j];}return E;}
  function unsat(E){let M=closure(E);return M.some((row,i)=>row[i^1]&&M[i^1][i]);}
  function reconstruct(E,n){let mask=0;for(let a=0;a<1<<n;a++){if(E.every((row,u)=>row.every((e,v)=>!e||!lit(a,u)||lit(a,v))))mask|=1<<a;}return mask;}
  function majorityClosed(mask,n){const A=vals(mask,n);return A.every(a=>A.every(b=>A.every(c=>mask&(1<<((a&b)|(b&c)|(c&a))))));}
  let relationCount=0,pairCount=0,guardCount=0,gameCount=0,chainCount=0,bij=[];
  for(let mask=0;mask<256;mask++){const exact=reconstruct(edges(mask,3),3)===mask;assert(exact===majorityClosed(mask,3),"majority equivalence");relationCount++;if(exact)bij.push(mask);}
  for(let a of bij)for(let b of bij){let E=intersectionGraph([a,b],3);assert(unsat(E)===((a&b)===0),"pair intersection");pairCount++;
    let sat=false;for(let g=0;g<2;g++){const cell=Array.from({length:8},(_,x)=>x).reduce((m,x)=>m|(((x&1)===g)?1<<x:0),0);sat ||= !unsat(intersectionGraph([a&cell,b&cell],3));}
    assert(sat===((a&b)!==0),"guarded intersection");guardCount++;
  }
  // Exact alternating game for a walk of length <= b^r with identity padding:
  // existential intermediate vertices, universal choice of one consecutive pair.
  function game(E,u,v,b,r,memo){const key=[u,v,r].join(",");if(memo.has(key))return memo.get(key);if(r===0)return u===v||E[u][v];
    function choose(last,left){if(left===1)return game(E,last,v,b,r-1,memo);for(let w=0;w<E.length;w++)if(game(E,last,w,b,r-1,memo)&&choose(w,left-1))return true;return false;}
    const res=choose(u,b);memo.set(key,res);return res;
  }
  for(let mask=0;mask<64;mask++){let k=0;const E=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j||Boolean(mask&(1<<k++))));
    // Independent Boolean DP for all paths of length at most b^r.
    for(let b of [2,3])for(let r of [1,2,3]){const memo=new Map();for(let u=0;u<3;u++)for(let v=0;v<3;v++){let reach=Array.from({length:3},(_,i)=>i===u);for(let t=0;t<b**r;t++)reach=reach.map((_,j)=>reach.some((ok,i)=>ok&&E[i][j]));assert(game(E,u,v,b,r,memo)===reach[v],"path game");gameCount++;}}
  }
  for(let n=2;n<=12;n++){const C=[a=>Boolean(a&1),...Array.from({length:n-1},(_,i)=>a=>!(a&(1<<i))||Boolean(a&(1<<(i+1)))),a=>!(a&(1<<(n-1)))];const sat=skip=>Array.from({length:1<<n},(_,a)=>a).some(a=>C.every((c,i)=>i===skip||c(a)));assert(!sat(-1),"chain unsat");for(let j=0;j<C.length;j++){assert(sat(j),"chain minimal");chainCount++;}}
  const even=Array.from({length:8},(_,a)=>a).filter(a=>((a&1)+((a>>1)&1)+((a>>2)&1))%2===0).reduce((m,a)=>m|(1<<a),0);
  const odd=255^even;assert((even&odd)===0&&!unsat(intersectionGraph([even,odd],3)),"parity falsifier");
  return {relationCount,bijunctiveRelations:bij.length,pairCount,guardCount,gameCount,chainCount,parityFalsePositive:1,unexpectedDiscrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
