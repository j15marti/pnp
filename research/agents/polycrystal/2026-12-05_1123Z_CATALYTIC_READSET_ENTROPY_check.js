// ARH-1/2 finite mathematical controls. Run: node this_file.js
console.log(JSON.stringify((function check() {
  let seed=176345; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const pop=x=>{let p=0;while(x){x&=x-1;p++}return p};
  const choose=(n,q)=>{let s=1,c=1;for(let i=1;i<=q;i++){c=c*(n-i+1)/i;s+=c}return Math.round(s)};
  const rank=rows=>{let b=[];for(let v of rows){while(v){let i=31-Math.clz32(v);if(b[i])v^=b[i];else{b[i]=v;break}}}return b.filter(Boolean).length};
  const split=mask=>{let a=[];for(let i=0;i<30;i++)if(mask&(1<<i))a.push(i);return a};
  const embed=(v,I)=>I.reduce((s,i,j)=>s|(((v>>j)&1)<<i),0);
  let counts={instances:0,stateSetGroups:0,positiveOverlapGroups:0,ambiguousStates:0,weightedFibers:0,probeBounds:0,optimalTreeNodes:0,selectorChecks:0};
  for(let t=0;t<120;t++){
    const n=5+rand(3), k=2+rand(n-3), C=2, e=t%2, B=e?2:1, s=1+rand(3), full=(1<<n)-1;
    let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(2))edges.push([i,j]);
    const f=x=>edges.reduce((v,[i,j])=>v^(((x>>i)&1)&((x>>j)&1)),0);
    let groups=new Map(), states=new Map();
    // Adaptive first-read order determined only by prior observed answers and U.
    function prefix(x,u){
      let S=0, h=u+17*t;
      for(let j=0;j<k;j++){
        let avail=split(full^S),i=avail[(h>>>0)%avail.length];S|=1<<i;
        h=(Math.imul(h,1103515245)+12345+((x>>i)&1)*137+i*13)>>>0;
      }
      let z=((e?u&2:u)<<s)|(h&((1<<s)-1));
      return [S,z];
    }
    for(let x=0;x<=full;x++)for(let u=0;u<4;u++){
      let [S,z]=prefix(x,u), key=z+":"+S;
      if(!groups.has(key))groups.set(key,{S,z,weights:new Map()});
      let g=groups.get(key);g.weights.set(x&S,(g.weights.get(x&S)||0)+1);
      if(!states.has(z))states.set(z,new Set());states.get(z).add(S);
    }
    for(const sets of states.values())if(sets.size>1)counts.ambiguousStates++;
    for(const g of groups.values()){
      counts.stateSetGroups++;let {S,z,weights}=g, I=split(S), J=split(full^S), mult=1<<(n-k);
      let w=Array(1<<k).fill(0);
      for(let a=0;a<(1<<k);a++){
        let v=weights.get(embed(a,I))||0;
        if(v%mult||v/mult>B)throw Error("cylinder or restoration multiplicity");
        w[a]=v/mult;counts.weightedFibers++;
      }
      let r=rank(I.map(i=>J.reduce((v,j,l)=>v|((edges.some(([a,b])=>(a===i&&b===j)||(b===i&&a===j))?1:0)<<l),0)));
      if(r)counts.positiveOverlapGroups++;
      let totals=Array(k+1).fill(0);
      for(let b=0;b<mult;b++){
        let y=embed(b,J), labels=w.map((_,a)=>f(embed(a,I)|y)), memo=new Map();
        function opt(mask,val,q){
          let key=mask+":"+val+":"+q;
          if(memo.has(key))return memo.get(key);
          counts.optimalTreeNodes++;
          let w0=0,w1=0;for(let a=0;a<w.length;a++)if((a&mask)===val){if(labels[a])w1+=w[a];else w0+=w[a]}
          let out=0;
          if(!w0||!w1)out=w0+w1;
          else if(q)for(let i=0;i<k;i++)if(!(mask&(1<<i)))out=Math.max(out,opt(mask|1<<i,val,q-1)+opt(mask|1<<i,val|1<<i,q-1));
          memo.set(key,out);return out;
        }
        for(let q=0;q<=k;q++)totals[q]+=opt(0,0,q);
      }
      for(let q=0;q<=k;q++){
        if(totals[q]>B*choose(k,q)*2**(n-r))throw Error("per-state/set Fourier bound");
        counts.probeBounds++;
      }
    }
    counts.instances++;
  }
  // Read-once selector counterexample: uniform accumulator independent of the selected set.
  for(let m=1;m<=5;m++){
    let hist=Array.from({length:1<<m},()=>[0,0]);
    for(let x=0;x<(1<<(3*m));x++){
      let acc=0, sel=0;
      for(let i=0;i<m;i++){let si=(x>>(3*i))&1;sel|=si<<i;acc^=(x>>(3*i+1+si))&1}
      hist[sel][acc]++;counts.selectorChecks++;
    }
    for(let a of hist)if(a[0]!==a[1]||a[0]!==2**(2*m-1))throw Error("selector distribution");
  }
  return counts;
})(),null,2));
