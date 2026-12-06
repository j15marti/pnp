"use strict";
const check = function(){
  const ok=(v)=>{if(!v)throw Error("assertion")};
  const rank=(a)=>{let b=[];for(let x of a){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length};
  const wt=x=>{let s=0;while(x){s+=x&1;x>>=1}return s};
  const mul=(a,b,m,g)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&(1<<m))a^=g}return v};
  const pow=(a,k,m,g)=>{let v=1;for(let i=0;i<k;i++)v=mul(v,a,m,g);return v};
  const mods={2:7,3:11,4:19,5:37}; let cases=0,rankChecks=0,posterior=0,shell=0,density=0;
  for(let m=2;m<=4;m++){let g=mods[m],q=1<<m;
    for(let d=1;d<=4;d++){let z=Array(d);
      function rec(j){if(j<d){for(let a=2;a<q;a++){z[j]=a;rec(j+1)}return}
        let w=Array.from({length:1<<d},(_,x)=>z.reduce((v,a,i)=>mul(v,(x>>i&1)?a:a^1,m,g),1));
        const r=rank(w),A=w.map((v,i)=>rank(w.filter((_,j)=>i!==j))<r);
        if(A.some(Boolean))ok(r>=d+1);cases++;
        for(let i=0;i<w.length;i++){ok(w[i]!==0);rankChecks++}
        if(d<=2){for(let mask=0;mask<1<<w.length;mask++){let rest=w.filter((_,i)=>!(mask>>i&1));let hist={};for(let y=0;y<1<<rest.length;y++){let a=0;rest.forEach((v,i)=>{if(y>>i&1)a^=v});hist[a]=(hist[a]??0)+1}ok(Object.keys(hist).length===1<<rank(rest));ok(Object.values(hist).every(v=>v===1<<(rest.length-rank(rest))));posterior++}}
      }rec(0)
    }
  }
  for(let d=1;d<=4;d++){let m=d+1,g=mods[m],q=1<<m,t=2,z=mul(t,pow(t^1,q-2,m,g),m,g),scale=pow(z^1,d,m,g),w=Array.from({length:1<<d},(_,x)=>mul(scale,pow(t,wt(x),m,g),m,g));ok(rank(w)===d+1);
    let recovered=w.map((_,i)=>rank(w.filter((_,j)=>j!==i))<d+1);ok(recovered.every((v,i)=>v===(i===0||i===w.length-1)));
    for(let y=0;y<1<<w.length;y++){let sym=0,coeff=0;w.forEach((v,i)=>{if(y>>i&1){sym^=v;coeff^=1<<wt(i)}});ok(mul(sym,pow(scale,q-2,m,g),m,g)===coeff);shell++}
  }
  for(let n=1;n<=3;n++){let N=1<<n;for(let u=0;u<(1<<N)-1;u++){let missing=Array.from({length:N},(_,i)=>i).find(i=>!(u>>i&1));for(let k=1;k<=3;k++){let covered=0,miss=0;for(let t=0;t<N**k;t++){let q=t,lo=N-1,hi=0;for(let j=0;j<k;j++){let x=q%N;q=Math.floor(q/N);lo&=x;hi|=x}let hull=Array.from({length:N},(_,i)=>i).filter(i=>(i&lo)===lo&&(i|hi)===hi);if(!hull.includes(missing))miss++;if(hull.every(i=>u>>i&1))covered++}ok(covered<=miss);ok(miss===N**k-(2**k-1)**n);density++}}}
  return {cases,rankChecks,posterior,shell,density,failures:0};
};
console.log(JSON.stringify(check()));
