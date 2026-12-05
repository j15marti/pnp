const check = function(){
"use strict";
let stats={fibers:0,certificate_bounds:0,one_probe_fibers:0,code_sources:0,code_pair_checks:0,scalar_bucket_checks:0,hash_list_checks:0,game_checks:0};
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return a};
const dim=(r,t)=>Array.from({length:t+1},(_,i)=>choose(r,i)).reduce((a,b)=>a+b,0);
const assert=(x,msg)=>{if(!x)throw Error(msg)};
for(let r=2;r<=4;r++){
 const n=1<<r, near=Array.from({length:n},(_,x)=>Array.from({length:n},(_,a)=>{let b=0;for(let y=0;y<n;y++)if(((x^y)&a)===0)b|=1<<y;return b}));
 for(let f=1;f<(1<<n);f++){
  const c=Array(r+1).fill(0);
  for(let x=0;x<n;x++)if(f&(1<<x)){
   let best=r;for(let a=0;a<n;a++)if(pop(a)<best&&(f&near[x][a])===(1<<x))best=pop(a);
   for(let t=best;t<=r;t++)c[t]++;
  }
  for(let t=0;t<=r;t++){assert(c[t]<=dim(r,t),"certificate dimension");stats.certificate_bounds++}
  if(c[1]===pop(f)){assert(pop(f)<=r,"one-probe maximum");stats.one_probe_fibers++}
  stats.fibers++;
 }
}
for(const r of [2,4,8,16]){
 const synd=x=>{let s=0;for(let i=0;i<r;i++)if(x&(1<<i))s^=i;return s};
 const center=x=>x^(1<<synd(x));
 for(let x=0;x<(1<<r);x++){
  const c=center(x);assert(synd(c)===0,"center");stats.code_sources++;
  for(let i=0;i<r;i++){const y=c^(1<<i);assert(center(y)===c,"partition");
   const accept=((x^y)&(1<<i))===0;assert(accept===(x===y),"one-probe equality");stats.code_pair_checks++;
  }
 }
}
let state=20261205;
const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11;}return c}
function evalp(x,z,r){let v=0;for(let i=r-1;i>=0;i--)v=mul(v,z)^((x>>i)&1);return v}
for(let trial=0;trial<100;trial++){
 const r=4,n=1<<r,M=1+rand(4),t=rand(3),D=dim(r,t);
 const labels=Array.from({length:n},()=>rand(M)),weights=Array.from({length:n},()=>1+rand(10));
 const total=weights.reduce((a,b)=>a+b,0),mass=f=>{let s=0;for(let x=0;x<n;x++)if(f&(1<<x))s+=weights[x];return s};
 const masks=Array.from({length:r},(_,i)=>{let m=0;for(let x=0;x<n;x++)if(x&(1<<i))m|=1<<x;return m});
 const fibers=Array.from({length:M},(_,j)=>{let f=0;for(let x=0;x<n;x++)if(labels[x]===j)f|=1<<x;return f});
 let accepted=0;const seeds=64;
 for(let z=0;z<8;z++)for(let w=0;w<8;w++){
  const buckets=new Map();
  for(let x=0;x<n;x++){const key=evalp(x,z,r)*8+evalp(x,w,r);buckets.set(key,(buckets.get(key)||0)|(1<<x))}
  for(const f of fibers)if(f){
   let count=0,sm=0;
   for(const b of buckets.values()){
    const memo=new Map();
    function solve(a,k){if(!a||!(a&b))return 0;if((a&b)===a)return mass(a);if(!k)return 0;const key=a*4+k;if(memo.has(key))return memo.get(key);let v=0;for(const m of masks){const l=a&m,rr=a&~m;if(l&&rr)v=Math.max(v,solve(l,k-1)+solve(rr,k-1))}memo.set(key,v);return v}
    const v=solve(f,t);if(v)count++;sm+=v;
   }
   const tops=Array.from(buckets.values(),b=>mass(b&f)).sort((a,b)=>b-a).slice(0,D).reduce((a,b)=>a+b,0);
   assert(count<=D&&sm<=tops,"disjoint rank / bucket mass");accepted+=sm;stats.scalar_bucket_checks++;
  }
 }
 const top=weights.slice().sort((a,b)=>b-a).slice(0,M*D).reduce((a,b)=>a+b,0);
 // delta <= (r-1)^2/8^2 for two independent seeds. Square only positive gap.
 const gap=Math.max(0,accepted-seeds*top);
 assert(gap*gap<=D*(r-1)**2*seeds*total*total,"hash-list inequality");
 stats.hash_list_checks++;
}
for(let table=0;table<16;table++)for(let d=0;d<2;d++)for(let h=0;h<2;h++){
 let orig=false,root=false;
 for(let a=0;a<2;a++){
  let p=true,rr=true;
  for(let b=0;b<2;b++){const v=(table>>(2*a+b))&1;p&&=!!v;for(let c=0;c<2;c++)rr&&=(!d&&!!v)||c!==h}
  orig||=p;root||=rr
 }
 assert(root===(!d&&orig),"game root");stats.game_checks++;
}
return stats;
};
console.log(JSON.stringify(check(), null, 2));
