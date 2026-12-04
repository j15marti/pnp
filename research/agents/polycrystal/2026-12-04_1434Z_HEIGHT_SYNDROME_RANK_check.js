function checkRankProjection() {
  const assert=(b,m)=>{if(!b)throw new Error(m)};
  let chainAssignments=0,profileChecks=0,projectionChecks=0,frontierChecks=0,nativeAssignments=0,localChecks=0;
  for(let m=1;m<=7;m++) for(let mode=0;mode<3;mode++){
    const w=Array.from({length:m},(_,i)=>mode===0?1:mode===1?i+1:(i*7+3)%6);
    const R=m+1, best=Array(1<<R).fill(Infinity);
    for(let a=0;a<(1<<(2*m));a++){
      const u=i=>(a>>(2*i))&1,v=i=>(a>>(2*i+1))&1;
      let s=u(0), e=0;
      for(let i=0;i<m;i++)if(!(u(i)|v(i)))e+=w[i];
      for(let i=0;i<m-1;i++)s|=(v(i)^u(i+1))<<(i+1);
      s|=v(m-1)<<m;
      best[s]=Math.min(best[s],e);chainAssignments++;
    }
    const h=(1<<m)-2;
    for(let s=0;s<best.length;s++){assert(best[s]===(s===h?Math.min(...w):0),"chain profile");profileChecks++;}
  }
  const cache=new Map();
  function subspaces(R){
    if(cache.has(R))return cache.get(R);
    let seen=new Map([["0",[0]]]), queue=[[0]];
    for(let i=0;i<queue.length;i++){
      const K=queue[i], members=new Set(K);
      for(let a=1;a<(1<<R);a++)if(!members.has(a)){
        const H=K.concat(K.map(v=>v^a)).sort((x,y)=>x-y), key=H.join(",");
        if(!seen.has(key)){seen.set(key,H);queue.push(H);}
      }
    }
    cache.set(R,queue);return queue;
  }
  for(const widths of [[2],[3],[4],[2,2],[2,3],[3,2],[2,4],[4,2],[3,3],[2,2,2]]){
    const t=widths.length,R=widths.reduce((a,b)=>a+b,0);
    for(let mode=0;mode<3;mode++){
      const w=widths.map((_,i)=>mode===0?1:mode===1?2*i+1:5-i);
      const frontier=Array(R+1).fill(-1), predicted=Array(R+1).fill(0);
      for(let J=0;J<(1<<t);J++){
        let size=0,energy=0;
        for(let i=0;i<t;i++)if(J>>i&1){size+=widths[i];energy+=w[i];}
        for(let k=size;k<=R;k++)predicted[k]=Math.max(predicted[k],energy);
      }
      for(const K of subspaces(R)){
        const rank=R-Math.log2(K.length);
        let opt=Infinity;
        for(const z of K){
          let cost=0,off=0;
          for(let i=0;i<t;i++){if(!((z>>off)&((1<<widths[i])-1)))cost+=w[i];off+=widths[i];}
          opt=Math.min(opt,cost);
        }
        assert(opt<=predicted[rank],"projection upper bound");
        frontier[rank]=Math.max(frontier[rank],opt);projectionChecks++;
      }
      for(let k=0;k<=R;k++){assert(frontier[k]===predicted[k],"exact rank frontier");frontierChecks++;}
    }
  }
  for(let x=1;x<=5;x++)for(let p=1;p<=x;p++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){
    const native=(p>a||p>b)&&(p<a||p<b);
    assert(native===((a<p&&b>p)||(b<p&&a>p)),"strict opposite signs");localChecks++;
  }
  // Full native enumeration for one factor. Boolean labels u,v,y,z have two rails each.
  // Hard opposite rails and units u=v=0. Soft clause u OR v.
  const M=2, C=[];
  const T=i=>1+2*i,F=i=>2+2*i;
  for(let i=0;i<4;i++){C.push([0,T(i),F(i),M],[1,T(i),F(i),M]);}
  C.push([1,F(0),T(2),M],[1,F(0),F(2),M],[1,F(1),T(3),M],[1,F(1),F(3),M]);
  C.push([1,T(0),T(1),1]);
  for(let x=1;x<=3;x++){
    let best=Infinity;
    for(let j=0;j<x**9;j++){
      let a=j;const v=Array.from({length:9},()=>{const b=1+a%x;a=Math.floor(a/x);return b;});
      let e=0;
      for(const [d,b,c,w] of C){const sat=d?(v[0]<v[b]||v[0]<v[c]):(v[0]>v[b]||v[0]>v[c]);if(!sat)e+=w;}
      best=Math.min(best,e);nativeAssignments++;
    }
    assert(x===3?best===1:best>=M,"native weighted minimum");
  }
  return {chainAssignments,profileChecks,projectionChecks,frontierChecks,nativeAssignments,localChecks,subspaceCounts:Object.fromEntries([...cache].map(([r,k])=>[r,k.length])),discrepancies:0};
}
console.log(JSON.stringify(checkRankProjection(),null,2));
