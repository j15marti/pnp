'use strict';
function check(){
  const pop=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
  const odd=x=>x|((1^(pop(x)&1))<<3), even=x=>x|((pop(x)&1)<<3);
  const pow=(b,e)=>Math.pow(b,e), assert=(v,s)=>{if(!v)throw Error(s);};
  let seed=20261206; const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;};
  function rankbasis(vs){const a=[];for(let x of vs){for(let i=0;i<24&&x;i++)if(x&(1<<i)){if(a[i])x^=a[i];else{a[i]=x;break;}}}return a.filter(Boolean);}
  const reduce=(x,b)=>{for(const v of b)if(x&(v&-v))x^=v;return x;};
  function span(b){let a=[0];for(let v of b)a=a.concat(a.map(x=>x^v));return a;}
  function* comb(n,k,start=0,p=[]){if(k===0){yield p;return;}for(let i=start;i<=n-k;i++)yield* comb(n,k-1,i+1,p.concat(i));}
  function* spaces(n){for(let k=0;k<=n;k++)for(const p of comb(n,k)){let free=[];for(let i=0;i<k;i++)for(let j=p[i]+1;j<n;j++)if(!p.includes(j))free.push([i,j]);for(let s=0;s<pow(2,free.length);s++){let rows=p.map(i=>1<<i);for(let z=0;z<free.length;z++)if(s&(1<<z))rows[free[z][0]]|=1<<free[z][1];yield rows;}}}
  function outs(x,m){let a=[0];for(let j=0;j<m;j++){const w=odd((x>>(3*j))&7);let next=[];for(let v of a)for(let i=0;i<4;i++)if(w&(1<<i))next.push(v|(i<<(2*j)));a=next;}return a;}
  function good(x,a){let common=15;for(let e of a)common&=odd(x)^even(e);return common===0;}
  function valid(x,o,m){for(let j=0;j<m;j++)if(!(odd((x>>(3*j))&7)&(1<<((o>>(2*j))&3))))return false;return true;}
  function optimal(keys,m,weights=null){const all=new Map(),N=keys.length;for(let x=0;x<N;x++){let counts=all.get(keys[x]);if(!counts){counts=new Float64Array(1<<(2*m));all.set(keys[x],counts);}for(let o of outs(x,m))counts[o]+=weights?weights[x]:1;}let sum=0,best=new Map();for(let [k,c] of all){let o=0;for(let j=1;j<c.length;j++)if(c[j]>c[o])o=j;sum+=c[o];best.set(k,o);}return {sum,best};}
  const counts={exhaustiveSpaces:0,seededSpaces:0,sourceChecks:0,predictableWeightChecks:0,mixtureChecks:0,circuitChecks:0,factorizationEvaluations:0,deterministicPairChecks:0,coefficientOneExactCounterexample:0};
  const maxByDim={};let conjectureViolations=0;
  function linear(b,m,exhaustive){const n=3*m,N=1<<n,d=b.length,E=span(b),keys=Array.from({length:N},(_,x)=>reduce(x,b));const a=optimal(keys,m);
    let local=[],p=[],ds=0;for(let j=0;j<m;j++){let v=[...new Set(E.filter(e=>(e&((1<<(3*j))-1))===0).map(e=>(e>>(3*j))&7))];local.push(v);const l=Math.log2(v.length);ds+=l;let pj=0;for(let x=0;x<8;x++)if(good(x,v))pj++;pj/=8;p.push(pj);assert(pj>=[0,.25,.5,1][l],"good lower bound");}assert(ds===d,"pivot dimension");
    let wsum=0;for(let x=0;x<N;x++){let J=0;for(let j=0;j<m;j++)J+=good((x>>(3*j))&7,local[j])?1:0;if(valid(x,a.best.get(keys[x]),m))wsum+=pow(2,J);counts.sourceChecks++;}
    assert(wsum<=N,"martingale moment");counts.predictableWeightChecks++;
    const c=a.sum/N,prod=p.reduce((s,v)=>s*(1-v/2),1);
    assert(c*c<=prod+1e-12,"Cauchy bound");assert(c<=pow(7/8,d/2)+1e-12,"rank bound");assert(c<=pow(7/8,Math.ceil(d/3))+1e-12,"buffer bound");
    if(c>pow(7/8,d)+1e-12)conjectureViolations++;
    if(exhaustive){let key=m+":"+d;maxByDim[key]=Math.max(maxByDim[key]??0,c);}
    if(d>0){const weights=Array.from({length:N},(_,x)=>{let singleton=0;for(let j=0;j<m;j++)singleton+=pop(odd((x>>(3*j))&7))===1?1:0;return 32*pow(20,m)+15*pow(8,m)*pow(4,singleton);});const denom=weights.reduce((a,b)=>a+b,0);assert(denom===47*pow(8,m)*pow(20,m),"mix normalization");assert(47*optimal(keys,m,weights).sum<=40*denom,"mix rank bound");counts.mixtureChecks++;}
    counts[exhaustive?"exhaustiveSpaces":"seededSpaces"]++;
  }
  for(let m of [1,2])for(let b of spaces(3*m))linear(b,m,true);
  for(let m of [3,4])for(let i=0;i<(m===3?180:30);i++){let n=3*m,b=rankbasis(Array.from({length:rnd(n+1)},()=>rnd(1<<n)));linear(b,m,false);}
  for(let m of [1,2,3])for(let it=0;it<120;it++){
    let n=3*m,N=1<<n,G=rnd(m+3),K=rnd(3*m+2),gates=[],forms=[];
    const make=h=>({l:rnd(N),z:rnd(1<<h),c:rnd(2)});
    for(let j=0;j<G;j++){let a=make(j),b=make(j);gates.push([a,b]);forms.push(a.l,b.l);}
    const outputs=Array.from({length:K},()=>make(G));forms.push(...outputs.map(a=>a.l));
    let R=rankbasis(forms).length;assert(R<=K+2*G,"rank count");
    const value=(a,x,z)=>(pop(a.l&x)+pop(a.z&z)+a.c)&1;
    const enc=x=>{let z=0;for(let j=0;j<G;j++)z|=(value(gates[j][0],x,z)&value(gates[j][1],x,z))<<j;let v=0;for(let j=0;j<K;j++)v|=value(outputs[j],x,z)<<j;return v;};
    const affine=x=>forms.map(v=>pop(v&x)&1).join("");
    let keys=[],table=new Map();for(let x=0;x<N;x++){let a=affine(x),v=enc(x);if(table.has(a))assert(table.get(a)===v,"factor map");table.set(a,v);keys.push(v);counts.factorizationEvaluations++;}
    let d=n-R;assert(table.size===pow(2,R),"actual rank");let c=optimal(keys,m).sum/N;
    assert(c<=pow(7/8,d/2)+1e-12,"nonlinear rank probability");assert(c<=pow(7/8,Math.ceil(d/3))+1e-12,"nonlinear buffer bound");
    if(d){let e=1;while(e<N&&forms.some(v=>pop(v&e)&1))e++;assert(e<N,"kernel exists");let j=0;while(!((e>>(3*j))&7))j++;let ew=even((e>>(3*j))&7),i=0;while(!(ew&(1<<i)))i++;let x=(i===3?0:1<<i)<<(3*j);assert((odd((x>>(3*j))&7)&odd(((x^e)>>(3*j))&7))===0,"disjoint local pair");assert(enc(x)===enc(x^e),"deterministic pair");counts.deterministicPairChecks++;}
    counts.circuitChecks++;
  }
  // F=x3+x1*x2 has no nonzero translation period, despite K=G=1.
  const f=x=>((x>>2)&1)^((x&1)&((x>>1)&1));for(let e=1;e<8;e++)assert(Array.from({length:8},(_,x)=>f(x)!==f(x^e)).some(Boolean),"no period");counts.coefficientOneExactCounterexample++;
  return {counts,maxByDim,conjectureViolations};
}
console.log(JSON.stringify(check(),null,2));
