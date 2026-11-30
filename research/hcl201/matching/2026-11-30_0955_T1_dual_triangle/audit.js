"use strict";
function audit(){
  const assert=(x)=>{if(!x)throw Error("audit failure")};
  let seed=9135;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
  const rank=(xs)=>{let M=new Map;for(let x of xs){while(x){const j=31-Math.clz32(x);if(!M.has(j)){M.set(j,x);break}x^=M.get(j)}}return M.size};
  function build(b,no){
    let F=[],s=[],raw=[],groups=[],arcs=[],n=0;const fresh=x=>(raw.push(x),++n);const put=(C,t)=>(F.push(C),s.push(t));
    const P=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
    for(let i=0;i<b;i++){
      let G=[[],[],[]],m=no&&i===0?[1,1,1,3]:[2,2,2,0];
      for(let j=0;j<4;j++)for(let k=0;k<m[j];k++){
        let v=P[j].map((sgn,q)=>fresh(Number((q===0)===(sgn===1))));
        v.forEach((a,q)=>G[q].push(a));let C=v.map((a,q)=>a*P[j][q]);put(C,0);put(C.map(a=>-a),1);
      }groups.push(G);
      let first=true;
      for(let V of G)for(let j=0;j<V.length;j++){
        let a=V[j],c=V[(j+1)%V.length],z=fresh(1),A=fresh(0),B=fresh(0),C=fresh(0);
        if(first){arcs.push([F.length,z]);first=false}
        put([-a,c,z],0);
        for(let row of [[-A,B,z],[-B,C,-z],[-C,A,-z],[A,B,-C],[-A,-B,C]])put(row,1^(row.filter(l=>l<0).length%2));
      }
    }
    arcs.forEach(([j,z],i)=>F[j+2][2]=-arcs[(i+1)%b][1]);
    const t=(l,x)=>Number(x[Math.abs(l)-1]===(l>0?1:0));
    let degree=new Map,seen=new Set,adj=Array.from({length:n},()=>[]);
    for(let C of F){assert(new Set(C.map(Math.abs)).size===3);let key=C.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key));seen.add(key);for(let l of C){degree.set(l,(degree.get(l)||0)+1);for(let q of C)adj[Math.abs(l)-1].push(Math.abs(q)-1)}assert(C.some(l=>t(l,raw)))}
    for(let v=1;v<=n;v++)assert(degree.get(v)===2&&degree.get(-v)===2);
    let V=new Set([0]),Q=[0];while(Q.length)for(let w of adj[Q.pop()])if(!V.has(w)){V.add(w);Q.push(w)}assert(V.size===n&&n===90*b&&F.length===120*b);
    let hist={},words=0;
    const odd=[[1,0,0],[0,1,0],[0,0,1],[1,1,1]];
    for(let x=0;x<4**b;x++){
      let a=Array(n).fill(0),z=x;
      for(let j=0;j<b;j++){let w=odd[z%4];z=Math.floor(z/4);groups[j].forEach((G,i)=>G.forEach(v=>a[v-1]=w[i]))}
      let E=0;F.forEach((C,i)=>{let q=C.reduce((u,l)=>u+t(l,a),0);assert(Number(q%2===0)===s[i]);E+=Number(q===0)});hist[E]=(hist[E]||0)+1;words++;
    }
    let expect=no?{1:3,3:1}:{0:1,2:3};
    for(let j=1;j<b;j++){let H={};for(let [e,c] of Object.entries(expect))for(let [k,w] of [[0,1],[2,3]])H[+e+k]=(H[+e+k]||0)+c*w;expect=H}
    assert(JSON.stringify(hist)===JSON.stringify(expect));return words;
  }
  let words=0;for(let b of [1,2,3,4])for(let no of [false,true])words+=build(b,no);
  let charts=0;
  for(let b=3;b<=12;b++)for(let trial=0;trial<200;trial++){
    let h=trial%Math.ceil(b/2),basis=new Map;
    while(basis.size<h){let v=rng()&((1<<(2*b))-1),c=rng()&1;while(v){let p=31-Math.clz32(v);if(!basis.has(p)){basis.set(p,[v,c]);break}let [u,d]=basis.get(p);v^=u;c^=d}}
    let P=[...basis.keys()].sort((a,b)=>b-a),coef=new Map;
    for(let j=0;j<b;j++)for(let v of [1,2,3]){
      let f=v<<(2*j),c=((j+trial+v)%2)?2:-2;
      for(let p of P)if((f>>>p)&1){let [u,d]=basis.get(p);f^=u;if(d)c=-c}
      if(f)coef.set(f,(coef.get(f)||0)+c);
    }
    let fs=[...coef].filter(([f,c])=>c).map(([f])=>f);assert(rank(fs)<fs.length);charts++;
  }
  return {guarded_source_words:words,affine_charts:charts};
}
console.log(JSON.stringify(audit()));
