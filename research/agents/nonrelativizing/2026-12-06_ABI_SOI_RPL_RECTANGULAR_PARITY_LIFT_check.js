// ABI-SOI-RPL finite checks. Run node FILE.js.
"use strict";
let ntests=0, frecs=0, boxes=0, polar=0, laws=0, wtchecks=0, badtop=0;
function ok(x){if(!x)throw Error("assertion");}
function parity(x){let s=0;while(x){s^=1;x&=x-1;}return s}
function lift(n,f,z){let a=0;for(let x=0;x<1<<n;x++)if((f>>BigInt(x))&1n){let v=1;for(let i=0;i<n;i++)v&=(z>>(2*i+((x>>i)&1)))&1;a^=v;}return a;}
function gran(n, f){let a=Array.from({length:1<<n},(_,z)=>1-2*f(z));for(let b=1;b<a.length;b*=2)for(let i=0;i<a.length;i+=2*b)for(let j=0;j<b;j++){let u=a[i+j],v=a[i+j+b];a[i+j]=u+v;a[i+j+b]=u-v;}let g=0;for(let v of a)if(v){let k=0;while(v%2===0){k++;v/=2;}g=Math.max(g,n-k);}return g;}
function boxMask(n,types){let m=0n;for(let x=0;x<1<<n;x++)if(types.every((v,i)=>v===2||v===((x>>i)&1)))m|=1n<<BigInt(x);return m;}
for(let n=1;n<=3;n++){
let bset=new Set();for(let b=0;b<3**n;b++){let k=b,types=[];for(let i=0;i<n;i++){types.push(k%3);k=Math.floor(k/3);}bset.add(boxMask(n,types).toString());}
for(let f=1n;f<1n<<BigInt(1<<n);f++){
let rank=0;
for(let i=0;i<n;i++){let a=0n,b=0n;for(let x=0;x<1<<n;x++)if((f>>BigInt(x))&1n){if((x>>i)&1)b|=1n<<BigInt(x^(1<<i));else a|=1n<<BigInt(x);}rank+=(!a||!b||a===b)?1:2;}
ok((rank===n)===bset.has(f.toString()));ntests++;
if(rank>n)badtop++;
for(let z=0;z<1<<(2*n);z++){
let full=(1n<<BigInt(1<<n))-1n;
let D=1;for(let i=0;i<n;i++)D&=((z>>(2*i))^(z>>(2*i+1)))&1;
ok((lift(n,f,z)^lift(n,full^f,z))===D);frecs++;
}
}
}
for(let n=1;n<=5;n++)for(let b=0;b<3**n;b++){
let k=b,types=[];for(let i=0;i<n;i++){types.push(k%3);k=Math.floor(k/3);}let f=boxMask(n,types),c=types.filter(v=>v!==2).length;
ok(gran(2*n,z=>lift(n,f,z))===n-1);boxes++;
if(c){let full=(1n<<BigInt(1<<n))-1n;ok(gran(2*n,z=>lift(n,full^f,z))===n+c-2);polar++;}
}
for(let n=1;n<=2;n++){
let valid=0,seen=new Set();for(let table=0;table<2**(1<<(2*n));table++){
let get=z=>(table>>z)&1;let good=true;
for(let i=0;i<n&&good;i++)for(let z=0;z<1<<(2*n);z++)if(((z>>(2*i))&3)===0){if(get(z)!==0||get(z|(3<<(2*i)))!==(get(z|(1<<(2*i)))^get(z|(2<<(2*i))))){good=false;break;}laws++;}
if(!good)continue;
let f=0n;for(let x=0;x<1<<n;x++){let z=0;for(let i=0;i<n;i++)z|=1<<(2*i+((x>>i)&1));if(get(z))f|=1n<<BigInt(x);}
ok(!seen.has(f.toString()));seen.add(f.toString());for(let z=0;z<1<<(2*n);z++){ok(get(z)===lift(n,f,z));wtchecks++;}valid++;
}
ok(valid===2**(1<<n));
}
console.log(JSON.stringify({nonzeroTensors:ntests,nonrectangular:badtop,polarityIdentityChecks:frecs,boxGranularityChecks:boxes,complementGranularityChecks:polar,localLawChecks:laws,uniqueExtensionChecks:wtchecks,failures:0}));
