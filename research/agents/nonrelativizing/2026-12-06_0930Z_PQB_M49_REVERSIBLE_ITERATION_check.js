// PQB-RIC49 finite semantic checker; node <file>
const assert=(v,m)=>{if(!v)throw Error(m)};
function* perms(a,i=0){if(i===a.length){yield a.slice();return;}for(let j=i;j<a.length;j++){[a[i],a[j]]=[a[j],a[i]];yield* perms(a,i+1);[a[i],a[j]]=[a[j],a[i]];}}
let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
let stats={instances:0,permutationAndInverse:0,squareAndResidual:0,forcedOutputs:0,cycleChecks:0};
function test(f,k){
 const N=f.length,M=2**k,C=N*M*2*M,B=4*C,L=B+C+1,K=L*N,sz=2*K+2,w0=2*K,w1=w0+1,h=(L+3)/2;
 const inv=Array(N);f.forEach((v,i)=>inv[v]=i);
 function step(t,y,reverse=false){
  if(t<B||t>=B+C)return y;
  let a=t-B,j=a%(2*M),q=Math.floor(a/(2*M)),x=Math.floor(q/M),r=q%M;
  if(j<M&&j<r)return (reverse?inv:f)[y^x]^x;
  if(j>=M&&2*M-1-j<r)return (reverse?f:inv)[y^x]^x;
  return y;
 }
 function P(a,reverse=false){let t=Math.floor(a/N),y=a%N;if(reverse){t=(t+L-1)%L;return t*N+step(t,y,true);}return ((t+1)%L)*N+step(t,y);}
 const Q=new Int32Array(sz),R=new Int32Array(sz),base=new Int32Array(sz);
 for(let i=0;i<2*K;i++){let b=+(i>=K),a=i-b*K;base[i]=b*K+P(a);Q[i]=base[i];R[i]=b?P(a):K+a;assert(P(P(a),true)===a&&P(P(a,true))===a,"inverse");stats.permutationAndInverse+=2;}
 for(let i of [w0,w1])Q[i]=R[i]=base[i]=i;
 const tail=K+(L-1)*N;Q[tail]=w0;Q[w0]=w1;Q[w1]=K;
 assert(new Set(Q).size===sz&&new Set(R).size===sz,"bijections");
 let defects=[],seen=new Uint8Array(sz),E=new Int32Array(sz),lens={};
 for(let a=0;a<sz;a++)if(!seen[a]){let c=[],b=a;do{assert(!seen[b],"cycle collision");seen[b]=1;c.push(b);b=Q[b];}while(b!==a);let l=c.length;assert(l%2===1,"odd");lens[l]=(lens[l]||0)+1;for(let i=0;i<l;i++)E[c[i]]=c[(i+(l+1)/2)%l];stats.cycleChecks++;}
 assert(lens[L+2]===1&&lens[L]===2*N-1,"cycle lengths");
 let dist=0;for(let a=0;a<sz;a++){assert(E[E[a]]===Q[a]&&R[R[a]]===base[a],"square");if(R[R[a]]!==Q[a])defects.push(a);if(E[a]!==R[a])dist++;stats.squareAndResidual++;}
 assert(defects.join(",")===[tail,w0,w1].join(","),"exact support");assert(dist>=2*L+2,"repair distance");
 for(let x=0;x<N;x++){let v=x;for(let r=0;r<M;r++){let target=B+(x*M+r)*2*M+M,t0=target-h;assert(t0>=0&&t0<B,"dummy bounds");let actual=E[K+t0*N];assert(actual===K+target*N+(v^x),"forced output");stats.forcedOutputs++;v=f[v];}}
 stats.instances++;
}
for(let n=1;n<=2;n++)for(const p of perms(Array.from({length:2**n},(_,i)=>i)))for(let k=1;k<=2;k++)test(p,k);
for(let s=0;s<25;s++){let p=Array.from({length:8},(_,i)=>i);for(let j=p.length-1;j;j--){let i=rand(j+1);[p[i],p[j]]=[p[j],p[i]];}test(p,1);test(p,2);}
console.log(JSON.stringify(stats));
