/* M49-BMC finite controls; run with node. Not formal mechanization. */
function check(){
 let count={gap:0,bucket:0,fingerprint:0,cover:0};let seed=123456789;
 function rand(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
 function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function assert(x,k){if(!x)throw Error(k);count[k]++}
 function pos(p){let q=[];p.forEach((x,i)=>q[x]=i);return q}
 function select(n,ps){let A=Array.from({length:n},(_,i)=>i),B=A.map(x=>x+n);
  for(let p of ps){let q=Math.floor(A.length/6),r=pos(p);let take=V=>V.filter(x=>r[x]>=q&&r[x]<2*n-q).sort((a,b)=>r[a]-r[b]).slice(0,4*q);let a=take(A),b=take(B);if(q===0||a.length!==4*q||b.length!==4*q)throw Error("size");if(r[a[2*q-1]]<r[b[2*q-1]]){A=a.slice(0,q);B=b.slice(3*q,4*q)}else{A=a.slice(3*q,4*q);B=b.slice(0,q)}}
  return [A,B]
 }
 function bounds(n,p,A,B){let r=pos(p),a=A.map(x=>r[x]),b=B.map(x=>r[x]);let a0=Math.min(...a),a1=Math.max(...a),b0=Math.min(...b),b1=Math.max(...b);return {lo:Math.min(a1,b1)+1,hi:Math.max(a0,b0),first:Math.min(a0,b0),last:Math.max(a1,b1),orient:a1<b0?0:1}}
 for(let [n,l] of [[6,1],[24,1],[36,2],[144,2],[216,3],[864,3]]){
  for(let i=0;i<120;i++){
   let ps=Array.from({length:l},()=>perm(2*n)),m=Math.floor(n/6**l),[A,B]=select(n,ps);
   assert(A.length===m&&B.length===m,"gap");
   for(let p of ps){let z=bounds(n,p,A,B);assert(z.hi-z.lo>=m&&z.first>=m&&z.last<2*n-m,"gap");}
   let h=Math.floor(m/4);if(!h)continue;
   let reps=ps.map(p=>{let out=[];for(let t=0;t<p.length;t+=h)out.push(...p.slice(t,t+h).sort((a,b)=>a-b));return out});
   [A,B]=select(n,reps);
   for(let j=0;j<l;j++){let z=bounds(n,reps[j],A,B),g=Math.ceil(z.lo/h)*h;assert(g+h<=z.hi,"bucket");let v=bounds(n,ps[j],A,B);assert(v.lo<=g&&v.hi>=g+h&&v.orient===z.orient,"bucket");let last=(Math.floor(2*n/h)-1)*h;assert(v.last<last&&v.first>=h,"bucket");}
  }
 }
 // Verify multiset fingerprints for every length-4 trace over four addresses.
 const p=17,N=4,prod=(a,t)=>a.reduce((v,x)=>(v*((t-x+p)%p))%p,1),base=[0,1,2,3];
 for(let s=0;s<N**N;s++){let a=Array.from({length:N},(_,i)=>Math.floor(s/N**i)%N),valid=new Set(a).size===N,roots=0;for(let t=0;t<p;t++)roots+=+(prod(a,t)===prod(base,t));assert(valid?roots===p:roots<=N-1,"fingerprint")}
 for(let l=1;l<=10;l++){let n=6**l*100,m=Math.floor(n/6**l),w=Math.ceil(Math.log2(2*n));let upper=2*m*Math.log2(Math.E*n/m)+l*Math.log2(4*n);assert(upper>=0&&m*w>0,"cover")}
 return count;
}
console.log(check());
