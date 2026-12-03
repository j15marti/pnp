'use strict';
function run(){
  let seed=1748; const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}; 
  const ck=(b,s)=>{if(!b)throw Error(s)};
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  let learned=0,evals=0,caps=0,products=0,graphCuts=0,separation=0;
  function rank(rows){let a=rows.slice(),r=0;for(let j=0;j<31;j++){let i=a.findIndex((x,k)=>k>=r&&((x>>>j)&1));if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=r+1;k<a.length;k++)if((a[k]>>>j)&1)a[k]^=a[r];r++}return r}
  function reorder(f,m,order){return Array.from({length:1<<m},(_,x)=>{let y=0;for(let j=0;j<m;j++)y|=((x>>(m-1-j))&1)<<(m-1-order[j]);return f[y]})}
  function learn(f,m,cap=99){
    const B=[],C=[],M=[];let candidate=[0];
    for(let j=0;j<=m;j++){
      const ns=1<<(m-j),basis=[],cols=[];
      const row=(p,s)=>f[p*ns+s];
      function coeff(p){for(let a=0;a<(1<<basis.length);a++){if(cols.every(s=>{let x=row(p,s);for(let i=0;i<basis.length;i++)if((a>>i)&1)x^=row(basis[i],s);return x===0}))return a}throw Error("bad pivot")}
      for(const p of candidate){const a=coeff(p);let bad=-1;for(let s=0;s<ns;s++){let x=row(p,s);for(let i=0;i<basis.length;i++)if((a>>i)&1)x^=row(basis[i],s);if(x){bad=s;break}}if(bad>=0){basis.push(p);cols.push(bad);if(basis.length>cap)return null}}
      B.push(basis);C.push(cols);
      const rr=Array.from({length:1<<j},(_,p)=>{let x=0;for(let s=0;s<ns;s++)if(row(p,s))x|=1<<s;return x});
      if(ns<=31)ck(rank(rr)===basis.length,"rank");
      if(j>0)M.push(B[j-1].map(p=>[coeff(2*p),coeff(2*p+1)]));
      candidate=basis.flatMap(p=>[2*p,2*p+1]);
    }
    const init=B[0].length?1:0, last=B[m].map(p=>f[p]);
    return {B,M,init,last};
  }
  function evalTT(t,x,m){let v=t.init;for(let j=0;j<m;j++){let u=0,b=(x>>(m-1-j))&1;for(let i=0;i<t.M[j].length;i++)if((v>>i)&1)u^=t.M[j][i][b];v=u}let z=0;for(let i=0;i<t.last.length;i++)if((v>>i)&1)z^=t.last[i];return z}
  function tuple(tt,m,order){const r=tt.length;if(tt.some(t=>!t.init))return 0;let cur=new Map([[JSON.stringify([Array(r).fill(0),Array(r-1).fill(0)]),1]]);
    for(let j=0;j<m;j++){let next=new Map();for(const key of cur.keys()){let [inds,cmp]=JSON.parse(key);for(let b=0;b<(1<<r);b++){let bits=Array.from({length:r},(_,i)=>(b>>i)&1),nc=cmp.slice();for(let i=0;i<r-1;i++)if(bits[i]!==bits[i+1]&&(!nc[i]||order[j]+1<Math.abs(nc[i])))nc[i]=(bits[i]<bits[i+1]?1:-1)*(order[j]+1);
      function rec(i,ni){if(i===r){let k=JSON.stringify([ni,nc]);if(next.has(k))next.delete(k);else next.set(k,1);return}let a=tt[i].M[j][inds[i]][bits[i]];for(let v=0;v<tt[i].B[j+1].length;v++)if((a>>v)&1)rec(i+1,[...ni,v])}rec(0,[])}}cur=next}
    let out=0;for(const key of cur.keys()){let [inds,cmp]=JSON.parse(key);if(cmp.every(c=>c>0)&&inds.every((v,i)=>tt[i].last[v]))out^=1}return out}
  function paths(i,j){if(i===j)return [[i]];let p=[];for(let k=i+1;k<=j;k++)for(const q of paths(k,j))p.push([i,...q]);return p}
  function testSchedule(w,m,arr,order,H){const ts=arr.map(row=>row.map(f=>f?learn(reorder(f.map((v,i)=>i<H?v:0),m,order),m):null));
    let P=Array.from({length:w},(_,i)=>Array.from({length:w},(_,j)=>+(i===j)));
    for(let t=0;t<H;t++){let Q=P.map(row=>row.slice());for(let i=0;i<w;i++)for(let j=i+1;j<w;j++)for(let k=i;k<j;k++)Q[i][j]^=P[i][k]&arr[k][j][t];P=Q}
    for(let i=0;i<w;i++)for(let j=i+1;j<w;j++){let z=0;for(const path of paths(i,j)){const a=[];for(let k=1;k<path.length;k++)a.push(ts[path[k-1]][path[k]]);z^=tuple(a,m,order)}ck(z===P[i][j],"ordered product");products++}
  }
  for(let m=1;m<=3;m++){for(let f=0;f<(1<<(1<<m));f++){let table=Array.from({length:1<<m},(_,i)=>(f>>i)&1);let t=learn(table,m);learned++;for(let x=0;x<table.length;x++){ck(evalTT(t,x,m)===table[x],"eval");evals++}let r=Math.max(...t.B.map(b=>b.length));ck(learn(table,m,r)!==null,"cap accept");if(r)ck(learn(table,m,r-1)===null,"cap reject");caps++}}
  for(let k=0;k<70;k++){let m=3,w=3+(k%2),H=rng()%9;let arr=Array.from({length:w},(_,i)=>Array.from({length:w},(_,j)=>j>i?Array.from({length:1<<m},()=> (rng()>>>24)&1):null));for(const order of [[0,1,2],[2,0,1]])testSchedule(w,m,arr,order,H)}
  for(let n=1;n<=4;n++){let m=2*n,table=Array.from({length:1<<m},(_,x)=>{let a=x>>n,b=x&((1<<n)-1);return parity(a&b)^+(a!==0)});let rows=new Set();for(let a=0;a<1<<n;a++)rows.add(table.slice(a*(1<<n),(a+1)*(1<<n)).join(""));ck(rows.size===1<<n,"residual distinct");let anf=table.slice();for(let j=0;j<m;j++)for(let x=0;x<1<<m;x++)if(x&(1<<j))anf[x]^=anf[x^(1<<j)];ck(anf.reduce((a,b)=>a+b,0)===(1<<n)-1+n,"ANF");ck(Math.max(...learn(table,m).B.map(b=>b.length))<=n+2,"rank separation");separation++}
  for(let k=0;k<80;k++){let n=6,es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if((rng()>>>28)<5)es.push([i,j]);let table=Array.from({length:1<<n},(_,x)=>+es.every(([i,j])=>!((x>>(n-1-i))&1)||!((x>>(n-1-j))&1)));for(let cut=0;cut<1<<n;cut++)if(parity(cut)===1&&cut.toString(2).replace(/0/g,"").length===3){let left=[],right=[];for(let i=0;i<n;i++)((cut>>i)&1?left:right).push(i);let cross=es.filter(([i,j])=>((cut>>i)&1)!==((cut>>j)&1));let chosen=[];for(const e of cross)if(chosen.every(f=>e.every(v=>f.every(u=>v!==u&&!es.some(([a,b])=>(a===v&&b===u)||(a===u&&b===v))))))chosen.push(e);let rr=reorder(table,n,[...left,...right]);let rows=Array.from({length:8},(_,i)=>rr.slice(i*8,i*8+8).reduce((a,v,j)=>a|(v<<j),0));ck(rank(rows)>=(1<<chosen.length),"graph lower");graphCuts++}}
  return {learned,evals,caps,products,graphCuts,separation,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
