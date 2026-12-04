'use strict';
function checkBackdoor(){
  let seed=771;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  let stats={signed_graphs:0,oct_budget_comparisons:0,static_backdoors:0,pinned_branches:0,branch_pair_checks:0,failures:0};
  const ok=(a,m)=>{if(!a)throw Error(m)},bit=(x,i)=>(x>>i)&1;
  function consistent(n,E,D){
    for(let r=0;r<1<<n;r++)if(E.every(([i,j,p])=>D.has(i)||D.has(j)||(bit(r,i)^bit(r,j))===p))return r;
    return -1;
  }
  function bip(n,E,D){
    let c=Array(n).fill(-1),A=Array.from({length:n},()=>[]);
    for(let [i,j] of E)if(!D.has(i)&&!D.has(j)){A[i].push(j);A[j].push(i)}
    for(let i=0;i<n;i++)if(!D.has(i)&&c[i]===-1){
      let Q=[i];c[i]=0;for(let a=0;a<Q.length;a++)for(let j of A[Q[a]])if(c[j]===-1){c[j]=1-c[Q[a]];Q.push(j)}else if(c[j]===c[Q[a]])return false;
    }return true;
  }
  function existsSubset(n,k,test,D=new Set(),start=0){
    if(test(D))return true;if(D.size===k)return false;
    for(let i=start;i<n;i++){D.add(i);let yes=existsSubset(n,k,test,D,i+1);D.delete(i);if(yes)return true}return false;
  }
  for(let z=0;z<200;z++){
    let n=3+rnd(2),E=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let p=0;p<2;p++)if(rnd(4)===0)E.push([i,j,p]);
    for(let k=0;k<=2;k++){
      let N=n,A=[];
      for(let [i,j,p] of E)if(p)A.push([i,j]);else for(let l=0;l<=k;l++){A.push([i,N],[N,j]);N++}
      let a=existsSubset(n,k,D=>consistent(n,E,D)>=0),b=existsSubset(N,k,D=>bip(N,A,D));
      ok(a===b,"OCT equivalence");stats.oct_budget_comparisons++;
    }stats.signed_graphs++;
  }
  for(let z=0;z<120;z++){
    let n=3+rnd(3),H=[],Es=[];
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(4)===0)H.push([i,j]);
    const v=(a,i)=>i===n?1:i===n+1?0:bit(a,i),f=(a,E)=>+E.some(([i,j])=>v(a,i)&&!v(a,j));
    for(let j=0;j<3;j++){let E=[];for(let l=0;l<4;l++){let u=rnd(n+2),v=rnd(n+2);if(u!==v)E.push([u,v])}Es.push(E)}
    const C=Array.from({length:1<<n},(_,a)=>a).filter(a=>!f(a,H));
    let E=H.map(([i,j])=>[i,j,0]);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let a of C)if(!bit(a,i)&&!bit(a,j)){
      let b=a|1<<i,c=a|1<<j,d=b|1<<j;if(![b,c,d].every(x=>C.includes(x)))continue;
      for(let F of Es){let t=f(a,F)+f(d,F)-f(b,F)-f(c,F);if(t)E.push([i,j,t>0?1:0])}
    }
    for(let mask=0;mask<1<<n;mask++){
      let D=new Set(Array.from({length:n},(_,i)=>i).filter(i=>bit(mask,i))),r=consistent(n,E,D);if(r<0)continue;
      stats.static_backdoors++;
      for(let q=0;q<1<<n;q++)if((q&mask)===q){
        let P=C.filter(x=>(x&mask)===q);if(!P.length)continue;stats.pinned_branches++;
        for(let a of P)for(let b of P){let lo=((a^r)&(b^r))^r,hi=((a^r)|(b^r))^r;ok(P.includes(lo)&&P.includes(hi)&&Es.every(F=>f(a,F)+f(b,F)>=f(lo,F)+f(hi,F)),"pinned signed submodularity");stats.branch_pair_checks++}
      }
    }
  }
  return stats;
}
console.log(JSON.stringify(checkBackdoor(),null,2));
