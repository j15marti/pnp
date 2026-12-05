function checker(){
let checks=0,paths=0,seed=20261205;function rnd(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}
const primes=[5,7,11,13,17];
function rank(A,p){A=A.map(r=>r.slice());let k=0;for(let j=0;j<(A[0]?.length||0)&&k<A.length;j++){let i=k;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;[A[i],A[k]]=[A[k],A[i]];let v=1;while(v*A[k][j]%p!==1)v++;A[k]=A[k].map(a=>a*v%p);for(let l=k+1;l<A.length;l++){let b=A[l][j];A[l]=A[l].map((a,c)=>(a-b*A[k][c]%p+p)%p)}k++}return k}
function assert(x){if(!x)throw Error("failed");checks++}
for(let n=2;n<=6;n++){let p=primes.find(p=>p>2*n),M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{let d=n+j-i,v=1;while(v*d%p!==1)v++;return v}));let masks=Array.from({length:1<<n},(_,m)=>Array.from({length:n},(_,i)=>i).filter(i=>m>>i&1));for(let R of masks)for(let C of masks)if(R.length&&C.length)assert(rank(R.map(i=>C.map(j=>M[i][j])),p)===Math.min(R.length,C.length))}
for(let trial=0;trial<160;trial++){let n=3,p=7,L=3,M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{let d=n+j-i,v=1;while(v*d%p!==1)v++;return v}));let salt=rnd(100000),tot=0;for(let idx=0;idx<p**n;idx++){let x=Array.from({length:n},(_,j)=>Math.floor(idx/p**j)%p),state=(x[0]+x[1])%2,st=state,seen=new Set(),out=new Set(),k=0,q=0,ok=true;for(let t=0;t<L;t++){let mode=(st+salt+t*7)%3,i=(st+salt+t)%n;if(mode===0){seen.add(i);st=(st*13+x[i]+3)%97}else if(mode===1){let b=(x[0]+x[2]+t)%2;q++;st=(st*13+b+5)%97}else{while(out.has(i))i=(i+1)%n;out.add(i);let val=st%p,truth=M[i].reduce((s,a,j)=>(s+a*x[j])%p,0);ok=ok&&val===truth;k++;st=(st*13+val+7)%97}}if(ok)tot+=p**k/2**(q+1);paths++}assert(tot<=p**n+1e-9)}
for(let T=1;T<40;T++)for(let L=1;L<=10;L++){let c=Array(T).fill(0);for(let t=1-L;t<=T-1;t++)for(let e=Math.max(1,t+1);e<=Math.min(T,t+L);e++)c[e-1]++;assert(c.every(x=>x===L))}
return {checks,adaptive_paths:paths}}
console.log(checker());
