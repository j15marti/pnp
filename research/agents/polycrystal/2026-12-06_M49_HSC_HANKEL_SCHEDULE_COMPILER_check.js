// M49-HSC finite checker. Run with node. Exhaustive small-word tests, not SAT acquisition or physical benchmarks.
function checker(){
  let seed=490061, tests={machines:0,schur:0,rank:0,field:0,boolean:0,equality:0,matching:0};
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const mul=(a,b)=>{let x=0;while(b){if(b&1)x^=a;b>>=1;a<<=1;if(a&4)a^=7}return x};
  const dot=(a,b)=>a.reduce((s,v,i)=>s^mul(v,b[i]),0);
  const xor=(a,b)=>a.map((x,i)=>x^b[i]);
  function span(rows,width){let m=new Map([[Array(width).fill(0).join(""),0]]);rows.forEach((row,i)=>{for(const [v,c] of [...m])m.set(xor(v.split("").map(Number),row).join(""),c|(1<<i))});return m}
  function rank(rows){let b=[];for(let row of rows){let v=row.slice();for(const [j,u] of b)if(v[j])v=xor(v,u);let j=v.indexOf(1);if(j>=0)b.push([j,v])}return b.length}
  function compile(words,L,A){
    const f=w=>+words.has(w), layers=[];
    for(let t=0;t<=L;t++){
      const ps=[...new Set([...words].map(w=>w.slice(0,t)))], ss=[...new Set([...words].map(w=>w.slice(t)))];let P=[],S=[];
      while(true){
        const B=P.map(p=>S.map(s=>f(p+s))), dict=span(B,S.length);let pair=null;
        for(const p of ps){let c=dict.get(S.map(s=>f(p+s)).join(""));assert(c!==undefined,"invertible");for(const s of ss){let y=0;P.forEach((v,i)=>{if(c>>i&1)y^=f(v+s)});tests.schur++;if(y!==f(p+s)){pair=[p,s];break}}if(pair)break}
        if(!pair)break;P.push(pair[0]);S.push(pair[1]);
      }
      assert(P.length===rank(ps.map(p=>ss.map(s=>f(p+s)))),"rank");tests.rank++;
      layers.push({P,S,dict:span(P.map(p=>S.map(s=>f(p+s))),S.length)});
    }
    const mats=[];
    for(let t=0;t<L;t++){let {P,S,dict}=layers[t],next=layers[t+1];let rows=Array.from({length:S.length},()=>[]);
      for(let l=0;l<A;l++) {const mat=Array.from({length:S.length},(_,j)=>{let e=Array(S.length).fill(0);e[j]=1;let c=dict.get(e.join(""));return next.S.map(s=>P.reduce((v,p,i)=>v^((c>>i&1)?f(p+String(l)+s):0),0))});rows[0];if(l===0)mats[t]=[];mats[t].push(mat)}
    }
    return z=>{let u=layers[0].S.map(s=>f(s));for(let t=0;t<L;t++){let v=Array(layers[t+1].S.length).fill(0);for(let l=0;l<A;l++){let w=z[l>>1]^(l%2?0:1);for(let j=0;j<v.length;j++)v[j]^=mul(w,dot(u,mats[t][l].map(row=>row[j])))}u=v}return u[0]??0}
  }
  for(let it=0;it<240;it++){
    let n=3,A=2*n,L=1+rand(7),W=1+rand(6);let addr=Array.from({length:L},()=>Array.from({length:W},()=>rand(n))),next=Array.from({length:L},()=>Array.from({length:W},()=>[rand(W),rand(W)])),out=Array.from({length:W},()=>rand(2));let words=new Set();
    function walk(t,s,w){if(t===L){if(out[s])words.add(w);return}for(let b=0;b<2;b++)walk(t+1,next[t][s][b],w+String(2*addr[t][s]+b))}
    walk(0,0,"");let evaluate=compile(words,L,A);tests.machines++;
    for(let code=0;code<64;code++){let z=[code&3,(code>>2)&3,(code>>4)&3],expected=0;for(const w of words){let a=1;for(const c of w){let l=+c;a=mul(a,z[l>>1]^(l%2?0:1))}expected^=a}let actual=evaluate(z);assert(actual===expected,"field eval");tests.field++;if(z.every(v=>v<2)){let s=0;for(let t=0;t<L;t++)s=next[t][s][z[addr[t][s]]];assert(actual===out[s],"Boolean");tests.boolean++}}
  }
  for(let m=1;m<=7;m++){let N=1<<m;assert(rank(Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>+(i===j))))===N,"equality rank");for(let code=0;code<Math.min(4**m,4096);code++){let p=1;for(let i=0;i<m;i++){let z=(code>>(2*i))&3;p=mul(p,mul(z,z)^mul(z^1,z^1))}assert(p===1,"equality cancellation");tests.equality++}}
  for(let it=0;it<150;it++){let n=8,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(5)===0)edges.push([i,j]);let adj=(a,b)=>edges.some(([i,j])=>i===Math.min(a,b)&&j===Math.max(a,b));let matching=[];for(let [a,b] of edges)if(a<4&&b>=4&&matching.every(([c,d])=>![a,b].includes(c)&&![a,b].includes(d)&&!adj(a,c)&&!adj(a,d)&&!adj(b,c)&&!adj(b,d)))matching.push([a,b]);let k=matching.length,N=1<<k;const f=(x,y)=>+edges.every(([a,b])=>!(x.has(a)&&x.has(b))&&!(y.has(a)&&y.has(b))&&!(x.has(a)&&y.has(b))&&!(y.has(a)&&x.has(b)));let rows=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>f(new Set(matching.filter((_,h)=>i>>h&1).map(e=>e[0])),new Set(matching.filter((_,h)=>j>>h&1).map(e=>e[1])))));assert(rank(rows)===N,"induced matching rank");tests.matching++}
  return tests;
}
console.log(JSON.stringify(checker(),null,2));
