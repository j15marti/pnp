"use strict";
function check() {
  let seed=0x49c1, counts={signed:0,frontier:0,subcube:0,rank:0,equality:0,replay:0};
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const bits=(i,n)=>n===0?"":i.toString(2).padStart(n,"0");
  const nodes=n=>Array.from({length:n+1},(_,d)=>Array.from({length:2**d},(_,i)=>bits(i,d))).flat();
  const desc=(x,v)=>x.startsWith(v);
  const sum=(a)=>a.reduce((x,y)=>x+y,0);
  function trueCounts(n,table){const c={};for(const v of nodes(n).reverse())c[v]=v.length===n?table[parseInt(v||"0",2)]:c[v+"0"]+c[v+"1"];return c}
  function defects(n,A,table){const d={};for(const v of nodes(n))d[v]=A[v]-(v.length===n?table[parseInt(v||"0",2)]:A[v+"0"]+A[v+"1"]);return d}
  for(let n=0;n<=3;n++){const V=nodes(n);for(let t=0;t<2**(2**n);t++){
    const table=Array.from({length:2**n},(_,i)=>(t>>i)&1), c=trueCounts(n,table), A=Object.fromEntries(V.map(v=>[v,rand(31)-15])), d=defects(n,A,table);
    for(const v of V){assert(A[v]-sum(V.filter(w=>desc(w,v)).map(w=>d[w]))===c[v],"signed telescope");counts.signed++}
  }}
  for(let n=1;n<=7;n++){const V=nodes(n);for(let trial=0;trial<40;trial++){
    const table=Array.from({length:2**n},()=>rand(2)),c=trueCounts(n,table),l={},u={},g={};
    for(const v of [...V].reverse()){
      const cap=2**(n-v.length),lo=v.length===n?c[v]:l[v+"0"]+l[v+"1"],hi=v.length===n?c[v]:u[v+"0"]+u[v+"1"];
      l[v]=rand(lo+1);u[v]=hi+rand(cap-hi+1);g[v]=u[v]-l[v];
    }
    const e=defects(n,u,table);
    for(const K of [1,2,4,8,16]){
      const H=V.filter(v=>g[v]>K), HS=new Set(H), B=H.filter(v=>!HS.has(v+"0")&&!HS.has(v+"1")).length;
      const F=V.filter(v=>!HS.has(v)&&(v===""||HS.has(v.slice(0,-1))));
      assert(H.length<=(n+1)*B&&F.length<=H.length+1,"frontier size");
      for(const w of F)assert(sum(V.filter(v=>desc(v,w)).map(v=>e[v]))<=K,"frontier residual mass");
      assert(V.filter(v=>e[v]!==0).length<=H.length+K*F.length,"weighted atom cap");
      assert(u[""]-sum(H.map(v=>e[v]))-sum(F.map(w=>sum(V.filter(v=>desc(v,w)).map(v=>e[v]))))===c[""],"frontier count");
      counts.frontier++;
    }
  }}
  for(let n=1;n<=8;n++){const V=nodes(n);for(let trial=0;trial<80;trial++){
    const d=rand(n+1), mask=Array.from({length:d},()=>["*","0","1"][rand(3)]).join(""),weight=rand(17)-8;
    const v=V[rand(V.length)];
    const match=w=>w.length===d&&[...mask].every((z,j)=>z==="*"||z===w[j]);
    const expected=weight*V.filter(w=>desc(w,v)&&match(w)).length;
    let formula=0;
    if(v.length<=d&&[...v].every((z,j)=>mask[j]==="*"||mask[j]===z))formula=weight*2**([...mask.slice(v.length)].filter(z=>z==="*").length);
    assert(expected===formula,"subcube sum");counts.subcube++;
  }}
  function rankMod(A,p=101){A=A.map(r=>r.map(v=>((v%p)+p)%p));let k=0;for(let j=0;j<A[0].length&&k<A.length;j++){let i=k;while(i<A.length&&!A[i][j])i++;if(i===A.length)continue;[A[i],A[k]]=[A[k],A[i]];let inv=1;while((A[k][j]*inv)%p!==1)inv++;A[k]=A[k].map(v=>v*inv%p);for(i=k+1;i<A.length;i++){const f=A[i][j];A[i]=A[i].map((v,h)=>(v-f*A[k][h]+p*p)%p)}k++}return k}
  for(let m=1;m<=5;m++)for(let r=1;r<=3;r++){
    const n=2*m+r,V=nodes(n),l={},u={},a={},c={};
    for(const v of [...V].reverse()){
      const d=v.length,h=n-d;c[v]=h?2**(h-1):Number(v.at(-1));
      a[v]=d>2*m?0:d<=m?2**(m-d):v.slice(0,d-m)===v.slice(m)?1:0;
      l[v]=c[v]-a[v];u[v]=c[v]+a[v];
    }
    for(const v of V){let h=n-v.length,ex=v.length===2*m&&v.slice(0,m)===v.slice(m)?1:0;
      const eu=h?u[v]-u[v+"0"]-u[v+"1"]:u[v]-c[v];
      const el=h?l[v+"0"]+l[v+"1"]-l[v]:c[v]-l[v];
      assert(l[v]>=0&&u[v]<=2**h&&eu===ex&&el===ex,"equality construction");
      assert((u[v]-l[v])*2**r<=4*c[v],"relative gap");counts.equality++;
    }
    const D=2**m,M=Array.from({length:D},(_,i)=>Array.from({length:D},(_,j)=>a[bits(i,m)+bits(j,m)]));
    assert(rankMod(M)===D,"identity rank");counts.rank++;
    for(let k=0;k<=Math.min(D,8);k++){const P=M.map(v=>v.slice());for(let j=0;j<k;j++)P[rand(D)][rand(D)]+=rand(9)+1;assert(rankMod(P)>=D-k,"perturbed rank");counts.rank++}
  }
  for(let n=0;n<=10;n++){const seen=new Set();function ev(j,v){seen.add(j+":"+v);if(!j)return Number(v.at(-1)||0);return ev(j-1,v+"0")+ev(j-1,v+"1")}const got=ev(n,"");assert(got===(n?2**(n-1):0)&&seen.size===2**(n+1)-1,"replay");counts.replay++}
  return {...counts,failed:0};
}
console.log(JSON.stringify(check()));
