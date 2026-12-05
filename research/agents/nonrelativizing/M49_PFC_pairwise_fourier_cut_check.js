function check(){
  let seed=184915; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
  const par=x=>{let r=0;while(x){r^=1;x&=x-1}return r};
  let moments=0,caps=0,exact=0,escape=0,incidence=0,fail=0;
  const assert=(x)=>{if(!x){fail++;throw Error("assertion failed")}};
  for(const [j,d,q,trials] of [[2,3,1,180],[3,3,1,100],[2,5,2,100]]){
    const n=j*d,N=1<<n,K=1<<j, A=4,B=4;
    const H=Array.from({length:N},(_,u)=>{let h=0;for(let i=0;i<j;i++)h|=par((u>>(i*d))&((1<<d)-1))<<i;return h});
    for(let tr=0;tr<trials;tr++){
      const bank=Array.from({length:A*K},()=>({addr:Array.from({length:(1<<q)-1},()=>rand(n)),end:Array.from({length:1<<q},()=>rand(B))}));
      const sums=Array.from({length:A},()=>new Int16Array(N*B)),counts=Array.from({length:A},()=>new Int16Array(N*B));
      for(let z=0;z<A;z++)for(let u=0;u<N;u++)for(let y=0;y<K;y++){
        let tree=bank[z*K+y],v=0;
        for(let l=0;l<q;l++)v=2*v+1+((u>>tree.addr[v])&1);
        let w=tree.end[v-((1<<q)-1)],idx=u*B+w;
        counts[z][idx]++;sums[z][idx]+=par(H[u]&y)?-1:1;
      }
      for(let z=0;z<A;z++)for(let w=0;w<B;w++){
        let sq=0,ct=0;for(let u=0;u<N;u++){sq+=sums[z][u*B+w]**2;ct+=counts[z][u*B+w]}
        assert(sq===ct);moments++;
      }
      const choices=Array.from({length:N},()=>rand(A));
      for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){
        let total=0;for(let u=0;u<N;u++){const z=choices[u] & ((1<<a)-1);for(let w=0;w<(1<<b);w++)total+=Math.abs(sums[z][u*B+w])}
        assert((total/(N*K))**2<=2**(a+b-j)+1e-12);caps++;
      }
    }
    for(let a=0;a<=j;a++){
      let stateCounts=new Map(),condEntropy=0;
      for(let u=0;u<N;u++){
        const z=H[u]&((1<<a)-1);stateCounts.set(z,(stateCounts.get(z)||0)+1);
        let g=new Map();
        for(let y=0;y<K;y++){
          const w=(y>>a)*2+par(z&y),target=par(H[u]&y);
          if(!g.has(w))g.set(w,[0,target]);
          assert(g.get(w)[1]===target);g.get(w)[0]++;
        }
        for(const [ct] of g.values()){let p=ct/K;condEntropy-=p*Math.log2(p)/N}
      }
      let startEntropy=0;for(const v of stateCounts.values()){let p=v/N;startEntropy-=p*Math.log2(p)}
      assert(startEntropy+condEntropy>=j-1e-9);exact++;
    }
  }
  for(let j=2;j<=6;j++){
    let K=1<<j,r=K-1,n=2*r;
    for(let y=1;y<K;y++){
      let weight=0;for(let v=1;v<K;v++)weight+=2*par(v&y);
      assert(weight===K && weight>r);escape++;
    }
    for(let t=0;t<100;t++){
      const u=Array.from({length:n},()=>rand(2));let c=0;for(let i=0;i<r;i++)c^=u[2*i];
      for(let y=0;y<K;y++){
        let ans=0,target=0;
        for(let v=1;v<K;v++){let i=2*(v-1),bit=par(v&y);ans^=u[i+bit];if(bit)target^=u[i]^u[i+1]}
        assert((ans^c)===target);escape++;
      }
    }
  }
  for(let tr=0;tr<2500;tr++){
    let T=10+rand(100),L=1+rand(T),m=1+rand(Math.floor(T/2)),slots=Array.from({length:T},(_,i)=>i+1);
    for(let i=T-1;i>0;i--){let j=rand(i+1);[slots[i],slots[j]]=[slots[j],slots[i]]}
    let spans=Array.from({length:m},(_,i)=>{let a=slots[2*i],b=slots[2*i+1];return [Math.min(a,b),Math.max(a,b)]});
    let Lambda=0;for(let t=0;t<T;t++)Lambda=Math.max(Lambda,spans.filter(([a,b])=>a<=t&&t<b).length);
    let sum=0;for(let t=0;t<=T-L;t++)sum+=spans.filter(([a,b])=>t<a&&b<=t+L).length;
    assert(sum>=m*L-Lambda*T-L*L);incidence++;
  }
  return {moments,caps,exact,escape,incidence,fail};
}
console.log(JSON.stringify(check()));
