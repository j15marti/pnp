// M49-HAR finite controls; not an asymptotic proof or SAT benchmark.
function runChecks(){
 const P=67, mod=x=>((x%P)+P)%P, pow=(a,n)=>{let v=1;while(n){if(n&1)v=mod(v*a);a=mod(a*a);n>>=1}return v}, inv=a=>{if(!mod(a))throw Error("zero inverse");return pow(mod(a),P-2)};
 let seed=123456789;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 function solve(A,n){A=A.map(r=>r.map(mod));let j=0,piv=[];for(let i=0;i<n&&j<A.length;i++){let k=j;while(k<A.length&&!A[k][i])k++;if(k===A.length)continue;[A[j],A[k]]=[A[k],A[j]];let t=inv(A[j][i]);A[j]=A[j].map(x=>mod(x*t));for(k=0;k<A.length;k++)if(k!==j&&A[k][i]){let f=A[k][i];A[k]=A[k].map((x,l)=>mod(x-f*A[j][l]))}piv.push(i);j++}for(let k=j;k<A.length;k++)if(A[k].slice(0,n).every(x=>!x)&&A[k][n])return null;let out=Array(n).fill(0);piv.forEach((i,k)=>out[i]=A[k][n]);return out}
 const poly=(a,t)=>a.reduceRight((s,v)=>mod(s*t+v),0);
 function decode(xs,ys,d,e){const nq=d+e+1,N=nq+e;const rows=xs.map((t,i)=>[...Array.from({length:nq},(_,k)=>pow(t,k)),...Array.from({length:e},(_,k)=>mod(-ys[i]*pow(t,k))),mod(ys[i]*pow(t,e))]);let s=solve(rows,N);assert(s!==null,"decoder inconsistent");let Q=s.slice(0,nq),E=[...s.slice(nq),1],f=Array(d+1).fill(0);for(let j=d;j>=0;j--){let c=Q[j+e];f[j]=c;for(let k=0;k<=e;k++)Q[j+k]=mod(Q[j+k]-c*E[k])}assert(Q.every(x=>!x),"nonzero division remainder");assert(xs.filter((t,i)=>poly(f,t)!==ys[i]).length<=e,"too many errors");return f}
 function lift(tab,z){let v=0;for(let a=0;a<tab.length;a++)if(tab[a]){let w=1;for(let i=0;i<z.length;i++)w=mod(w*((a>>i)&1?z[i]:1-z[i]));v=mod(v+w*tab[a])}return v}
 let rs=0,aff=0,patch=0,hostile=0;
 for(let trial=0;trial<160;trial++){let m=3+rng(4),tab=Array.from({length:1<<m},()=>rng(2)),a=Array.from({length:m},()=>rng(P)),v=Array.from({length:m},()=>rng(P)),xs=Array.from({length:4*(m+1)},(_,i)=>i+1),ys=xs.map(t=>lift(tab,a.map((x,i)=>mod(x+t*v[i])))),e=Math.floor((xs.length-m-1)/2),k=rng(e+1),order=xs.map((_,i)=>i);for(let j=order.length-1;j>0;j--){let u=rng(j+1);[order[j],order[u]]=[order[u],order[j]]}for(let j=0;j<k;j++)ys[order[j]]=mod(ys[order[j]]+1+rng(P-1));let f=decode(xs,ys,m,e);assert(f[0]===lift(tab,a),"line recovery");rs++}
 for(let trial=0;trial<100;trial++){let m=3+rng(3),tab=Array.from({length:1<<m},()=>rng(2)),z=Array.from({length:m},()=>rng(P));for(let i=0;i<m;i++){let a=z.slice(),b=z.slice();a[i]=0;b[i]=1;assert(lift(tab,z)===mod((1-z[i])*lift(tab,a)+z[i]*lift(tab,b)),"affinity");aff++}}
 const width=5,rows=6,step=(l,c,r)=>l^(c&r)^r;
 function actual(init){let tab=init.slice();for(let t=1;t<rows;t++)for(let j=0;j<width;j++){let p=(t-1)*width;tab.push(step(tab[p+(j+width-1)%width],tab[p+j],tab[p+(j+1)%width]))}return tab}
 function first(init,tab){for(let k=0;k<tab.length;k++){let t=Math.floor(k/width),j=k%width,p=(t-1)*width,w=t===0?init[j]:step(tab[p+(j+width-1)%width],tab[p+j],tab[p+(j+1)%width]);if(tab[k]!==w)return [k,w]}return null}
 for(let trial=0;trial<200;trial++){let init=Array.from({length:width},()=>rng(2)),truth=actual(init),tab=Array.from({length:width*rows},()=>rng(2)),last=-1,f;while((f=first(init,tab))!==null){assert(f[0]>last,"nonmonotone first fault");assert(f[1]===truth[f[0]],"incorrect repair");tab[f[0]]=f[1];last=f[0];patch++}assert(tab.every((v,i)=>v===truth[i]),"not true trace")}
 let init=[1,0,1,1,0],truth=actual(init);for(let k=0;k<truth.length;k++){let fake=truth.slice();fake[k]^=1;assert(first(init,fake)[0]===k,"single fault first");hostile++}
 // A locally consistent output does not certify all earlier cells: a copy chain with wrong initial bit.
 const copy=[0,0,0,0];assert(copy[3]===copy[2]&&copy[0]!==1,"root-local escape");hostile++;
 return {reedSolomon:rs,coordinateAffinity:aff,chronologicalPatches:patch,hostileControls:hostile}
}
console.log(JSON.stringify(runChecks(),null,2));
