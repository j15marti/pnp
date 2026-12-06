// ATC-M49-NTF rank recurrence finite checker; run with node.
function rankcheck(){
let assertions=0, families=0;const ok=(b)=>{if(!b)throw Error("failed "+assertions);assertions++};
const wt=x=>x.toString(2).replace(/0/g,"").length;
for(let h=0;h<16;h++){
 let mono=true;for(let x=0;x<4;x++)for(let y=0;y<4;y++)if((x&y)===x&&((h>>x)&1)>((h>>y)&1))mono=false;if(!mono)continue;
 for(let r=1;r<=2;r++){
  families++;const L=(1<<r)-1,n=L+2+3,N=1<<n,M=1<<r,G=(1<<L)-1;
  const f=[],d=[],R=[];
  for(let v=0;v<N;v++){const g=v&G,x=(v>>L)&3,s=v>>(L+2),k=wt(g),p=k%2;f[v]=+!!((s&1&&p)||(s&2&&!p)||(s&4&&((h>>x)&1)));
   let best=0;for(let i=0;i<n;i++)if(v&(1<<i)){let u=v^(1<<i);best=Math.max(best,d[u]+ +(f[u]===1&&f[v]===0));}d[v]=best;
   const formula=(s&2)?Math.ceil(k/2):(s&1)?Math.floor(k/2):0;
   ok(best===formula);ok(best<M);
   const j=Math.floor((wt(v)+1-f[v])/2);R[v]=Math.max(j-1,d[v]);
   // for n <= 2M-1 the near-Fischer rank proof applies, as in the asymptotic family.
   if(n<=2*M-1){ok(R[v]>=0&&R[v]<M);ok(2*R[v]-1<=wt(v)&&wt(v)<=2*R[v]+3);}
  }
  ok(Math.max(...d)===Math.ceil(L/2));
  for(let v=0;v<N;v++)for(let i=0;i<n;i++)if(v&(1<<i)){let u=v^(1<<i);ok(d[u]<=d[v]);ok(R[u]<=R[v]);if(f[u]>f[v])ok(R[u]<R[v]);}
 }
}
// Also test the actual asymptotic dimensions L=2^r-1, m=2^r-3, n=2^(r+1)-1 for r=2,3.
for(let r=2;r<=3;r++){let L=(1<<r)-1,m=(1<<r)-3,n=L+m+3,N=1<<n,M=1<<r,G=(1<<L)-1,mask=(1<<m)-1;
 for(let htype=0;htype<3;htype++){families++;let d=new Uint8Array(N),f=new Uint8Array(N),R=new Uint8Array(N);for(let v=0;v<N;v++){let g=v&G,x=(v>>L)&mask,s=v>>(L+m),k=wt(g),p=k%2,h=htype===0?+(x===mask):htype===1?+(x!==0):+(wt(x)>=Math.ceil(m/2));f[v]=+!!((s&1&&p)||(s&2&&!p)||(s&4&&h));let best=0;for(let i=0;i<n;i++)if(v&(1<<i)){let u=v^(1<<i);best=Math.max(best,d[u]+ +(f[u]>f[v]))}d[v]=best;ok(best===((s&2)?Math.ceil(k/2):(s&1)?Math.floor(k/2):0));R[v]=Math.max(Math.floor((wt(v)+1-f[v])/2)-1,best);ok(R[v]<M);ok(2*R[v]-1<=wt(v)&&wt(v)<=2*R[v]+3);for(let i=0;i<n;i++)if(v&(1<<i)){let u=v^(1<<i);ok(R[u]<=R[v]);if(f[u]>f[v])ok(R[u]<R[v])}}}
}
return {assertions,families};
}
console.log(rankcheck());
