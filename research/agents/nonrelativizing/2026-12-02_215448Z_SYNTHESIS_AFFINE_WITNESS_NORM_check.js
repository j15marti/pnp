// AWN-1 finite exact checks; run with Node.js
const result = (function check(){
  const A=(mask,b)=>[mask,b]; const count=(rows,d)=>{
    const r=rows.map(([m,b])=>[m,b]);let k=0;
    for(let j=0;j<d;j++){let z=r.findIndex(([m],i)=>i>=k&&((m>>j)&1));if(z<0)continue;
      [r[k],r[z]]=[r[z],r[k]];
      for(let i=0;i<r.length;i++)if(i!==k&&((r[i][0]>>j)&1)){r[i][0]^=r[k][0];r[i][1]^=r[k][1];}k++;
    }return r.some(([m,b])=>m===0&&b===1)?0n:1n<<BigInt(d-k);
  };
  const par=x=>{let v=0;while(x){v^=x&1;x>>=1;}return v};
  const val=(B,x)=>B.reduce((s,[a,r])=>s+(r.every(([m,b])=>par(m&x)===b)?a:0n),0n);
  const mul=(B,C)=>B.flatMap(([a,r])=>C.map(([b,s])=>[a*b,r.concat(s)]));
  const neg=B=>B.map(([a,r])=>[-a,r]);const sub=(B,C)=>B.concat(neg(C));const one=[[1n,[]]];
  const norm=(B,d)=>{let s=0n;for(const [a,r] of B)for(const [b,t] of B)s+=a*b*count(r.concat(t),d);return s};
  const point=(x,d)=>Array.from({length:d},(_,i)=>A(1<<i,(x>>i)&1));
  const bank=(v,d)=>v.flatMap((a,x)=>a===0n?[]:[[a,point(x,d)]]);
  const project=(B,n,w)=>{
    const out=[];for(const [a,rs] of B){const r=rs.map(([m,b])=>[m,b]);let k=0;
      for(let j=n;j<n+w;j++){let z=r.findIndex(([m],i)=>i>=k&&((m>>j)&1));if(z<0)continue;[r[k],r[z]]=[r[z],r[k]];
      for(let i=0;i<r.length;i++)if(i!==k&&((r[i][0]>>j)&1)){r[i][0]^=r[k][0];r[i][1]^=r[k][1];}k++}
      out.push([a*(1n<<BigInt(w-k)),r.slice(k)]);
    }return out;
  };
  const scale=(B,a)=>B.map(([b,r])=>[a*b,r]);
  const verify=(F,G,W,n,w,D)=>norm(sub(mul(G,G),G),n)===0n&&norm(mul(sub(one,F),W),n+w)===0n&&norm(sub(project(W,n,w),scale(G,D)),n)===0n&&norm(mul(sub(one,G),F),n+w)===0n;
  let seed=39119;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let norms=0,projections=0,certificates=0,comparator=0,lcm=0;
  const assert=(c,m)=>{if(!c)throw Error(m)};
  for(let t=0;t<1000;t++){const d=1+rnd(6),n=rnd(d+1),w=d-n;
    const B=Array.from({length:1+rnd(6)},()=>[BigInt(rnd(9)-4),Array.from({length:rnd(d+2)},()=>A(rnd(1<<d),rnd(2)))]);
    let s=0n;for(let x=0;x<(1<<d);x++)s+=val(B,x)**2n;assert(norm(B,d)===s,"norm");norms++;
    const P=project(B,n,w);for(let x=0;x<(1<<n);x++){let z=0n;for(let y=0;y<(1<<w);y++)z+=val(B,x|(y<<n));assert(val(P,x)===z,"projection");projections++}
  }
  for(let f=0;f<256;f++){let Fv=Array.from({length:8},(_,i)=>BigInt((f>>i)&1)),F=bank(Fv,3);
    for(let trial=0;trial<12;trial++){let D=2n;let gv=Array.from({length:4},(_,x)=>BigInt(trial===0?Number(Fv[x]|Fv[x+4]):rnd(2)));
      let wv=Array(8).fill(0n);if(trial===0){for(let x=0;x<4;x++){if(Fv[x])wv[x]=D;else if(Fv[x+4])wv[x+4]=D;}}else{wv=wv.map(()=>BigInt(rnd(7)-3));}
      let G=bank(gv,2),W=bank(wv,3);let exp=true;
      for(let x=0;x<4;x++){if(gv[x]!==BigInt(Number(Fv[x]|Fv[x+4])))exp=false;if(wv[x]+wv[x+4]!==D*gv[x])exp=false;if((!Fv[x]&&wv[x]!==0n)||(!Fv[x+4]&&wv[x+4]!==0n))exp=false;}
      assert(verify(F,G,W,2,1,D)===exp,"certificate");certificates++;
    }
  }
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  for(let m=1;m<=8;m++){const M=(1<<m)-1;let L=1n;for(let i=1;i<=M;i++)L=L*BigInt(i)/gcd(L,BigInt(i));assert(L*BigInt(M+1)>=(1n<<BigInt(M)),"LCM bound");lcm++;
    for(let x=0;x<=M;x++)for(let y=0;y<=M;y++){const F=Number(y<x),G=Number(x!==0),W=Number(y===0)-Number(x===0&&y===0);assert(W===Number(x!==0&&y===0)&&(!W||F)&&(!F||G),"comparator");comparator++}
  }
  return {norms,projections,certificates,comparator,lcm,discrepancies:0};
})();
console.log(JSON.stringify(result));
