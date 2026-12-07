// M49-MCL finite controls. Run: node this_file.js
// Checks are finite sanity tests, not formal proofs.
function run(){
  const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const ok=(v,m)=>{if(!v)throw Error(m)};
  const parity=x=>pc(x)&1;
  const h2=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
  const span=(us)=>{let S=[0];for(const u of us)if(!S.includes(u))S=S.concat(S.map(x=>x^u));return S};
  const fibers={partition:0,treeFourier:0,spectrum:0,depthTwoCoverage:0,graph:0,blowup:0};
  function chars(n){return Array.from({length:1<<n},(_,a)=>{let t=0;for(let z=0;z<(1<<n);z++)if(parity(a&z))t|=1<<z;return t})}
  function trees(n,q,C){let D=new Set([0,(1<<(1<<n))-1]);let mask=(1<<(1<<n))-1;for(let k=0;k<q;k++){let E=new Set(D);for(let i=0;i<n;i++)for(const f of D)for(const g of D)E.add((f&C[1<<i])|(g&(mask^C[1<<i])));D=E}return [...D]}
  {
    let n=3,N=1<<n,C=chars(n),all=(1<<N)-1,rec=[],ann=[];
    const D=trees(n,1,C);
    for(let f=1;f<=all;f++){
      rec[f]=C.map(c=>D.some(d=>((d^c)&f)===0));
      ann[f]=C.map(c=>(c&f)===0||(c&f)===f);
      for(let a=0;a<N;a++)ok(rec[f][a]===([0,1,2,4].some(b=>ann[f][a^b])),"fiber one probe");
    }
    for(let s=0;s<=2;s++){
      let k=1<<s;
      for(let p=0;p<k**N;p++){
        let F=Array(k).fill(0),x=p;
        for(let z=0;z<N;z++){F[x%k]|=1<<z;x=Math.floor(x/k)}
        F=F.filter(f=>f);
        let largest=F.reduce((a,b)=>pc(a)>=pc(b)?a:b);
        let U=ann[largest];
        ok(U.filter(Boolean).length<=k,"dimension");
        for(let a=0;a<N;a++)if(F.every(f=>rec[f][a]))ok([0,1,2,4].some(b=>U[a^b]),"partition linearization");
        fibers.partition++;
      }
    }
  }
  {
    let n=4,N=1<<n,C=chars(n);
    for(let q=1;q<=2;q++)for(let d of trees(n,q,C)){
      let W=C.map(c=>N-2*pc(d^c));
      ok(W.every((w,i)=>pc(i)<=q||w===0),"Fourier degree");
      ok(W.reduce((a,b)=>a+Math.abs(b),0)<=N*2**(q-1),"spectral norm");
      fibers.treeFourier++;
    }
  }
  {
    let n=3,N=1<<n,C=chars(n),D=trees(n,2,C);
    for(let f=1;f<(1<<N);f++){
      let m=pc(f),deficit=n-Math.log2(m);
      let bias=C.map(c=>Math.abs(m-2*pc(c&f))/m);
      for(let rho of new Set(bias.filter(b=>b>0))){
        let U=span(bias.map((b,i)=>b+1e-12>=rho?i:0));
        ok(Math.log2(U.length)*(1-h2((1-rho)/2))<=deficit+1e-9,"entropy spectrum");
        fibers.spectrum++;
      }
      let U=span(bias.map((b,i)=>b>=.5?i:0));
      for(let a=0;a<N;a++)if(D.some(d=>((d^C[a])&f)===0)){
        ok(U.some(u=>pc(a^u)<=2),"depth-two inflated coverage");
        fibers.depthTwoCoverage++;
      }
    }
  }
  const subspaces=n=>{let L=[[0]],seen=new Set(["0"]);for(let i=0;i<L.length;i++){let U=L[i];for(let x=1;x<1<<n;x++)if(!U.includes(x)){let V=U.concat(U.map(u=>u^x)).sort((a,b)=>a-b),key=V.join(",");if(!seen.has(key)){seen.add(key);L.push(V)}}}return L};
  const edges=n=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
  const opt=(n,E,L)=>{let best=n;for(let U of L){let d=Math.log2(U.length);if(d>=best)continue;if(E.every(([i,j])=>U.some(u=>pc(u^(1<<i)^(1<<j))<=1)))best=d}return best};
  const vc=(n,E)=>{let b=n;for(let S=0;S<1<<n;S++)if(pc(S)<b&&E.every(([i,j])=>((S>>i)&1)||((S>>j)&1)))b=pc(S);return b};
  for(let n=1;n<=5;n++){
    let E=edges(n),L=subspaces(n);
    for(let g=0;g<1<<E.length;g++){
      let G=E.filter((_,i)=>(g>>i)&1),t=vc(n,G),s=opt(n,G,L);
      ok(t<=2*s&&s<=t,"graph bounds");
      if(g===(1<<E.length)-1)ok(s===n-Math.floor(Math.log2(n+1)),"clique formula");
      fibers.graph++;
    }
  }
  for(let [n,b] of [[2,2],[2,3],[3,2]]){
    let E=edges(n),L=subspaces(n*b);
    for(let g=0;g<1<<E.length;g++){
      let G=E.filter((_,i)=>(g>>i)&1),t=vc(n,G);
      let B=G.flatMap(([i,j])=>Array.from({length:b},(_,u)=>Array.from({length:b},(_,v)=>[i*b+u,j*b+v])).flat());
      let s=opt(n*b,B,L);
      ok(s*(b+1)>=b*b*t&&s<=b*t,"blowup rounding bound");
      if(b>=n)ok(Math.ceil(s/b)===t,"exact decoding");
      fibers.blowup++;
    }
  }
  ok(opt(3,edges(3),subspaces(3))===1&&vc(3,edges(3))===2,"triangle counterexample");
  return fibers;
}
console.log(run());
