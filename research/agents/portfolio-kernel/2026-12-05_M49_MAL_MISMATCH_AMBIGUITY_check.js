// M49-MAL finite controls. Run: node FILE
function check(log){
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
const parity=x=>pc(x)&1;
const assert=(b,msg)=>{if(!b)throw Error(msg)};
const words=(k,p)=>Array.from({length:1<<k},(_,i)=>i).filter(x=>parity(x)===p);
let familyChecks=0,policyChecks=0,countChecks=0,sharpChecks=0,codeChecks=0,approxChecks=0,truncatedChecks=0;
for(let k=2;k<=5;k++){
 const E=words(k,0), O=words(k,1), M=E.length;
 const f=s=>s*(s-1)/2+Array.from({length:s},(_,i)=>parity(i)).reduce((a,b)=>a+b,0);
 let minima=Array(M+1).fill(Infinity);
 const matchMasks=O.map(a=>Array.from({length:k},(_,i)=>E.reduce((mask,y,j)=>mask|((1-(((a^y)>>i)&1))<<j),0)));
 for(let mask=1;mask<(1<<M);mask++){
  const s=pc(mask);let err=0;
  for(const masks of matchMasks){let best=s;for(const mm of masks)best=Math.min(best,pc(mm&mask));err+=best}
  assert(err>=f(s),'family floor');minima[s]=Math.min(minima[s],err);familyChecks++;
 }
 for(let s=1;s<=M;s++){assert(minima[s]===f(s),'aggregate sharp');sharpChecks++}
 for(let d=2;d<=k;d++){
   const A=E.filter(y=>(y>>d)===0),m=1<<(d-2);
   for(let y of A){let errors=0;for(let a of O){let i=d-1;for(let j=k-1;j>=d;j--)if((a>>j)&1){i=j;break}errors+=1-(((a^y)>>i)&1)}
    assert(errors===m,'sharp list');sharpChecks++}
 }
 if(k>4)continue;
 let max=Array(M+1).fill(0);
 for(let code=0;code<k**M;code++){
  let tmp=code,B=[];for(let a of O){B.push(tmp%k);tmp=Math.floor(tmp/k)}
  let counts=Array.from({length:k},()=>[0,0]);for(let t=0;t<M;t++)counts[B[t]][(O[t]>>B[t])&1]++;
  let errors=E.map(y=>O.reduce((s,a,t)=>s+1-(((a^y)>>B[t])&1),0));
  for(let j=0;j<M;j++){let y=E[j],cost=counts.reduce((s,c,i)=>s+c[(y>>i)&1],0);assert(cost===errors[j],'weighted identity');countChecks++}
  for(let m=0;m<=M;m++){
   let n=errors.filter(v=>v<=m).length;assert(n<=Math.min(M,m===0?1:2*m),'list cap');max[m]=Math.max(max[m],n);policyChecks++;
   if(code%127===0){
    const clipped=counts.map(c=>c.map(x=>Math.min(x,m+1)));
    let dp=Array.from({length:2},()=>Array(m+1).fill(0));dp[0][0]=1;
    for(const c of clipped){let next=Array.from({length:2},()=>Array(m+1).fill(0));for(let p=0;p<2;p++)for(let j=0;j<=m;j++)for(let b=0;b<2;b++)if(j+c[b]<=m)next[p^b][j+c[b]]+=dp[p][j];dp=next}
    assert(dp[0].reduce((a,b)=>a+b,0)===n,'clipped parity DP');truncatedChecks++;
   }
  }
 }
 log({k,max});
}
function rank(rows,k){let basis=Array(k).fill(0),r=0;for(let a of rows){for(let i=k-1;i>=0;i--)if((a>>i)&1){if(basis[i])a^=basis[i];else{basis[i]=a;r++;break}}}return r}
function minRep(rows,h){let best=Infinity;for(let mask=1;mask<(1<<rows.length);mask++){let x=0;for(let i=0;i<rows.length;i++)if((mask>>i)&1)x^=rows[i];if(x===h)best=Math.min(best,pc(mask))}return best}
for(let k=2;k<=3;k++){
 const h=(1<<k)-1,E=words(k,0),O=words(k,1);
 for(let sm=1;sm<(1<<h);sm++){
  let rows=Array.from({length:h},(_,i)=>i+1).filter((_,i)=>(sm>>i)&1);
  let lam=minRep(rows,h);if(!Number.isFinite(lam))continue;
  let largest=0;
  for(let am=1;am<(1<<E.length);am++){
   let A=E.filter((_,i)=>(am>>i)&1);
   let C=rows.filter(r=>A.every(y=>parity(r&y)===parity(r&A[0])));
   let span=rank(C,k)===rank([...C,h],k);
   let feasible=O.every(a=>rows.some(r=>A.every(y=>parity(r&(a^y))===1)));
   assert(span===feasible,'common-row span');if(feasible)largest=Math.max(largest,A.length);codeChecks++;
  }
  assert(largest===2**(k-lam),'linear list exact');codeChecks++;
  for(let z=0;z<rows.length**O.length;z++){
   let tmp=z,B=[];for(let a of O){B.push(tmp%rows.length);tmp=Math.floor(tmp/rows.length)}
   let cnt=rows.map(()=>0);for(let i of B)cnt[i]++;
   let err=E.map(y=>O.reduce((s,a,t)=>s+1-parity(rows[B[t]]&(a^y)),0));
   for(let m=0;m<=O.length;m++){
    let A=E.filter((_,i)=>err[i]<=m);if(!A.length)continue;
    let H=rows.filter((_,i)=>cnt[i]>2*m),r=rank(H,k),contains=r===rank([...H,h],k);
    assert(H.every(row=>A.every(y=>parity(row&y)===parity(row&A[0]))),'high rows constant');
    assert(contains?r>=lam:2**(-r)<=(2*rows.length+1)*m/O.length+1e-12,'rank-error bound');
    approxChecks++;
   }
  }
 }
}
log({familyChecks,policyChecks,countChecks,sharpChecks,codeChecks,approxChecks,truncatedChecks,total:familyChecks+policyChecks+countChecks+sharpChecks+codeChecks+approxChecks+truncatedChecks});
}
check(console.log);
