"use strict";
function main() {
  "use strict";
  const start=Date.now();
  const counts={hybridDP:0,partitionChecks:0,worstCaseChecks:0,treeAdmissionChecks:0,duelHonest:0,duelBothWrong:0,duelWrongWinner:0,degreePrefixChecks:0,degreeZeroSkips:0,aggregateRootChecks:0,rawScheduleChecks:0};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const f=m=>m===0?0:(m-1)*(m+2)/2;
  const balanced=(m,c)=>{c=Math.min(m,c);const u=Math.floor(m/c),v=m%c;return (c-v)*f(u)+v*f(u+1)};
  const N=96,B=8, dp=Array.from({length:B+1},()=>Array(N+1).fill(0)), worst=Array.from({length:B+1},()=>Array(N+1).fill(0));
  for(let b=0;b<=B;b++) for(let m=2;m<=N;m++){
    dp[b][m]=m+dp[b][m-1];worst[b][m]=1+worst[b][m-1];
    if(b)for(let i=1;i<m;i++){dp[b][m]=Math.min(dp[b][m],dp[b-1][i]+dp[b-1][m-i]);worst[b][m]=Math.min(worst[b][m],Math.max(worst[b-1][i],worst[b-1][m-i]));}
    assert(dp[b][m]===balanced(m,2**b),"hybrid DP");
    assert(worst[b][m]===Math.ceil(m/2**b)-1,"worst case");
    counts.hybridDP++;counts.worstCaseChecks++;
  }
  function parts(left, min, a, fn) {if(!left){fn(a);return;}for(let x=min;x<=left;x++)parts(left-x,x,[...a,x],fn);}
  for(let m=1;m<=16;m++)parts(m,1,[],a=>{
    for(let b=0;b<=4;b++){
      const c=a.length*2**b, cost=a.reduce((v,x)=>v+dp[b][x],0);
      assert(cost>=balanced(m,c),"partition lower");
      counts.partitionChecks++;
    }
  });
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
  const tree=leaves=>{let a=Array(2*leaves.length).fill(0);for(let j=0;j<leaves.length;j++)a[leaves.length+j]=leaves[j];for(let j=leaves.length-1;j>0;j--)a[j]=a[2*j]^a[2*j+1];return a;};
  function valid(t,leaves,root){const m=leaves.length;if(t[1]!==root)return false;for(let j=1;j<m;j++)if(t[j]!== (t[2*j]^t[2*j+1]))return false;for(let j=0;j<m;j++)if(t[m+j]!==leaves[j])return false;return true;}
  function duel(A,B,Y){let j=1,m=Y.length;assert(A[1]!==B[1],"opposite");while(j<m){assert(A[j]=== (A[2*j]^A[2*j+1])&&B[j]=== (B[2*j]^B[2*j+1]),"internal");j=A[2*j]!==B[2*j]?2*j:2*j+1;assert(A[j]!==B[j],"descend");}return A[j]===Y[j-m]?A[1]:B[1];}
  for(let k=1;k<=2;k++){
    const m=2**k, all=Array.from({length:2**m},(_,x)=>Array.from({length:m},(_,i)=>(x>>i)&1)), tt=all.map(tree);
    for(let y=0;y<all.length;y++){
      let admits=[0,0];for(let c=0;c<2**(2*m-1);c++){const a=[0,...Array.from({length:2*m-1},(_,i)=>(c>>i)&1)];for(let r=0;r<2;r++){if(valid(a,all[y],r))admits[r]++;counts.treeAdmissionChecks++;}}
      assert(admits[parity(y)]===1&&admits[1-parity(y)]===0,"unique tree");
      for(let a=0;a<all.length;a++)for(let b=0;b<all.length;b++)if(tt[a][1]===0&&tt[b][1]===1){
        const win=duel(tt[a],tt[b],all[y]);if(a===y||b===y){assert(win===tt[y][1],"honest duel");counts.duelHonest++;}else{counts.duelBothWrong++;if(win!==tt[y][1])counts.duelWrongWinner++;}
      }
    }
  }
  let seed=0x49ace123;
  function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  for(let k=1;k<=10;k++)for(let rep=0;rep<24;rep++){
    const m=2**k,d=rnd(k+1),terms=[];
    for(let mask=0;mask<m;mask++){let w=0,t=mask;while(t){t&=t-1;w++;}if(w<=d&&rnd(4)===0)terms.push(mask);}
    const evalH=x=>{let z=0;for(const t of terms)if((x&t)===t)z^=1;return z;};
    const Y=Array.from({length:m},(_,x)=>evalH(x)),T=tree(Y);
    for(let j=1;j<2*m;j++){
      const depth=Math.floor(Math.log2(j)),suffix=k-depth,prefix=j-(2**depth);let result=0;
      if(suffix<=d){for(let x=0;x<2**suffix;x++)result^=evalH(prefix*(2**suffix)+x);}else counts.degreeZeroSkips++;
      assert(result===T[j],"degree prefix");counts.degreePrefixChecks++;
    }
    assert(T[1]===Number(terms.includes(m-1)),"full ANF coefficient");counts.aggregateRootChecks++;
  }
  for(let k=1;k<=12;k++)for(let s=0;s<=k;s++)for(let b=0;b<=k-s;b++){
    const M=2**k,c=2**(s+b),m=M/c;let tot=0,max=0;
    for(let i=0;i<m;i++){const q=Math.min(i+1,m-1);tot+=q;max=Math.max(max,q);counts.rawScheduleChecks++;}
    assert(tot===f(m)&&max===m-1,"attainment");
  }
  const growth=[10,20,30,40].map(k=>({k,rows:[0,4,8,12].filter(a=>a<=k).map(a=>({advicePlusAlgebraicBits:a,rawExpected:(2**(k-a)+1)/2-1/2**(k-a),rawWorst:2**(k-a)-1}))}));
  return {claim:"M49-PAC-1/2/3/4",counts,growth,seed:"0x49ace123",runtime_ms:Date.now()-start,physical_cm_measured:false};
}
console.log(JSON.stringify(main(),null,2));
