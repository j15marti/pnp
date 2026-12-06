/* M49-FLT scalar frontier checker */
const run = function(){
  function rank(xs){let piv=new Map;for(let x of xs){while(x){let p=x.toString(2).length-1;if(piv.has(p))x^=piv.get(p);else{piv.set(p,x);break}}}return piv.size}
  let cases=0,masked=0;
  for(let n=1;n<=40;n++)for(let K=1;K<=n;K++){
    let gates=[],outs=[];
    // Partition n bits into K nonempty groups; first group has n-K+1 bits.
    let prev=[1n,0n],G=n-K;
    for(let i=1;i<=G;i++){gates.push([prev,[1n<<BigInt(i),0n]]);prev=[0n,1n<<BigInt(i-1)]}
    outs.push(prev);for(let i=G+1;i<n;i++)outs.push([1n<<BigInt(i),0n]);
    let rows=gates.flat().concat(outs);
    function col(t,i){return rows.reduce((s,row,j)=>s|(((row[t]>>BigInt(i))&1n)<<BigInt(j)),0n)}
    let A=Array.from({length:n},(_,i)=>col(0,i)),C=Array.from({length:G},(_,i)=>col(1,i));
    let h=rank(A.concat(C))-rank(A), k=rank(A.concat(C).map(c=>c>>BigInt(2*G)));
    if(h!==n-K||k!==K)throw Error("AND tight frontier");
    cases++;
    for(let e=0;e<=3;e++){let total=n+e, M=1n<<BigInt(e);
      if((M<<BigInt(k+h))<(1n<<BigInt(total)))throw Error("dummy mask bound");
      masked++;
    }
  }
  return {tightANDcases:cases,dummyMaskChecks:masked}
};
console.log(JSON.stringify(run(),null,2));
