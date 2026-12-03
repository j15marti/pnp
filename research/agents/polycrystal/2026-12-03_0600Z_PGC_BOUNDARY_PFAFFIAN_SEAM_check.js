// Run with node; deterministic small-instance reference tests. Leaf moments and Walsh coefficients use exhaustive enumeration, not production algorithms.
function check(){
 let seed=20261203;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const pow=(a,b)=>a**BigInt(b), sign=(x)=>x%2?-1n:1n, bit=(x,i)=>(x>>i)&1, pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const eq=(a,b)=>{if(a!==b)throw Error(`${a} != ${b}`)};
 function pf(A){let n=A.length;if(n===0)return 1n;if(n%2)return 0n;A=A.map(a=>a.slice());let p=1n,s=1n;for(let k=0;k<n-1;k+=2){let j=k+1;while(j<n&&A[k][j]===0n)j++;if(j===n)return 0n;if(j!==k+1){[A[j],A[k+1]]=[A[k+1],A[j]];for(let i=0;i<n;i++)[A[i][j],A[i][k+1]]=[A[i][k+1],A[i][j]];s=-s}let v=A[k][k+1];for(let i=k+2;i<n;i++)for(let j=i+1;j<n;j++){let z=v*A[i][j]-A[k][i]*A[k+1][j]+A[k][j]*A[k+1][i];eq(z%p,0n);A[i][j]=z/p;A[j][i]=-A[i][j]}p=v}return s*p}
 function matrix(n,f){let A=Array.from({length:n},()=>Array(n).fill(0n));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){A[i][j]=f(i,j);A[j][i]=-A[i][j]}return A}
 function grain(order){let n=order.length+1, b=n-1,E=[];for(let i=0;i<b;i++){if(b>2)E.push([i,(i+1)%b,rng(2),1+rng(2)]);E.push([i,b,rng(2),1+rng(2)])}let z=0n,c=matrix(b,()=>0n),rows=[];for(let a=0;a<1<<n;a++){let en=0;for(let [i,j,s,w] of E)if((bit(a,i)^bit(a,j))!==s)en+=w;let v=pow(65536n,en);rows.push([a,v]);z+=v;for(let i=0;i<b;i++)for(let j=i+1;j<b;j++)c[i][j]+=v*sign(bit(a,i)^bit(a,j))}return {order,z,c,rows}}
 function moment(g,U){let z=0n;for(let [a,v] of g.rows){let p=0;for(let i of U)p^=bit(a,i);z+=v*sign(p)}return z}
 function seamTable(g,s,U){let z=Array(1<<s).fill(0n);for(let [a,v] of g.rows){let m=0,p=0;for(let i=0;i<g.order.length;i++){let x=g.order[i];if(x<s)m|=bit(a,i)<<x;if(U.includes(i))p^=bit(a,i)}z[m]+=v*sign(p)}return z}
 function rank(rows,s){rows=rows.slice();let r=0;for(let j=0;j<s;j++){let i=rows.findIndex((x,i)=>i>=r&&bit(x,j));if(i<0)continue;[rows[i],rows[r]]=[rows[r],rows[i]];for(let k=r+1;k<s;k++)if(bit(rows[k],j))rows[k]^=rows[r];r++}return r}
 let cases=0,queries=0,conditional=0,rankChecks=0,reverse=0,nonzero=0;
 for(let trial=0;trial<240;trial++){
 let s=1+rng(5), a=1+rng(3),b=1+rng(3);let sa=Array.from({length:s},(_,i)=>i),sb=trial%2===0?sa.slice().reverse():shuffle(sa.slice());
 function interleave(seq,n){let o=seq.slice();for(let i=0;i<n;i++)o.splice(rng(o.length+1),0,s+i);return o}
 let A=grain(interleave(sa,a)),B=grain(interleave(sb,b)),D=A.z*B.z;
 let ka=sa.map(i=>A.order.indexOf(i)),kb=sa.map(i=>B.order.indexOf(i)),K=sa.map(i=>sa.reduce((m,j)=>m|((i!==j&&((ka[i]<ka[j])===(kb[i]<kb[j])))?1<<j:0),0));
 let rho=rank(K,s);if(rho===0)reverse++;else nonzero++;
 const Q=c=>{let p=0;for(let i=0;i<s;i++)if(bit(c,i))for(let j=i+1;j<s;j++)p^=bit(c,j)&bit(K[i],j);return p};
 let wh=[];for(let u=0;u<1<<s;u++){let h=0n;for(let c=0;c<1<<s;c++)h+=sign(Q(c)+pc(u&c));if(h)wh.push([u,h])}eq(wh.length,1<<rho);rankChecks++;
 // Conditional partition of A, using one Pfaffian.
 let m=A.order.length,even=m+(m%2);for(let x=0;x<1<<m;x++){let mat=matrix(even,(i,j)=>A.z+(j<m?sign(i+j+1+bit(x,i)+bit(x,j))*A.c[i][j]:0n));let val=pf(mat),den=pow(A.z,even/2-1)*pow(2n,m);let brute=A.rows.reduce((z,[t,v])=>z+((t&((1<<m)-1))===x?v:0n),0n);eq(val,brute*den);conditional++}
 let ea=A.order.map((x,i)=>x>=s?i:-1).filter(i=>i>=0),eb=B.order.map((x,i)=>x>=s?i:-1).filter(i=>i>=0);
 for(let am=0;am<1<<a;am++)for(let bm=0;bm<1<<b;bm++){if((pc(am)+pc(bm))%2)continue;let U=ea.filter((_,i)=>bit(am,i)),V=eb.filter((_,i)=>bit(bm,i));let ta=seamTable(A,s,U),tb=seamTable(B,s,V),brute=ta.reduce((z,x,i)=>z+x*tb[i],0n);
 let ia=A.order.map((x,i)=>x<s||U.includes(i)?i:-1).filter(i=>i>=0),ib=B.order.map((x,i)=>x<s||V.includes(i)?i:-1).filter(i=>i>=0),n=ia.length+ib.length;
 let lin=sa.map(i=>pc(K[i])+U.filter(x=>x>ka[i]).length+V.filter(x=>x<kb[i]).length);
 let total=0n;for(let [u,h] of wh){let mat=matrix(n,(i,j)=>{if(j<ia.length)return A.c[ia[i]][ia[j]]*B.z;if(i>=ia.length)return B.c[ib[i-ia.length]][ib[j-ia.length]]*A.z;let x=A.order[ia[i]],y=B.order[ib[j-ia.length]];return x===y&&x<s?D*sign(lin[x]+bit(u,x)):0n});total+=h*pf(mat)}
 eq(total,brute*pow(2n,2*s)*pow(D,n/2-1));queries++}
 cases++;
 }
 return {cases,queries,conditional,rankChecks,reverse,nonzero};
}
console.log(check());
