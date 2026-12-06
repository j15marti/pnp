// Finite controls; not an asymptotic proof.
function check(){
let seed=19073; const rnd=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}, pop=x=>{let c=0;while(x){x&=x-1;c++}return c}, parity=x=>pop(x)&1;
let count=0, tight=0, ranks=0, pairs=0, formulas=0;
const assert=(ok)=>{count++;if(!ok)throw Error("failure "+count)};
function rank(rows,N){rows=rows.slice();let r=0;for(let i=0;i<N;i++){let j=rows.findIndex((v,k)=>k>=r&&(v>>i&1));if(j<0)continue;[rows[r],rows[j]]=[rows[j],rows[r]];for(let k=r+1;k<rows.length;k++)if(rows[k]>>i&1)rows[k]^=rows[r];r++}return r}
function paritySystem(rows,N){let a=rows.slice(),r=0;for(let i=0;i<N;i++){let j=a.findIndex((v,k)=>k>=r&&(v>>i&1));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let k=r+1;k<a.length;k++)if(a[k]>>i&1)a[k]^=a[r];r++}return r===N&&!a.slice(r).some(v=>v===(1<<N))?1:0}
function table(n,g,AB,out){let F=[];for(let x=0;x<1<<n;x++){let w=x;for(let i=0;i<g;i++){let [a,b]=AB[i];let bit=parity(a&w)^((a>>(n+g))&1), bit2=parity(b&w)^((b>>(n+g))&1);w|=(bit&bit2)<<(n+i)}let y=0;for(let i=0;i<n;i++)y|=(parity(out[i]&w)^((out[i]>>(n+g))&1))<<i;F.push(y)}return F}
function moments(n,g,AB,out,mask){let N=n+g,v=0;for(let J=0;J<1<<g;J++){if(pop(J)>g+pop(mask)-n)continue;let rows=[];for(let i=0;i<g;i++){if(J>>i&1)rows.push(1<<(n+i));else for(let a of AB[i])rows.push(a^(1<<N))}for(let i=0;i<n;i++)if(mask>>i&1)rows.push(out[i]^(1<<N));v^=paritySystem(rows,N)}return v}
function inspect(F,n,g){let m=Array(1<<n).fill(0);F.forEach(y=>m[y]++);let d=m.filter(x=>!x).length;let S=m.map((v,i)=>v%2===0?i:-1).filter(x=>x>=0);if(d&&g<n){assert(d>=2**(n-g-1));}assert(S.length<=2*d);if(d===1){let v=m.indexOf(2),h=m.indexOf(0),delta=F.reduce((a,b)=>a^b,0)^(n===1?1:0);assert(delta===(v^h));let j=0;while(!(delta>>j&1))j++;let a=0;for(let i=0;i<n;i++){if(i===j)continue;let M=0;for(let y of F)M^=(y>>i&1)&(y>>j&1);for(let y=0;y<1<<n;y++)M^=(y>>i&1)&(y>>j&1);a|=(M^(delta>>i&1))<<i}assert((a===h&&(a^delta)===v)||(a===v&&(a^delta)===h));pairs++}
if(S.length&&S.length<=8){let k=Math.floor(Math.log2(S.length)), mons=Array.from({length:1<<n},(_,i)=>i).filter(i=>pop(i)<=k);let cols=mons.map(a=>S.reduce((v,y,i)=>v|(((y&a)===a?1:0)<<i),0));assert(rank(cols,S.length)===S.length);ranks++}}
for(let n=1;n<=2;n++){let M=1<<n;for(let i=0;i<M**M;i++){let q=i,F=[];for(let j=0;j<M;j++){F.push(q%M);q=Math.floor(q/M)}inspect(F,n,n+1)}}
for(let n=1;n<=7;n++)for(let g=0;g<n;g++){let F=Array.from({length:1<<n},(_,x)=>{let mask=(1<<(g+1))-1;return (x&mask)===mask?x^1:x});inspect(F,n,g);assert(F.length-new Set(F).size===2**(n-g-1));tight++}
for(let trial=0;trial<600;trial++){let n=2+rnd(5),g=rnd(n+2),N=n+g;let form=k=>((rnd(1<<k))|(rnd(2)<<N));let AB=Array.from({length:g},(_,i)=>[form(n+i),form(n+i)]),out=Array.from({length:n},()=>form(N));let F=table(n,g,AB,out);inspect(F,n,g);for(let mask=0;mask<1<<n;mask++)if(pop(mask)<=3){let p=F.reduce((v,y)=>v^((y&mask)===mask?1:0),0);assert(p===moments(n,g,AB,out,mask));formulas++}}
return {assertions:count,tight,ranks,pairs,formulas}
}
console.log(check());
