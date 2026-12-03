// ABI-CBR-1 reproducible finite check; node, no dependencies
function check(){
 let seed=20261203; const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
 const bit=(x,i)=>(x>>>i)&1, parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const toggle=(s,m)=>s.has(m)?s.delete(m):s.add(m);
 const basis=vs=>{let b=[];for(let v of vs){for(const u of b)if((v^u)<v)v^=u;if(v){b.push(v);b.sort((a,b)=>b-a)}}return b};
 const span=(b,i)=>b.reduce((v,u,j)=>v^(bit(i,j)?u:0),0);
 const coord=(b,v)=>{let j=0;for(let i=0;i<b.length;i++)if((v^b[i])<v){v^=b[i];j|=1<<i}if(v)throw Error("span failure");return j};
 const gs=(p,t)=>{let pair=[...p].find(m=>m&&(m&(m-1)));if(pair===undefined)return [...p].some(m=>m!==0)?0:(p.has(0)?-1:1)*2**t;
 let a=pair&-pair,b=pair^a,R=new Set(),L=[],M=[];for(const m of p){if(m===pair)continue;if(m&a)L.push(m^a);else if(m&b)M.push(m^b);else R.add(m)}for(const l of L)for(const m of M)toggle(R,l|m);return 2*gs(R,t-2)};
 const walsh=a=>{for(let s=1;s<a.length;s*=2)for(let i=0;i<a.length;i+=2*s)for(let j=0;j<s;j++){let u=a[i+j],v=a[i+j+s];a[i+j]=u+v;a[i+j+s]=u-v}return a};
 let games=0,transitions=0,supports=0,residuals=0,boundaryCases=0;
 for(let trial=0;trial<500;trial++){
  const n=1+rand(7),ell=1+rand(3),f=rand(n),cuts=[f];while(cuts.at(-1)<n)cuts.push(Math.min(n,cuts.at(-1)+1+rand(3)));
  let q=Array.from({length:ell},()=>{let m=[];if(rand(2))m.push(0);for(let i=0;i<n;i++){if(rand(2))m.push(1<<i);for(let j=i+1;j<n;j++)if(rand(3)===0)m.push((1<<i)|(1<<j))}return m});
  let H=Array.from({length:1<<ell},()=>rand(2)),owners=cuts.slice(1).map(()=>rand(2));
  const value=x=>q.reduce((v,p,i)=>v|(p.reduce((z,m)=>z^Number((x&m)===m),0)<<i),0);
  const rows=cuts.map(c=>Array.from({length:c},(_,i)=>q.reduce((v,p,j)=>{for(const m of p)if((m&(1<<i))&&m!==(1<<i)&&(m>>c))v^=(m^(1<<i))<<(j*n);return v},0)));
  const bases=rows.map(basis);
  let dp=H.slice();
  const state=(x,j)=>{let v=0;for(let i=0;i<cuts[j];i++)if(bit(x,i))v^=rows[j][i];return value(x)|(coord(bases[j],v)<<ell)};
  for(let j=cuts.length-2;j>=0;j--){
    let lo=cuts[j],hi=cuts[j+1],t=hi-lo,B=bases[j],C=bases[j+1],d=ell+C.length,newdp=[];
    if(t>1)boundaryCases++;
    for(let s=0;s<1<<(ell+B.length);s++){
      let c=s&((1<<ell)-1),l=span(B,s>>ell);
      const nxt=z=>{
        let zz=z<<lo,v=0;for(let i=lo;i<hi;i++)if(bit(zz,i))v^=rows[j+1][i];
        let cn=c;
        for(let a=0;a<ell;a++){
          cn^=parity((l>>>(a*n))&zz)<<a;
          for(const m of q[a])if(m&&!(m&((1<<lo)-1))&&(m&zz)===m)cn^=1<<a;
          v^=((l>>>(a*n))&((1<<n)-1)&~((1<<hi)-1))<<(a*n);
        }
        return cn|(coord(C,v)<<ell)
      };
      let outpol=Array.from({length:d},()=>new Set()),v0=nxt(0);
      for(let a=0;a<d;a++)if(bit(v0,a))outpol[a].add(0);
      for(let i=0;i<t;i++){let v=nxt(1<<i)^v0;for(let a=0;a<d;a++)if(bit(v,a))outpol[a].add(1<<i);
      for(let u=i+1;u<t;u++){let v=nxt((1<<i)|(1<<u))^nxt(1<<i)^nxt(1<<u)^v0;for(let a=0;a<d;a++)if(bit(v,a))outpol[a].add((1<<i)|(1<<u))}}
      let arr=[];for(let lam=0;lam<1<<d;lam++){let p=new Set();for(let a=0;a<d;a++)if(bit(lam,a))for(const m of outpol[a])toggle(p,m);arr.push(gs(p,t))}
      walsh(arr);
      let brute=Array(1<<d).fill(0);for(let z=0;z<1<<t;z++)brute[nxt(z)]++;
      let outcomes=[];for(let v=0;v<arr.length;v++){if(arr[v]!==brute[v]*2**d)throw Error("Walsh count discrepancy");supports++;if(arr[v]>0)outcomes.push(dp[v])}
      newdp.push(owners[j]?Number(outcomes.every(Boolean)):Number(outcomes.some(Boolean)));transitions++;
    }
    dp=newdp;
  }
  const bruteGame=(x,j)=>{if(j===owners.length)return H[value(x)];let res=[];for(let z=0;z<1<<(cuts[j+1]-cuts[j]);z++)res.push(bruteGame(x|(z<<cuts[j]),j+1));return owners[j]?Number(res.every(Boolean)):Number(res.some(Boolean))};
  for(let x=0;x<1<<f;x++){if(dp[state(x,0)]!==bruteGame(x,0))throw Error("game discrepancy");residuals++}
  for(let j=0;j<cuts.length;j++){const sig=new Map();for(let x=0;x<1<<cuts[j];x++){let s=state(x,j),t=Array.from({length:1<<(n-cuts[j])},(_,z)=>value(x|(z<<cuts[j]))).join(",");if(sig.has(s)&&sig.get(s)!==t)throw Error("state discrepancy");sig.set(s,t)}if(new Set(sig.values()).size!==sig.size||sig.size<2**bases[j].length||sig.size>2**(ell+bases[j].length))throw Error("state-count discrepancy")}
  games++;
 }
 return {games,transitions,supports,residuals,boundaryCases,discrepancies:0}
}
console.log(JSON.stringify(check()));
