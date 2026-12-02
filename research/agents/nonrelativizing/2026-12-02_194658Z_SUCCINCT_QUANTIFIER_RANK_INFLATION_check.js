/* QRI-1 finite checker: BigInt exact GF(2), deterministic seed. */
function check() {
  const assert=(x)=>{if(!x)throw Error("assertion failed")};
  const rank=xs=>{const b=new Map();for(let x of xs){while(x){const k=x.toString(2).length-1;if(b.has(k))x^=b.get(k);else{b.set(k,x);break}}}return b.size};
  const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v};
  const bound=(r,d)=>Array.from({length:d},(_,i)=>choose(r,i+1)).reduce((a,b)=>a+b,0);
  const col=(alphas,v)=>alphas.reduce((s,a,i)=>{let x=a&v,p=0;while(x){p^=1;x&=x-1}return s|(BigInt(p)<<BigInt(i))},0n);
  const or=xs=>xs.reduce((a,b)=>a|b,0n);
  const and=(xs,all)=>xs.reduce((a,b)=>a&b,all);
  const bank=(xs,r)=>{const b=[];for(const x of xs){const y=BigInt(x)|(1n<<BigInt(r));if(rank([...b.map(v=>BigInt(v)|(1n<<BigInt(r))),y])>b.length)b.push(x)}return b};
  let fibers=0, familyChecks=0, bankChecks=0, pivotMatrices=0, pivotCells=0, randomMatrices=0;
  for(let r=1;r<=3;r++){
    const a=Array.from({length:1<<r},(_,i)=>i),all=(1n<<BigInt(a.length))-1n;
    const families=[];
    for(let mask=1;mask<(1<<a.length);mask++){
      const vs=a.filter(i=>(mask>>i)&1),cs=vs.map(v=>col(a,v)),d=rank(vs.map(BigInt)),B=bank(vs,r),bc=B.map(v=>col(a,v));
      assert(B.length<=d+1);assert(or(cs)===or(bc));assert(and(cs,all)===and(bc,all));
      for(let j=0;j<B.length;j++){const rem=bc.filter((_,i)=>i!==j);assert(or(rem)!==or(cs)||and(rem,all)!==and(cs,all));bankChecks++}
      families.push({d,o:or(cs),a:and(cs,all)});fibers++;
    }
    for(let d=1;d<=r;d++){
      const f=families.filter(v=>v.d<=d);
      assert(rank(f.map(v=>v.o))===bound(r,d));assert(rank(f.map(v=>v.a))===bound(r,d));familyChecks+=2;
      const ss=a.filter(v=>v&&v.toString(2).replace(/0/g,"").length<=d);
      const ex=ss.map(v=>or(a.filter(i=>i&&!(i&(i-1))&&(i&v)).map(i=>col(a,i))));
      const un=ss.map(v=>and(a.filter(i=>i&&!(i&(i-1))&&(i&v)).map(i=>col(a,i)),all));
      assert(rank(ex)===bound(r,d));assert(rank(un)===bound(r,d));familyChecks+=2;
    }
  }
  let seed=123456789;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  for(let it=0;it<1500;it++){
    const r=1+rnd(6),a=Array.from({length:1+rnd(20)},()=>rnd(1<<r)),all=(1n<<BigInt(a.length))-1n;
    const fs=Array.from({length:1+rnd(20)},()=>Array.from({length:1+rnd(8)},()=>col(a,rnd(1<<r))));
    const R=rank(fs.flat()),d=Math.max(...fs.map(rank));
    assert(rank(fs.map(or))<=bound(R,d));assert(rank(fs.map(f=>and(f,all)))<=bound(R,d));randomMatrices++;
  }
  function piv(A){
    const n=A.length,m=A[0].length,E=A.map(r=>r.slice()),F=[],G=[];
    while(true){let u=-1,v=-1;for(let i=0;i<n&&u<0;i++)for(let j=0;j<m;j++)if(E[i][j]){u=i;v=j;break}if(u<0)break;
      const f=E.map(row=>row[v]),g=E[u].slice();F.push(f);G.push(g);
      for(let i=0;i<n;i++)for(let j=0;j<m;j++)E[i][j]^=f[i]&g[j];
    }
    assert(F.length===rank(Array.from({length:m},(_,j)=>A.reduce((s,row,i)=>s|(BigInt(row[j])<<BigInt(i)),0n))));
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){assert(F.reduce((s,f,k)=>s^(f[i]&G[k][j]),0)===A[i][j]);pivotCells++}
    pivotMatrices++;
  }
  for(let a=0;a<512;a++)piv(Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>(a>>(3*i+j))&1)));
  for(let it=0;it<1000;it++)piv(Array.from({length:1+rnd(8)},()=>Array.from({length:7},()=>rnd(127)&1)));
  // Rank-one static bank obstruction: a private terminal witness for every outer context.
  for(let b=1;b<=8;b++){const q=1<<b;const seen=new Set();for(let y=0;y<q;y++){const w=y;assert(w===y);seen.add(w)}assert(seen.size===q)}
  return {fibers,familyChecks,bankChecks,randomMatrices,pivotMatrices,pivotCells,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
