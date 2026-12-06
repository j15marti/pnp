function check(){
  let seed=0x28197065, counts={repair:0,rank:0,anf:0,cubic:0,update:0};
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const ok=(v,k)=>{if(!v)throw Error(k);counts[k]++};
  const mod=(v,M)=>(v%M+M)%M;
  const build=(f,m,M)=>{const n=1<<m, A=[f.slice()];for(let i=0;i<m;i++){const b=1<<i, p=A[i];A.push(p.map((v,x)=>mod(v+((x&b)?p[x^b]:0),M)))}return A};
  const faults=(C,f,m,M)=>{let a=[];for(let t=0;t<=m;t++)for(let x=0;x<(1<<m);x++){let b=1<<(t-1), trueLocal=t===0?f[x]:C[t-1][x]+((x&b)?C[t-1][x^b]:0), d=mod(C[t][x]-trueLocal,M);if(d)a.push([t,x,d]);}return a};
  const kernel=(i,z,t,x)=>{if(i>t)return 0;const mask=((1<<t)-1)^((1<<i)-1);return (((z^x)&~mask)===0 && ((z&mask)&~x)===0)?1:0};
  for(let m=1;m<=6;m++)for(const M of [2,3,1<<(m+1)])for(let trial=0;trial<90;trial++){
    let n=1<<m,f=Array.from({length:n},()=>rand(2)),A=build(f,m,M),C=A.map(row=>row.slice());
    for(let j=0;j<1+trial%8;j++){let t=rand(m+1),x=rand(n);C[t][x]=mod(C[t][x]+1+rand(M-1),M)}
    const E=faults(C,f,m,M);
    for(let t=0;t<=m;t++)for(let x=0;x<n;x++)ok(mod(C[t][x]-E.reduce((a,[i,z,d])=>a+d*kernel(i,z,t,x),0),M)===A[t][x],"repair");
    let z=rand(n),ff=f.slice();ff[z]^=1;let B=build(ff,m,M);
    for(let x=0;x<n;x++)ok(mod(B[m][x]-A[m][x],M)===mod((ff[z]-f[z])*kernel(0,z,m,x),M),"update");
  }
  const rank=rows=>{rows=rows.slice();let r=0;for(let bit=1;bit<=(1<<(rows.length-1));bit*=2){let p=rows.findIndex((v,i)=>i>=r&&(v&bit));if(p<0)continue;[rows[p],rows[r]]=[rows[r],rows[p]];for(let i=r+1;i<rows.length;i++)if(rows[i]&bit)rows[i]^=rows[r];r++}return r};
  for(let k=1;k<=4;k++){let n=1<<k,m=2*k,f=Array.from({length:n*n},(_,x)=>+(x%n===(x>>k))),A=build(f,m,2);const rowRank=a=>rank(Array.from({length:n},(_,i)=>a.slice(i*n,(i+1)*n).reduce((s,v,j)=>s+(v<<j),0)));
    for(let t=0;t<=m;t++)ok(rowRank(A[t])===n,"rank");
    for(let trial=0;trial<40;trial++){let C=A.map(r=>r.slice());for(let j=0;j<5;j++)C[rand(m+1)][rand(n*n)]^=1;let E=faults(C,f,m,2);for(let t=0;t<=m;t++)ok(rowRank(C[t])+E.filter(e=>e[0]<=t).length>=n,"rank")}
  }
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  for(let m=1;m<=3;m++){let n=1<<m;for(let f0=0;f0<(1<<n);f0++){let f=Array.from({length:n},(_,x)=>(f0>>x)&1),r=f.slice(),terms=[];while(r.some(Boolean)){let z=Array.from({length:n},(_,x)=>x).filter(x=>r[x]).sort((a,b)=>pop(a)-pop(b)||a-b)[0];terms.push(z);for(let x=0;x<n;x++)if((z&x)===z)r[x]^=1;}
    let A=build(f,m,2)[m];ok(terms.length===A.reduce((a,b)=>a+b,0)&&terms.every(x=>A[x]===1),"anf");
  }}
  // Three Boolean gate variables plus two original inputs, and four multiplier bits.
  for(let trial=0;trial<128;trial++){
    let gates=Array.from({length:3},(_,i)=>[rand(3),rand(i+2),rand(i+2)]);
    const gate=(op,a,b)=>op===0?(a&b):op===1?(a^b):(a^1);
    let count=0;for(let x=0;x<4;x++){let v=[x&1,(x>>1)&1];for(const [op,a,b] of gates)v.push(gate(op,v[a],v[b]));count+=v[4]}
    let gap=0;for(let x=0;x<32;x++){let v=Array.from({length:5},(_,i)=>(x>>i)&1),g=gates.map(([op,a,b],i)=>v[i+2]^gate(op,v[a],v[b]));g.push(v[4]^1);for(let y=0;y<16;y++){let q=0;for(let i=0;i<4;i++)q^=((y>>i)&1)&g[i];gap+=q?-1:1}}
    ok(gap===16*count,"cubic");
  }
  return counts;
}
console.log(JSON.stringify(check()));
