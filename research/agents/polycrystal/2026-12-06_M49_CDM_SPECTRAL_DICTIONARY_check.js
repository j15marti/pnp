"use strict";
function run(){
"use strict";
let seed=0x43444d32,counts={spectral_cases:0,projection_balls:0,fourier_support:0,atom_checks:0,linear_cache:0,dictionary_rank:0,bent_coefficients:0};
const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
const check=(b,m)=>{if(!b)throw Error(m)};
const wt=x=>{let r=0;while(x){x&=x-1;r++}return r};
const chi=x=>wt(x)%2?-1:1;
const rank=xs=>{let b=[];for(let x of xs){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length};
const xorRows=(a,t)=>a.reduce((v,w,j)=>v^(((t>>j)&1)?w:0),0);
const span=a=>[...new Set(Array.from({length:1<<a.length},(_,j)=>xorRows(a,j)))];
const wht=a=>{a=a.slice();for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y;}return a};
const simplex=k=>Array.from({length:k},(_,j)=>Array.from({length:(1<<k)-1},(_,i)=>(((i+1)>>j)&1)<<i).reduce((a,b)=>a|b,0));
const tree=(dict,q)=>q===0||rnd(5)===0?{v:chi(rnd(2))}:{m:dict[rnd(dict.length)],l:tree(dict,q-1),r:tree(dict,q-1)};
const ev=(t,x)=>t.m===undefined?t.v:ev(chi(t.m&x)===1?t.l:t.r,x);
const ball=(dict,q)=>{let a=new Set([0]);for(let i=0;i<q;i++)a=new Set([...a,...[...a].flatMap(x=>dict.map(y=>x^y))]);return a};
function spectral(n,rows,dict,q,rep){
let N=1<<n,M=1<<rows.length,W=span(rows),V=ball(dict,q),V2=ball(dict,2*q);
check(W.length===M&&W.slice(1).every(w=>!V2.has(w)),"separation");
let used=new Set();for(let w of W)for(let v of V){check(!used.has(w^v),"disjoint balls");used.add(w^v)}
for(let z=0;z<rep;z++){
 let s=rnd(Math.min(3,rows.length)+1),K=1<<s;
 let banks=Array.from({length:K},()=>W.map(()=>tree(dict,q)));
 let signs=banks.map(B=>B.map((T,j)=>Array.from({length:N},(_,x)=>ev(T,x)*chi(W[j]&x))));
 let cache=Array.from({length:N},(_,x)=>{if(z%2===0)return rnd(K);let best=0;for(let c=1;c<K;c++)if(signs[c].reduce((a,f)=>a+f[x],0)>signs[best].reduce((a,f)=>a+f[x],0))best=c;return best});
 let total=0;
 for(let c=0;c<K;c++){
  let ind=cache.map(a=>+(a===c)),F=wht(ind),energy=F.reduce((a,b)=>a+b*b,0),proj=0;
  for(let j=0;j<M;j++){
   let Wj=W[j],G=wht(signs[c][j]);
   for(let h=0;h<N;h++){if(!V.has(h^Wj))check(G[h]===0,"Fourier support");counts.fourier_support++}
   let mass=[...V].reduce((a,v)=>a+F[Wj^v]**2,0);proj+=mass;
   let sum=signs[c][j].reduce((a,v,x)=>a+v*ind[x],0);total+=sum;
   check(sum*sum<=mass,"projection Cauchy");counts.projection_balls++;
  }
  check(proj<=energy,"disjoint Parseval");
 }
 check(total*total<=K*M*N*N,"spectral cache bound");counts.spectral_cases++;
 // Moment atom bound on the basis queries only, for any r with separation.
 for(let c=0;c<K;c++){let k=rows.length;for(let r=1;2*r<=k;r++){
 let A=Array.from({length:1<<k},(_,i)=>i).filter(i=>wt(i)<=r);
 let okay=A.every(a=>A.every(b=>a===b||!ball(dict,wt(a^b)*q).has(xorRows(rows,a^b))));
 if(!okay)continue;
 let hist=Array(1<<k).fill(0);
 for(let x=0;x<N;x++){let e=0;for(let j=0;j<k;j++)if(ev(banks[c][1<<j],x)*chi(rows[j]&x)<0)e|=1<<j;hist[e]++}
 for(let h of hist){check(h*A.length<=N,"atom bound");counts.atom_checks++}
 }}
}
}
spectral(7,simplex(3),[1,2,4,8,16,32,64],1,300);
spectral(7,simplex(3),[3,5,9,17,33,65],1,300); // every two dictionary vectors have weight <=2; one query cannot bridge distance four
for(let n=3;n<=6;n++)for(let rep=0;rep<120;rep++){
 let k=1+rnd(Math.min(3,n)),rows;do{rows=Array.from({length:k},()=>rnd(1<<n));}while(rank(rows)!==k);
 let dict=Array.from({length:1+rnd(n+2)},()=>1+rnd((1<<n)-1)),Q=rnd(4),Dset=ball(dict,Q),C=span(rows);
 // exact rank loss for arbitrary selected affine measurements
 for(let r=0;r<=Q;r++){
  let queries=Array.from({length:r},()=>dict[rnd(dict.length)]),V=span(queries),intersection=C.filter(x=>V.includes(x));
  let rk=rank(rows)+rank(queries)-rank([...rows,...queries]);check(intersection.length===(1<<rk),"dictionary rank");
  let freq=Array(1<<k).fill(0);for(let x=0;x<(1<<n);x++)if(queries.every(w=>chi(w&x)===1)){let y=rows.reduce((v,w,i)=>v|((chi(w&x)<0?1:0)<<i),0);freq[y]++}
  check(freq.filter(Boolean).length===(1<<(k-rk)),"syndrome conditional rank");counts.dictionary_rank++;
 }
 let s=rnd(Math.min(3,n)+1),cache=Array.from({length:s},()=>rnd(1<<n)),V=span(cache),w=rnd(1<<n),d=Math.min(...V.map(v=>wt(v^w)));
 // optimize exact decision tree on the zero cache fiber (other fibers are translates)
 let inputs=Array.from({length:1<<n},(_,x)=>x).filter(x=>cache.every(v=>chi(v&x)===1));
 let memo=new Map();
 function exact(xs){let key=xs.join(",");if(memo.has(key))return memo.get(key);if(xs.every(x=>chi(x&w)===chi(xs[0]&w)))return 0;let ans=n;for(let i=0;i<n;i++){let a=xs.filter(x=>!(x&(1<<i))),b=xs.filter(x=>x&(1<<i));if(a.length&&b.length)ans=Math.min(ans,1+Math.max(exact(a),exact(b)))}memo.set(key,ans);return ans}
 check(exact(inputs)===d,"linear cache exact distance");counts.linear_cache++;
}
let bent=[];
for(let k=2;k<=12;k+=2){let M=1<<k,signs=Array.from({length:M},(_,y)=>{let b=0;for(let j=0;j<k;j+=2)b^=((y>>j)&1)*((y>>(j+1))&1);return b?-1:1}),W=wht(signs),mag=1<<(k/2);for(let w of W){check(Math.abs(w)===mag,"bent Fourier");counts.bent_coefficients++}bent.push({k,linear_bias:2/M,bent_bias:(1+(M-1)/mag)/M});}
const volume=(k,r)=>{let c=1n,s=1n;for(let i=1;i<=r;i++){c=c*BigInt(k-i+1)/BigInt(i);s+=c}return s};
const ceilLog=x=>x<=1n?0:(x-1n).toString(2).length;
let example=[];for(let q of [1,2,4,8,16,32,64,128,256,512]){let k=512,D=1024,r=Math.min(Math.floor(k/2),Math.floor((D-1)/(2*q)));example.push({q,r,basis_cache_min:k*q<D?k:ceilLog(volume(k,r)),all_masks_cache_min:2*q<D?k:0})}
return {seed:"0x43444d32",counts,bent,example,status:"PASS"};
}
console.log(JSON.stringify(run(),null,2));
