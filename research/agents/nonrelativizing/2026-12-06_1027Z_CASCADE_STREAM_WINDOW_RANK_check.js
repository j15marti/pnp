'use strict';
// M49-SWR finite arithmetic checks; node this_file.js
function runChecks() {
  const stats={occupancy:0, mixtures:0, rank:0, affine:0, counterexamples:0};
  function ok(x,k){if(!x)throw Error("Failed "+k+" at "+JSON.stringify(stats));stats[k]++}
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
  function rank(rows,m){let b=Array(m).fill(0),r=0;for(let x of rows){for(let j=m-1;j>=0;j--)if((x>>j)&1){if(b[j])x^=b[j];else{b[j]=x;r++;break}}}return r}
  const rr=(positions,T,t)=>Array.from({length:T},(_,i)=>positions.filter(j=>j>=i&&j<i+t).length);
  for(let T=1;T<=10;T++)for(let mask=1;mask<(1<<T);mask++){
    const pos=Array.from({length:T},(_,i)=>i).filter(i=>(mask>>i)&1),m=pos.length;
    for(let t=1;t<=T;t++){let R=rr(pos,T,t),v=sum(R);
      ok(v===sum(pos.map(j=>Math.min(t,j+1))),"occupancy");
      ok(v<=m*t,"occupancy");ok(v>=t*(m-R[0]),"occupancy");
    }
  }
  // Two-branch exact finite controls. The good branch has a synthetic long packet,
  // delayed output; the random branch emits a uniformly random m-bit word.
  // These are arithmetic tests of the stated local hypotheses, not actual U-hard strings.
  for(let m=2;m<=8;m++)for(let t=1;t<=m+2;t++)for(let k=1;k<=m;k++)for(let stride=1;stride<=3;stride++)for(let g=1;g<=3;g++){
    const bp=Array.from({length:m},(_,i)=>i*stride),gp=bp.map(j=>j+t);
    const Tb=bp[m-1]+1,Tg=gp[m-1]+1;
    const rb=rr(bp,Tb,t),rg=rr(gp,Tg,t);
    const lb=Array(Tb).fill(0),lg=Array(Tg).fill(m);lg[0]=0;
    const db=sum(rb.filter((r,i)=>r>lb[i]+k)),dg=sum(rg.filter((r,i)=>r>lg[i]+k));
    const n=1<<m, wg=g*n, W=wg+n, Pnum=wg+1, E=1<<k;
    const Rall=wg*sum(rg)+n*sum(rb),Dgood=wg*dg+db;
    const earlyBad=(rg[0]>k?wg:0)+(rb[0]>k?1:0);
    ok(Rall<=W*m*t,"mixtures");
    ok(E*Dgood<=Rall,"mixtures");
    ok(E*earlyBad<=W,"mixtures");
    const firstCorrect=wg*rg[0]+rb[0];
    ok(E*firstCorrect<=E*Pnum*k+W*m,"mixtures");
    const lhs=wg*(sum(lg)+k*Tg)+sum(lb)+k*Tb;
    ok(E*lhs>=t*(E*Pnum*(m-k)-2*W*m),"mixtures");
    let fail=0;
    for(const [w,R,D,L,T] of [[wg,rg,dg,lg,Tg],[1,rb,db,lb,Tb]]){
      if(R[0]>k || 4*D>m*t)fail+=w;
      else ok(4*(sum(L)+k*T)>=t*(3*m-4*k),"mixtures");
    }
    ok(E*fail<=5*W,"mixtures");
  }
  let seed=492071;
  const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
  for(let m=1;m<=6;m++)for(let sample=0;sample<500;sample++){
    const M=1<<m,target=(rng()>>>8)%M;
    const n=(rng()>>>16)%12+1,rows=Array.from({length:n},()=> (rng()>>>8)%M);
    const rhs=rows.map(x=>pc(x&target)&1);
    if((rng()>>>30)===0)rhs[(rng()>>>16)%n]^=1;
    const r=rank(rows,m),sol=[];
    for(let y=0;y<M;y++)if(rows.every((x,i)=>(pc(x&y)&1)===rhs[i]))sol.push(y);
    if(sol.length){
      ok(sol.length===(1<<(m-r)),"affine");
      for(let y=0;y<M;y++){
        const correct=rows.every((x,i)=>(pc(x&y)&1)===rhs[i]);
        ok(sol.includes(y)===correct,"affine");
      }
    }else ok(!Array.from({length:M},(_,y)=>y).some(y=>rows.every((x,i)=>(pc(x&y)&1)===rhs[i])),"affine");
    const extended=rows.concat(Array.from({length:m},(_,i)=>1<<i));
    const T=1+(rng()>>>20)%20;
    const timed=extended.map(x=>({x,j:(rng()>>>12)%T})).sort((a,b)=>a.j-b.j);
    const t=1+(rng()>>>20)%T;
    const R=Array.from({length:T},(_,i)=>rank(timed.filter(z=>z.j>=i&&z.j<i+t).map(z=>z.x),m));
    const seen=[];let prev=0;const innovation=[];
    for(const z of timed){seen.push(z.x);let now=rank(seen,m);if(now>prev)innovation.push(z.j);prev=now}
    ok(innovation.length===m,"rank");ok(R[0]===innovation.filter(j=>j<t).length,"rank");
    ok(sum(R)>=sum(innovation.map(j=>Math.min(t,j+1))),"rank");
    ok(sum(R)>=t*(m-R[0]),"rank");ok(sum(R)<=t*timed.length,"rank");
  }
  // Rank repetition requires accounting for total emitted records, not just global rank.
  const repeated=Array.from({length:20},(_,i)=>({x:1,j:i}));
  ok(sum(Array.from({length:20},(_,i)=>rank(repeated.filter(z=>z.j===i).map(z=>z.x),1)))===20,"counterexamples");
  // Uniform guessing: rare successful runs alone do not imply a long replay.
  ok(1/(1<<8)===Math.pow(2,-8),"counterexamples");
  return {...stats,total:sum(Object.values(stats)),failures:0};
}
console.log(JSON.stringify(runChecks(), null, 2));
