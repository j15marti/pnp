"use strict";
function check(){
  let state=12031242;const rnd=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n}, assert=(x,msg)=>{if(!x)throw Error(msg)},abs=Math.abs;
  const vars=F=>[...new Set(F.flatMap(C=>C.map(abs)))].sort((a,b)=>a-b);
  const ev=(F,W,A,I=F.map((_,i)=>i))=>I.reduce((s,i)=>s+(F[i].some(l=>A.get(abs(l))===(l>0?1:0))?0:W[i]),0);
  function core(F,P){
    const N=F.map(C=>C.map(abs).filter(v=>!P.has(v)));
    const V=new Map(),M=new Map();
    function aug(i,seen){
      for(const v of N[i])if(!seen.has(v)){seen.add(v);
        if(!V.has(v)||aug(V.get(v),seen)){V.set(v,i);M.set(i,v);return true}
      }return false;
    }
    for(let i=0;i<F.length;i++)aug(i,new Set());
    const R=new Set(),S=new Set(),Q=[];
    for(let i=0;i<F.length;i++)if(!M.has(i)){R.add(i);Q.push(i)}
    for(let t=0;t<Q.length;t++)for(const v of N[Q[t]])if(!S.has(v)){
      S.add(v);assert(V.has(v),"augmenting path");
      const j=V.get(v);if(!R.has(j)){R.add(j);Q.push(j)}
    }
    const J=[...R],U=[...S],outside=[...M].filter(([i])=>!R.has(i));
    assert(J.length===0||J.length>U.length,"deficiency");
    assert(outside.length===F.length-J.length,"outside matching");
    assert(new Set(outside.map(e=>e[1])).size===outside.length,"injective");
    assert(outside.every(([i,v])=>!S.has(v)&&!P.has(v)&&N[i].includes(v)),"outside ownership");
    return {J,U,outside};
  }
  function assignments(V,fn){
    assert(V.length<=20,"test enumeration cap");
    for(let m=0;m<2**V.length;m++)fn(new Map(V.map((v,i)=>[v,(m>>i)&1])));
  }
  function opt(F,W,p,K){
    let best=Infinity,ans;
    assignments(K.U,X=>{const A=new Map([...p,...X]),e=ev(F,W,A,K.J);if(e<best){best=e;ans=A}});
    for(const [i,v] of K.outside){const l=F[i].find(l=>abs(l)===v);ans.set(v,l>0?1:0)}
    for(const v of vars(F))if(!ans.has(v))ans.set(v,0);
    assert(ev(F,W,ans)===best,"lift energy");
    return best;
  }
  function brute(F,W,p){
    let best=Infinity;assignments(vars(F).filter(v=>!p.has(v)),X=>{best=Math.min(best,ev(F,W,new Map([...p,...X])))});return best;
  }
  function linear(F){return F.every((C,i)=>F.slice(0,i).every(D=>C.filter(l=>D.some(q=>abs(q)===abs(l))).length<=1))}
  function expanded(F){
    for(let m=1;m<2**F.length;m++){
      const J=F.filter((_,i)=>(m>>i)&1);
      if(3*vars(J).length<4*J.length+3)return false;
    }return true;
  }
  function subset(V,k,fn,i=0,A=[]){
    if(A.length===k){fn(A.slice());return}
    for(let j=i;j<=V.length-(k-A.length);j++){A.push(V[j]);subset(V,k,fn,j+1,A);A.pop()}
  }
  function randomF(n,m,lin){
    const F=[];for(let tries=0;tries<400&&F.length<m;tries++){
      const C=[];while(C.length<3){const v=1+rnd(n);if(!C.some(l=>abs(l)===v))C.push(rnd(2)?v:-v)}
      if(!lin||linear([...F,C]))F.push(C);
    }return F;
  }
  let arbitrary=0,sparse=0,smallPins=0,weighted=0,positive=0,adapter=0;
  for(let t=0;t<500;t++){
    const F=randomF(3+rnd(7),1+rnd(9),false),W=F.map(()=>1+rnd(7)),V=vars(F),P=new Set(V.filter(()=>rnd(3)===0)),K=core(F,P);
    for(let j=0;j<5;j++){const p=new Map([...P].map(v=>[v,rnd(2)])),e=opt(F,W,p,K);assert(e===brute(F,W,p),"weighted optimum");weighted++;if(e>0)positive++}
    arbitrary++;
  }
  for(let t=0;t<100;t++){
    const F=randomF(5+rnd(5),1+rnd(6),true);if(!expanded(F))continue;
    assert(linear(F),"linearity");sparse++;
    const V=vars(F),W=F.map(()=>1+rnd(7));
    for(let k=0;k<=3;k++)subset(V,k,P=>{
      const K=core(F,new Set(P));
      assert(K.J.length<=Math.max(0,3*(k-2)),"surplus core bound");
      if(k===3)assert(K.J.length<=1,"ternary core");
      assignments(P,p=>{
        const e=opt(F,W,p,K),f=F.reduce((s,C,i)=>s+(C.every(l=>p.has(abs(l))&&p.get(abs(l))!==(l>0?1:0))?W[i]:0),0);
        assert(e===f,"width-three exactness");smallPins++;
      })
    });
  }
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
    const e=u=>+(a===b&&b===u)+ +((1-u)===c&&c===0);
    assert(Math.min(e(0),e(1))===+(a===0&&b===0&&c===0),"NAE reduction");adapter++;
  }
  const stars=[];
  for(const m of [2,4,16,64,256,1024,4096]){
    const F=Array.from({length:m},(_,i)=>[i%2?-1:1,2*i+2,2*i+3]),W=F.map((_,i)=>i===0?3:i===1?5:1),p=new Map([[2,0],[3,0],[4,0],[5,0]]),K=core(F,new Set(p.keys()));
    assert(K.J.length===2&&K.U.length===1,"star core");
    assert(opt(F,W,p,K)===3,"star optimum");
    stars.push({clauses:m,core:K.J.length,freeCore:K.U.length,energy:3});
  }
  // All affine lines in F_3^4, using base-three digitwise addition.
  const n=81,F=[],key=new Set();
  function third(a,b){let c=0,p=1;for(let i=0;i<4;i++){c+=((3-(a%3+b%3)%3)%3)*p;a=Math.floor(a/3);b=Math.floor(b/3);p*=3}return c}
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
    const T=[a,b,third(a,b)].sort((x,y)=>x-y).map(x=>x+1),s=T.join(",");
    if(!key.has(s)){key.add(s);F.push(T)}
  }
  assert(F.length===1080&&linear(F),"affine source");
  const K=core(F,new Set());assert(K.J.length===1080&&K.U.length===81,"dense core");
  return {arbitrary,sparse,smallPins,weighted,positive,adapter,stars,affine:{clauses:F.length,core:K.J.length,freeCore:K.U.length},discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
