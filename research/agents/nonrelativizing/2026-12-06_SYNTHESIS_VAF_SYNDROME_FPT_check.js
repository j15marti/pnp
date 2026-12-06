function fptCheck(){
 let seed=21061983,systems=0,spaceChecks=0,imageChecks=0,rotationChecks=0;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 function spaces(n){let out=[[0]],seen=new Set(["0"]);for(let p=0;p<out.length;p++)for(let v=1;v<(1<<n);v++)if(!out[p].includes(v)){let a=out[p].concat(out[p].map(x=>x^v)).sort((a,b)=>a-b),k=a.join(",");if(!seen.has(k)){seen.add(k);out.push(a)}}return out}
 function opt(n,d,A,H,allK,check){
  let m=1<<n,l=1<<d,mask=l-1,lin=x=>A.reduce((s,a,i)=>s^((x>>i)&1?a:0),0),F=x=>lin(x)^H[x&mask],best=0,byW=new Map();
  for(let W of spaces(d)){
   if(!W.every(w=>W.every(v=>Array.from({length:l},(_,z)=>z).every(z=>(H[z]^H[z^w]^H[z^v]^H[z^w^v])===0))))continue;
   let ext=new Map([[0,0]]);
   for(let w of W)if(!ext.has(w)){let delta=H[w]^H[0];for(let [z,y] of [...ext])ext.set(z^w,y^delta)}
   for(let j=0;j<d;j++)if(!ext.has(1<<j))for(let [z,y] of [...ext])ext.set(z^(1<<j),y);
   let M=x=>lin(x)^ext.get(x&mask),K=Array.from({length:m},(_,x)=>x).filter(x=>W.includes(x&mask));
   while(true){let a=K.filter(x=>K.includes(M(x)));if(a.length===K.length)break;K=a}
   let bank=W.every(w=>Array.from({length:l},(_,z)=>z).every(z=>K.includes(H[z^w]^H[z]^H[w]^H[0])));
   if(bank&&W.every(w=>K.some(x=>(x&mask)===w))){best=Math.max(best,Math.log2(K.length));byW.set(W.join(","),K)}
  }
  if(check){
   let brute=0,seen=new Set();for(let K of allK){let ok=K.every(k=>Array.from({length:m},(_,x)=>x).every(x=>K.includes(F(x)^F(x^k))))&&K.every(k=>K.every(v=>Array.from({length:m},(_,x)=>x).every(x=>(F(x)^F(x^k)^F(x^v)^F(x^k^v))===0)));spaceChecks++;
    if(ok){brute=Math.max(brute,Math.log2(K.length));let W=[...new Set(K.map(x=>x&mask))].sort((a,b)=>a-b).join(",");seen.add(W);let top=byW.get(W);if(!top||!K.every(x=>top.includes(x)))throw Error("maximal fiber")}}
   if(brute!==best||seen.size!==byW.size)throw Error("optimum or coverage");imageChecks+=seen.size;
  }return best;
 }
 for(let n=1;n<=4;n++){let allK=spaces(n);for(let d=0;d<=n;d++)for(let t=0;t<25;t++){let A=Array.from({length:n},()=>rnd(1<<n)),H=Array.from({length:1<<d},()=>rnd(1<<n));opt(n,d,A,H,allK,true);systems++}}
 for(let n=3;n<=12;n++){let A=Array.from({length:n},(_,i)=>1<<((i+1)%n)),b=1<<(3%n);if(opt(n,2,A,[0,0,0,b],null,false)!==0)throw Error("rotation");rotationChecks++}
 return {systems,spaceChecks,imageChecks,rotationChecks}
}
console.log(JSON.stringify(fptCheck()));
