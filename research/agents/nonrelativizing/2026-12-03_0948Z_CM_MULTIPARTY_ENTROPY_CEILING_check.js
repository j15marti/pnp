function checkMPC(){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const rank=vs=>{let b=[];for(let v of vs){while(v){let j=31-Math.clz32(v);if(b[j])v^=b[j];else{b[j]=v;break}}}return b.filter(Boolean).length};
 const partitions=n=>{let out=[];function rec(i,a){if(i===n){out.push(a.slice());return}for(let j=0;j<a.length;j++){a[j]|=1<<i;rec(i+1,a);a[j]^=1<<i}a.push(1<<i);rec(i+1,a);a.pop()}rec(0,[]);return out};
 let stats={matrices:0,partitionChecks:0,uniformFiberChecks:0,pairCapacityChecks:0,hybridChecks:0,conditionalChecks:0,parityControls:0};
 let seed=20261203; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 function test(cols,ps){let n=cols.length,N=1<<n,full=N-1,r=rank(cols);
  let syn=Array(N).fill(0);for(let x=1;x<N;x++){let low=x&-x;syn[x]=syn[x^low]^cols[31-Math.clz32(low)]}
  let C=Array.from({length:N},(_,x)=>x).filter(x=>syn[x]===0);
  check(C.length===2**(n-r),"code size");stats.matrices++;
  const rs=A=>rank(cols.filter((_,j)=>A&(1<<j)));
  const get=P=>C.map(x=>P.map(A=>syn[x&A]).join(","));
  for(let P of ps){let R=P.reduce((z,A)=>z+rs(A),0)-r;
    let vals=get(P),freq=new Map();for(let y of vals)freq.set(y,(freq.get(y)||0)+1);
    check(freq.size===2**R,"rank count");stats.partitionChecks++;
    for(let f of freq.values()){check(f===C.length/freq.size,"fiber");stats.uniformFiberChecks++}
    let sizes=P.map(pc),m=Math.max(...sizes),pairs=(n*n-sizes.reduce((z,s)=>z+s*s,0))/2;
    check(R<=n-m && n*R<=2*pairs,"packing");stats.pairCapacityChecks++;
    // Same vector: every local block can be replaced independently.
    for(let i=0;i<C.length;i++)for(let j=i;j<C.length;j++)if(vals[i]===vals[j])for(let A of P){
       check(syn[(C[i]&A)|(C[j]&(full^A))]===0,"hybrid");stats.hybridChecks++;
    }
  }
  // Conditional rank under arbitrary nonnested fixed observation sequences.
  for(let trial=0;trial<3;trial++){
    let prev=C.map(()=>""),oldRank=0;
    for(let step=0;step<5;step++){let P=ps[rnd()%ps.length],next=get(P);
      let joint=prev.map((x,i)=>x+";"+next[i]);let groups=new Map();
      for(let i=0;i<C.length;i++){if(!groups.has(prev[i]))groups.set(prev[i],new Set());groups.get(prev[i]).add(next[i])}
      let newRank=Math.log2(new Set(joint).size);check(Number.isInteger(newRank)&&newRank>=oldRank&&newRank<=n-r,"joint rank");
      for(let v of groups.values())check(v.size===2**(newRank-oldRank),"conditional fibers");
      stats.conditionalChecks++;prev=joint;oldRank=newRank;
    }
  }
 }
 for(let n=2;n<=4;n++){let ps=partitions(n);for(let v=0;v<4**n;v++)test(Array.from({length:n},(_,j)=>(v>>(2*j))&3),ps)}
 for(let n=5;n<=7;n++){let all=partitions(n);for(let trial=0;trial<60;trial++){let cols=Array.from({length:n},()=>rnd()>>>28);let ps=Array.from({length:16},()=>all[rnd()%all.length]);test(cols,ps)}}
 for(let n=2;n<=100;n++){let R=n-1,pairs=n*(n-1)/2;check(n*R===2*pairs,"sharp parity control");stats.parityControls++}
 return stats;
}
console.log(JSON.stringify(checkMPC(),null,2));
