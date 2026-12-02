function check(){
  function networkSort(items){
    const m=items.length;let n=1;while(n<m)n*=2;
    const a=items.slice();while(a.length<n)a.push([1e9,2]);
    const gt=(x,y)=>x[0]>y[0]||(x[0]===y[0]&&x[1]>y[1]);
    for(let k=2;k<=n;k*=2)for(let j=k>>1;j>0;j>>=1)for(let i=0;i<n;i++){
      const l=i^j;if(l<=i)continue;
      const asc=(i&k)===0;
      if(asc?gt(a[i],a[l]):gt(a[l],a[i]))[a[i],a[l]]=[a[l],a[i]];
    }
    return a;
  }
  function join(A,P){
    const records=networkSort([...A.map(x=>[x,0]),...P.map(x=>[x,1])]);
    let last=-1,seen=false;
    for(const [key,tag] of records){
      if(key!==last){seen=false;last=key}
      if(tag===0)seen=true;
      if(tag===1&&!seen)return false;
    }
    return true;
  }
  let membership=0,endpoint=0;
  for(let mask=0;mask<16;mask++){
    const A=[0,1,2,3].filter(x=>mask>>x&1);
    for(let len=0;len<=4;len++)for(let code=0;code<4**len;code++){
      const P=Array.from({length:len},(_,i)=>code>>(2*i)&3);
      if(join(A,P)!==P.every(x=>A.includes(x)))throw Error("join mismatch");
      membership++;
    }
  }
  let seed=20261202;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  for(let test=0;test<160;test++){
    const w=4,K=1+rand(4),q=1+rand(4);
    const rel=Array.from({length:q},()=>Array.from({length:w},()=>Array.from({length:w},()=>rand(2))));
    const A=[0,1,2,3].filter(()=>rand(2)).slice(0,K);
    let states=A.slice(),overflow=false;
    for(const r of rel){states=[0,1,2,3].filter(t=>states.some(s=>r[s][t]));overflow ||= states.length>K;}
    // Enumerate all paths starting at each state, then check start membership using the join.
    let paths=Array.from({length:w},(_,i)=>[i]);let overQuery=false;
    for(const r of rel){
      paths=paths.flatMap(p=>[0,1,2,3].filter(t=>r[p.at(-1)][t]).map(t=>[...p,t]));
      const byEnd=new Map();
      for(const p of paths)if(join(A,[p[0]])&&!byEnd.has(p.at(-1)))byEnd.set(p.at(-1),p);
      if(byEnd.size>K){const chosen=[...byEnd.values()].slice(0,K+1);if(!join(A,chosen.map(p=>p[0])))throw Error("overflow join");overQuery=true;}
    }
    for(let mask=0;mask<16;mask++){
      const B=[0,1,2,3].filter(x=>mask>>x&1);if(B.length>K)continue;
      const chosen=B.map(t=>paths.find(p=>p.at(-1)===t&&join(A,[p[0]])));
      const cover=chosen.every(Boolean)&&join(A,chosen.map(p=>p[0]));
      const missing=paths.some(p=>join(A,[p[0]])&&!join(B,[p.at(-1)]));
      const actual=!overflow&&B.length===states.length&&B.every(x=>states.includes(x));
      if((!overQuery&&cover&&!missing)!==actual||overQuery!==overflow)throw Error("endpoint mismatch");
      endpoint++;
    }
  }
  let grid=0;
  for(const p of [1,2,4,8,16])for(const r of [1,2,5,9])for(const tau of [0,1,4,8])for(const k of [0,.1,.2])for(const s of [0,.05,.2]){
    const l=s+.03, a=.1, d=k+s;
    const z=Math.max(a,d,p*(k+l),(tau+r*d+k+l)/(r+1/p));
    const chi=Math.max(0,Math.min(tau,tau-r*(z-d)));
    const val=Math.max(a,d+(tau-chi)/r,p*(k+chi+l));
    if(Math.abs(val-z)>1e-9)throw Error("optimization mismatch");grid++;
  }
  return {membership,endpoint,grid,discrepancies:0};
}
console.log(JSON.stringify(check()));
