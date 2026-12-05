function checker(){
 const out={frequencyGap:0,leafIdentities:0,moments:0,forcedCheckpoints:0,crt:0};
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]],cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],scale=(a,s)=>[a[0]*s,a[1]*s],cis=x=>[Math.cos(2*Math.PI*x),Math.sin(2*Math.PI*x)],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
 let seed=1234567; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(const M of [2,3,6,10,12,15,30])for(const P of [3,5,7,11])if(gcd(M,P)===1)for(let a=1;a<P;a++)for(let b=0;b<M;b++){assert(Math.abs(Math.cos(Math.PI*(a/P+b/M)))<=Math.cos(Math.PI/(P*M))+1e-12,"gap");out.frequencyGap++}
 const N=6,P=5,strings=Array.from({length:1<<N},(_,i)=>Array.from({length:N},(_,j)=>(i>>j)&1));
 const dot=(a,x)=>a.reduce((s,v,i)=>s+v*x[i],0);
 for(let trial=0;trial<120;trial++){
  const L=Array.from({length:3},(_,j)=>{const m=j===1?3:2;return {m,b:rnd(m),a:Array.from({length:N},()=>rnd(m))}});
  const f=Array.from({length:N},()=>rnd(P));let direct=[0,0];
  for(const x of strings)if(L.every(l=>dot(l.a,x)%l.m===l.b))direct=cadd(direct,scale(cis(dot(f,x)/P),1/strings.length));
  let expansion=[0,0];
  for(let a=0;a<L[0].m;a++)for(let b=0;b<L[1].m;b++)for(let c=0;c<L[2].m;c++){
   const k=[a,b,c];let term=cis(-L.reduce((s,l,j)=>s+k[j]*l.b/l.m,0));
   for(let i=0;i<N;i++)term=cmul(term,scale(cadd([1,0],cis(f[i]/P+L.reduce((s,l,j)=>s+k[j]*l.a[i]/l.m,0))),.5));
   expansion=cadd(expansion,scale(term,1/12));
  }
  assert(near(direct,expansion),"leaf expansion");out.leafIdentities++;
  const trees=Array.from({length:2},()=>Array.from({length:4},(_,j)=>{const m=j===0?3:2;return {m,a:Array.from({length:N},()=>rnd(m)),outs:Array.from({length:m},()=>rnd(P))}}));
  const errors=strings.map(x=>trees.map((tree,j)=>{const y=tree[0],z=tree[1+dot(y.a,x)%y.m];return (x.slice(3*j,3*j+3).reduce((a,b)=>a+b,0)-z.outs[dot(z.a,x)%z.m]+P)%P}));
  const moment=errors.reduce((a,e)=>a+2**e.filter(v=>v===0).length,0)/errors.length;
  let sum=[0,0];for(let a=0;a<P;a++)for(let b=0;b<P;b++){let avg=[0,0];for(const e of errors)avg=cadd(avg,scale(cis((a*e[0]+b*e[1])/P),1/errors.length));sum=cadd(sum,scale(avg,(a===0?1+1/P:1/P)*(b===0?1+1/P:1/P)))}
  assert(near(sum,[moment,0]),"moment");out.moments++;
 }
 for(let n=1;n<=6;n++)for(let x=0;x<(1<<n);x++){
  let acc=0;const prefix=[];for(let j=0;j<n;j++){acc=(acc+((x>>j)&1))%P;prefix.push(acc)}
  const phases=prefix.flatMap(v=>[{kind:0,v},{kind:1,v},{kind:2,v}]);
  const trans=(s,z)=>{const b=Math.floor(s/P),a=s%P;return z.kind===0?b*P+z.v:z.kind===1?(b||a!==z.v?P:0)+a:b*P};
  let actual=0;const path=[actual];for(const z of phases){actual=trans(actual,z);path.push(actual)}assert(actual===0,"real path");
  let safe=Array.from({length:2*P},(_,s)=>s<P);const bank=[safe];for(let i=phases.length-1;i>=0;i--){safe=Array.from({length:2*P},(_,s)=>safe[trans(s,phases[i])]);bank.unshift(safe)}
  for(let j=0;j<n;j++)for(let a=0;a<P;a++){const i=3*j+1;assert((path[i]===a)===(a===prefix[j]),"reachable");assert(bank[i][a]===(a===prefix[j]),"safe");out.forcedCheckpoints++}
 }
 for(let n=1;n<=64;n++)for(let s=0;s<=n;s++){const M=2**Math.ceil(Math.log2(n+1));assert(s%M===s,"growing modulus");out.crt++}
 return out
}
console.log(JSON.stringify(checker()));
