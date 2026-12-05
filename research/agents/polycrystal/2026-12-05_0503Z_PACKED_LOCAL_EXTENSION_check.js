function check(){
  const add=(a,b)=>a^b;
  const mul=(a,b)=>{let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&256)a^=0x11b;}return z;};
  const pow=(a,n)=>{let r=1;while(n){if(n&1)r=mul(r,a);a=mul(a,a);n>>=1;}return r;};
  const inv=a=>{if(!a)throw Error("zero inverse");return pow(a,254);};
  const assert=(x,m)=>{if(!x)throw Error(m);};
  const decode=(a)=>{let M=Array.from({length:a},(_,i)=>Array.from({length:2*a},(_,j)=>j<a?pow(1<<i,1<<j):Number(j-a===i)));
  for(let j=0;j<a;j++){let p=j;while(p<a&&!M[p][j])p++;assert(p<a,"singular");[M[j],M[p]]=[M[p],M[j]];let v=inv(M[j][j]);M[j]=M[j].map(t=>mul(t,v));for(let i=0;i<a;i++)if(i!==j){let f=M[i][j];M[i]=M[i].map((x,k)=>x^mul(f,M[j][k]));}}
  return Array.from({length:a},(_,i)=>M.map(row=>row[a+i]));};
  const ev=(c,z)=>c.reduce((s,v,j)=>s^mul(v,pow(z,1<<j)),0);
  let state=261205;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n;};
  let bitChecks=0,linearChecks=0,truthChecks=0,interpolationChecks=0,pairChecks=0,parityChecks=0,escapeMismatch=0;
  for(let a=1;a<=4;a++){const C=decode(a);for(let z=0;z<(1<<a);z++)for(let i=0;i<a;i++){assert(ev(C[i],z)===((z>>i)&1),"bit");bitChecks++;}
  for(let q=0;q<100;q++){let x=rnd(256),y=rnd(256);for(let i=0;i<a;i++){assert(ev(C[i],x^y)===(ev(C[i],x)^ev(C[i],y)),"linear");linearChecks++;}}
  for(let r=0;r<30;r++){const n=2*a,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(5)===0&&edges.length<10)edges.push([i,j]);
    const P=(z,w)=>{const B=[...C.map(c=>ev(c,z)),...C.map(c=>ev(c,w))];return edges.reduce((v,[i,j])=>mul(v,1^mul(B[i],B[j])),1);};
    const F=(z,w)=>{const v=z|(w<<a);return Number(edges.every(([i,j])=>!((v>>i&1)&&(v>>j&1))));};
    for(let z=0;z<(1<<a);z++)for(let w=0;w<(1<<a);w++){assert(P(z,w)===F(z,w),"boolean agreement");truthChecks++;}
    let z=rnd(1<<a),w=rnd(1<<a),x=rnd(256),y=rnd(256),sum=0;for(let t=1;t<256;t++)sum^=P(z^mul(t,x),w^mul(t,y));assert(sum===F(z,w),"interpolation");interpolationChecks++;
  }}
  // Paired assignment weights at identical off-domain point, arbitrary nonbinary alphabet.
  for(let k=2;k<=5;k++){const A=Array.from({length:k},(_,i)=>i), z=k;
    const L=A.map(i=>A.reduce((v,j)=>i===j?v:mul(v,mul(z^j,inv(i^j))),1));
    const c=mul(L[0],L[1]);assert(c!==0,"weight");
    for(let trial=0;trial<20;trial++){const n=2,mask=rnd(16);let sum=0,count=0;
      for(let x=0;x<k;x++)for(let y=0;y<k;y++)for(let u=0;u<k;u++)for(let v=0;v<k;v++){
        if(x>1||y>1||u>1||v>1||x===y||u===v)continue;
        if(!(mask&(1<<(x+2*u))))continue;
        count++;sum^=mul(mul(L[x],L[y]),mul(L[u],L[v]));
      }
      assert(sum===((count&1)?pow(c,n):0),"paired count");pairChecks++;
    }
    // canonical x=1,y=0 versus a noncanonical product using the same Lagrange factors
    const canonical=c, alternative=mul(mul(L[0],L[1])^mul(L[1],L[0]),L[1]);
    assert(canonical!==alternative,"off-cube escape");escapeMismatch++;
  }
  // parity independent-set gadget: one literal vertex per sign, a variable guard, a clause guard.
  for(let trial=0;trial<70;trial++){const n=3, m=1+rnd(4), clauses=Array.from({length:m},()=>Array.from({length:3},()=>[rnd(n),rnd(2)]));
    let count=0;for(let x=0;x<(1<<n);x++)if(clauses.every(C=>C.some(([i,b])=>(x>>i&1)===b)))count++;
    const E=[];for(let i=0;i<n;i++){E.push([2*i,2*i+1],[2*i,2*n+i],[2*i+1,2*n+i]);}
    clauses.forEach((C,j)=>C.forEach(([i,b])=>E.push([2*i+b,3*n+j])));
    let is=0;for(let x=0;x<(1<<(3*n+m));x++)if(E.every(([i,j])=>!((x>>i&1)&&(x>>j&1))))is++;
    assert((count&1)===(is&1),"parity IS reduction");parityChecks++;
  }
  return {bitChecks,linearChecks,truthChecks,interpolationChecks,pairChecks,escapeMismatch,parityChecks,failures:0};
}
console.log(JSON.stringify(check()));
