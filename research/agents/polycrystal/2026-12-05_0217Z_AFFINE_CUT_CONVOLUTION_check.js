// Deterministic finite checks. Diagnostic tagged counts, not hardware time.
function run(){
  let seed=20261204; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const bit=i=>1n<<BigInt(i), hi=x=>x.toString(2).length-1;
  function elimination(vs){const p=new Map(), k=[]; for(let i=0;i<vs.length;i++){let x=vs[i],c=bit(i);while(x){let j=hi(x);if(!p.has(j)){p.set(j,[x,c]);break;}const [y,d]=p.get(j);x^=y;c^=d;}if(!x)k.push(c);}return {p,k};}
  function reduce(x,p){let c=0n;for(const j of [...p.keys()].sort((a,b)=>b-a)){if(x&bit(j)){const [y,d]=p.get(j);x^=y;c^=d;}}return [x,c];}
  function basis(v){return [...elimination(v).p.values()].map(e=>e[0]);}
  function comb(v,c){let x=0n;for(let i=0;i<v.length;i++)if(c&bit(i))x^=v[i];return x;}
  function meet(a,b){return basis(elimination([...a,...b]).k.map(c=>comb(a,c)));}
  function span(b){let s=[0n];for(const x of b)s=s.concat(s.map(y=>y^x));return s;}
  function fwht(a,ctr){for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){const x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y;ctr.butterflies++;}}
  function fast(X,Y,Z,L,R){const I=meet(meet(X,Y),Z), t=I.length, M=2**t, ip=elimination(I).p;
    const [A,B,C]=[X,Y,Z].map(v=>basis(v.map(x=>reduce(x,ip)[0])));
    const arr=[...A,...B,...C], ker=elimination(arr).k;
    const buckets=D=>{const m=new Map();for(const x of D){const [q,c]=reduce(x,ip);if(!m.has(q))m.set(q,new Array(M).fill(0));m.get(q)[Number(c)]=1;}return m;};
    const l=buckets(L),r=buckets(R),out=new Set(), ctr={quotient:0,butterflies:0,products:0,outputScans:0};
    const mask=(1n<<BigInt(A.length+B.length))-1n;
    for(const coeff of span(ker)){ctr.quotient++;const a=comb(A,coeff), b=comb(B,coeff>>BigInt(A.length)), z=comb(C,coeff>>BigInt(A.length+B.length));if((a^b)!==z)throw Error("kernel");
      if(!l.has(a)||!r.has(b))continue;
      const u=l.get(a).slice(),v=r.get(b).slice();fwht(u,ctr);fwht(v,ctr);for(let j=0;j<M;j++){u[j]*=v[j];ctr.products++;}fwht(u,ctr);
      for(let j=0;j<M;j++){ctr.outputScans++;if(u[j]%M!==0||u[j]<0)throw Error("bad count");if(u[j])out.add(z^comb(I,BigInt(j)));}
    }
    const k=ker.length+2*t,w=Math.max(X.length,Y.length,Z.length);
    if(2*(k-t)>3*w)throw Error("dimension bound");
    // On demand, reconstruct each selected result by scanning only its quotient
    // pairs and t common coordinates (done for ALL outputs here for validation).
    for(const z of out){const [q,c]=reduce(z,ip);let ok=false;
      for(const coeff of span(ker)){const a=comb(A,coeff),b=comb(B,coeff>>BigInt(A.length));if((a^b)!==q||!l.has(a)||!r.has(b))continue;for(let j=0;j<M;j++)if(l.get(a)[j]&&r.get(b)[j^Number(c)]){ok=true;break;}if(ok)break;}
      if(!ok)throw Error("reconstruction");
    }
    return {out,ctr,t,k,w};
  }
  function slow(Z,L,R,cap=1000000){const zp=elimination(Z).p,out=new Set();let pairs=0;for(const a of L)for(const b of R){if(pairs===cap)return {out,pairs,capped:true};pairs++;const z=a^b;if(reduce(z,zp)[0]===0n)out.add(z);}return {out,pairs,capped:false};}
  function eq(a,b){return a.size===b.size&&[...a].every(x=>b.has(x));}
  let tests=0,outputs=0,triples=0;for(let k=0;k<800;k++){let n=3+Math.floor(rnd()*6);const vec=()=>basis(Array.from({length:1+Math.floor(rnd()*n)},()=>BigInt(Math.floor(rnd()*2**n))));const X=vec(),Y=vec(),Z=vec();const L=span(X).filter(()=>rnd()<.6),R=span(Y).filter(()=>rnd()<.6);const f=fast(X,Y,Z,L,R),s=slow(Z,L,R);if(!eq(f.out,s.out))throw Error("mismatch");tests++;outputs+=f.out.size;triples+=f.ctr.quotient;}
  const scaling=[];
  for(const w of [2,4,6,8,10,12]){
    const X=Array.from({length:w},(_,i)=>bit(i)),D=span(X);const f=fast(X,X,X,D,D),s=slow(X,D,D);
    if(f.out.size!==D.length||(!s.capped&&!eq(f.out,s.out)))throw Error("scale");
    scaling.push({w,states:D.length,naivePairs:s.pairs,capped:s.capped,...f.ctr,fastTagged:f.ctr.quotient+f.ctr.butterflies+f.ctr.products+f.ctr.outputScans});
  }
  return {tests,outputs,quotientTriples:triples,scaling,assertionFailures:0};
}
console.log(JSON.stringify(run(),null,2));
