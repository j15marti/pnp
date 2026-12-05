// Reproducible test: node this-file.js
function checker(){
 let seed=18437;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed} 
 const span=xs=>{let s=new Set([0]);for(const x of xs)if(!s.has(x))for(const y of [...s])s.add(x^y);return s};
 const basis=(xs,start=[])=>{let b=[...start],s=span(b);for(const x of xs)if(!s.has(x)){b.push(x);s=span(b)}return b};
 const inter=(a,b)=>new Set([...a].filter(x=>b.has(x)));
 const sum=(a,b)=>span([...a,...b]);
 const parity=x=>{let z=0;while(x){z^=1;x&=x-1}return z};
 const idx=(vs,z)=>vs.reduce((s,v,i)=>s+(parity(v&z)<<i),0);
 const all=n=>Array.from({length:2**n},(_,i)=>i);
 const wht=xs=>{let y=xs.slice();for(let d=1;d<y.length;d*=2)for(let i=0;i<y.length;i+=2*d)for(let j=0;j<d;j++){let a=y[i+j],b=y[i+j+d];y[i+j]=a+b;y[i+j+d]=a-b}return y};
 let cases=0,entries=0,nonzeroH=0,maxH=0;
 for(let iter=0;iter<1200;iter++){
  const n=2+rng()%7;const randspace=()=>span(Array.from({length:rng()%(n+1)},()=>((rng()>>>12)%(2**n))));
  const U=randspace(),V=randspace(),W=randspace();
  const L=inter(U,sum(V,W)),R=inter(V,sum(U,W)),P=inter(W,sum(U,V)),I=inter(L,R);
  const T=basis(inter(I,P)),A=basis(I,T).slice(T.length);
  const B=basis(inter(L,P),T).slice(T.length),C=basis(inter(R,P),T).slice(T.length);
  const H=basis(P,[...T,...B,...C]).slice(T.length+B.length+C.length);
  const X=[],Y=[];for(const p of H){const x=[...L].find(l=>R.has(l^p));if(x===undefined)throw Error("split");X.push(x);Y.push(x^p)}
  const LB=[...T,...A,...B,...X],RB=[...T,...A,...C,...Y],PB=[...T,...B,...C,...H];
  if(span(LB).size!==L.size||span(RB).size!==R.size||span(PB).size!==P.size||2**LB.length!==L.size||2**RB.length!==R.size||2**PB.length!==P.size)throw Error("normal form");
  const [t,a,b,c,h]=[T,A,B,C,H].map(x=>x.length),k=Math.max(LB.length,RB.length,PB.length);
  if(2*(t+a+b+c+h)>3*k)throw Error("exponent");
  if(h)nonzeroH++;maxH=Math.max(maxH,h);
  const F=all(LB.length).map(()=> (rng()>>>26)%2),G=all(RB.length).map(()=> (rng()>>>26)%2);
  const li=(T,A,B,X)=>T+(A<<t)+(B<<(t+a))+(X<<(t+a+b));
  const ri=(T,A,C,Y)=>T+(A<<t)+(C<<(t+a))+(Y<<(t+a+c));
  const pi=(T,B,C,H)=>T+(B<<t)+(C<<(t+b))+(H<<(t+b+c));
  const out=Array(2**PB.length).fill(0), brute=out.slice(), seen=new Set();
  for(const z of all(n)){
   const l=idx(LB,z),r=idx(RB,z),p=idx(PB,z),key=l+","+r;
   if(!seen.has(key)){seen.add(key);brute[p]+=F[l]*G[r]}
  }
  for(const tt of all(t))for(const bb of all(b))for(const cc of all(c)){
   const v=Array(2**h).fill(0);
   for(const aa of all(a)){
    const f=wht(all(h).map(x=>F[li(tt,aa,bb,x)])),g=wht(all(h).map(y=>G[ri(tt,aa,cc,y)]));
    for(const j of all(h))v[j]+=f[j]*g[j];
   }
   wht(v).forEach((v,j)=>out[pi(tt,bb,cc,j)]=v/(2**h));
  }
  if(out.some((v,i)=>v!==brute[i]))throw Error("merge");
  cases++;entries+=out.length;
 }
 return {cases,entries,nonzeroH,maxH,discrepancies:0};
}
console.log(JSON.stringify(checker()));
