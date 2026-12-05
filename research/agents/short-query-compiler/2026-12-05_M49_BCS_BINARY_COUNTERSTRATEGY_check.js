// M49-BCS finite controls, node compatible
let seed=20261205;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function ok(b){if(!b)throw Error('assertion')}
function pc(x){let r=0;while(x){x&=x-1;r++}return r}
function anf(t,n){let a=t.slice();for(let j=0;j<n;j++)for(let x=0;x<a.length;x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];return a}
function degree(a){let h=0;for(let i=0;i<a.length;i++)if(a[i])h=Math.max(h,pc(i));return h}
function spanContains(cols,y){let bas=new Map;for(let c of cols){while(c){let k=c.toString(2).length-1;if(bas.has(k))c^=bas.get(k);else {bas.set(k,c);break}}}while(y){let k=y.toString(2).length-1;if(!bas.has(k))return false;y^=bas.get(k)}return true}
function monoTimes(f,S){let c=0n;for(let i=0;i<f.length;i++)if(f[i])c^=1n<<BigInt(i|S);return c}
let cases=0,admissions=0,checks=0,degreeControls=0,cutChecks=0,unsat=0,examples=[];
for(let n=1;n<=5;n++)for(let z=0;z<200;z++){
 let m=1+rand(12),M=1<<n,F=[];
 for(let j=0;j<m;j++){let mask=0,target=Math.min(n,1+rand(3));while(pc(mask)<target)mask|=1<<rand(n); // bounded width, random signs
 let val=rand(M)&mask; F.push(Array.from({length:M},(_,a)=>+((a&mask)===val)))}
 let vs=F.map(f=>anf(f,n)),idx=Array.from({length:M},(_,a)=>F.findIndex(f=>f[a]));
 let U=idx.every(i=>i>=0),ell=Math.max(1,Math.ceil(Math.log2(m)));
 let first=-1;
 for(let h=0;h<=n;h++){let cols=[];for(let f of vs)for(let S=0;S<M;S++)if(pc(S)<=h)cols.push(monoTimes(f,S));let hit=spanContains(cols,1n);if(hit&&first<0)first=h;ok(!hit||U);if(h===n)ok(hit===U);admissions++}
 if(U){unsat++;let bins=Array.from({length:ell},(_,j)=>anf(idx.map(i=>(i>>j)&1),n));let h=Math.max(...bins.map(degree)),onehot=F.map((_,i)=>anf(idx.map(j=>+(i===j)),n));let ho=Math.max(...onehot.map(degree));ok(ho<=ell*h);ok(first<=ho);
 for(let a=0;a<M;a++){let b=idx[a];ok(F[b][a]===1);ok(F.reduce((s,f,i)=>s^(f[a]&+(b===i)),0)===1);checks++}
 if(examples.length<5)examples.push({n,m,minParityDegree:first,indexDegree:h,onehotDegree:ho});}
 cases++
}
for(let l=1;l<=4;l++)for(let h=1;h<=3;h++){let n=l*h;if(n>10)continue;let M=1<<n;let y=Array.from({length:M},(_,a)=>+(a===M-1));ok(degree(anf(y,n))===l*h);degreeControls++}
for(let n=1;n<=9;n++){let M=1<<n;let rows=new Set(Array.from({length:M},(_,a)=>Array.from({length:n},(_,i)=>(a>>i)&1).join('')));ok(rows.size===M);cutChecks+=M}
console.log(JSON.stringify({cases,unsat,admissions,checks,degreeControls,cutChecks,examples}));
