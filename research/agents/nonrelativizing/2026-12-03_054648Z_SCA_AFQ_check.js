// SCA-AFQ-1 finite checker; Node.js. Exhaustive small-system kernel and reps only, not production resource benchmarks.
function checker(){
  let seed=3120546, systems=0, derivative=0, invariance=0, endpoints=0, huge=0;
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
  function assert(x,msg){if(!x)throw Error(msg||"discrepancy");}
  function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
  function lin(A,x){let y=0;for(let i=0;i<A.length;i++)if(x>>i&1)y^=A[i];return y;}
  function basis(rows,w){let p=Array(w).fill(0);for(let a of rows){for(let i=w-1;i>=0;i--)if(a>>i&1){if(p[i])a^=p[i];else{p[i]=a;break;}}}return p.filter(Boolean);}
  function index(L,x){return L.reduce((a,l,i)=>a|(parity(l&x)<<i),0);}
  function reference(F,x,H){let seen=new Map(), path=[];while(!seen.has(x)){seen.set(x,path.length);path.push(x);x=F(x);}let m=seen.get(x),p=path.length-m;return H<BigInt(path.length)?path[Number(H)]:path[m+Number((H-BigInt(m))%BigInt(p))];}
  function test(w,F){
    const n=1<<w, b=F(0),rows=[];
    for(let j=0;j<w;j++)for(let k=0;k<w;k++){let row=0;for(let i=0;i<w;i++)if(i!==j){let c=F((1<<i)|(1<<j))^F(1<<i)^F(1<<j)^b;if(c>>k&1)row|=1<<i;}rows.push(row);}
    let C=basis(rows,w),K=basis(Array.from({length:n},(_,v)=>v).filter(v=>index(C,v)===0),w),ext=K.slice();
    for(let i=0;i<w;i++)if(basis([...ext,1<<i],w).length>ext.length)ext.push(1<<i);
    const coeff=[];for(let z=0;z<n;z++)coeff[lin(ext,z)]=z;
    const images=ext.map((v,i)=>i<K.length?F(v)^b:0);
    const A=Array.from({length:w},(_,i)=>lin(images,coeff[1<<i]));
    let L=C;
    for(;;){let next=basis([...L,...L.map(l=>A.reduce((v,a,i)=>v|(parity(l&a)<<i),0))],w);if(next.length===L.length)break;L=next;}
    let good=[];
    for(let v=0;v<n;v++){let ok=true;for(let x=0;x<n;x++){if((F(x^v)^F(x))!==(F(v)^b))ok=false;derivative++;}good.push(ok);assert(ok===(index(C,v)===0),"radical");if(ok)assert(lin(A,v)===(F(v)^b),"extension");}
    for(let v=0;v<n;v++){let z=v,ok=true;for(let t=0;t<=w;t++){ok=ok&&good[z];z=lin(A,z);}assert(ok===(index(L,v)===0),"invariant kernel");invariance++;}
    let reps=[];for(let x=0;x<n;x++)reps[index(L,x)]=x;
    const next=y=>index(L,F(reps[y])), offset=y=>F(reps[y])^lin(A,reps[y]);
    for(let x=0;x<n;x++){let y=index(L,x);assert(F(x)===(lin(A,x)^offset(y)),"affine fiber");assert(index(L,F(x))===next(y),"quotient");}
    function compose(P,Q){return {a:Q.a.map(a=>lin(P.a,a)),b:lin(P.a,Q.b)^P.b};}
    const id=()=>({a:Array.from({length:w},(_,i)=>1<<i),b:0});
    function jump(x,H){let y=index(L,x),seen=new Map(),ys=[];while(!seen.has(y)){seen.set(y,ys.length);ys.push(y);y=next(y);}let m=seen.get(y),p=ys.length-m;const step=i=>({a:A,b:offset(ys[i])});function apply(P,z){return lin(P.a,z)^P.b;}
      if(H<BigInt(m)){for(let i=0;i<Number(H);i++)x=apply(step(i),x);return x;}
      for(let i=0;i<m;i++)x=apply(step(i),x);
      let P=id();for(let i=m;i<m+p;i++)P=compose(step(i),P);
      let rem=H-BigInt(m), count=rem/BigInt(p),R=id();while(count){if(count&1n)R=compose(P,R);P=compose(P,P);count>>=1n;}x=apply(R,x);for(let i=m;i<m+Number(rem%BigInt(p));i++)x=apply(step(i),x);return x;
    }
    for(let x=0;x<n;x++){for(let H of [0n,1n,2n,7n,31n,(1n<<90n)+BigInt(x)]){assert(jump(x,H)===reference(F,x,H),"endpoint");endpoints++;if(H>(1n<<80n))huge++;}}
    systems++;return L.length;
  }
  for(let mask=0;mask<256;mask++)test(2,x=>(mask>>(2*x))&3);
  for(let i=0;i<240;i++){let w=1+rnd(6),n=1<<w,b=rnd(n),A=Array.from({length:w},()=>rnd(n)),Q=[];for(let j=0;j<w;j++)for(let k=j+1;k<w;k++)Q.push([j,k,rnd(n)]);test(w,x=>{let z=b^lin(A,x);for(let [j,k,c] of Q)if((x>>j&1)&&(x>>k&1))z^=c;return z;});}
  for(let w=2;w<=8;w++){assert(test(w,x=>(x>>1)^(((x&3)===3)?1:0))===w,"full rank shift");}
  for(let w=3;w<=8;w++){let n=1<<w;assert(test(w,x=>{let a=x&1,b=x>>1&1;return ((a&b)|((a^b)<<1)) ^ ((x<<1)&(n-4)) ^ (a?(n-4):0);})===2,"two-bit driver");}
  return {systems,derivative,invariance,endpoints,huge,discrepancies:0};
}
console.log(checker());
