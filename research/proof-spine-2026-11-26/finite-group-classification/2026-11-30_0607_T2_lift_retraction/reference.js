const result=(function check(){
 const W=[[-1,5,6],[-2,3,4],[2,-3,4],[1,3,-4],[1,2,-4],[-1,-2,-3]],P=[[2,5,-4],[1,3,-2],[-2,1,-4],[-5,6,-3],[5,-1,4],[-3,2,4],[-5,3,-1]],A=[[4,-2,9],[5,1,2],[4,-7,-2],[-8,5,-3],[6,8,-5],[-3,-1,8],[3,7,1],[-4,-7,-6],[-6,3,-4],[6,-5,-1],[7,2,-8]];
 const F=[[5,-4,6],[6,-4,-3],[-5,4,1],[2,4,1],[-2,-1,-3],[-6,-2,-1],[-5,3,2],[3,5,-6]];
 const assert=(b,m)=>{if(!b)throw Error(m)},bit=(u,i)=>(u>>i)&1,lit=(u,l)=>bit(u,Math.abs(l)-1)^Number(l<0),def=(u,cs)=>cs.reduce((s,c)=>s+Number(c.reduce((a,l)=>a^lit(u,l),0)===0),0),wt=u=>{let n=0;while(u){u&=u-1;n++}return n};
 let local=0;
 function tab(cs,p,q){let out=[];for(let e=0;e<1<<q;e++){let h={},mins=[];for(let u=0;u<1<<p;u++){let d=def(u|(e<<p),cs);h[d]=(h[d]||0)+1;local++}let k=Math.min(...Object.keys(h).map(Number));for(let u=0;u<1<<p;u++)if(def(u|(e<<p),cs)===k)mins.push(u);out.push({h,k,mins})}return out}
 const w=tab(W,4,2),p=tab(P,5,1),a=tab(A,8,1);
 assert(JSON.stringify(w.map(x=>[x.k,x.h[x.k]]))===JSON.stringify([[0,1],[1,4],[1,4],[0,1]]),"W table");assert(p[1].mins.length===1&&p[1].mins[0]===11&&p[0].k===1&&p[0].h[1]===3,"P table");assert(a[0].mins.length===1&&a[0].mins[0]===224&&a[0].k===1&&a[1].k===2&&a[1].h[2]===13,"A table");
 function poly(fs,k){let z=Array(k+1).fill(0);z[0]=1;for(let f of fs){let y=Array(k+1).fill(0);for(let i=0;i<=k;i++)for(let j=0;j+i<=k;j++)y[i+j]+=z[i]*(f[j]||0);z=y}return z[k]}
 const edges=[...Array.from({length:12},(_,i)=>[i,(i+1)%12,i%2]),...Array.from({length:12},(_,i)=>[i,12+i%3,Number(i<6)])];
 let tables=[Array(4096).fill(0),Array(4096).fill(0)],cuts=0,margin=99;
 for(let t=0;t<4096;t++){let x=Number(wt(t)>6),d=wt(t^(x?4095:0));for(let h=0;h<8;h++){let y=t|(h<<12),c=edges.reduce((s,[i,j])=>s+(bit(y,i)^bit(y,j)),0);cuts++;if(d){margin=Math.min(margin,c-d);assert(c>=d+2,"cut");if(c===d+2)tables[x][t^(x?4095:0)]+=4**c}}}
 for(let x=0;x<2;x++)for(let i=0;i<12;i++)for(let t=0;t<4096;t++)if(bit(t,i))tables[x][t]+=tables[x][t^(1<<i)];
 let pin=poly([a[0].h,p[1].h,p[1].h],3),rev=poly([a[1].h,p[0].h,p[0].h],4);assert(pin===66&&rev===117,"pin shell");
 function weight(F,n,x){let idx=Array.from({length:n},()=>[0,6]),good=Array(n).fill(0),r=0;function add(l,d){let i=Math.abs(l)-1,j=idx[i][Number(l<0)]++;good[i]|=Number(d)<<j}
 for(let [u,v,z] of F){for(let [l,k] of [[u,v],[u,z],[v,z]]){let d=lit(x,l)===lit(x,k);add(l,d);add(k,d);r+=Number(d)}let d=(lit(x,u)^lit(x,v)^lit(x,z))===0;for(let l of [u,v,z])add(l,d)}
 assert(idx.every(([a,b])=>a===6&&b===12),"balance");let wire=0,split=0;for(let i=0;i<n;i++){let b=bit(x,i);for(let [j,k,s] of edges){let z=b^s;wire+=w[3*z].h[2]||0}split+=tables[b][good[i]]}return wire+split+pin*3*F.length+rev*r}
 let counts={},total=0,nSAT=0;for(let x=0;x<64;x++)if(F.every(c=>c.some(l=>lit(x,l)))){nSAT++;let z=weight(F,6,x);total+=z;counts[z]=(counts[z]||0)+1}
 assert(nSAT===19&&total===223934&&counts[7112]===1&&counts[61234]===1,"source shell counterexample");
 return {local,cuts,margin,pin,rev,nSAT,total,counts};
})();
console.log(JSON.stringify(result,null,2));
