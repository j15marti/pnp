function main(){
  const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const ch=(n,k)=>{if(k<0||k>n)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
  const vol=(n,q)=>Array.from({length:q+1},(_,i)=>ch(n,i)).reduce((a,b)=>a+b,0);
  const mixtures=(n,D)=>{const out=[];function rec(a,k,r){if(k===n-1){out.push(a.concat(r));return}for(let j=0;j<=r;j++)rec(a.concat(j),k+1,r-j)}rec([],0,D);return out};
  let stats={colorings:0,probePolicies:0,subcubeInequalities:0,rankInequalities:0,degreeChecks:0,shortStateChecks:0,syndromeChecks:0,samplerChecks:0};
  function ok(b,msg){if(!b)throw Error(msg)}
  function run(n,s,colors){
    const M=1<<n,den=4,groups=new Map();for(let x=0;x<M;x++){let a=groups.get(colors[x])||[];a.push(x);groups.set(colors[x],a)}
    stats.colorings++;
    for(let q=0;q<=n;q++){
      const masks=Array.from({length:M},(_,i)=>i).filter(x=>pc(x)===q),mix=mixtures(masks.length,den),D=vol(n,q);let globalDelta=den;
      for(const group of groups.values()){
        let groupDelta=den;
        for(const y of group){
          let best=-1,weights=null;
          for(const w of mix){
            let v=den;for(const x of group)if(x!==y){let det=0;for(let j=0;j<masks.length;j++)if((x^y)&masks[j])det+=w[j];v=Math.min(v,det)}
            if(v>best){best=v;weights=w}
            stats.probePolicies++;
          }
          groupDelta=Math.min(groupDelta,best);
          // Integer-scaled acceptance row, extended to the full cube.
          let coeff=Array.from({length:M},(_,x)=>masks.reduce((a,b,i)=>a+(((x^y)&b)===0?weights[i]:0),0));
          for(let j=0;j<n;j++)for(let x=0;x<M;x++)if(x&(1<<j))coeff[x]-=coeff[x^(1<<j)];
          for(let x=0;x<M;x++)if(pc(x)>q){ok(coeff[x]===0,"acceptance degree");stats.degreeChecks++}
        }
        const e=den-groupDelta;
        if(den*den>D*e*e){ok(group.length*(den*den-D*e*e)<=D*(den*den-e*e),"rank/Frobenius");stats.rankInequalities++}
        globalDelta=Math.min(globalDelta,groupDelta);
      }
      for(let k=s+1;k<=n;k++){
        ok(den*(1<<k)*(ch(n,k)-ch(n-q,k))>=globalDelta*((1<<k)-(1<<s)+1)*ch(n,k),"subcube frontier");
        stats.subcubeInequalities++;
      }
    }
    // Prefix-free codes 0,10,110,111 for at most four labels.
    if(s<=2){
      const len=[1,2,3,3];
      for(let a=1;a<=3;a++)for(let k=1;k<=n;k++){
        let numShort=0,numColl=0,denom=M*ch(n,k);
        for(let x=0;x<M;x++)for(let K=0;K<M;K++)if(pc(K)===k&&len[colors[x]]<=a){
          numShort++;
          let collision=false;for(let y=0;y<M;y++)if(y!==x&&colors[y]===colors[x]&&((x^y)&~K)===0){collision=true;break}
          if(collision)numColl++;
        }
        ok(numColl*(1<<k)>=numShort*(1<<k)-(1<<a)*denom,"short-prefix collision");
        stats.shortStateChecks++;
      }
    }
  }
  for(let n=1;n<=3;n++)for(let s=0;s<=1;s++){
    const M=1<<n,base=1<<s;
    for(let z=0;z<base**M;z++){let a=z;const c=Array.from({length:M},()=>{let v=a%base;a=Math.floor(a/base);return v});run(n,s,c)}
  }
  for(let z=0;z<256;z++){let a=z;run(2,2,Array.from({length:4},()=>{let v=a%4;a=Math.floor(a/4);return v}))}
  // GF(8), modulus x^3+x+1.
  const gf=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&8)a^=11}return c};
  const power=(a,j)=>{let v=1;for(let i=0;i<j;i++)v=gf(v,a);return v};
  for(let d=2;d<=7;d++)for(let x=1;x<128;x++)if(pc(x)<d){
    let nz=false;for(let j=0;j<d-1;j++){let v=0;for(let i=0;i<7;i++)if(x&(1<<i))v^=power(i+1,j);if(v)nz=true}
    ok(nz,"Vandermonde distance");stats.syndromeChecks++;
  }
  for(let D=1;D<128;D++)for(let q=1;q<=8;q++){
    let misses=0;for(let a=0;a<8;a++)for(let b=0;b<8;b++){let found=false;for(let j=0;j<q;j++)if(D&(1<<(gf(a,j)^b)))found=true;if(!found)misses++}
    // Paley-Zygmund: miss <=1/(1+mu), mu=q*|D|/8.
    ok(misses*(8+q*pc(D))<=64*8,"pairwise sampler");
    stats.samplerChecks++;
  }
  return stats;
}
console.log(JSON.stringify(main(),null,2));
