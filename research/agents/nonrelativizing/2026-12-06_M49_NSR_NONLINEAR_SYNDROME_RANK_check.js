'use strict';
function checker(){
  const xor=(a,b)=>{let c=new Set(a); for(const x of b)c.has(x)?c.delete(x):c.add(x);return c};
  const mul=(a,b)=>{let c=new Set();for(const x of a)for(const y of b){const z=x|y;c.has(z)?c.delete(z):c.add(z)}return c};
  const bit=i=>1n<<BigInt(i);
  const lin=m=>m!==0n&&(m&(m-1n))===0n;
  const deg2=m=>m!==0n&&!lin(m);
  const first=(a,p)=>[...a].find(p);
  const rows=(eq,pred)=>{let a=eq.map(x=>new Set(x)),piv=[];for(;;){let i=a.findIndex(q=>first(q,pred)!==undefined);if(i<0)return [piv,a];let p=a.splice(i,1)[0],v=first(p,pred);a=a.map(q=>q.has(v)?xor(q,p):q);piv.push([v,p]);}};
  function gauss(q,d){let fac=1n;q=new Set(q);while(true){let k=first(q,deg2);if(k===undefined){if(first(q,lin)!==undefined)return 0n;return (q.has(0n)?-1n:1n)*fac*(1n<<BigInt(d))}let x=k&(-k),y=k^x,a=new Set(),b=new Set(),c=new Set();for(const t of q){if(t===k)continue;if(t&x)a.add(t^x);else if(t&y)b.add(t^y);else c.add(t)}q=xor(c,mul(a,b));fac*=2n;d-=2;}}
  function sub(q,v,p){let a=new Set(),b=new Set();for(const t of q){if(t&v)b.add(t^v);else a.add(t)}return xor(a,mul(b,p))}
  function count(eq,V,source){let [px,r]=rows(eq,m=>lin(m)&&(m&source)!==0n);let [pq,lr]=rows(r,deg2);let h=pq.length,qs=pq.map(x=>x[1]);let [pl,rest]=rows(lr,lin);if(rest.some(q=>q.has(0n)))return {N:0n,h,s:r.length};
    for(const [v,p0] of pl){let p=xor(p0,new Set([v]));qs=qs.map(q=>sub(q,v,p));}
    let d=V-px.length-pl.length,acc=0n;
    for(let a=0;a<2**h;a++){let q=new Set();for(let j=0;j<h;j++)if((a>>j)&1)q=xor(q,qs[j]);acc+=gauss(q,d)}
    let den=1n<<BigInt(h);if(acc%den!==0n)throw Error('nonintegral');return {N:acc/den,h,s:r.length};
  }
  // Elimination drops source pivots; nonpivot source variables remain in dimension.
  let seed=19291; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed / 4294967296 * n)};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  function circuit(n,G,K){let forms=[];for(let j=0;j<G;j++)for(let k=0;k<2;k++)forms.push([rnd(2**n),rnd(2**j),rnd(2)]);for(let k=0;k<K;k++)forms.push([rnd(2**n),rnd(2**G),rnd(2)]);return {n,G,K,forms}}
  function evalF(c,x){let z=0,t=0;const e=([a,b,v])=>parity(a&x)^parity(b&z)^v;for(let j=0;j<c.G;j++)z|=(e(c.forms[2*j])&e(c.forms[2*j+1]))<<j;for(let k=0;k<c.K;k++)t|=e(c.forms[2*c.G+k])<<k;return t}
  function equations(c,copy,copies,t){let {n,G,K,forms}=c,xx=copy*n,uu=copies*n+copy*2*G,tt=copies*(n+2*G),out=[];
    for(let i=0;i<forms.length;i++){let [a,b,v]=forms[i],p=new Set();if(v)p.add(0n);for(let j=0;j<n;j++)if(a>>j&1)p.add(bit(xx+j));for(let j=0;j<G;j++)if(b>>j&1)p.add(bit(uu+2*j)|bit(uu+2*j+1));if(i<2*G)p.add(bit(uu+i));else if(t===null)p.add(bit(tt+i-2*G));else if(t>>(i-2*G)&1)p=xor(p,new Set([0n]));out.push(p)}return out}
  let fibers=0,div=0,blockers=0,strict=0,quadratics=0,one=0,two=0;
  const assert=(v,m)=>{if(!v)throw Error(m)};
  // Verify general quadratic Gauss sums separately.
  for(let d=0;d<=8;d++)for(let i=0;i<40;i++){let q=new Set();if(rnd(3)===0)q.add(0n);for(let j=0;j<d;j++){if(rnd(3)===0)q.add(bit(j));for(let k=j+1;k<d;k++)if(rnd(3)===0)q.add(bit(j)|bit(k))}let b=0n;for(let x=0n;x<(1n<<BigInt(d));x++){let v=0;for(let a of q)if((x&a)===a)v^=1;b+=v?-1n:1n}assert(gauss(q,d)===b,'Gauss');quadratics++}
  // Random circuits, exact fixed-output counts, divisibility.
  for(let i=0;i<350;i++){let n=1+rnd(7),G=rnd(5),K=1+rnd(4),c=circuit(n,G,K),br=Array(2**K).fill(0);for(let x=0;x<2**n;x++)br[evalF(c,x)]++;
    let eq=equations(c,0,1,0),source=(1n<<BigInt(n))-1n,[px,r]=rows(eq,m=>lin(m)&&(m&source)!==0n),d=n-px.length,s=r.length;
    for(let t=0;t<br.length;t++){let a=count(equations(c,0,1,t),n+2*G,source);assert(a.N===BigInt(br[t]),'fiber');assert(a.h<=s,'rank');if(a.h<s)strict++;
      if(a.N){assert(a.N>=(1n<<BigInt(Math.max(0,n-K-a.h))),'support');let power=Math.max(0,d,d+Math.ceil((n-d-K-a.h)/2));assert(a.N%(1n<<BigInt(power))===0n,'divisibility');div++;}fibers++;}}
  // Four copies with common t: count actual blockers in every selected block.
  for(let i=0;i<100;i++){let m=1+rnd(2),n=3*m,G=rnd(3),K=1+rnd(4),c=circuit(n,G,K);if(m===1)one++;else two++;
    let base=count(equations(c,0,1,0),n+2*G,(1n<<BigInt(n))-1n);
    for(let j=0;j<m;j++){let br=Array.from({length:2**K},()=>[0,0,0,0]);
      for(let x=0;x<2**n;x++){let w=(x>>(3*j))&7,w4=1^parity(w),t=evalF(c,x);for(let z=0;z<4;z++)if((z===3?w4:(w>>z)&1)===0)br[t][z]++}
      let b=br.reduce((a,v)=>a+v.reduce((p,x)=>p*BigInt(x),1n),0n),eq=[];
      for(let z=0;z<4;z++){eq.push(...equations(c,z,4,null));let p=new Set();if(z<3)p.add(bit(z*n+3*j+z));else{p.add(0n);for(let q=0;q<3;q++)p.add(bit(z*n+3*j+q))}eq.push(p)}
      let a=count(eq,4*(n+2*G)+K,(1n<<BigInt(4*n))-1n);assert(a.N===b,'blocker count');assert(a.h<=4*base.h+4,'blocker rank');blockers++;}}
  return {quadratics,fibers,div,strict,blockers,one,two};
}
console.log(JSON.stringify(checker()));
