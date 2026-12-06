"use strict";
function check(){
 let assertions=0,matrices=0,certificateCases=0,encoders=0;
 const ok=(b)=>{assertions++;if(!b)throw Error("assertion "+assertions)};
 const pc=x=>{let t=0;for(;x;x&=x-1)t++;return t};
 const parity=x=>pc(x)&1;
 const span=(vs)=>{let a=new Set([0]);for(const v of vs)for(const x of [...a])a.add(x^v);return a};
 const entropy=counts=>{let n=counts.reduce((a,b)=>a+b,0);return counts.reduce((a,b)=>a+(b?-(b/n)*Math.log2(b/n):0),0)};
 for(let code=0;code<256;code++){
  let cols=Array.from({length:4},(_,j)=>(code>>(2*j))&3);
  if(span(cols).size!==4)continue;matrices++;
  let row=h=>cols.reduce((s,c,j)=>s|(parity(h&c)<<j),0);
  let image=z=>cols.reduce((s,c,j)=>s^(((z>>j)&1)?c:0),0);
  let d=[0,99,99],rs=[];
  for(let S=0;S<16;S++){
   let U=span(cols.filter((_,j)=>!(S>>j&1)));
   let E=[0,1,2,3].filter(h=>(row(h)&~S)===0);
   let r=Math.log2(E.length);rs[S]=r;d[r]=Math.min(d[r],pc(S));
   ok(E.length*U.size===4);
   for(let z=0;z<16;z++){
    let direct=new Set();for(let zz=0;zz<16;zz++)if((zz&S)===(z&S))direct.add(image(zz));
    ok(direct.size===U.size && [...U].every(u=>direct.has(u^image(z))));
    for(let target=0;target<4;target++)ok(direct.has(target)===E.every(h=>parity(h&(target^image(z)))===0));
   }
   for(let j=0;j<4;j++)if(!(S>>j&1)){
    let rr=2-Math.log2(span(cols.filter((_,k)=>!((S|1<<j)>>k&1))).size);ok(rr===r||rr===r+1)
   }
  }
  for(let z=0;z<16;z++)for(let y=0;y<4;y++)if(y!==image(z)){
   let a=99;for(let S=0;S<16;S++)if([0,1,2,3].some(h=>(row(h)&~S)===0&&parity(h&(y^image(z)))))a=Math.min(a,pc(S));
   let b=Math.min(...[1,2,3].filter(h=>parity(h&(y^image(z)))).map(h=>pc(row(h))));ok(a===b);certificateCases++;
  }
  for(let q=0;q<=4;q++){let rmax=Math.max(...rs.filter((_,s)=>pc(s)<=q));ok(rmax===Math.max(...[0,1,2].filter(r=>d[r]<=q)))}
 }
 const cols=[1,2,3],M=8,n=2;
 const image=z=>cols.reduce((s,c,j)=>s^(((z>>j)&1)?c:0),0);
 const r=S=>2-Math.log2(span(cols.filter((_,j)=>!(S>>j&1))).size);
 for(let enc=0;enc<256;enc++){
  encoders++;
  let groups=[[],[]];for(let z=0;z<M;z++)groups[(enc>>z)&1].push(z);
  function best(xs,q,S){
   let counts=[0,0,0,0];for(let z of xs)counts[image(z)]++;
   let b=Math.max(...counts);if(q)for(let j=0;j<3;j++)if(!(S>>j&1))b=Math.max(b,best(xs.filter(z=>!(z>>j&1)),q-1,S|1<<j)+best(xs.filter(z=>z>>j&1),q-1,S|1<<j));return b;
  }
  for(let q=0;q<=3;q++){let maxr=Math.max(...Array.from({length:8},(_,s)=>s).filter(s=>pc(s)<=q).map(r));let success=groups.reduce((s,x)=>s+best(x,q,0),0);ok(success<=Math.min(M,M*2**(1+maxr-n)));if(q<2)ok(success<M)}
  // cache-dependent two-stage adaptive read tree; rank and posterior entropy.
  let leaves=new Map();
  for(let z=0;z<M;z++){let a=(enc>>z)&1,j=a,b=(z>>j)&1,S=1<<j,k=-1,c=-1;if(b){k=2;S|=4;c=(z>>k)&1}let key=[a,b,c].join(",");if(!leaves.has(key))leaves.set(key,{counts:[0,0,0,0],rank:r(S)});leaves.get(key).counts[image(z)]++}
  let h=0,er=0;for(let v of leaves.values()){let p=v.counts.reduce((a,b)=>a+b,0)/M;h+=p*entropy(v.counts);er+=p*v.rank}ok(h+er+entropy(groups.map(x=>x.length))+1e-10>=n)
 }
 return {assertions,matrices,certificateCases,encoders};
}
console.log(JSON.stringify(check()));
