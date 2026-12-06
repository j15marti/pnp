// M49-SDF-6 tagged dictionary checks
const assert=(x)=>{if(!x)throw Error('assertion');};
const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
const rank=rows=>{let basis=[];for(let x of rows){while(x){let i=31-Math.clz32(x);if(basis[i])x^=basis[i];else{basis[i]=x;break;}}}return basis.filter(Boolean).length;};
const binom=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return a;};
const V=(r,k)=>Array.from({length:Math.min(r,k)+1},(_,i)=>binom(r,i)).reduce((a,b)=>a+b,0);
let checks={tagged:0,rowspace:0,group:0};
for(let r=1;r<=3;r++)for(let Y=0;Y<1<<((1<<r)-1);Y++){
 let cols=[];for(let a=1;a<1<<r;a++)for(let i=0;i<2;i++)cols.push({a,i,t:i^((Y>>(a-1))&1)});
 for(let z=0;z<1<<cols.length;z++){
  if(pc(z)>3)continue;let x=0,t=0,l=0,p=0;
  for(let j=0;j<cols.length;j++)if(z>>j&1){let c=cols[j];x^=c.a;t^=c.t;l^=1<<(c.a-1);p^=c.i;}
  assert((pc(l&Y)%2^p)===t);assert(pc(l)<=pc(z));let xx=0;for(let a=1;a<1<<r;a++)if(l>>(a-1)&1)xx^=a;assert(xx===x);checks.tagged++;
 }
}
for(let r=1;r<=3;r++)for(let mask=0;mask<1<<((1<<r)-1);mask++){
 let generators=[];for(let a=1;a<1<<r;a++)if(mask>>(a-1)&1)generators.push(a);
 let span=new Set([0]);for(let a of generators)for(let x of [...span])span.add(x^a);
 let R=rank(generators);for(let k=0;k<=r;k++){assert([...span].filter(x=>pc(x)<=k).length<=V(R,k));checks.rowspace++;}
}
for(let r=1;r<=8;r++)for(let k=1;k<=r;k++){
 let u=0;let d=Math.ceil(r/k);let groups=[];for(let j=0;j<r;j+=d){let h=Math.min(d,r-j);u+=(1<<h)-1;groups.push(((1<<h)-1)<<j);}
 for(let x=0;x<1<<r;x++){let a=0,c=0;for(let g of groups)if(x&g){a^=x&g;c++;}assert(a===x&&c<=k);checks.group++;}
 assert(V(u,k)>=1<<r);
}
console.log(JSON.stringify(checks));