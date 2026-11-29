function experiment() {
 const check=(b,s)=>{if(!b)throw Error(s)},bit=i=>1n<<BigInt(i),par=x=>{let p=0;while(x){x&=x-1n;p^=1}return p},xorMap=(x,cols)=>{let y=0n;for(let i=0;i<cols.length;i++)if(x&bit(i))y^=cols[i];return y};
 function echelon(rows,n){let B=Array(n).fill(0n);for(let x of rows){for(let i=0;i<n;i++)if(x&bit(i)){if(B[i])x^=B[i];else{B[i]=x;break}}}return B}
 function kernel(B){let n=B.length,cols=[],piv=[];for(let i=0;i<n;i++)if(B[i])piv.push(i);else{let x=bit(i);for(let j=n-1;j>=0;j--)if(B[j]&&par(B[j]&x))x^=bit(j);cols.push(x)}return {cols,piv}}
 function polar(P,n){let rows=Array(n).fill(0n);for(let [a,b] of P){if(!a||!b||a===b)continue;for(let i=0;i<n;i++){if(a&bit(i))rows[i]^=b;if(b&bit(i))rows[i]^=a}}return rows}
 const rank=(P,n)=>echelon(polar(P,n),n).filter(Boolean).length;
 function pull(a,C){let z=0n;for(let j=0;j<C.length;j++)if(par(a&C[j]))z|=bit(j);return z}
 function restrict(P,C){return P.map(([a,b])=>[pull(a,C),pull(b,C)]).filter(([a,b])=>a&&b&&a!==b)}
 function bank(Q,h){
  let P=Q.map(q=>q.pairs),base=Array.from({length:h},(_,i)=>bit(i)),guard=[],steps=[],visits=0;
  while(true){
   let chosen=-1,B;
   for(let i=0;i<P.length;i++){visits++;if(!P[i].length)continue;let b=echelon(polar(P[i],base.length),base.length);if(b.some(Boolean)){chosen=i;B=b;break}}
   if(chosen<0)break;
   let {cols,piv}=kernel(B),r=piv.length;steps.push({chosen,r,P,n:base.length});
   guard.push(...piv.map(i=>base[i]));
   base=cols.map(c=>xorMap(c,base));P=P.map(p=>restrict(p,cols));
  }
  let combo=0n,wrank=0,rankChecks=0;
  for(let t=steps.length-1;t>=0;t--){
   let {chosen,r,P,n}=steps[t];
   let a=[];for(let j=0;j<P.length;j++)if(combo&bit(j))a.push(...P[j]);
   let r0=rank(a,n),r1=rank([...a,...P[chosen]],n);rankChecks+=2;
   check(r0+r1>=r+2*wrank,"rank inequality");
   if(r1>r0){combo^=bit(chosen);wrank=r1}else wrank=r0;
  }
  check(2*wrank>=guard.length,"rank witness lower");
  check(rank(Q.flatMap((q,i)=>combo&bit(i)?q.pairs:[]),h)===wrank,"rank witness replay");
  check(echelon([...guard,...base],h).filter(Boolean).length===h,"basis");
  for(let q of Q)check(rank(restrict(q.pairs,base),base.length)===0,"common isotropy");
  return {guard,base,D:guard.length,wrank,combo,steps:steps.map(s=>[s.chosen,s.r]),visits,rankChecks}
 }
 const val=(q,x)=>q.pairs.reduce((p,[a,b])=>p^(par(a&x)&par(b&x)),par((q.l??0n)&x)^(q.c??0));
 function count(Q,g){
  let Z=0n,witness=null,checks=0,k=g.base.length;
  for(let t=0;t<2**g.D;t++){
   let a=xorMap(BigInt(t),g.guard),rows=Q.map(q=>{let v=val(q,a),s=v?bit(k):0n;for(let j=0;j<k;j++)if(val(q,a^g.base[j])^v)s|=bit(j);checks+=k+1;return s});
   let B=echelon(rows,k+1);if(B[k])continue;
   let r=B.filter(Boolean).length;Z+=bit(k-r);
   let y=0n;for(let j=k-1;j>=0;j--)if(B[j]&&(par(B[j]&y)^Number(Boolean(B[j]&bit(k)))))y|=bit(j);
   let x=a^xorMap(y,g.base);check(Q.every(q=>!val(q,x)),"witness");witness=x;
  }
  return {Z,witness,checks}
 }
 function controls(){
  let seed=0x328710;const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  let stats={systems:0,pencilCombinations:0,assignments:0,fibers:0,affineEvaluations:0,sat:0,unsat:0,maxD:0,rank4orHigher:0}, examples=[];
  for(let i=0;i<360;i++){
   let n=3+rng()%6,m=1+rng()%6,mask=(1<<n)-1,k=1+rng()%Math.min(n,3),Q=[];
   for(let j=0;j<m;j++){let P=[];for(let z=0;z<1+rng()%4;z++)P.push([BigInt(i%3===0?1<<(rng()%k):rng()&mask),BigInt(rng()&mask)]);Q.push({pairs:P,l:BigInt(rng()&mask),c:rng()&1})}
   let g=bank(Q,n),R=0;for(let s=0;s<1<<m;s++){R=Math.max(R,rank(Q.flatMap((q,j)=>s>>j&1?q.pairs:[]),n));stats.pencilCombinations++}
   check(g.wrank<=R&&g.D<=2*R,"max rank theorem");
   let z=count(Q,g),actual=0n;for(let x=0;x<1<<n;x++)if(Q.every(q=>!val(q,BigInt(x))))actual++;
   check(z.Z===actual,"count");stats.systems++;stats.assignments+=1<<n;stats.fibers+=2**g.D;stats.affineEvaluations+=z.checks;stats[actual?"sat":"unsat"]++;stats.maxD=Math.max(stats.maxD,g.D);if(R>=4)stats.rank4orHigher++;
  }
  // Independent factor escape, same high-rank quadratic part on both labels.
  for(let m of [4,8,16,32,64]){
   let Q=Array.from({length:m},(_,i)=>({pairs:[[bit(2*i),bit(2*i+1)]],l:0n,c:0}));let g=bank(Q,2*m);
   check(g.wrank===2*m&&g.D===2*m,"full rank product");
   // append opposite copy of one equation for NO; local block counts independently
   let q=Q[0],bad={...q,c:1};let local=0;for(let x=0;x<4;x++)if(!val(q,BigInt(x)))local++;
   check(local===3&&[0n,1n,2n,3n].every(x=>val(q,x)||val(bad,x)),"product controls");
   examples.push({m,D:g.D,rankWitness:g.wrank,exactSATCount:(3n**BigInt(m)).toString(),exactUNSATCount:"0",independentBlocks:m})
  }
  return {stats,examples}
 }
 return {bank,count,controls}
}
if(typeof module!=='undefined')module.exports=experiment; if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(experiment().controls(),null,2));
