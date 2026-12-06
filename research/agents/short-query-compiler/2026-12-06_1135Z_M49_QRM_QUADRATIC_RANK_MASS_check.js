console.log((function checker(){
  let seed=0x78c413,counts={bias:0,span:0,tree:0,pair:0,vector:0,cache:0,escape:0};
  const rnd=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k};
  const ck=(b,k)=>{if(!b)throw Error(k);counts[k]++};
  const xor=(a,b)=>a.map((v,i)=>v^b[i]);
  const rank=(rows,d)=>{rows=rows.slice();let k=0;for(let j=0;j<d;j++){let i=rows.findIndex((v,i)=>i>=k&&(v&(1<<j)));if(i<0)continue;[rows[k],rows[i]]=[rows[i],rows[k]];for(let a=k+1;a<rows.length;a++)if(rows[a]&(1<<j))rows[a]^=rows[k];k++}return k};
  for(const n of [2,3,4]){
    const d=2*n,N=1<<d,K=1<<n,mod={2:7,3:11,4:19}[n];
    const mul=(a,b)=>{let t=0;while(b){if(b&1)t^=a;b>>=1;a<<=1;if(a&K)a^=mod}return t};
    const F=Array.from({length:K},(_,z)=>Array.from({length:N},(_,x)=>mul(z,mul(x&(K-1),x>>n))&1));
    const zero=Array(N).fill(0);
    const polrank=p=>rank(Array.from({length:d},(_,i)=>{let row=0;for(let j=0;j<d;j++)if(p[(1<<i)^(1<<j)]^p[1<<i]^p[1<<j]^p[0])row|=1<<j;return row}),d);
    const phase=p=>p.reduce((s,v)=>s+(v?-1:1),0)/N;
    function poly(kind){let l=Array.from({length:d},()=>rnd(2)),q=[];for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)if(kind===2&&rnd(7)===0)q.push([i,j]);const c=rnd(2);return Array.from({length:N},(_,x)=>{let a=c;for(let i=0;i<d;i++)if(l[i])a^=(x>>i)&1;for(const [i,j] of q)a^=((x>>i)&1)&((x>>j)&1);return a})}
    function span(ps){let arr=[zero];for(const p of ps)arr=arr.concat(arr.map(a=>xor(a,p)));return arr}
    const mk=(depth,kind)=>depth===0||rnd(5)===0?{bit:rnd(2)}:{p:poly(kind),child:[mk(depth-1,kind),mk(depth-1,kind)]};
    const run=(t,x)=>t.p?run(t.child[t.p[x]],x):t.bit;
    function stats(t,ps=[]){if(!t.p){let a=span(ps),r=Math.max(...a.map(polrank));return {W:a.reduce((s,p)=>s+2**(polrank(p)/2),0)/a.length,L:ps.length+r/2}}let l=stats(t.child[0],ps.concat([t.p])),r=stats(t.child[1],ps.concat([t.p]));return {W:l.W+r.W,L:Math.max(l.L,r.L)}}
    for(let z=1;z<K;z++){ck(polrank(F[z])===d,"bias");ck(phase(F[z])===2**(-n),"bias")}
    for(let it=0;it<150;it++){
      const p=poly(2),q=poly(2),z=1+rnd(K-1),w=z^(1+rnd(K-1));
      const rp=polrank(p),rq=polrank(q);
      ck(Math.abs(phase(p))<=2**(-rp/2),"bias");ck(polrank(xor(p,q))<=rp+rq,"span");
      ck(Math.abs(phase(xor(F[z],p)))<=Math.min(1,2**(rp/2-n)),"bias");
      const t=mk(rnd(3),it%2?1:2),u=mk(rnd(3),it%3?1:2),s=stats(t),v=stats(u);
      ck(s.W<=2**s.L&&v.W<=2**v.L,"tree");
      const at=Array.from({length:N},(_,x)=>run(t,x)),au=Array.from({length:N},(_,x)=>run(u,x));
      ck(Math.abs(phase(xor(F[z],at)))<=s.W*2**(-n),"tree");
      ck(Math.abs(phase(xor(xor(F[z],F[w]),xor(at,au))))<=s.W*v.W*2**(-n),"pair");
      const z2=z===1?2:1;let successes=0;for(let x=0;x<N;x++)if(at[x]===F[z][x]&&au[x]===F[z2][x])successes++;
      ck(successes/N<=.25+2**(-n)*s.W*v.W,"vector");
    }
    for(let it=0;it<25;it++){
      const g=rnd(2),M=1<<g,cache=Array.from({length:N},()=>rnd(M));
      const trees=Array.from({length:M},()=>Array.from({length:K},()=>mk(it%2,1)));
      let L=0;for(const row of trees)for(const t of row)L=Math.max(L,stats(t).L);
      let c=0;for(let x=0;x<N;x++)for(let z=0;z<K;z++)c+=run(trees[cache[x]][z],x)===F[z][x]?1:-1;
      ck(Math.abs(c/(N*K))<=Math.sqrt(M*(1/K+(1-1/K)*Math.min(1,2**(2*L-n))))+1e-12,"cache");
    }
    for(let z=1;z<K;z++){const t={p:F[z],child:[{bit:0},{bit:1}]};ck(stats(t).L===n+1&&Array.from({length:N},(_,x)=>run(t,x)===F[z][x]).every(Boolean),"escape")}
  }
  return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0),failures:0};
})());
