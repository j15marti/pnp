function runTests(){
  let count=0,dist=0,point=0,cache=0,line=0;
  const mod=(x,p)=>(x%p+p)%p;
  const pow=(x,e,p)=>{let r=1;while(e){if(e%2)r=r*x%p;x=x*x%p;e=Math.floor(e/2)}return r};
  const vec=(v,n,p)=>Array.from({length:n},()=>{let z=v%p;v=Math.floor(v/p);return z});
  const evalM=(y,z,p)=>{let r=0;for(let a=0;a<y.length;a++){let w=y[a];for(let i=0;i<z.length;i++)w=mod(w*((a>>i&1)?z[i]:1-z[i]),p);r=mod(r+w,p)}return r};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  let seed=123456789; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  for(let n=1;n<=3;n++)for(const p of [5,7,17]){
    let M=2**n, all=2**M, half=pow(2,p-2,p);
    for(let h=0;h<all;h++){let y=vec(h,M,2),v=evalM(y,Array(n).fill(half),p);assert(mod(v*pow(2,n,p),p)===y.reduce((a,b)=>a+b,0)%p,"count");count++}
    for(let a=0;a<M;a++){let y=Array(M).fill(0);y[a]=1;assert(evalM(y,Array(n).fill(2),p)!==0,"point");point++}
    let grid=Array.from({length:p**n},(_,i)=>vec(i,n,p));
    let tables=Array.from({length:all},(_,h)=>{let y=vec(h,M,2);return grid.map(z=>evalM(y,z,p))});
    let pairs=n<=2?Array.from({length:all},(_,a)=>Array.from({length:a},(_,b)=>[a,b])).flat():Array.from({length:128},()=>{let a=rand(all),b=rand(all-1);if(b>=a)b++;return[a,b]});
    for(const [a,b] of pairs){let eq=tables[a].reduce((s,x,i)=>s+(x===tables[b][i]),0);assert(eq*p<=n*grid.length,"distance");dist++}
    if(n===2)for(let tr=0;tr<100;tr++){let groups=Array.from({length:4},()=>[]);for(let h=0;h<all;h++)groups[rand(4)].push(h);
      for(let g of groups){if(!g.length)continue;let success=g.map(()=>0);for(let i=0;i<grid.length;i++){let freq=Array(p).fill(0);for(let h of g)freq[tables[h][i]]++;let v=freq.indexOf(Math.max(...freq));g.forEach((h,j)=>success[j]+=Number(tables[h][i]===v))}
      assert(success.filter(v=>2*v*p>(p+n)*grid.length).length<=1,"unique good target");cache++}
    }
    if(p===17)for(let tr=0;tr<100;tr++){let y=vec(rand(all),M,2),z=Array.from({length:n},()=>rand(p)),v=Array.from({length:n},()=>rand(p));let vals=Array.from({length:n+2},(_,i)=>evalM(y,z.map((u,j)=>mod(u+i*v[j],p)),p));let diff=vals;while(diff.length>1)diff=diff.slice(1).map((x,i)=>mod(x-diff[i],p));assert(diff[0]===0,"line degree");line++}
  }
  return {count,dist,point,cache,line,total:count+dist+point+cache+line};
}
console.log(JSON.stringify(runTests(),null,2));
