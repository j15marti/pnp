"use strict";
function main(){
  const abs=Math.abs, rng=(()=>{let x=735;return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x%n}})();
  const scope=c=>new Set(c.map(abs)), U=(F,ids,B)=>new Set(ids.flatMap(i=>Array.from(scope(F[i]),v=>B.has(v)?0:v)));
  const subs=L=>Array.from({length:2**L.length},(_,i)=>L.filter((_,j)=>(i>>j)&1));
  const hall=(F,I,B)=>subs(I).every(J=>J.length===0||U(F,J,B).size>J.length);
  function rank(F,ids,B){
    const E=[],by=new Map(ids.map(i=>[i,[]]));
    for(const i of ids)for(let j=0;j<3;j++)for(let k=j+1;k<3;k++){
      const a=F[i][j],b=F[i][k],u=abs(a),v=abs(b),x=B.has(u)?0:u,y=B.has(v)?0:v;
      if(x!==y){by.get(i).push(E.length);E.push([i,x,y,u,v,1^Number(a<0)^Number(b<0)])}
    }
    const I=new Set();
    function search(src){
      const adj=new Map(),add=(u,v,e)=>{if(!adj.has(u))adj.set(u,[]);adj.get(u).push([v,e])};
      for(const e of I){const [,u,v]=E[e];add(u,v,e);add(v,u,e)}
      const P=new Map(src.map(e=>[e,-1])),Q=src.slice();
      for(let t=0;t<Q.length;t++){
        const e=Q[t];let next;
        if(I.has(e))next=by.get(E[e][0]);
        else{
          const [,u,v]=E[e],parent=new Map([[u,[null,null]]]),stack=[u];
          while(stack.length&&!parent.has(v)){const w=stack.pop();for(const [z,f] of adj.get(w)||[])if(!parent.has(z)){parent.set(z,[w,f]);stack.push(z)}}
          if(!parent.has(v)){const path=[];for(let f=e;f!==-1;f=P.get(f))path.push(f);return {path,P}}
          next=[];for(let w=v;w!==u;){const [z,f]=parent.get(w);next.push(f);w=z}
        }
        for(const f of next)if(!P.has(f)){P.set(f,e);Q.push(f)}
      }
      return {path:null,P};
    }
    while(true){
      const used=new Set([...I].map(e=>E[e][0])),miss=ids.filter(i=>!used.has(i));
      if(!miss.length)return {selected:[...I].map(e=>E[e]),J:null};
      const a=search(miss.flatMap(i=>by.get(i)));
      if(!a.path){
        const c=miss[0],r=search(by.get(c));if(r.path)throw Error("unexpected augment");
        const J=[c,...[...r.P.keys()].filter(e=>I.has(e)).map(e=>E[e][0])];
        if(U(F,J,B).size!==J.length||subs(J).some(K=>K.length&&K.length<J.length&&U(F,K,B).size<=K.length))throw Error("not a circuit");
        return {selected:[...I].map(e=>E[e]),J};
      }
      for(const e of a.path)if(I.has(e))I.delete(e);else I.add(e);
    }
  }
  function core(F,B){
    const C=new Set(),P=new Set(B),ids=F.map((_,i)=>i);
    for(;;){const a=rank(F,ids.filter(i=>!C.has(i)),P);if(!a.J)return {C,P,S:a.selected};for(const i of a.J){C.add(i);for(const v of scope(F[i]))P.add(v)}}
  }
  let cases=0,ranks=0,boundary=0,weighted=0;
  for(let t=0;t<240;t++){
    const n=3+rng(4),m=1+rng(7),V=Array.from({length:n},(_,i)=>i+1),F=[];
    for(let i=0;i<m;i++){const a=[];while(a.length<3){const v=1+rng(n);if(!a.includes(v))a.push(v)}F.push(a.map(v=>rng(2)?v:-v))}
    const B=new Set(V.filter(()=>rng(5)<2)),ids=F.map((_,i)=>i),W=ids.map(()=>1+rng(5)),a=core(F,B),R=ids.filter(i=>!a.C.has(i));
    const union=new Set();
    for(const K of subs(ids)){
      const P=new Set(B);for(const i of ids)if(!K.includes(i))for(const v of scope(F[i]))P.add(v);
      if(hall(F,K,P))for(const i of K)union.add(i);
    }
    if(R.length!==union.size||R.some(i=>!union.has(i)))throw Error("core mismatch");cases++;
    const rr=rank(F,ids,B),mx=Math.max(...subs(ids).filter(K=>hall(F,K,B)).map(K=>K.length));if(rr.selected.length!==mx)throw Error("rank mismatch");ranks++;
    const energy=(I,A)=>I.reduce((z,i)=>{const l=F[i].map(v=>A.get(abs(v))^Number(v<0));return z+(l.every(x=>x===l[0])?W[i]:0)},0);
    const assigns=L=>subs(L).map(K=>new Map(L.map(v=>[v,Number(K.includes(v))])));
    for(const p of assigns([...a.P])){
      const A=new Map(p);let changed=true;
      while(changed){changed=false;for(const [,, ,u,v,b] of a.S){if(A.has(u)&&!A.has(v)){A.set(v,A.get(u)^b);changed=true}else if(A.has(v)&&!A.has(u)){A.set(u,A.get(v)^b);changed=true}}if(!changed){const edge=a.S.find(e=>!A.has(e[3]));if(edge){A.set(edge[3],0);changed=true}}}
      for(const v of V)if(!A.has(v))A.set(v,0);
      if(energy(R,A)!==0||energy(ids,A)!==energy([...a.C],p))throw Error("lift mismatch");boundary++;
    }
    for(const p of assigns([...B])){
      const full=Math.min(...assigns(V.filter(v=>!B.has(v))).map(x=>energy(ids,new Map([...p,...x]))));
      const res=Math.min(...assigns([...a.P].filter(v=>!B.has(v))).map(x=>energy([...a.C],new Map([...p,...x]))));
      if(full!==res)throw Error("optimum mismatch");weighted++;
    }
  }
  return {cases,ranks,boundary,weighted,discrepancies:0};
}
console.log(JSON.stringify(main()));
