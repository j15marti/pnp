// ADF finite checker, exact GF(2) formal bounded-degree closure.
function run(){
let seed=20261205;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function model(n,d){
 let exps=[];function rec(a,left){if(a.length===n){if(!left)exps.push(a);return}for(let j=0;j<=left;j++)rec([...a,j],left-j)}
 for(let k=0;k<=d;k++)rec([],k);let idx=new Map(exps.map((x,i)=>[x.join(","),i])),H=exps.length,low=exps.filter(a=>a.reduce((s,x)=>s+x,0)<d).length;
 let bit=i=>1n<<BigInt(i), one=1n,vars=Array.from({length:n},(_,i)=>bit(idx.get(Array.from({length:n},(_,j)=>+(i===j)).join(","))));
 function mul(a,b){let z=0n;for(let i=0;i<H;i++)if(a&bit(i))for(let j=0;j<H;j++)if(b&bit(j)){let k=idx.get(exps[i].map((x,t)=>x+exps[j][t]).join(","));if(k===undefined)throw Error("degree overflow");z^=bit(k)}return z}
 let shift=vars.map((_,v)=>exps.slice(0,low).map(a=>bit(idx.get(a.map((x,j)=>x+ +(j===v)).join(",")))));
 function closure(F){let bas=Array(H).fill(0n);function add(x){for(let i=H-1;i>=0;i--)if(x&bit(i)){if(bas[i])x^=bas[i];else{bas[i]=x;return true}}return false}
 for(let x of F)add(x);for(let x of vars)add(mul(x,x)^x);
 let change=true;while(change){change=false;for(let i=0;i<low;i++)if(bas[i])for(let v=0;v<n;v++){let z=0n;for(let j=0;j<low;j++)if(bas[i]&bit(j))z^=shift[v][j];if(add(z))change=true;}if(bas[0])return true}return !!bas[0]}
 function substitute(src,polys,P){let z=0n;for(let i=0;i<src.exps.length;i++)if(P&(1n<<BigInt(i))){let u=1n;for(let j=0;j<src.exps[i].length;j++)for(let k=0;k<src.exps[i][j];k++)u=mul(u,polys[j]);z^=u}return z}
 return {exps,vars,mul,closure,substitute,one,H,bit}
}
let counts={affine:0,linearExtensions:0,andTransfers:0,positiveControls:0,negativeControls:0,guardTableChecks:0};
for(let d of [2,3]){let a=model(3,d),b=model(4,d),q=model(3,2*d);
for(let k=0;k<90;k++){let F=[];for(let j=0;j<2+rand(6);j++){let f=0n;for(let t=0;t<2+rand(8);t++)f^=a.bit(rand(a.exps.filter(x=>x.reduce((s,y)=>s+y,0)<=2).length));F.push(f)}
// deterministic positive and negative controls
if(k%15===0)F=[a.one];if(k%15===1)F=[a.vars[0]];
let orig=a.closure(F);if(orig)counts.positiveControls++;else counts.negativeControls++;
let L=a.vars.slice();for(let t=0;t<9;t++){let i=rand(3),j=rand(3);if(i!==j)L[i]^=L[j];if(rand(2))L[i]^=1n;}
let transformed=F.map(f=>a.substitute(a,L,f));if(a.closure(transformed)!==orig)throw Error("affine");counts.affine++;
let BF=F.map(f=>b.substitute(a,b.vars.slice(0,3),f));let lin=b.vars[3]^b.vars[0]^b.vars[2]^BigInt(rand(2));if(b.closure([...BF,lin])!==orig)throw Error("extension");counts.linearExtensions++;
let ext=b.closure([...BF,b.vars[3]^b.mul(b.vars[0],b.vars[1])]);if(ext&&!q.closure(F.map(f=>q.substitute(a,q.vars,f))))throw Error("AND transfer");counts.andTransfers++;
}}
for(let p of [2,3,5,7])for(let a=0;a<4;a++)for(let b=0;b<4;b++){let x=a&1,y=a>>1,u=b&1,v=b>>1;let z=(1-x-u+2*x*u)*(1-y-v+2*y*v);let onehot=+(a===b);if((z-onehot)%p)throw Error("flag");counts.guardTableChecks++}
return counts;
}
console.log(JSON.stringify(run(),null,2));
