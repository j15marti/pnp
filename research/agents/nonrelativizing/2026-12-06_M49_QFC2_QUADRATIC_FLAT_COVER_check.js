// M49-QFC2 finite controls (Node.js, no dependencies).
function check() {
 let tests=0, flats=0, masks=0, thresholds=0;
 const ok=(x)=>{tests++;if(!x)throw Error("failed assertion "+tests)};
 const pop=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};
 const lift=(x,n)=>{let y=x,k=n;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++,k++)y|=(((x>>i)&1)&((x>>j)&1))<<k;return y};
 // Enumerate all linear subspaces by adjoining every possible vector,
 // then enumerate their cosets. Test robust density and exact optimum.
 for(let n=1;n<=3;n++){
  const D=n+n*(n-1)/2,M=1<<D,N=1<<n;
  const graph=new Set(Array.from({length:N},(_,x)=>lift(x,n)));
  const spaces=[[0]],seen=new Set(["0"]), validMasks=new Set();
  for(let i=0;i<spaces.length;i++){
   const U=spaces[i], us=new Set(U);
   for(let v=1;v<M;v++)if(!us.has(v)){
    const V=U.concat(U.map(u=>u^v)).sort((a,b)=>a-b), key=V.join(",");
    if(!seen.has(key)){seen.add(key);spaces.push(V)}
   }
   const done=new Set();
   for(let a=0;a<M;a++)if(!done.has(a)){
    const A=U.map(u=>u^a);A.forEach(x=>done.add(x));flats++;
    const S=A.filter(x=>graph.has(x));
    const proj=new Set(A.map(x=>x&(N-1))), k=Math.log2(proj.size), l=Math.log2(A.length)-k;
    ok(S.length<=proj.size);
    if(l===0)ok(S.length<=k+1);
    if(4*S.length>3*A.length)ok(S.length<=2);
    if(2*S.length>A.length)ok(S.length<=3);
    if(S.length===A.length){
     ok(S.length<=2);
     validMasks.add(S.reduce((v,x)=>v|(1<<(x&(N-1))),0));
    }
   }
  }
  const opt=new Array(1<<N).fill(99);opt[0]=0;
  for(let s=1;s<opt.length;s++){
   for(const a of validMasks)if((s&a)===a)opt[s]=Math.min(opt[s],1+opt[s^a]);
   ok(opt[s]===Math.ceil(pop(s)/2));masks++;
  }
  // 0, unit vectors and weight-two vectors span the full lifted affine hull.
  let piv=Array(D).fill(0),rank=0;
  for(let x=0;x<N;x++)if(pop(x)<=2){let v=lift(x,n);for(let j=D-1;j>=0;j--)if((v>>j)&1){if(piv[j])v^=piv[j];else{piv[j]=v;rank++;break}}}
  ok(rank===D);
 }
 for(let m=1;m<=8;m++)for(let y=0;y<(1<<m);y++)for(let a=0;a<(1<<m);a++){
  const count=pop(y&a);let lo=0,hi=m,calls=0;
  while(lo<hi){const k=Math.floor((lo+hi+1)/2);calls++;if(count>=k)lo=k;else hi=k-1}
  ok(lo===count);ok(calls<=Math.ceil(Math.log2(m+1)));thresholds++;
  ok(Math.ceil(2*count/2)===count);
 }
 return {tests,flats,masks,thresholds};
}
console.log(JSON.stringify(check()));