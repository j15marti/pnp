// M49-SMA exact finite checks. Run with node.
function check(){
  let seed=20261205, counts={selector:0,mask:0,game:0,vector:0};
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
  const bit=(x,i)=>(x>>>i)&1;
  const parity=x=>{let r=0;while(x){r^=1;x&=x-1;}return r;};
  function degree(tab,n){let a=tab.slice(),d=-1;for(let i=0;i<n;i++)for(let x=0;x<a.length;x++)if(bit(x,i))a[x]^=a[x^(1<<i)];for(let x=0;x<a.length;x++)if(a[x]){let v=x,c=0;while(v){c++;v&=v-1;}d=Math.max(d,c);}return {d,a};}
  function H(F,m,n,w,x){let a=x&((1<<m)-1),b=(x>>>m)&((1<<n)-1);let r=F(w,a,b);for(let i=0;i<m;i++)r&=bit(x,m+n+2*i+bit(a,i));return r;}
  function good(F,m,n,w){for(let a=0;a<(1<<m);a++){let p=0;for(let b=0;b<(1<<n);b++)p^=F(w,a,b);if(p)return false;}return true;}
  function assert(v){if(!v)throw Error("failed");}
  function selector(F,m,n,w){let N=3*m+n,L=2*m+n,D=L-1;let tab=Array.from({length:1<<N},(_,x)=>H(F,m,n,w,x));let r=degree(tab,N);assert((r.d<=D)===good(F,m,n,w));for(let a=0;a<(1<<m);a++){let mask=(1<<(m+n))-1;for(let i=0;i<m;i++)mask|=1<<(m+n+2*i+bit(a,i));let p=0;for(let b=0;b<(1<<n);b++)p^=F(w,a,b);assert(r.a[mask]===p);counts.selector++;}return r.d;}
  for(let f=0;f<256;f++){let F=(w,a,b)=>bit(f,w+2*a+4*b);for(let w=0;w<2;w++)selector(F,1,1,w);}
  for(let t=0;t<100;t++){let f=Array.from({length:32},()=>rand()>>>31),F=(w,a,b)=>f[w+2*a+8*b];for(let w=0;w<2;w++)selector(F,2,2,w);}
  // Exhaust every possible one-bit witness policy on the z=1 slice
  // for m=1,n=0,D=1. Masked output off that slice is necessarily zero.
  for(let f=0;f<16;f++){let F=(w,a,b)=>bit(f,w+2*a);let exists=false;for(let policy=0;policy<256;policy++){let slice=Array.from({length:8},(_,x)=>bit(policy,x));let masked=Array(8).fill(0).concat(slice);let d=degree(masked,4).d;assert((d<=1)===(policy===0||policy===255));counts.mask++;if(d<=1){let o=Array.from({length:8},(_,x)=>H(F,1,0,slice[x],x));if(degree(o,3).d<=1)exists=true;}}assert(exists===(good(F,1,0,0)||good(F,1,0,1)));counts.game++;}
  // Unique forced vector, a selects one of two parity circuits.
  for(let t=0;t<256;t++){let F=(w,a,b)=>bit(t,a*4+b)^(bit(w,a)&Number(b===0));let target=0;for(let a=0;a<2;a++){let p=0;for(let b=0;b<4;b++)p^=bit(t,a*4+b);target|=p<<a;}for(let w=0;w<4;w++){assert(good(F,1,2,w)===(w===target));selector(F,1,2,w);counts.vector++;}}
  return counts;
}
console.log(check());
