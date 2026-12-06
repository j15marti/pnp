/* M49-WPC: finite weighted path and grouping consistency checks. */
function runChecks(){
  let counts={group:0,moment:0,path:0,complete:0};
  const assert=(x,k)=>{if(!x)throw Error("failure "+k);counts[k]++};
  const sum=(a,k=1)=>a.reduce((s,x)=>s+x.w**k,0);
  function group(a,h){
    let out=[],part=[],s=0;
    for(const x of a){
      if(2*x.w>h)throw Error("oversize");
      part.push(x);s+=x.w;
      if(2*s>=h){out.push(part.reduce((p,q)=>q.w<p.w?q:p));part=[];s=0}
    }
    return out;
  }
  function gaps(old,coarse,h,T){
    const ends=[0,...coarse.map(x=>x.t),T];
    for(let i=1;i<ends.length;i++)
      assert(sum(old.filter(x=>ends[i-1]<x.t&&x.t<ends[i]))<=2*h,"group");
  }
  function dp(w,T,h,k){
    let D=Array(T+1).fill(Infinity),prev=Array(T+1).fill(-1),q=[0],front=0;D[0]=0;
    for(let t=1;t<=T;t++){
      while(q[front]<t-2*h)front++;
      const s=q[front];D[t]=D[s]+(t===T?0:w[t]**k);prev[t]=s;
      while(q.length>front&&D[q[q.length-1]]>=D[t])q.pop();
      q.push(t);
    }
    let a=[];for(let t=prev[T];t>0;t=prev[t])a.push({t,w:w[t]});
    return {cost:D[T],a:a.reverse()};
  }
  function brute(w,T,h,k){
    let best=Infinity;
    for(let mask=0;mask<2**(T-1);mask++){
      let p=0,c=0,ok=true;
      for(let t=1;t<=T;t++)if(t===T||(mask&(1<<(t-1)))){
        if(t-p>2*h){ok=false;break}
        if(t<T)c+=w[t]**k;p=t;
      }
      if(ok)best=Math.min(best,c)
    }
    return best
  }
  for(let m=0;m<=7;m++)for(let code=0;code<3**m;code++){
    let a=[],v=code;for(let i=0;i<m;i++){a.push({t:i+1,w:1+v%3});v=Math.floor(v/3)}
    let T=m+1,w=[0,...a.map(x=>x.w),0];
    for(let h=2;h<=8;h+=2){
      if(a.every(x=>2*x.w<=h)){
        let b=group(a,h);gaps(a,b,h,T);
        for(let k=1;k<=4;k++)assert(h*sum(b,k)<=2*sum(a,k+1),"moment");
      }
      for(let d=1;d<=4;d++){
        let p=dp(w,T,h,d);
        assert(p.cost===brute(w,T,h,d),"path");
        let ends=[0,...p.a.map(x=>x.t),T];
        assert(ends.slice(1).every((t,i)=>t-ends[i]<=2*h)&&sum(p.a,d)===p.cost,"path");
        if(p.cost<=h**d/2**(d+2)){
          let b=p.a;
          assert(b.every(x=>2*x.w<=h),"complete");
          for(let j=1;j<d;j++){let c=group(b,h);gaps(b,c,h,T);b=c}
          assert(sum(b)<=h,"complete");
        }
      }
    }
  }
  // Long weighted profiles for nonvacuous multilevel compression.
  let seed=1729;
  for(let trial=0;trial<300;trial++){
    const h=64+2*(trial%20),T=1000+trial;
    let a=Array.from({length:T-1},(_,i)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return {t:i+1,w:1+seed%Math.floor(h/2)}});
    for(let d=1;d<=4;d++){
      let b=a;
      for(let j=1;j<d;j++){
        let c=group(b,h);
        for(let k=1;k<=d-j;k++)assert(h*sum(c,k)<=2*sum(b,k+1),"moment");
        // Linear scan over skipped points
        let cursor=0,total=0;
        for(let x of [...c,{t:T}]){
          total=0;while(cursor<b.length&&b[cursor].t<x.t)total+=b[cursor++].w;
          assert(total<=2*h,"group");if(cursor<b.length&&b[cursor].t===x.t)cursor++;
        }
        b=c;
      }
      assert(sum(b)*h**(d-1)<=2**(d-1)*sum(a,d),"complete");
    }
  }
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
const result=runChecks();
console.log(JSON.stringify(result));
