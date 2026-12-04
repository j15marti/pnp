// CAH-1 / FCR-1 independent finite regression. node this-file.js
"use strict";
const assert=(b,m)=>{if(!b)throw Error(m)};
let seed=13482026;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const sat=(F,v)=>F.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
function each(n,x,fn){const a=Array(n).fill(1);function rec(i){if(i===n){fn(a);return}for(let h=1;h<=x;h++){a[i]=h;rec(i+1)}}rec(0)}
let local=0,rail=0,rank=0,relax=0,lower=0;
for(let x=1;x<=6;x++)for(const d of [-1,1])each(3,x,v=>{
  for(let p=0;p<3;p++){
    let result=true;
    for(let j=1;j<=x;j++){
      const lits=d===1?[[0,j+1,true],[1,j,false],[2,j,false]]:[[0,j,false],[1,j+1,true],[2,j+1,true]];
      let fixedTrue=false;let open=[];
      for(const [i,t,pos] of lits){
        if(i===p||t<=1||t>x){const a=i===p?v[i]>=t:t<=1;if(a===pos)fixedTrue=true}
        else open.push([i,t,pos]);
      }
      assert(open.length<=2,"width");
      result=result&&(fixedTrue||open.some(([i,t,pos])=>(v[i]>=t)===pos));
    }
    assert(result===sat([[d,0,1,2]],v),"threshold");local++;
  }
});
for(let s=0;s<128;s++){
  const b=3, F=[];
  for(let i=0;i<1+rnd(9);i++){let u=rnd(b),v=rnd(b-1);if(v>=u)v++;F.push([u,v,rnd(2),rnd(2)])}
  const C=[];for(let i=0;i<b;i++)C.push([1,0,1+2*i,2+2*i],[-1,0,1+2*i,2+2*i]);
  for(const [u,v,pu,pv] of F)C.push([-1,0,1+2*u+pu,1+2*v+pv]);
  let a=false;each(b,2,w=>{if(F.every(([u,v,pu,pv])=>(w[u]===2)!==Boolean(pu)||(w[v]===2)!==Boolean(pv)))a=true});
  let z=false;each(2*b+1,3,v=>{if(sat(C,v))z=true});
  assert(a===z,"2SAT rail");rail++;
}
for(let s=0;s<600;s++){
 const n=3+rnd(7),k=1+rnd(Math.min(3,n)),v=Array.from({length:n},()=>1+rnd(n)),ord=Array.from({length:n},(_,i)=>i).sort((a,b)=>v[a]-v[b]||a-b),S=ord.filter(a=>a<k),w=Array(n),gap=n-k;let slot=0,at=0;
 for(const a of ord){if(a<k){w[a]=(at+1)*(gap+1);at++;slot=0}else{w[a]=at*(gap+1)+(++slot)}}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){assert(v[i]>=v[j]||w[i]<w[j],"strict preservation");rank++}
}
for(let s=0;s<128;s++){
 const n=3+(s>=64?1:0),F=[];
 for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=b+1;c<n;c++)if(a!==b&&a!==c)for(const d of [-1,1])if(n===3?((s>>F.length)&1)&&rnd(2):rnd(4)===0)F.push([d,a,b,c]);
 const E=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j)E.push([i,j]);
 const id=(u,v)=>E.findIndex(e=>e[0]===u&&e[1]===v);const T=F.map(([d,a,b,c])=>d===1?[id(b,a),id(c,a)]:[id(a,b),id(a,c)]);
 let M=(1<<E.length)-1,count=0;for(let b=0;b<(1<<E.length);b++){if(!E.every(([u,v],i)=>!(b>>i&1)||!(b>>id(v,u)&1)))continue;if(!T.every(([i,j])=>(b>>i&1)||(b>>j&1)))continue;M&=b;count++}
 const P=E.filter((e,i)=>M>>i&1);
 let l=Array(n).fill(1),stop=false;
 if(count){for(let i=0;i<=n*n;i++){const old=l.join();for(const [u,v] of P)l[v]=Math.max(l[v],l[u]+1);for(const [d,a,b,c] of F)if(d===1)l[a]=Math.max(l[a],Math.min(l[b],l[c])+1);if(Math.max(...l)>n){stop=true;break}if(l.join()===old)break}}
 const h=Math.max(1,...l,...F.filter(c=>c[0]===-1).map(c=>l[c[1]]+1));
 for(let x=1;x<=n;x++)each(n,x,v=>{if(sat(F,v)){assert(count>0,"relaxation");assert(P.every(([a,b])=>v[a]<v[b]),"forced edge");assert(!stop&&h<=x,"height floor");lower++}relax++});
}
console.log(JSON.stringify({local,rail,rank,relax,lower,discrepancies:0}));
