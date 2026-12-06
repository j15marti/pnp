function main(){
 let seed=0x74b0299c, checks=0;
 const ok=b=>{checks++;if(!b)throw Error("assertion "+checks)};
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function mod(x,p){return ((x%p)+p)%p}
 function inv(a,p){for(let i=1;i<p;i++)if(mod(a*i,p)===1)return i;throw Error("inverse")}
 function basis(entries,p){
   let rows=[],orig=[];
   for(const e of entries){
     let v=e.v.slice();
     for(const r of rows){let a=v[r.i];v=v.map((x,j)=>mod(x-a*r.v[j],p))}
     let i=v.findIndex(x=>x!==0);
     if(i>=0){let a=inv(v[i],p);v=v.map(x=>mod(x*a,p));rows.push({i,v});orig.push(e)}
   }
   return orig;
 }
 function solve(cols,y,p){
   let rows=[],q=cols.length;
   for(let k=0;k<q;k++){
     let v=cols[k].v.slice(),coef=Array.from({length:q},(_,i)=>Number(i===k));
     for(const r of rows){let a=v[r.i];v=v.map((x,j)=>mod(x-a*r.v[j],p));coef=coef.map((x,j)=>mod(x-a*r.c[j],p))}
     let i=v.findIndex(x=>x!==0);
     if(i>=0){let a=inv(v[i],p);rows.push({i,v:v.map(x=>mod(x*a,p)),c:coef.map(x=>mod(x*a,p))})}
   }
   let v=y.slice(),c=Array(q).fill(0);
   for(const r of rows){let a=v[r.i];v=v.map((x,j)=>mod(x-a*r.v[j],p));c=c.map((x,j)=>mod(x+a*r.c[j],p))}
   return v.every(x=>x===0)?c:null;
 }
 for(let run=0;run<1000;run++){
   let p=[2,3,5,7][rnd(4)], n=1+rnd(5), K=1<<n,t=1+rnd(9);
   let Y=Array.from({length:t},()=>Array.from({length:n},()=>rnd(p)));
   function delta(u,y){let v=1;for(let i=0;i<n;i++)v=mod(v*((u>>i&1)?y[i]:1-y[i]),p);return v}
   function deltaBasis(fixed){
     let es=[{v:Array(t).fill(1),u:0}];
     for(let i=0;i<n;i++){
       let choices=fixed.has(i)?[fixed.get(i)]:[0,1], next=[];
       for(const e of es)for(const b of choices)next.push({v:e.v.map((x,j)=>mod(x*(b?Y[j][i]:1-Y[j][i]),p)),u:e.u|(b<<i)});
       es=basis(next,p);
     }
     return es;
   }
   let all=Array.from({length:K},(_,u)=>({u,v:Y.map(y=>delta(u,y))}));
   let B0=basis(all,p),B1=deltaBasis(new Map());
   ok(B0.length===B1.length);
   let bad0=all.filter(e=>basis(all.filter(f=>f.u!==e.u),p).length<B0.length).map(e=>e.u).sort((a,b)=>a-b);
   let bad1=[];
   for(const e of B1){
     let excl=[];
     for(let i=0;i<n;i++){let fix=new Map();for(let j=0;j<i;j++)fix.set(j,e.u>>j&1);fix.set(i,1-(e.u>>i&1));excl.push(...deltaBasis(fix))}
     if(basis(excl,p).length<B1.length)bad1.push(e.u)
   }
   bad1.sort((a,b)=>a-b);
   ok(JSON.stringify(bad0)===JSON.stringify(bad1));
   ok(bad1.length<=t);
   let good=all.filter(e=>!bad1.includes(e.u)&&rnd(3)!==0).map(e=>e.u);
   let a=[{v:Array(t).fill(1),e:[]}],b=[];
   for(let i=0;i<n;i++){
     const extend=(es,k)=>es.map(e=>({e:[...e.e,k],v:e.v.map((x,j)=>mod(x*(k===0?1:k===1?Y[j][i]:Y[j][i]*Y[j][i]-Y[j][i]),p))}));
     let nb=basis([...extend(b,0),...extend(b,1),...extend(b,2),...extend(a,2)],p);
     a=basis([...extend(a,0),...extend(a,1)],p);b=nb;
   }
   let target=Y.map(y=>mod(-good.reduce((v,u)=>v+delta(u,y),0),p));
   let c=solve(b,target,p);
   ok(c!==null);ok(b.length<=t);
   for(let j=0;j<t;j++)ok(mod(c.reduce((v,x,i)=>v+x*b[i].v[j],0),p)===target[j]);
   for(let u=0;u<K;u++){
     let y=Array.from({length:n},(_,i)=>u>>i&1);
     let correction=c.reduce((v,x,j)=>v+x*b[j].e.reduce((w,k,i)=>mod(w*(k===0?1:k===1?y[i]:y[i]*y[i]-y[i]),p),1),0);
     ok(mod(correction,p)===0);
   }
 }
 return {checks,failures:0,cases:1000};
}
console.log(JSON.stringify(main(),null,2));
