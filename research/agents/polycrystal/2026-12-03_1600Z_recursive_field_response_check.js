function main(){
  let seed=1932026; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
  const assert=(b,s)=>{if(!b)throw Error(s)};
  const prime=L=>{for(let p=Math.max(3,2*L+1);;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0){ok=false;break;}if(ok)return p;}};
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  const range=n=>Array.from({length:n},(_,i)=>i);
  function solve(J,blocks,verify=false){
    const n=J.length,L=Math.max(...J.map(row=>row.reduce((s,x)=>s+Math.abs(x),0))),p=prime(L);
    const mod=x=>((x%p)+p)%p; const inv=x=>{let y=1,e=p-2;while(e){if(e%2)y=mod(y*x);x=mod(x*x);e=Math.floor(e/2);}return y;};
    let stats={nodes:0,maxRank:0,maxFields:0,maxBank:0,pairCandidates:0,fieldCandidateChecks:0,fieldTransitions:0,verifiedResponses:0};
    const energy=(A,s)=>{let e=0;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)e+=J[A[i]][A[j]]*s[i]*s[j];return e;};
    function brute(A){return range(2**A.length).map(k=>{let s=A.map((_,i)=>(k>>i)&1?1:-1);return {s,e:energy(A,s)}});}
    function fields(A){
      const set=new Set(A), B=range(n).filter(i=>!set.has(i)), basis=[], piv=[], rows=[];
      for(let i=0;i<A.length;i++){
        let r=B.map(j=>mod(J[A[i]][j]));
        for(let k=0;k<rows.length;k++){let a=r[piv[k]];if(a)r=r.map((v,j)=>mod(v-a*rows[k][j]));}
        let j=r.findIndex(x=>x!==0);
        if(j>=0){let a=inv(r[j]);rows.push(r.map(v=>mod(v*a)));piv.push(j);basis.push(i);}
      }
      stats.maxRank=Math.max(stats.maxRank,basis.length);
      const key=h=>basis.map(i=>mod(h[i])).join(",");
      let bank=new Map([["",A.map(()=>0)]]);
      for(const j of B){
        let next=new Map;
        for(const h of bank.values())for(const s of [-1,1]){
          const v=A.map((i,k)=>h[k]+s*J[i][j]),k=key(v);
          if(next.has(k))assert(v.every((x,i)=>x===next.get(k)[i]),"field collision");
          else next.set(k,v);
          stats.fieldTransitions++;
        }
        bank=next;
      }
      stats.maxFields=Math.max(stats.maxFields,bank.size);
      return [...bank.values()];
    }
    function node(bs){
      stats.nodes++;
      let A=bs.flat(), candidates=[];
      if(bs.length===1)candidates=brute(A);
      else{
        let mid=Math.floor(bs.length/2),left=node(bs.slice(0,mid)),right=node(bs.slice(mid)), a=left.A,b=right.A;
        for(const u of left.bank)for(const v of right.bank){
          let e=u.e+v.e;
          for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)e+=J[a[i]][b[j]]*u.s[i]*v.s[j];
          candidates.push({s:u.s.concat(v.s),e});stats.pairCandidates++;
        }
      }
      let keep=new Map,all=verify?brute(A):null;
      for(const h of fields(A)){
        let best=null,val=Infinity;
        for(const c of candidates){let t=c.e+dot(c.s,h);stats.fieldCandidateChecks++;if(t<val){val=t;best=c;}}
        assert(best!==null,"empty candidate list");
        if(verify){let truth=Math.min(...all.map(c=>c.e+dot(c.s,h)));assert(val===truth,"wrong response");stats.verifiedResponses++;}
        keep.set(best.s.join(","),best);
      }
      stats.maxBank=Math.max(stats.maxBank,keep.size);
      return {A,bank:[...keep.values()]};
    }
    let root=node(blocks), best=root.bank[0];
    assert(energy(root.A,best.s)===best.e,"bad reconstructed energy");
    return {energy:best.e,stats,p};
  }
  let total={nodes:0,maxRank:0,maxFields:0,maxBank:0,pairCandidates:0,fieldCandidateChecks:0,fieldTransitions:0,verifiedResponses:0};
  for(let t=0;t<120;t++){
    let n=3+rand(7),J=range(n).map(()=>range(n).map(()=>0));
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)J[i][j]=J[j][i]=rand(7)-3;
    let ids=range(n);for(let i=n-1;i>0;i--){let j=rand(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}
    let blocks=[];while(ids.length)blocks.push(ids.splice(0,1+rand(3)));
    let r=solve(J,blocks,true);
    for(const k in total)total[k]=k.startsWith("max")?Math.max(total[k],r.stats[k]):total[k]+r.stats[k];
  }
  let large=[];
  for(const n of [16,32,64,128]){
    let J=range(n).map(i=>range(n).map(j=>i===j?0:1));
    let r=solve(J,range(n).map(i=>[i]));
    assert(r.energy===-n/2,"complete graph optimum");
    large.push({kind:"complete",n,...r});
  }
  // High-rank local blocks: cycle edges adjusted within blocks; all cross-block edges +1.
  // Independent cardinality DP enumerates each block, storing min local energy for each spin sum.
  for(const n of [24,48,96]){
    const b=6, blocks=range(n/b).map(k=>range(b).map(i=>k*b+i));
    let J=range(n).map(i=>range(n).map(j=>i===j?0:Math.floor(i/b)===Math.floor(j/b)?0:1));
    for(const A of blocks)for(let i=0;i<b;i++){let j=(i+1)%b;J[A[i]][A[j]]=J[A[j]][A[i]]=rand(9)-4;}
    let dp=new Map([[0,0]]);
    for(const A of blocks){
      let local=new Map;
      for(let k=0;k<2**b;k++){
        let s=A.map((_,i)=>(k>>i)&1?1:-1),sum=s.reduce((a,b)=>a+b,0),e=0;
        for(let i=0;i<b;i++)for(let j=i+1;j<b;j++)e+=J[A[i]][A[j]]*s[i]*s[j];
        local.set(sum,Math.min(local.get(sum)??Infinity,e));
      }
      let next=new Map;
      for(const [s,e] of dp)for(const [t,f] of local){let u=s+t;next.set(u,Math.min(next.get(u)??Infinity,e+f+s*t));}
      dp=next;
    }
    let r=solve(J,blocks);assert(r.energy===Math.min(...dp.values()),"block cardinality reference");
    large.push({kind:"cycle blocks",n,...r});
  }
  // Direct NAE energy identity, 8 assignments, both global orientations.
  let naeChecks=0;
  const v=(a,b,c)=>(1+a*b+b*c+c*a)/4;
  for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])for(const g of [-1,1]){
    let e=Math.min(...[-1,1].map(u=>v(a,b,u)+v(-u,c,g)));
    assert(e===Number(a===g&&b===g&&c===g),"NAE source identity");naeChecks++;
  }
  return {randomFixtures:120,total,large,naeChecks,discrepancies:0};
}
console.log(JSON.stringify(main(),null,2));
