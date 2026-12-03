'use strict';
function check() {
  let count={metrics:0,pairIdentities:0,matchedObjectives:0,traceIdentities:0,freeAccessCeilings:0,rectangles:0};
  function ok(x,s){if(!x)throw Error(s)}
  function cuts(N,ds) {
    let out=[];
    for(let l=1;l<=N-2;l++) {
      let w=ds[l-1]-ds[l]; if(!w)continue;
      for(let a=2-l;a<=N;a++)out.push([a,a+l-1,w]); // weights doubled
    }
    for(let j=1;j<N;j++)out.push([1,j,2*ds[N-2]]);
    return out;
  }
  function dist(C,i,j){let v=0;for(let [a,b,w] of C)if((a<=i&&i<=b)!==(a<=j&&j<=b))v+=w;return v}
  let seed=615773;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function test(N,ds){
    let f=[0]; for(let d of ds)f.push(f.at(-1)+d);
    let C=cuts(N,ds);count.metrics++;
    for(let i=1;i<=N;i++)for(let j=i;j<=N;j++){ok(dist(C,i,j)===2*f[j-i],"pair");count.pairIdentities++}
    let p=Array.from({length:N},(_,i)=>i+1);for(let i=N-1;i>0;i--){let j=rnd(i+1);[p[i],p[j]]=[p[j],p[i]]}
    let pairs=[];for(let i=1;i<N;i+=2)pairs.push([p[i-1],p[i]]);
    let obj=0;for(let [a,b,w] of C){let q=pairs.filter(([i,j])=>(a<=i&&i<=b)!==(a<=j&&j<=b)).length;obj+=w*q}
    ok(obj===2*pairs.reduce((v,[i,j])=>v+f[Math.abs(i-j)],0),"objective");count.matchedObjectives++;
    let trace=Array.from({length:15},()=>[1+rnd(N),1+rnd(N),1+rnd(30)]);
    let actual=trace.reduce((v,[i,j,s])=>v+2*s*f[Math.abs(i-j)],0),reconstructed=0;
    for(let [a,b,w] of C)reconstructed+=w*trace.reduce((v,[i,j,s])=>v+(((a<=i&&i<=b)!==(a<=j&&j<=b))?s:0),0);
    ok(actual===reconstructed,"trace");count.traceIdentities++;
  }
  function rec(N,ds,max){if(ds.length===N-1){test(N,ds);return}for(let d=0;d<=max;d++)rec(N,[...ds,d],d)}
  for(let N=2;N<=8;N++)rec(N,[],4);
  for(let N=2;N<=16;N++)for(let trial=0;trial<100;trial++){
    let C=[];for(let k=0;k<40;k++){let mask=Array.from({length:N},()=>rnd(31)%2),w=1+rnd(20);C.push([mask,w])}
    let B=0;for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)B=Math.max(B,C.reduce((s,[a,w])=>s+(a[i]!==a[j]?w:0),0));
    let objective=C.reduce((s,[a,w])=>{let k=a.reduce((u,v)=>u+v,0);return s+w*Math.min(k,N-k)},0);
    ok(objective<=B*(N-1),"free ceiling");count.freeAccessCeilings++;
  }
  for(let q=1;q<=3;q++){
    let D=2**q;for(let A=0;A<2**D;A++)for(let B=0;B<2**D;B++){
      let sum=0,a=0,b=0;for(let i=0;i<D;i++)if((A>>i)&1){a++;for(let j=0;j<D;j++)if((B>>j)&1){let v=i&j,par=0;while(v){par^=v&1;v>>=1}sum+=par?-1:1}}
      for(let j=0;j<D;j++)if((B>>j)&1)b++;
      ok(sum*sum<=D*a*b,"rectangle");count.rectangles++;
    }
  }
  return count;
}
console.log(JSON.stringify(check(),null,2));
