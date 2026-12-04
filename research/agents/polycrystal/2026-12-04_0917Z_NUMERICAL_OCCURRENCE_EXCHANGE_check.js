'use strict';
function verify() {
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  let seed=123456789;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const compile=F=>{
    const b=3*F.length; let n=b; const C=[],P=[[],[],[]],M=[[],[],[]];
    const fresh=()=>n++;
    const add=(s,a,y,z)=>{assert(new Set([a,y,z]).size===3,"proper");C.push([s,a,y,z])};
    function anc(s,d){const a=fresh();if(d>1){const y=anc(s,d-1),z=anc(s,d-1);add(s,a,y,z)}return a}
    const K=anc(1,4),L=anc(-1,4);
    F.forEach((c,j)=>c.forEach((l,k)=>(l>0?P:M)[Math.abs(l)-1].push(3*j+k)));
    for(let v=0;v<b;v++){add(1,fresh(),v,K);add(-1,fresh(),v,L)}
    for(let i=0;i<3;i++){if(!P[i].length||!M[i].length)continue;const p=fresh(),q=fresh();for(const v of P[i])add(1,p,v,K);for(const v of M[i])add(1,q,v,K);add(1,fresh(),p,q)}
    for(let j=0;j<F.length;j++){const u=fresh(),v=fresh();add(-1,u,3*j,3*j+1);add(-1,v,3*j+2,L);add(-1,fresh(),u,v)}
    return {n,C,P,M,b};
  };
  const sat=(F,t)=>F.every(c=>c.some(l=>Boolean(t&(1<<(Math.abs(l)-1)))===(l>0)));
  const feasible=(X,S)=>X.P.every((p,i)=>!(p.some(e=>S>>e&1)&&X.M[i].some(e=>S>>e&1)))&&Array.from({length:X.b/3},(_,j)=>Boolean((S>>(3*j))&7)).every(Boolean);
  function ext(X,rail,x){const out=Array(X.n).fill(0);rail.forEach((v,i)=>out[i]=v);
    for(const s of [1,-1]){const r=Array(X.n).fill(1);rail.forEach((v,i)=>r[i]=s===1?v:x+1-v);let changed=true;
      while(changed){changed=false;for(const [t,a,b,c] of X.C)if(t===s){const need=1+Math.min(r[b],r[c]);if(need>r[a]){if(a<X.b||need>x)return false;r[a]=need;changed=true}}}
      for(const [t,a,b,c] of X.C)if(t===s)for(const i of [a,b,c]){const v=s===1?r[i]:x+1-r[i];if(out[i]&&out[i]!==v)return false;out[i]=v}
    }
    assert(X.C.every(([s,a,b,c])=>s*(out[a]-out[b])>0||s*(out[a]-out[c])>0),"native witness");return true;
  }
  let formulaChecks=0,native=0,ranks=0,gapChecks=0;
  const all=Array.from({length:8},(_,t)=>[1,2,3].map((v,i)=>t>>i&1?v:-v));
  for(let mask=1;mask<256;mask++){
    const F=all.filter((_,i)=>mask>>i&1),X=compile(F);
    const root=Array.from({length:8},(_,t)=>t).some(t=>sat(F,t));
    assert(root===(mask!==255),"truth control");formulaChecks++;
    assert(ext(X,Array(X.b).fill(3),5),"height5");gapChecks++;
    if(root){const t=Array.from({length:8},(_,i)=>i).find(t=>sat(F,t));const rail=F.flatMap(c=>c.map(l=>Boolean(t&(1<<(Math.abs(l)-1)))===(l>0)?3:2));assert(ext(X,rail,4),"SAT lift");gapChecks++}
    const trials=X.b<=9?(1<<X.b):64;
    for(let j=0;j<trials;j++){const S=X.b<=9?j:rand(1<<X.b);const rail=Array.from({length:X.b},(_,i)=>S>>i&1?3:2);
      assert(ext(X,rail,4)===feasible(X,S),"extension");native++;
      let rA=0,rD=0,sz=0;
      for(let i=0;i<3;i++)rA+=Math.max(X.P[i].filter(e=>S>>e&1).length,X.M[i].filter(e=>S>>e&1).length);
      for(let i=0;i<X.b/3;i++){const k=[0,1,2].filter(t=>S>>(3*i+t)&1).length;sz+=k;rD+=Math.min(2,k)}
      assert(6*(rA+rD)>=7*sz,"rank floor");ranks++;
    }
  }
  return {formulaChecks,native,ranks,gapChecks};
}
console.log(JSON.stringify(verify()));
