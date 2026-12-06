"use strict";
// CIRC-M49-HSRB: exact finite controls; no asymptotic proof by testing.
function check() {
  const out={orthogonalRowPairs:0,exactFiberBudgetCases:0,weightedStopErrorCases:0,zeroCacheCostChecks:0,innerCodeWords:0,fieldInverseChecks:0,bankIdentityBits:0,robustBankDecodes:0,coveringCodeChecks:0,prefixHistoryControls:0};
  const assert=(c,m)=>{if(!c)throw Error(m)};
  function pc(x){let c=0;while(x){x&=x-1;c++}return c}
  function pcb(x){let c=0;while(x){x&=x-1n;c++}return c}
  function qb(x,d){let s=0;for(let j=0;j<d;j+=2)s^=Number((x>>BigInt(j)&1n)&(x>>BigInt(j+1)&1n));return s}
  function bin(n,k){if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return Math.round(r)}
  const vol=(m,t,w)=>Array.from({length:Math.min(t,m)+1},(_,j)=>bin(m,j)*(2**w-1)**j).reduce((a,b)=>a+b,0);
  for(const d of [2,4,6,8]){
    let M=2**d;for(let a=0;a<M;a++)for(let b=0;b<M;b++){
      let corr=0;for(let z=0;z<M;z++)corr+=qb(BigInt(a^z),d)===qb(BigInt(b^z),d)?1:-1;
      assert(corr===(a===b?M:0),"Hadamard");out.orthogonalRowPairs++;
    }
  }
  // Every cache fiber on four bits. DP maximizes number of exact
  // early exits, allowing an unlimited correct fallback after cap.
  for(const w of [1,2]){
    const d=4,M=16,full=(1<<M)-1,m=d/w,counts=new Uint8Array(full+1),by=[];
    for(let f=1;f<=full;f++)counts[f]=counts[f>>1]+(f&1);
    for(let j=0;j<m;j++){by[j]=new Array(1<<w).fill(0);for(let y=0;y<M;y++)by[j][y>>(j*w)&((1<<w)-1)]|=1<<y}
    const sums=Array.from({length:m+1},()=>new Uint16Array(full+1));
    for(let z=0;z<M;z++){
      let plus=0;for(let y=0;y<M;y++)if(qb(BigInt(y^z),d))plus|=1<<y;
      let prev=new Uint8Array(full+1);
      for(let f=1;f<=full;f++)if(!(f&plus)||!(f&(full^plus)))prev[f]=counts[f];
      for(let f=1;f<=full;f++)sums[0][f]+=prev[f];
      for(let t=1;t<=m;t++){
        const cur=new Uint8Array(full+1);
        for(let f=1;f<=full;f++){let best=prev[f];for(let j=0;j<m;j++){let n=0;for(let mask of by[j])n+=prev[f&mask];if(n>best)best=n}cur[f]=best;sums[t][f]+=best}
        prev=cur;
      }
      if(w===1){
        // Total bit-probes over uniform full source for exact evaluation.
        const cost=new Int32Array(full+1);
        for(let f=1;f<=full;f++){
          if(!(f&plus)||!(f&(full^plus)))continue;
          let best=1e9;
          for(let j=0;j<m;j++){let a=f&by[j][0],b=f&by[j][1];if(a&&b)best=Math.min(best,counts[f]+cost[a]+cost[b])}
          cost[f]=best;
        }
        assert(cost[full]===M*3*d/4,"zero cache exact mean");out.zeroCacheCostChecks++;
      }
    }
    for(let f=1;f<=full;f++)for(let t=0;t<=m;t++){
      assert(sums[t][f]<=M*Math.min(counts[f],vol(m,t,w)),"fiber stopping bound");out.exactFiberBudgetCases++;
    }
  }
  let state=37951;const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
  // Arbitrary nonuniform sources, nonlinear cache, adaptive ternary leaves.
  for(let trial=0;trial<2000;trial++){
    const d=4,M=16,w=1+rand(2),m=d/w,t=rand(m+1),c=rand(4),V=vol(m,t,w),K=2**c;
    const weights=Array.from({length:M},()=>1+rand(13)),cache=Array.from({length:M},()=>rand(K));
    let fast=0,err=0;
    for(let u=0;u<K;u++)for(let z=0;z<M;z++){
      const tree=(ys,remaining,depth)=>{
        if(!ys.length)return;
        let stop=depth===t||!remaining.length||rand(4)===0;
        if(stop){const label=rand(3)-1;if(label===0)return;for(let y of ys){fast+=weights[y];if(label!==(qb(BigInt(y^z),d)?-1:1))err+=weights[y]}return}
        const j=remaining[rand(remaining.length)],next=remaining.filter(x=>x!==j);
        for(let b=0;b<2**w;b++)tree(ys.filter(y=>(y>>(w*j)&(2**w-1))===b),next,depth+1);
      };
      tree(Array.from({length:M},(_,i)=>i).filter(i=>cache[i]===u),Array.from({length:m},(_,i)=>i),0);
    }
    let top=weights.slice().sort((a,b)=>b-a).slice(0,Math.min(M,K*V)).reduce((a,b)=>a+b,0);
    if(fast>=2*err)assert((fast-2*err)**2<=fast*M*top,"weighted early-stop/error");
    out.weightedStopErrorCases++;
  }
  // A standard greedy linear covering code (dependency/control).
  for(let d=1;d<=8;d++)for(let t=0;t<=d;t++){
    const M=2**d,B=Array.from({length:M},(_,i)=>i).filter(x=>pc(x)<=t);
    let L=[0],S=new Set(B);
    while(S.size<M){
      let old=S,best=-1,bsize=0;
      for(let v=0;v<M;v++){let n=old.size;for(let x of old)if(!old.has(x^v))n++;if(n>bsize){best=v;bsize=n}}
      assert(bsize>old.size,"coverage progress");
      const newS=new Set(old);for(let x of old)newS.add(x^best);
      assert((M-newS.size)*M<=(M-old.size)**2,"coverage squaring");
      L=L.concat(L.map(x=>x^best));S=newS;
    }
    for(let v=0;v<M;v++){assert(L.some(x=>pc(x^v)<=t),"cover");out.coveringCodeChecks++}
  }
  // Polynomial-time conditional expectations for a binary inner code
  // of dimension h+1, containing the all-ones word.
  function inner(h){
    let L=8*(h+1),dist=L/4,mask=(1n<<BigInt(L))-1n,words=[0n,mask];
    const V=Array.from({length:L+1},(_,r)=>{
      let vals=new Array(L+1).fill(0n),choose=1n,sum=0n;
      for(let j=0;j<=L;j++){if(j<=r){if(j)choose=choose*BigInt(r-j+1)/BigInt(j);sum+=choose}vals[j]=sum}return vals;
    });
    function bad(prefix,p){
      const m=(1n<<BigInt(p))-1n,r=L-p;
      let sum=0n;for(let x of words){let a=dist-1-pcb((x^prefix)&m);if(a>=0)sum+=V[r][Math.min(a,L)]}return sum
    }
    for(let j=0;j<h;j++){
      assert(bad(0n,0)<(1n<<BigInt(L)),"initial GV expectation");
      let x=0n;
      for(let p=0;p<L;p++){let y=x|(1n<<BigInt(p));if(bad(y,p+1)<bad(x,p+1))x=y}
      assert(bad(x,L)===0n,"inner choice");
      words=words.concat(words.map(y=>x^y));
    }
    for(let i=1;i<words.length;i++){assert(pcb(words[i])>=dist,"inner distance");out.innerCodeWords++}
    return {L,words};
  }
  function degree(x){return x?31-Math.clz32(x):-1}
  function modpoly(x,y){for(let j=degree(x)-degree(y);j>=0;j=degree(x)-degree(y))x^=y<<j;return x}
  function gf(h){
    const q=1<<h;let poly=0;
    for(let x=q+1;x<2*q;x+=2){let ok=true;for(let j=1;j<=Math.floor(h/2);j++)for(let y=(1<<j)+1;y<(1<<(j+1));y+=2)if(modpoly(x,y)===0)ok=false;if(ok){poly=x;break}}
    assert(poly!==0,"field");
    function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&q)a^=poly}return r}
    function pow(a,n){let r=1;while(n){if(n&1)r=mul(r,a);a=mul(a,a);n>>=1}return r}
    function inv(a){assert(a!==0,"inverse zero");return pow(a,q-2)}
    for(let a=1;a<q;a++){assert(mul(a,inv(a))===1,"field inverse");out.fieldInverseChecks++}
    function ev(a,x){let r=0;for(let j=a.length-1;j>=0;j--)r=mul(r,x)^a[j];return r}
    function solve(A,n){
      let piv=[],r=0;
      for(let j=0;j<n;j++){
        let i=r;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;
        [A[i],A[r]]=[A[r],A[i]];let v=inv(A[r][j]);for(let k=j;k<=n;k++)A[r][k]=mul(A[r][k],v);
        for(let i=0;i<A.length;i++)if(i!==r&&A[i][j]){let v=A[i][j];for(let k=j;k<=n;k++)A[i][k]^=mul(v,A[r][k])}
        piv.push(j);r++;
      }
      for(let i=r;i<A.length;i++)assert(A[i][n]===0,"inconsistent BW");
      let sol=new Array(n).fill(0);for(let i=0;i<r;i++)sol[piv[i]]=A[i][n];return sol;
    }
    function bw(values,k){
      let e=Math.floor((q-k)/2),a=e+k,n=a+e,A=[];
      for(let x=0;x<q;x++){
        let row=[];for(let j=0;j<a;j++)row.push(pow(x,j));for(let j=0;j<e;j++)row.push(mul(values[x],pow(x,j)));
        row.push(mul(values[x],pow(x,e)));A.push(row)
      }
      let sol=solve(A,n),Q=sol.slice(0,a),E=sol.slice(a).concat(1),P=new Array(k).fill(0);
      for(let i=Q.length-1;i>=e;i--){let v=Q[i];P[i-e]=v;for(let j=0;j<=e;j++)Q[i-e+j]^=mul(v,E[j])}
      assert(Q.every(x=>x===0),"BW division");return P;
    }
    return {q,ev,bw};
  }
  function swap(x,d){let y=0n;for(let i=0;i<d;i++)if((x>>BigInt(i))&1n)y|=1n<<BigInt(i^1);return y}
  for(const d of [2,4,8,16,32,64,128,256]){
    let h=1;while((1<<h)<2*Math.ceil(d/h))h++;let k=Math.ceil(d/h);
    let F=gf(h),q=F.q,{L,words}=inner(h),N=q*L,mask=(1n<<BigInt(h))-1n;
    assert(N<=128*d,"linear bank");
    const coeff=x=>Array.from({length:k},(_,i)=>Number(x>>BigInt(i*h)&mask));
    function encode(x,offset){let a=coeff(x);return Array.from({length:q},(_,j)=>words[2*F.ev(a,j)+offset])}
    const bank=new Array(N).fill(0n);
    for(let i=0;i<d;i++){
      let columns=encode(swap(1n<<BigInt(i),d),0);
      for(let a=0;a<q;a++)for(let j=0;j<L;j++)if(columns[a]>>BigInt(j)&1n)bank[a*L+j]|=1n<<BigInt(i^1);
    }
    for(let trial=0;trial<24;trial++){
      let y=0n;for(let i=0;i<d;i++)if(rand(257)<128)y|=1n<<BigInt(i);
      let rec=encode(swap(y,d),qb(y,d));
      for(let a=0;a<q;a++)for(let j=0;j<L;j++){
        let z=bank[a*L+j],v=qb(y^z,d)^qb(z,d);
        assert(v===Number(rec[a]>>BigInt(j)&1n),"scalar-bank identity");out.bankIdentityBits++;
      }
      let budget=Math.floor(N/64),positions=new Set();
      if(trial%3===0){for(let i=0;i<budget;i++)positions.add(i)}
      else if(trial%3===1){for(let i=0;i<budget;i++){let b=Math.floor(i/(L/8)),j=i%(L/8);positions.add(b*L+j)}}
      else while(positions.size<budget)positions.add(rand(N));
      for(let i of positions)rec[Math.floor(i/L)]^=1n<<BigInt(i%L);
      let values=rec.map(x=>{let best=-1,dist=L+1;for(let i=0;i<words.length;i++){let a=pcb(x^words[i]);if(a<dist){dist=a;best=i}}return best>>1});
      let p=F.bw(values,k),x=0n;for(let i=0;i<k;i++)x|=BigInt(p[i])<<BigInt(i*h);
      assert(swap(x,d)===y,"robust deterministic decode");out.robustBankDecodes++;
    }
  }
  for(let d of [2,4,8])for(let x=0;x<2**d;x++){
    let valid=0,end=0;
    for(let p=0;p<2**(d+1);p++){if(p&1)continue;let ok=true;for(let i=0;i<d;i++)if(((p>>i^p>>(i+1)^x>>i)&1)!==0)ok=false;if(ok){valid++;end=p>>d&1}}
    assert(valid===1&&end===(pc(x)&1),"unique prefix history");out.prefixHistoryControls++;
  }
  return out;
}
console.log(JSON.stringify(check(),null,2));
