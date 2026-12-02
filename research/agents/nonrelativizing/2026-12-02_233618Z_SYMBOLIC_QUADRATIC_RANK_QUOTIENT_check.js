'use strict';
function check() {
  const pc=x=>{let n=0;while(x){x&=x-1;n++;}return n};
  const xor=(...ps)=>{let s=new Set();for(const p of ps)for(const x of p)s.has(x)?s.delete(x):s.add(x);return [...s].sort((a,b)=>a-b)};
  const mul=(p,q)=>xor(p.flatMap(a=>q.map(b=>a|b)));
  const subst=(p,b,q)=>xor(...p.map(t=>t&b?mul([t^b],q):[t]));
  const ev=(p,a)=>p.reduce((s,t)=>s^Number((t&a)===t),0);
  let chars=0,pivots=0;
  function gauss(p,vars){
    chars++;
    const edge=p.find(t=>pc(t)===2);
    if(edge===undefined){
      if(p.some(t=>pc(t)===1))return 0n;
      return (p.includes(0)?-1n:1n)*(1n<<BigInt(vars.length));
    }
    const x=edge&-edge,y=edge^x;
    let L=[],M=[],R=[];
    for(const t of p){if(t===edge)continue;if(t&x)L.push(t^x);else if(t&y)M.push(t^y);else R.push(t);}
    return 2n*gauss(xor(R,mul(L,M)),vars.filter(t=>t!==x&&t!==y));
  }
  function count(rows,vars){
    let basis=new Map(),aff=[];
    for(let p of rows){
      p=[...p];for(;;){let t=p.find(z=>pc(z)===2);if(t===undefined){aff.push(p);break}
        if(basis.has(t))p=xor(p,basis.get(t));else{basis.set(t,p);break}}
    }
    let nonlinear=[...basis.values()],d=nonlinear.length;
    while(aff.length){
      let p=aff.pop(),b=p.find(t=>pc(t)===1);
      if(b===undefined){if(p.includes(0))return [0n,d];continue}
      pivots++;
      const q=p.filter(t=>t!==b);
      aff=aff.map(f=>subst(f,b,q));nonlinear=nonlinear.map(f=>subst(f,b,q));
      vars=vars.filter(t=>t!==b);
    }
    let sum=0n;
    for(let mask=0;mask<2**d;mask++){let p=[];for(let i=0;i<d;i++)if(mask&(1<<i))p=xor(p,nonlinear[i]);sum+=gauss(p,vars)}
    if(sum%(1n<<BigInt(d))!==0n||sum<0n)throw Error("bad sum");
    return [sum>>BigInt(d),d];
  }
  function decode(rows,vars){if(count(rows,vars)[0]===0n)return null;let out=0;
    for(const b of vars){let next=vars.filter(t=>t!==b),z=rows.map(p=>subst(p,b,[]));
      if(count(z,next)[0]>0n)rows=z;else{rows=rows.map(p=>subst(p,b,[0]));out|=b}vars=next;
    }return out}
  const mon=n=>Array.from({length:1<<n},(_,i)=>i).filter(i=>pc(i)<=2);
  const poly=(m,b)=>m.filter((_,i)=>b&(1<<i));
  let tests=0,witness=0,assignments=0,rankReduced=0;
  function verify(rows,n){let vars=Array.from({length:n},(_,i)=>1<<i);
    let exact=0n;for(let a=0;a<2**n;a++){assignments++;if(rows.every(p=>!ev(p,a)))exact++}
    let [c,d]=count(rows,vars);if(c!==exact)throw Error("count mismatch");
    if(d<rows.length)rankReduced++;let a=decode(rows,vars);
    if((a===null)!==(exact===0n)||a!==null&&!rows.every(p=>!ev(p,a)))throw Error("witness mismatch");
    if(a!==null)witness++;tests++;
  }
  for(let n=0;n<=3;n++){let m=mon(n),K=2**m.length;for(let i=0;i<K;i++)for(let j=0;j<K;j++)verify([poly(m,i),poly(m,j)],n);}
  let seed=0x71f38a99;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
  for(let z=0;z<600;z++){let n=1+rand()%8,m=mon(n),r=1+rand()%8;
    let base=Array.from({length:1+rand()%Math.min(4,r)},()=>m.filter(()=>((rand()>>>28)&1)));
    let rows=Array.from({length:r},()=>xor(...base.filter(()=>((rand()>>>27)&1)),m.filter(t=>pc(t)<2&&((rand()>>>26)&1))));
    verify(rows,n);
  }
  let prefixChecks=0;
  // r=2 disjoint rank-six blocks: after one arbitrary bit fixing each target remains feasible.
  let qs=[[3,12,48],[192,768,3072]],n=12,vars=Array.from({length:n},(_,i)=>1<<i);
  for(let b of vars)for(let value=0;value<2;value++)for(let target=0;target<4;target++){
    let rows=qs.map((p,i)=>subst(xor(p,target&(1<<i)?[0]:[]),b,value?[0]:[]));
    if(count(rows,vars.filter(x=>x!==b))[0]===0n)throw Error("rank-prefix promise violated");prefixChecks++;
  }
  // Sharp rank decrement and r=1 obstruction: x*y becomes zero at x=0.
  if(count([subst([3,0],1,[])],[2])[0]!==0n)throw Error("rank-loss control");
  return {tests,witness,assignments,rankReduced,chars,pivots,prefixChecks,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
