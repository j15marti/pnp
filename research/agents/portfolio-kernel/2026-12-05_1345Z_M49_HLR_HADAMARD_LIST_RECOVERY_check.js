// M49-HLR finite checker, node file.js
function check(){
 let C={pairwise:0,walsh:0,decode:0,decoded:0,counting:0,overlay:0,timeout:0};
 function ok(b,k){if(!b)throw Error(k);C[k]++}
 function par(x){let s=0;while(x){s^=x&1;x>>>=1}return s}
 let seed=20261205;
 function rnd(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*m)}
 function sums(rs){let a=[0];for(let r of rs)a=a.concat(a.map(x=>x^r));return a}
 for(let D=1;D<=3;D++){
  let M=1<<D,N=8;
  for(let a=1;a<N;a++)for(let b=a+1;b<N;b++){
   let cnt=Array(M*M).fill(0);
   for(let r=0;r<M**3;r++){let v=r,rs=[];for(let j=0;j<3;j++){rs.push(v%M);v=Math.floor(v/M)}let s=sums(rs);cnt[s[a]*M+s[b]]++}
   for(let c of cnt)ok(c===M,"pairwise");
  }
 }
 function fwht(a){a=a.slice();for(let k=1;k<a.length;k*=2)for(let i=0;i<a.length;i+=2*k)for(let j=0;j<k;j++){let u=a[i+j],v=a[i+j+k];a[i+j]=u+v;a[i+j+k]=u-v}return a}
 for(let z=0;z<1000;z++){
  let n=1+rnd(7),N=1<<n,a=Array.from({length:N},()=>rnd(3)-1),b=fwht(a);
  for(let g=0;g<N;g++)ok(b[g]===a.reduce((t,v,s)=>t+(par(g&s)?-v:v),0),"walsh");
 }
 for(let z=0;z<600;z++){
  let D=2+rnd(7),M=1<<D,x=rnd(M),eta=.25;
  let bad=new Set();while(bad.size<Math.floor(M/4))bad.add(rnd(M));
  let k=Math.ceil(Math.log2(1+D/(eta*eta))),N=1<<k,rs=Array.from({length:k},()=>rnd(M)),ss=sums(rs);
  let g=rs.reduce((v,r,i)=>v|(par(x&r)<<i),0),out=Array(N).fill(0);
  for(let i=0;i<D;i++){
   let raw=ss.map((u,s)=>s===0?0:1-2*(par(x&(u^(1<<i)))^Number(bad.has(u^(1<<i)))));
   let v=fwht(raw);for(let a=0;a<N;a++)if(v[a]<0)out[a]|=1<<i;
  }
  ok(g<N,"decode");if(out[g]===x)C.decoded++;
 }
 // For arbitrary finite randomized list decoders, sum inclusion probabilities <= K.
 for(let z=0;z<1500;z++){
  let M=2+rnd(50),K=1+rnd(M),R=1+rnd(30),v=Array(M).fill(0);
  for(let i=0;i<R;i++){let s=new Set();while(s.size<K)s.add(rnd(M));for(let x of s)v[x]++}
  ok(v.reduce((a,b)=>a+b,0)===K*R,"counting");
  ok(v.filter(x=>8*x>R).length<=8*K,"counting");
 }
 for(let Q=0;Q<2;Q++)for(let h=0;h<2;h++)ok(((Q&h)|((1-Q)&h))===h,"overlay");
 for(let z=0;z<5000;z++){
  let m=1+rnd(100),g=rnd(m+1),eta=.125,good=.5+eta,frac=g/m;
  let acc=(1-frac)*(good*rnd(1001)/1000)+frac*rnd(1001)/1000;
  ok(acc<=good+(1-good)*frac+1e-12,"timeout");
 }
 return C;
}
console.log(JSON.stringify(check()));
