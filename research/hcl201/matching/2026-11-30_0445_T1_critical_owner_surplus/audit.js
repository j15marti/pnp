/* Independent reproducible checker. Run with node audit.js. */
function audit(){
 let seed=20261130;const rnd=(k)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*k)};
 const ck=(b,msg)=>{if(!b)throw Error(msg)};
 const truth=(l,x)=>(((x>>>(Math.abs(l)-1))&1)===(l>0?1:0));
 const energy=(F,x)=>F.reduce((s,C)=>s+Number(!C.some(l=>truth(l,x))),0);
 const proper=(F,n)=>{const d=new Map(),s=new Set();for(const C of F){ck(new Set(C.map(Math.abs)).size===3,"distinct");let k=C.slice().sort((a,b)=>a-b).join(",");ck(!s.has(k),"duplicate");s.add(k);for(const l of C)d.set(l,(d.get(l)||0)+1)}for(let i=1;i<=n;i++)ck(d.get(i)===2&&d.get(-i)===2,"balance");ck(3*F.length===4*n,"size")};
 function randomF(n){let t=[];for(let i=1;i<=n;i++)t.push(i,i,-i,-i);for(let a=0;a<100000;a++){for(let j=t.length-1;j>0;j--){let k=rnd(j+1);[t[j],t[k]]=[t[k],t[j]]}let F=[];for(let j=0;j<t.length;j+=3)F.push(t.slice(j,j+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length)return F}throw Error("generation")}
 function certificate(F,n,x,guard,exact){let own=Array(n).fill(0),d=Array(n).fill(0),falseMask=0,c=Array(4).fill(0),Ts=[];for(const C of F){let T=C.filter(l=>truth(l,x)).map(l=>Math.abs(l)-1);Ts.push(T);c[T.length]++;if(T.length===1){own[T[0]]++;d[T[0]]++}if(!T.length)for(const l of C){let v=Math.abs(l)-1;falseMask|=1<<v;d[v]--}}
 let n0=own.filter(v=>v===0).length,n2=own.filter(v=>v===2).length;ck(2*(n0-n2)===3*c[0]+c[2],"conservation");let safe=own.map((v,i)=>v===0&&!(guard>>i&1)&&(!exact||!(falseMask>>i&1))?i:-1).filter(v=>v>=0);let ss=new Set(safe),ed=[];for(const T of Ts)if(T.length>=2&&T.every(v=>ss.has(v)))ed.push([T[0],T[1]]);let deg=Array(n).fill(0),ded=new Set();for(const [a,b] of ed){let k=[a,b].sort((a,b)=>a-b).join(",");if(!ded.has(k)){ded.add(k);deg[a]++;deg[b]++}}ck(Math.max(...deg)<=2,"degree");let count=0;for(let w=0;w<1<<safe.length;w++){let S=0;safe.forEach((v,i)=>{if(w>>i&1)S|=1<<v});if(ed.some(([a,b])=>(S>>a&1)&&(S>>b&1)))continue;let e=energy(F,x^S);ck(exact?e===c[0]:e<=c[0],"flip");count++}ck(BigInt(count)**3n>=2n**BigInt(2*safe.length),"IS floor");return {count,n2,e:c[0],c2:c[2],local:d.every((v,i)=>v>=0||(guard>>i&1))}}
 let words=0,certs=0,local=0;
 for(const n of [6,9,12])for(let j=0;j<4;j++){let F=randomF(n);proper(F,n);let r=j%3,guard=(1<<r)-1,pin=rnd(1<<r),hist=Array(F.length+1).fill(0),xs=[];for(let x=0;x<1<<n;x++)if((x&guard)===pin){hist[energy(F,x)]++;xs.push(x);words++}for(const x of xs){let E=energy(F,x),a=certificate(F,n,x,guard,true),b=certificate(F,n,x,guard,false),U=hist.slice(0,E+1).reduce((x,y)=>x+y,0);ck(hist[E]>=a.count&&U>=b.count,"count");ck(BigInt(hist[E])**3n>=2n**BigInt(Math.max(0,2*a.n2+a.c2-3*E-2*r)),"exact");ck(BigInt(U)**3n>=2n**BigInt(Math.max(0,2*a.n2+a.c2+3*E-2*r)),"cumulative");if(a.local){local++;ck(BigInt(hist[E])**3n>=2n**BigInt(Math.max(0,2*a.n2+a.c2+3*E-2*r)),"local")}certs+=2}}
 const S=(L,a,b,c)=>[[L[0],-a,b],[L[1],-b,c],[L[2],a,-c],[a,b,c],[-a,-b,-c]];
 let H=[];[[1,3,3],[2,-3,-3],[-1,4,4],[-2,-4,-4]].forEach((L,j)=>H.push(...S(L,5+3*j,6+3*j,7+3*j)));
 let tab=Array.from({length:4},()=>Array(21).fill(0)),del=Array(20).fill(false),Hwords=0;
 for(let x=0;x<65536;x++){let e=energy(H,x);tab[x&3][e]++;Hwords++;if(((x&3)===0||(x&3)===3)&&e===1)for(let j=0;j<20;j++)if(!H[j].some(l=>truth(l,x)))del[j]=true}
 let A=tab[0],B=tab[1];ck(A.every((v,i)=>v===tab[3][i])&&B.every((v,i)=>v===tab[2][i]),"symmetry");ck(A.every((v,i)=>v-B[i]===([-64,256,-384,256,-64][i]||0)),"moment difference");ck(del.every(Boolean),"deletion");
 return {words,certificates:certs,local_minima:local,Hwords,A0:A[0],A1:A[1],B0:B[0],B1:B[1],difference:A.map((v,i)=>v-B[i]),packet_deletion_witnesses:del.filter(Boolean).length}
}
console.log(JSON.stringify(audit(),null,2));
