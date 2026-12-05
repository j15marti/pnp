// ABI-SOI-AFE checker. Node.js, no dependencies.
function check(b,msg){if(!b)throw Error(msg)}
function parity(x){let r=0;while(x){r^=1;x&=x-1}return r}
function affine(a,x){return parity(a.mask&x)^a.c}
function reduce(rows,n){
  const a=rows.map(r=>({...r}));let k=0;
  for(let j=n-1;j>=0;j--){let p=a.findIndex((r,i)=>i>=k&&((r.mask>>j)&1));if(p<0)continue;
    [a[k],a[p]]=[a[p],a[k]];
    for(let i=0;i<a.length;i++)if(i!==k&&((a[i].mask>>j)&1)){a[i].mask^=a[k].mask;a[i].b^=a[k].b}k++}
  if(a.some(r=>r.mask===0&&r.b))return null;
  return a.slice(0,k)
}
function evalCircuit(C,x){let a=x;for(let i=0;i<C.gates.length;i++){let [l,r]=C.gates[i];a|=(affine(l,a)&affine(r,a))<<(C.n+i)}return affine(C.out,a)}
function expand(C,k){
  const n=C.n,g=C.gates.length,ret=[];let nodes=0;
  function dfs(i,rows){
    nodes++;rows=reduce(rows,n+i);if(rows===null||rows.length+i<k)return;
    if(!i){ret.push(rows);return}
    const h=1<<(n+i-1),p=rows.findIndex(r=>r.mask&h);
    if(p<0){dfs(i-1,rows);return}
    // RREF descending: only pivot row has h.
    const v=rows[p],rest=rows.filter((_,j)=>j!==p);
    const [a,b]=C.gates[i-1];
    // h + L = rhs; indicator = 1 + L + rhs + AB
    dfs(i-1,rest.concat([{mask:v.mask^h,b:v.b}]));
    dfs(i-1,rest.concat([{mask:a.mask,b:1^a.c},{mask:b.mask,b:1^b.c}]));
  }
  dfs(g,[{mask:C.out.mask,b:1^C.out.c}]);return {ret,nodes}
}
function anf(a){a=a.slice();for(let i=1;i<a.length;i*=2)for(let x=0;x<a.length;x++)if(x&i)a[x]^=a[x^i];return a}
function weight(x){let s=0;while(x){s++;x&=x-1}return s}
function choose(n,k){let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return Math.round(r)}
let seed=20261205;function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}
let circuits=0,slices=0,coeffs=0,parities=0,maxLeaves=0;
function run(C){
  circuits++;const n=C.n,g=C.gates.length;
  const vals=Array.from({length:1<<n},(_,x)=>evalCircuit(C,x)),f=anf(vals);
  for(let k=1;k<=Math.min(n,g+1);k++){
    const {ret}=expand(C,k);slices++;maxLeaves=Math.max(maxLeaves,ret.length);
    let s=g+1-k,B=0;for(let j=0;j<=Math.min(s,g);j++)B+=choose(g,j);
    check(ret.length<=B,"leaf bound");
    const a=anf(Array.from({length:1<<n},(_,x)=>ret.reduce((z,r)=>z^Number(r.every(e=>parity(e.mask&x)===e.b)),0)));
    for(let x=0;x<a.length;x++)if(weight(x)>=k){check(a[x]===f[x],"high degree mismatch");coeffs++}
    if(k===n){check((ret.length&1)===vals.reduce((a,b)=>a^b,0),"parity");parities++}
  }
  for(let x=0;x<f.length;x++)if(weight(x)>g+1)check(f[x]===0,"degree bound")
}
for(let n=1;n<=7;n++)for(let g=0;g<=8;g++)for(let q=0;q<60;q++){
 const aff=m=>({mask:rand(1<<m),c:rand(2)});
 // mix upper bits to avoid low-bit correlations in LCG
 const randomAff=m=>({mask:(rand(1<<24)>>>8)&((1<<m)-1),c:(rand(1<<24)>>>17)&1});
 const gates=Array.from({length:g},(_,i)=>[randomAff(n+i),randomAff(n+i)]);
 run({n,gates,out:randomAff(n+g)})
}
for(let n=2;n<=9;n++){
 const gates=[];for(let i=0;i<n-1;i++)gates.push([{mask:1<<(i===0?0:n+i-1),c:0},{mask:1<<(i+1),c:0}]);
 run({n,gates,out:{mask:1<<(2*n-2),c:0}});
 run({n,gates,out:{mask:1<<(2*n-2),c:1}})
}
console.log(JSON.stringify({circuits,slices,coeffs,parities,maxLeaves,failures:0}));
