function checkDAR(){
  let count={pairwise:0,curveDegree:0,berlekampWelch:0,hadamard:0,erasureMasks:0,advantage:0};
  const check=(v,k)=>{if(!v)throw Error(k+" failed at "+JSON.stringify(count));count[k]++};
  let seed=20261206;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z};
  for(const [q,irr] of [[8,11],[16,19]]){
    const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&q)a^=irr}return c};
    const pow=(a,k)=>{let c=1;while(k){if(k&1)c=mul(c,a);a=mul(a,a);k>>=1}return c};
    const inv=a=>{if(!a)throw Error("zero inverse");return pow(a,q-2)};
    const val=(a,t)=>a.reduceRight((v,c)=>mul(v,t)^c,0);
    const rankSpan=S=>{const span=new Set([0]);for(const m of S){for(const v of [...span])span.add(v^m)}return span.size};
    const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
    for(let a=1;a<q;a++)for(let b=a+1;b<q;b++){
      const seen=new Set;
      for(let u=0;u<q;u++)for(let v=0;v<q;v++){
        const x=mul(a,u)^mul(mul(a,a),v),y=mul(b,u)^mul(mul(b,b),v);
        seen.add(x*q+y);
      }
      check(seen.size===q*q,"pairwise");
    }
    function solve(A,n){
      let r=0,piv=[];
      for(let j=0;j<n&&r<A.length;j++){
        let i=r;while(i<A.length&&!A[i][j])i++;
        if(i===A.length)continue;
        [A[r],A[i]]=[A[i],A[r]];
        const t=inv(A[r][j]);for(let k=j;k<=n;k++)A[r][k]=mul(A[r][k],t);
        for(let i2=0;i2<A.length;i2++)if(i2!==r&&A[i2][j]){
          const f=A[i2][j];for(let k=j;k<=n;k++)A[i2][k]^=mul(f,A[r][k]);
        }
        piv.push(j);r++;
      }
      for(let i=r;i<A.length;i++)if(A[i][n])return null;
      const x=Array(n).fill(0);for(let i=0;i<r;i++)x[piv[i]]=A[i][n];return x;
    }
    function recover(pts,d){
      if(pts.length<d+1)return null;
      const e=Math.floor((pts.length-d-1)/2),nn=d+e+1,vars=nn+e;
      const A=pts.map(([t,y])=>[...Array.from({length:nn},(_,i)=>pow(t,i)),...Array.from({length:e},(_,i)=>mul(y,pow(t,i))),mul(y,pow(t,e))]);
      const sol=solve(A,vars);if(!sol)return null;
      const N=sol.slice(0,nn),E=[...sol.slice(nn),1],P=Array(d+1).fill(0);
      for(let i=d;i>=0;i--){P[i]=N[i+e];for(let j=0;j<=e;j++)N[i+j]^=mul(P[i],E[j])}
      if(N.some(x=>x))return null;return P;
    }
    for(let trial=0;trial<4000;trial++){
      const d=1+rnd(Math.min(4,q-2)),coeff=Array.from({length:d+1},()=>rnd(q));
      const z=rnd(q),u=rnd(q),v=rnd(q);
      // composition of polynomial with z+u*t+v*t^2
      const P=Array(2*d+1).fill(0);let basis=[1];
      for(let i=0;i<=d;i++){
        for(let j=0;j<basis.length;j++)P[j]^=mul(coeff[i],basis[j]);
        const next=Array(basis.length+2).fill(0);
        for(let j=0;j<basis.length;j++){next[j]^=mul(basis[j],z);next[j+1]^=mul(basis[j],u);next[j+2]^=mul(basis[j],v)}
        basis=next;
      }
      for(let t=0;t<q;t++)check(val(P,t)===val(coeff,z^mul(t,u)^mul(mul(t,t),v)),"curveDegree");
      const pts=[];let bad=0;
      for(let t=1;t<q;t++){const typ=rnd(7);if(typ===0)continue;const y=val(P,t);if(typ===1){bad++;pts.push([t,y^(1+rnd(q-1))])}else pts.push([t,y]);}
      if(pts.length-2*bad>2*d){const rec=recover(pts,2*d);check(rec!==null&&rec.every((c,i)=>c===P[i]),"berlekampWelch")}
    }
    // all binary words and masks for the small fields; check Parseval and list-size bound.
    for(let word=0;word<2**q;word++){
      let sum=0;const cor=[];
      for(let s=0;s<q;s++){
        let c=0;for(let m=0;m<q;m++)c+=(((word>>m)&1)===parity(s&m))?1:-1;
        cor.push(c);sum+=c*c;
      }
      check(sum===q*q,"hadamard");
      for(const threshold of [q/2,q/4])check(cor.filter(c=>c>=threshold).length*threshold*threshold<=q*q,"hadamard");
      const masks=[];for(let i=0;i<q;i++)if((word>>i)&1)masks.push(i);
      check(masks.length<=q/2||rankSpan(masks)===q,"erasureMasks");
      // exhaustive word disagreement identity for one candidate (varying).
      const s=word%q;let g=0,e=0,zr=0;
      for(let i=0;i<q;i++){if((word>>i)&1){if(parity(i&s))g++;else e++;}else zr++;}
      check(2*g+zr===q+g-e,"advantage");
    }
  }
  return {count,total:Object.values(count).reduce((a,b)=>a+b,0),failures:0};
}
console.log(JSON.stringify(checkDAR(),null,2));
