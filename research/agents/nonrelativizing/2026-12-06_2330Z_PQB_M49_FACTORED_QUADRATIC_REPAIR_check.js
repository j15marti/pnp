// PQB-FQR49 finite controls, run with node
function check(){
let seed=9217463; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const pc=x=>{let k=0;while(x){x&=x-1;k++}return k};
const masks=x=>{let a=[];for(let s=x;;s=(s-1)&x){a.push(s);if(s===0)return a}};
const bit=m=>1n<<BigInt(m);
const terms=p=>{let a=[],m=0;while(p){if(p&1n)a.push(m);p>>=1n;m++}return a};
const mul=(p,q)=>{let z=0n;for(const a of terms(p))for(const b of terms(q))z^=bit(a|b);return z};
const val=(p,x)=>terms(p).reduce((s,m)=>s^Number((m&x)===m),0);
function subst(p,k,r){let z=0n;for(const m of terms(p)){if(m&k)z^=mul(bit(m^k),r);else z^=bit(m)}return z}
function phase(p,live){
 const pair=terms(p).find(m=>pc(m)===2);
 if(pair===undefined){return terms(p).some(m=>pc(m)===1)?0:((p&1n)?-1:1)*2**pc(live)}
 const x=pair&-pair,y=pair^x;let a=0n,b=0n,c=0n;
 for(const m of terms(p)){if(m===pair)continue;if(m&x)a^=bit(m^x);else if(m&y)b^=bit(m^y);else c^=bit(m)}
 return 2*phase(c^mul(a,b),live^pair);
}
function count(rows,live){
 rows=rows.filter(p=>p!==0n);
 for(;;){
  if(rows.includes(1n))return [0,0];
  const idx=rows.findIndex(p=>terms(p).every(m=>pc(m)<=1));
  if(idx<0)break;
  const p=rows[idx],x=terms(p).find(m=>pc(m)===1);
  rows.splice(idx,1);rows=rows.map(q=>subst(q,x,p^bit(x))).filter(p=>p!==0n);live^=x;
 }
 const piv=new Map(),aff=[];
 for(let p of rows){for(;;){const k=terms(p).find(m=>pc(m)===2);if(k===undefined){if(p)aff.push(p);break}
 if(piv.has(k))p^=piv.get(k);else{piv.set(k,p);break}}}
 const basis=[...piv.values()],ell=basis.length;
 if(aff.length){const [v]=count([...basis,...aff],live);return [v,ell]}
 let total=0;for(let s=0;s<2**ell;s++){let p=0n;for(let i=0;i<ell;i++)if(s&(1<<i))p^=basis[i];total+=phase(p,live)}
 return [total/2**ell,ell]
}
function rank2(rows){const p=new Map();for(let x of rows){while(x){const k=x&-x;if(p.has(k))x^=p.get(k);else{p.set(k,x);break}}}return p.size}
const abs=x=>x<0n?-x:x;function gcd(a,b){a=abs(a);b=abs(b);while(b){let t=a%b;a=b;b=t}return a}
function rank(A){let a=A.map(r=>r.map(BigInt)),r=0;for(let j=0;j<a[0].length&&r<a.length;j++){let k=a.findIndex((v,i)=>i>=r&&v[j]!==0n);if(k<0)continue;[a[k],a[r]]=[a[r],a[k]];for(let i=r+1;i<a.length;i++){if(a[i][j]===0n)continue;let x=a[r][j],y=a[i][j];for(let l=j;l<a[i].length;l++)a[i][l]=x*a[i][l]-y*a[r][l];let d=a[i].reduce((s,v)=>gcd(s,v),0n);if(d>1n)a[i]=a[i].map(v=>v/d)}r++}return r}
const assert=(b,m)=>{if(!b)throw Error(m)};
let stats={phase:0,systems:0,cutGram:0,robustRank:0,potential:0,cacheRank:0,gridCuts:0};
for(let n=1;n<=7;n++){let live=(1<<n)-1,mono=masks(live).filter(m=>pc(m)<=2);for(let t=0;t<100;t++){let p=0n;for(const m of mono)if(rnd(7)<3)p^=bit(m);let brute=masks(live).reduce((s,x)=>s+1-2*val(p,x),0);assert(phase(p,live)===brute,"phase");stats.phase++;
let rows=[p];for(let j=0;j<5;j++){let q=0n;for(const m of mono)if(rnd(11)<3)q^=bit(m);rows.push(q)}if(t%3===0)rows.push(bit(1)|(t%2?1n:0n));if(t%4===0)rows.push(rows[0]^rows[1]^bit(1));
let exact=masks(live).filter(x=>rows.every(q=>val(q,x)===0)).length;assert(count(rows,live)[0]===exact,"system");stats.systems++}}
for(let n=3;n<=8;n++){let live=(1<<n)-1;for(let t=0;t<36;t++){let p=0n,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(13)<5){edges.push([1<<i,1<<j]);p^=bit((1<<i)|(1<<j))}
if(!edges.length)continue;let cut=1+rnd(live-1),other=live^cut,X=masks(cut),Y=masks(other);
let rows=X.filter(x=>pc(x)===1).map(x=>edges.reduce((s,[i,j])=>s^((i===x&&(j&other))?j:(j===x&&(i&other))?i:0),0));
let r=rank2(rows),sig=x=>edges.reduce((s,[i,j])=>s^(((x&i)&&(j&other))?j:((x&j)&&(i&other))?i:0),0);
let Q=X.map(x=>Y.map(y=>val(p,x|y))),B=Q.map(row=>row.map(v=>1-2*v));
for(let i=0;i<X.length;i++)for(let j=0;j<X.length;j++){let dot=B[i].reduce((s,v,k)=>s+v*B[j][k],0);assert(Math.abs(dot)===(sig(X[i])===sig(X[j])?Y.length:0),"Gram");stats.cutGram++}
assert(rank(B)===2**r,"sign rank");let A=Q.map(row=>row.map(v=>v&&rnd(7)<2?0:v));let E=Q.reduce((s,row,i)=>s+row.reduce((a,v,j)=>a+Number(v!==A[i][j]),0),0);assert((rank(A)+1)*2**n>=2**r*(2**n-4*E),"robust rank");stats.robustRank++;
let total=Q.flat().reduce((a,b)=>a+b,0);assert(total*4<=3*2**n,"support");for(let d=0;d<=n;d++){for(let v=0;v<2**d;v++){let a=masks(live).filter(x=>(x&((1<<d)-1))===v&&val(p,x)).length;if(d<n){let aa=[v,v|(1<<d)].map(w=>masks(live).filter(x=>(x&((1<<(d+1))-1))===w&&val(p,x)).length);assert(a===aa[0]+aa[1],"prefix");}let c=2**(n+2-d-1);assert(a<=c&&c+a<=2*c,"potential cap");stats.potential++}}
let fiber=X.filter(()=>rnd(5)<3);if(fiber.length){let indices=fiber.map(x=>X.indexOf(x));let R=rank(indices.map(i=>B[i]));assert(R===new Set(fiber.map(sig)).size,"fiber rank");for(let q=0;q<=pc(cut);q++){let mons=masks(cut).filter(m=>pc(m)<=q);let monmat=fiber.map(x=>mons.map(m=>Number((x&m)===m)));let base=rank(monmat);let all=rank(monmat.map((row,i)=>row.concat(B[indices[i]])));assert(all!==base||R<=base,"cache rank");stats.cacheRank++}}
}}
for(let k=2;k<=3;k++){let n=k*k;for(let s=0;s<2**n;s++){if(pc(s)*3<n||pc(s)*3>2*n)continue;let e=0;for(let i=0;i<n;i++){if(i%k<k-1)e+=((s>>i)^(s>>(i+1)))&1;if(i+k<n)e+=((s>>i)^(s>>(i+k)))&1;}assert(e*6>=k,"grid");stats.gridCuts++}}
return stats;
}
console.log(JSON.stringify(check(),null,2));
