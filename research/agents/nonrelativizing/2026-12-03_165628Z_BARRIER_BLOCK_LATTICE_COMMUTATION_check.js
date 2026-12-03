// BLC-1 finite checks; Node.js, no dependencies.
function run() {
  let seed=0x1abc8901;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)};
  const bit=(a,i)=>Number((a>>BigInt(i))&1n);
  const ones=n=>(1n<<BigInt(n))-1n;
  const pack=(rows)=>rows.reduce((s,row,i)=>row.reduce((v,b,j)=>v|(BigInt(b)<<BigInt(i*row.length+j)),s),0n);
  const bad=(a,R,C)=>Array.from({length:C},(_,c)=>Array.from({length:R},(_,r)=>bit(a,r*C+c)).some(Boolean)).every(Boolean)&&!Array.from({length:R},(_,r)=>Array.from({length:C},(_,c)=>bit(a,r*C+c)).every(Boolean)).some(Boolean);
  function closure(g,R,C){
    let set=new Set([0n,ones(R*C),...g]), arr=[...set];
    for(let i=0;i<arr.length;i++) for(let j=0;j<=i;j++)for(const v of [arr[i]&arr[j],arr[i]|arr[j]])if(!set.has(v)){set.add(v);arr.push(v)}
    return arr;
  }
  function criterion(g,R,C){
    const ups=Array.from({length:R*C},(_,i)=>Array.from({length:R*C},(_,j)=>g.every(a=>!bit(a,i)||bit(a,j))?1n<<BigInt(j):0n).reduce((a,b)=>a|b,0n));
    function search(c,u){if(c===C)return bad(u,R,C);for(let r=0;r<R;r++)if(search(c+1,u|ups[r*C+c]))return true;return false}
    return search(0,0n);
  }
  function check(g,R,C){if(criterion(g,R,C)!==closure(g,R,C).some(a=>bad(a,R,C)))throw Error('lattice criterion')}
  let general=0,reduction=0,sliceSubsets=0;
  // All families of 2x2 matrices (including empty); then random larger cases.
  for(let f=0;f<65536;f++){check(Array.from({length:16},(_,i)=>i).filter(i=>f&(1<<i)).map(BigInt),2,2);general++}
  for(let i=0;i<1000;i++){let R=2+rnd(3),C=2+rnd(2);let g=Array.from({length:1+rnd(6)},()=>BigInt(rnd(2**(R*C))));check(g,R,C);general++}
  // H(a,b,t), a,b,t each a bit; marker rows 0,1,2 and neutral rows 4,5, unused 3,6,7.
  for(let h=0;h<256;h++){
    const H=(a,b,t)=>(h>>(4*a+2*b+t))&1;
    let g=[];for(let a=0;a<2;a++)for(let t=0;t<2;t++)g.push(pack(Array.from({length:8},(_,r)=>r<2?[Number(r===a),0]:r===4||r===5?[1-H(a,r-4,t),1-H(a,r-4,t)]:[0,0])));
    g.push(pack(Array.from({length:8},(_,r)=>r===2?[0,1]:[0,0])));
    const expected=[0,1].some(a=>[0,1].every(b=>[0,1].some(t=>H(a,b,t))));
    if(criterion(g,8,2)!==expected||closure(g,8,2).some(a=>bad(a,8,2))!==expected)throw Error('Sigma3 reduction');
    reduction++;
  }
  // Explicit-slice lower bound: all proper subsets fail for up to 8 suffix assignments.
  for(let m=1;m<=3;m++){
    let L=2**m,R=L+2,C=2;
    let g=Array.from({length:L},(_,w)=>pack(Array.from({length:R},(_,r)=>r===0?[1,0]:r===1?[0,1]:[Number(r-2!==w),Number(r-2!==w)])));
    for(let f=0;f<2**L;f++){let sub=g.filter((_,w)=>f&(1<<w));if(criterion(sub,R,C)!==(f===2**L-1))throw Error('slice lower bound');sliceSubsets++}
  }
  return {general,reduction,sliceSubsets,discrepancies:0};
}
console.log(run());
