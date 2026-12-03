// SCA-NLC-1 finite checker. Node.js, no dependencies.
function check(){
let seed=0x12345678, rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
const I=w=>Array.from({length:w},(_,i)=>Array.from({length:w},(_,j)=>+(i===j)));
const mat=w=>Array.from({length:w},()=>Array.from({length:w},()=>[]));
const mul=(a,b)=>a.map((row,i)=>row.map((_,j)=>row.reduce((v,x,k)=>v^(x&b[k][j]),0)));
const evalA=(F,t)=>I(F.length).map((row,i)=>row.map((v,j)=>i<j?F[i][j].reduce((x,s)=>x^+((s&t)===s),0):v));
const direct=(F,H)=>{let P=I(F.length);for(let t=0;t<H;t++)P=mul(P,evalA(F,t));return P;};
const pop=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
function parity(S,m){const r=S.length, K=1<<(r-1);let dp=Array(K).fill(0);dp[0]=1;
for(let k=m-1;k>=0;k--){let next=Array(K).fill(0);
for(let q=0;q<K;q++)if(dp[q])for(let b=0;b<(1<<r);b++){let ok=true,qq=q;
for(let i=0;i<r;i++)if(((S[i]>>k)&1)&&!((b>>i)&1)){ok=false;break;}
if(!ok)continue;
for(let i=0;i<r-1;i++)if(!((q>>i)&1)){let x=(b>>i)&1,y=(b>>(i+1))&1;if(x>y){ok=false;break;}if(x<y)qq|=1<<i;}
if(ok)next[qq]^=1;}
dp=next;}return dp[K-1];}
function aggregate(F,m){const w=F.length,P=I(w);
for(let i=0;i<w;i++)for(let j=i+1;j<w;j++){let acc=0;function walk(v,S){if(v===j){acc^=parity(S,m);return;}for(let u=v+1;u<=j;u++)for(const s of F[v][u])walk(u,S.concat(s));}walk(i,[]);P[i][j]=acc;}return P;}
function restrict(F,base,l){const mask=(1<<l)-1;return F.map(row=>row.map(S=>{let out=new Set();for(let s of S)if(((s&~mask)&base)===(s&~mask)){let z=s&mask;if(out.has(z))out.delete(z);else out.add(z);}return [...out];}));}
function prefix(F,m,H){let P=I(F.length),base=0;for(let l=m;l>=0;l--)if(H&(1<<l)){P=mul(P,aggregate(restrict(F,base,l),l));base+=1<<l;}return P;}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let exhaustive=0,random=0,prefixes=0,cancellations=0,entryChecks=0;
function trial(F,m,all=false){const P=aggregate(F,m);if(!eq(P,direct(F,1<<m)))throw Error('aggregate');
for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let D=0;for(let a=i;a<=j;a++)for(let b=a+1;b<=j;b++)for(let s of F[a][b])D=Math.max(D,pop(s));if(m>(j-i)*(D+1)-1){entryChecks++;if(P[i][j])throw Error('cancellation');}}
const Hs=all?Array.from({length:(1<<m)+1},(_,i)=>i):[0,1<<m,rand((1<<m)+1)];
for(let H of Hs){prefixes++;if(!eq(prefix(F,m,H),direct(F,H)))throw Error('prefix');}}
const anf=(table,m)=>{let a=Array.from({length:1<<m},(_,i)=>(table>>i)&1);for(let k=0;k<m;k++)for(let j=0;j<a.length;j++)if(j&(1<<k))a[j]^=a[j^(1<<k)];return a.flatMap((x,i)=>x?[i]:[]);};
for(let m=0;m<=3;m++)for(let t=0;t<(1<<(1<<m));t++){let F=mat(2);F[0][1]=anf(t,m);trial(F,m,true);exhaustive++;}
for(let t=0;t<4096;t++){let F=mat(3);F[0][1]=anf(t&15,2);F[0][2]=anf((t>>4)&15,2);F[1][2]=anf(t>>8,2);trial(F,2);exhaustive++;}
for(let z=0;z<180;z++){let m=1+rand(7),w=2+rand(4),F=mat(w);for(let i=0;i<w;i++)for(let j=i+1;j<w;j++)F[i][j]=[...new Set(Array.from({length:rand(3)},()=>rand(1<<m)))];trial(F,m);random++;}
for(let z=0;z<100;z++){let w=2+rand(3),D=rand(3),m=(w-1)*(D+1);let F=mat(w);for(let i=0;i<w;i++)for(let j=i+1;j<w;j++){let pool=Array.from({length:1<<m},(_,i)=>i).filter(s=>pop(s)<=D);F[i][j]=[...new Set([pool[rand(pool.length)],pool[rand(pool.length)]])];}if(!eq(direct(F,1<<m),I(w)))throw Error('global cancellation');cancellations++;}
return {exhaustive,random,prefixes,cancellations,entryChecks,discrepancies:0};
}

if(typeof console!=='undefined')console.log(JSON.stringify(check()));
