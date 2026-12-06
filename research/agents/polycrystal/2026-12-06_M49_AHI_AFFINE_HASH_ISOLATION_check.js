// M49-AHI finite controls, run with node this_file.js
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
let tests=0, hashcases=0, moments=0;
function check(b){tests++;if(!b)throw Error("failed at "+tests)}
// all nonempty subsets of the 3-bit cube and all affine hashes with k=1,2,3
for(let k=1;k<=3;k++){
 const n=3, M=1<<n, Q=1<<k, counts=Array.from({length:1<<M},()=>[0,0]);
 for(let z=0;z<(1<<(k*(n+1)));z++){
  let fiber=0;
  for(let x=0;x<M;x++){
   let yes=true; for(let j=0;j<k;j++){const row=(z>>(j*(n+1)))&15;if((parity((row>>1)&x)^(row&1))!==0){yes=false;break}}
   if(yes)fiber|=1<<x;
  }
  for(let S=1;S<(1<<M);S++){let hit=S&fiber;if(hit&&!(hit&(hit-1)))counts[S][0]++;if(parity(hit))counts[S][1]++;}
 }
 const total=1<<(k*(n+1));
 for(let S=1;S<(1<<M);S++){let s=0;for(let x=S;x;x&=x-1)s++;
  // probability lower bound s/Q * (1-(s-1)/Q)
  check(counts[S][0]*Q*Q>=total*s*(Q-s+1));check(counts[S][1]>=counts[S][0]);hashcases++;
 }
}
function affine(row,x){return parity((row>>1)&x)^(row&1)}
function rankCount(rows,N){const piv=Array(N).fill(0);let r=0;
 for(let a of rows){let v=a>>1,c=(a&1)^1; // constraint affine(row)=1
 let placed=false;for(let j=N-1;j>=0;j--)if((v>>j)&1){if(piv[j]){v^=piv[j]>>1;c^=piv[j]&1}else{piv[j]=(v<<1)|c;r++;placed=true;break}}
 if(!placed&&v===0&&c)return 0;
 }return 2**(N-r);
}
let state=103913;function rng(max){state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state/4294967296*max)}
for(let trial=0;trial<800;trial++){
 const n=2+rng(5),g=1+rng(n-1),N=n+g,m=n-g,k=m+rng(4),h=1+rng(3),mod=1<<h;
 const gates=Array.from({length:g},(_,i)=>[rng(1<<(n+i+1)),rng(1<<(n+i+1))]);
 const out=Array.from({length:n},()=>rng(1<<(N+1)));
 const hash=Array.from({length:k},()=>rng(1<<(n+1)));
 // Hash rows are affine predicates on output, all equal 1.
 const rows=hash.map(a=>{let b=a&1;for(let i=0;i<n;i++)if((a>>(i+1))&1)b^=out[i];return b});
 let direct=0;
 for(let x=0;x<(1<<n);x++){let v=x;for(let i=0;i<g;i++)if(affine(gates[i][0],v)&affine(gates[i][1],v))v|=1<<(n+i);
 if(rows.every(a=>affine(a,v)))direct++}
 let sum=0;
 function rec(i,rs,coef,u,v,t){if(2*u+v>g+k-n+h-1||t>=h)return;
 if(i===g){sum+=coef*rankCount(rs,N);return}
 const [a,b]=gates[i],z=1<<(n+i+1);
 rec(i+1,rs,coef,u+1,v,t);
 rec(i+1,[...rs,z],-coef,u,v+1,t);
 rec(i+1,[...rs,a,b],-coef,u,v,t);
 rec(i+1,[...rs,z,a,b],2*coef,u,v,t+1);
 }rec(0,rows,1,0,0,0);
 check(((sum-direct)%mod+mod)%mod===0);moments++;
}
console.log(JSON.stringify({tests,hashcases,moments,failures:0}));
