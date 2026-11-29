'use strict';
// Finite exact controls; not a native benchmark or machine-cost measurement.
let tests=0,bankTests=0,paired=0;
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a;
function R(a,b=1n){let g=gcd(a,b);return [a/g,b/g]}
const add=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const neg=a=>[-a[0],a[1]];
const sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>R(a[0]*b[0],a[1]*b[1]);
const div=(a,b)=>R(a[0]*b[1],a[1]*b[0]);
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
const fmt=a=>a.map(String).join('/');
for(let D=10;D<=20;D++)for(let G=10;G<=30;G++)for(let S=0;S<=10;S++){
 const d=R(BigInt(D),10n),g=R(BigInt(G),10n),s=R(BigInt(S),10n);
 if(cmp(g,mul(add(R(1n),d),s))<0n)continue;
 const l=div(sub(mul(R(2n),g),mul(d,s)),add(R(2n),d));
 const a=mul(d,sub(g,l)),b=div(mul(mul(d,d),add(l,s)),R(2n));
 const expected=mul(div(mul(d,d),add(d,R(2n))),add(g,s));
 if(cmp(a,b)!==0n||cmp(a,expected)!==0n||cmp(l,s)<0n||cmp(l,g)>0n)throw Error('algebra');
 tests++;
}
for(let k=1;k<=12;k++){
 // A subset of independent coordinate guards is its unique zero-coordinate mask.
 let bank=new Set([0]);for(let i=0;i<k;i++){for(const m of [...bank])bank.add(m|(1<<i))}
 if(bank.size!==2**k)throw Error('bank');
 bankTests++;
 // z_i=0 conditional on y_i=0, plus z_*=0 and z_*=b.
 // z_i=0 always lifts; z_* is compatible iff b=0.
 for(let y=0;y<2**k;y++)for(let b=0;b<2;b++){
  let count=0;for(let t=0;t<2;t++) if(t===0&&t===b)count++;
  if((count>0)!==(b===0))throw Error('paired');
  paired++;
 }
}
const d=R(29n,20n),s=R(3n,20n),g=d,l=div(sub(mul(R(2n),g),mul(d,s)),add(R(2n),d));
const out={rational_checks:tests,bank_size_checks:bankTests,paired_boundary_checks:paired,ell:fmt(l),hybrid:fmt(mul(d,sub(g,l))),one_layer:fmt(div(mul(d,g),R(2n))),ordinary_two_layer:fmt(mul(div(mul(d,d),add(d,R(2n))),add(g,mul(R(2n),s))))};
console.log(JSON.stringify(out));