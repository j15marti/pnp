// QPF-1 finite semantic checker; run node <file>.
// F_16 = GF(2)[z]/(z^4+z+1), enough for 0..4 free address bits.
const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19;}return c};
const inv=a=>{if(!a)throw Error("zero inverse");for(let b=1;b<16;b++)if(mul(a,b)===1)return b;throw Error("not field")};
const evalMLE=(x,p)=>{let y=0;for(let j=0;j<x.length;j++){if(!x[j])continue;let w=1;for(let k=0;k<p.length;k++)w=mul(w,((j>>k)&1)?p[k]:1^p[k]);y^=w;}return y};
const block=(x,start,k,m)=>{let sum=0;for(let a=0;a<=k;a++){let p=Array.from({length:m},(_,j)=>j<k?a:((start>>j)&1));let den=1;for(let b=0;b<=k;b++)if(a!==b)den=mul(den,a^b);sum^=mul(evalMLE(x,p),inv(den))}return sum};
const prefix=(x,t)=>{let m=Math.log2(x.length),s=0,y=0;for(let k=m;k>=0;k--)if((t>>k)&1){y^=block(x,s,k,m);s+=2**k;}return y};
let checks=0,err=0;for(let m=0;m<=3;m++){let n=2**m;for(let z=0;z<2**n;z++){let x=Array.from({length:n},(_,i)=>(z>>i)&1);let p=0;for(let t=0;t<=n;t++){if(t)p^=x[t-1];checks++;if(prefix(x,t)!==p)err++}}}
for(let z=0;z<256;z++){let x=Array.from({length:16},(_,i)=>((z*257+13*z*z+101)>>i)&1);let p=0;for(let t=0;t<=16;t++){if(t)p^=x[t-1];checks++;if(prefix(x,t)!==p)err++}}
let bankchecks=0;for(let x=0;x<8;x++){let valid=[];for(let a=0;a<16;a++){let bit=t=>(a>>t)&1;let ok=bit(0)===0;for(let t=1;t<=3;t++)ok=ok&&(bit(t)===(bit(t-1)^((x>>(t-1))&1)));if(ok)valid.push(a)}for(let b=0;b<65536;b++){if(!valid.some(a=>(b>>a)&1))continue;let output=valid.some(a=>((b>>a)&1)&&((a>>3)&1));let p=((x&1)^((x>>1)&1)^((x>>2)&1))===1;bankchecks++;if(output!==p)err++}}
console.log(JSON.stringify({checks,bankchecks,err}));if(err)process.exitCode=1;
